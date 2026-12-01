const PROJECT_URL = "https://voxfqguwzeyiwnbgyxyd.supabase.co";
const OWNER_ID = "a1b4bafb-1501-4408-a664-4c798d6b27da";
const ALLOWED_ORIGIN = "https://parvathi-localweb-studio.pages.dev";

const baseHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

function response(status: number, body: Record<string, unknown>, origin = "") {
  const headers: Record<string, string> = { ...baseHeaders };
  if (origin === ALLOWED_ORIGIN) {
    headers["Access-Control-Allow-Origin"] = ALLOWED_ORIGIN;
    headers["Vary"] = "Origin";
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function jsonError(status: number, message: string, origin = "") {
  return response(status, { ok: false, error: message }, origin);
}

function getAdminCredentials() {
  // Prefer the current Supabase secret key. Legacy service_role is a fallback.
  const secretBundle = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretBundle) {
    try {
      const parsed = JSON.parse(secretBundle);
      const secret = parsed.default || Object.values(parsed)[0];
      if (typeof secret === "string" && secret.startsWith("sb_secret_")) {
        return { key: secret, legacyJwt: false };
      }
    } catch (_) {
      // Use legacy fallback below if the new secret-key bundle is unavailable.
    }
  }

  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return { key: legacy, legacyJwt: true };
  throw new Error("Server database credentials are not configured.");
}

function serviceHeaders(credentials: { key: string; legacyJwt: boolean }) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "apikey": credentials.key
  };
  // Legacy JWT-based service_role keys also need the Authorization header.
  // New sb_secret_ keys must be sent on apikey only.
  if (credentials.legacyJwt) headers["Authorization"] = "Bearer " + credentials.key;
  return headers;
}

function text(value: unknown, max: number): string {
  return String(value ?? "").replace(/\u0000/g, "").trim().slice(0, max);
}

function mapService(value: string): string {
  const normalized = value.toLowerCase();
  if (normalized.includes("ai")) return "AI-enhanced website";
  if (normalized.includes("redesign")) return "Website redesign";
  if (normalized.includes("one-page") || normalized.includes("one page")) return "One-page website";
  if (normalized.includes("multi-page") || normalized.includes("multi page")) return "Multi-page website";
  if (normalized.includes("professional") || normalized.includes("business website") || normalized.includes("website")) return "Business website";
  return "Other";
}

async function hashAddress(ip: string): Promise<string> {
  const bytes = new TextEncoder().encode("parvathi-studio-public-enquiry:" + ip);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";

  if (req.method === "OPTIONS") {
    if (origin !== ALLOWED_ORIGIN) return new Response(null, { status: 403 });
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "apikey, content-type, x-client-info",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }
    });
  }

  if (req.method !== "POST") return jsonError(405, "Method not allowed.", origin);
  if (origin !== ALLOWED_ORIGIN) return jsonError(403, "This website is not allowed to submit enquiries.", origin);
  if (!(req.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return jsonError(415, "Please submit the enquiry using the website form.", origin);
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > 12000) return jsonError(413, "The enquiry is too large.", origin);

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 12000) return jsonError(413, "The enquiry is too large.", origin);
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid body");
  } catch (_) {
    return jsonError(400, "The enquiry could not be read. Please try again.", origin);
  }

  // Honeypot: quietly accept automated submissions without storing them.
  if (text(body.website, 200)) return response(200, { ok: true }, origin);

  const name = text(body.name, 100);
  const phone = text(body.phone, 25);
  const email = text(body.email, 120);
  const business = text(body.business, 120);
  const formType = text(body.formType, 40);
  const rawService = text(body.service || body.package || body.interest, 120);
  const digits = phone.replace(/\D/g, "");

  if (name.length < 2) return jsonError(400, "Please enter your name.", origin);
  if (digits.length < 7 || digits.length > 15) return jsonError(400, "Please enter a valid phone or WhatsApp number.", origin);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonError(400, "Please check the email address.", origin);
  }
  if (!["contact", "project", "demo", "painting-demo"].includes(formType)) {
    return jsonError(400, "This enquiry form is not recognized.", origin);
  }

  const ip = req.headers.get("cf-connecting-ip")
    || req.headers.get("x-real-ip")
    || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim()
    || "unresolved";
  const ipHash = await hashAddress(ip);

  let credentials: { key: string; legacyJwt: boolean };
  try {
    credentials = getAdminCredentials();
  } catch (_) {
    return jsonError(503, "The enquiry service is being configured. Please contact us on WhatsApp.", origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || PROJECT_URL;
  const headers = serviceHeaders(credentials);

  // Atomic database-backed throttle: max 5 submissions per IP per 15 minutes.
  try {
    const limitResponse = await fetch(supabaseUrl + "/rest/v1/rpc/consume_public_enquiry_rate_limit", {
      method: "POST",
      headers,
      body: JSON.stringify({ p_ip_hash: ipHash })
    });
    if (!limitResponse.ok) {
      console.error("Enquiry rate-limit check failed:", limitResponse.status);
      return jsonError(503, "The enquiry service is temporarily unavailable. Please try WhatsApp.", origin);
    }
    const allowed = await limitResponse.json();
    if (allowed !== true) return jsonError(429, "Too many enquiries from this connection. Please try again in a little while.", origin);
  } catch (error) {
    console.error("Enquiry rate-limit check error:", String(error));
    return jsonError(503, "The enquiry service is temporarily unavailable. Please try WhatsApp.", origin);
  }

  const noteLines = [
    "Website form: " + formType,
    "Business type: " + text(body.businessType, 100),
    "Package: " + text(body.package, 120),
    "Approx. pages: " + text(body.pages, 60),
    "Budget: " + text(body.budget, 60),
    "Main goal: " + text(body.goal, 180),
    "Area / locality: " + text(body.area, 120),
    "Property type: " + text(body.property, 80),
    "Demo concept: " + text(body.demoName, 120),
    "Interested in: " + text(body.interest, 120),
    "Project details: " + text(body.message || body.details, 650)
  ].filter((line) => !line.endsWith(": "));

  const lead = {
    owner_id: OWNER_ID,
    name,
    phone,
    email,
    business: business || (formType === "painting-demo" ? "Painting website enquiry" : ""),
    source: "Website form",
    service: mapService(rawService),
    project_value: 0,
    status: "New",
    follow_up: null,
    notes: noteLines.join("\n").slice(0, 1200)
  };

  try {
    const insertResponse = await fetch(supabaseUrl + "/rest/v1/studio_leads", {
      method: "POST",
      headers: { ...headers, "Prefer": "return=representation" },
      body: JSON.stringify(lead)
    });
    if (!insertResponse.ok) {
      const errorText = (await insertResponse.text()).slice(0, 800);
      console.error("Enquiry insert failed:", insertResponse.status, errorText);
      return jsonError(503, "Your WhatsApp draft is ready, but the website could not save the enquiry. Please try again or contact us directly.", origin);
    }
    const rows = await insertResponse.json();
    return response(201, { ok: true, enquiryId: rows?.[0]?.id || null }, origin);
  } catch (error) {
    console.error("Enquiry insert error:", String(error));
    return jsonError(503, "Your WhatsApp draft is ready, but the website could not save the enquiry. Please try again or contact us directly.", origin);
  }
});
