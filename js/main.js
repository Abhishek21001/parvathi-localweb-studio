(() => {
 "use strict";
 const cfg = window.PARVATHI_CONFIG || {};
 const $ = (selector, root = document) => root.querySelector(selector);
 const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
 const words = {
  en:{home:"Home",services:"Services",industries:"Industries",portfolio:"Portfolio",about:"About",pricing:"Pricing",process:"How it works",faq:"FAQ",contact:"Contact",quote:"Get a quote"},
  kn:{home:"ಮುಖಪುಟ",services:"ಸೇವೆಗಳು",industries:"ವ್ಯಾಪಾರ ಕ್ಷೇತ್ರಗಳು",portfolio:"ಪೋರ್ಟ್‌ಫೋಲಿಯೊ",about:"ನಮ್ಮ ಬಗ್ಗೆ",pricing:"ಬೆಲೆ",process:"ವಿಧಾನ",faq:"ಪ್ರಶ್ನೋತ್ತರ",contact:"ಸಂಪರ್ಕಿಸಿ",quote:"ಬೆಲೆ ಕೇಳಿ"},
  hi:{home:"होम",services:"सेवाएँ",industries:"व्यवसाय",portfolio:"पोर्टफोलियो",about:"हमारे बारे में",pricing:"कीमत",process:"काम करने का तरीका",faq:"सामान्य प्रश्न",contact:"संपर्क",quote:"कोटेशन लें"}
 };;
 let lang = localStorage.getItem("plw-lang") || "en";
 const phoneDigits = String(cfg.whatsappNumber || "").replace(/\D/g, "");
 const emailAddress = String(cfg.email || "").trim();
 function formattedPhone() {
  if (phoneDigits.length === 12 && phoneDigits.startsWith("91")) return "+91 " + phoneDigits.slice(2,7) + " " + phoneDigits.slice(7);
  return phoneDigits ? "+" + phoneDigits : "";
 }
 function applyLang() {
  const dict = words[lang] || words.en;
  $$("[data-i18n]").forEach(el => { const key = el.dataset.i18n; if (dict[key]) el.textContent = dict[key]; });
  const select = $("#language");
  if (select) select.value = lang;
  document.documentElement.lang = lang;
 }
 const languageSelect = $("#language");
 if (languageSelect) languageSelect.addEventListener("change", event => {
  lang = event.target.value;
  localStorage.setItem("plw-lang", lang);
  applyLang();
 });
 applyLang();
 // Route all primary quote buttons to the structured project brief.
 $("a[data-i18n=\"quote\"]").forEach(link => { link.href = "start-project.html"; });

 // Add the industries, process and FAQ links to the main site navigation without changing demo-site menus.
 if (!location.pathname.includes("/projects/")) {
  $$(".nav-links").forEach(nav => {
   const contactLink = $('a[href="contact.html"]', nav);
   [{href:"industries.html",key:"industries"},{href:"how-it-works.html",key:"process"},{href:"faq.html",key:"faq"}].forEach(item => {
    if (!$('a[href="' + item.href + '"]', nav)) {
     const link = document.createElement("a");
     link.href = item.href;
     link.dataset.i18n = item.key;
     link.textContent = (words[lang] || words.en)[item.key];
     nav.insertBefore(link, contactLink || null);
    }
   });
  });
 }
 // Add a site-wide favicon where a page has not declared one.
 if (!$('link[rel="icon"]')) {
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.type = "image/svg+xml";
  icon.href = "/assets/favicon.svg";
  document.head.appendChild(icon);
 }

 $$(".menu-btn").forEach(button => button.addEventListener("click", () => {
  const nav = button.parentElement.querySelector(".nav-links");
  if (!nav) return;
  const open = nav.classList.toggle("show");
  button.setAttribute("aria-expanded", String(open));
 }));
 $$(".nav-links a").forEach(link => link.addEventListener("click", () => link.closest(".nav-links")?.classList.remove("show")));

 const currentPage = location.pathname.split("/").pop() || "index.html";
 $$(".nav-links a").forEach(link => {
  if (link.getAttribute("href") === currentPage) link.classList.add("active");
 });

 // Populate public phone and email details from one editable configuration file.
 $$("[data-business-email]").forEach(el => { if (emailAddress) el.textContent = emailAddress; });
 $$("[data-business-email-link]").forEach(el => {
  if (emailAddress) { el.href = "mailto:" + emailAddress; el.textContent = emailAddress; }
 });
 $$('a[href^="mailto:"]').forEach(el => {
  if (emailAddress) {
   el.href = "mailto:" + emailAddress;
   if (el.textContent.includes("@")) el.textContent = emailAddress;
  }
 });
 $$("[data-business-phone]").forEach(el => { el.textContent = formattedPhone(); });
 $$("[data-business-phone-link]").forEach(el => {
  if (phoneDigits) { el.href = "tel:+" + phoneDigits; el.textContent = formattedPhone(); }
 });
 // Add the configured phone to the Contact column on each primary-site footer.
 $$(".footer-grid").forEach(grid => {
  const contactColumn = [...grid.children].find(column => $("h4", column)?.textContent.trim().toLowerCase() === "contact");
  if (contactColumn && phoneDigits && !$("[data-business-phone-link]", contactColumn)) {
   const phoneLink = document.createElement("a");
   phoneLink.href = "tel:+" + phoneDigits;
   phoneLink.dataset.businessPhoneLink = "";
   phoneLink.textContent = formattedPhone();
   const emailLink = $('a[href^="mailto:"]', contactColumn);
   contactColumn.querySelector(".footer-links")?.insertBefore(phoneLink, emailLink || null);
  }
 });
 $$("[data-business-whatsapp-link]").forEach(el => {
  if (phoneDigits) {
   el.href = "https://wa.me/" + phoneDigits;
   el.target = "_blank";
   el.rel = "noopener noreferrer";
  }
 });

 function openWhatsApp(message) {
  if (!phoneDigits) {
   alert("WhatsApp contact is not configured yet. Please use the email link.");
   return;
  }
  window.open("https://wa.me/" + phoneDigits + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
 }
 $$("[data-wa]").forEach(el => el.addEventListener("click", event => {
  if (el.tagName === "A") event.preventDefault();
  openWhatsApp(el.dataset.wa || "Hello, I would like to enquire about a website.");
 }));

 const enquiryForm = $("#enquiry-form");
 if (enquiryForm) enquiryForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!enquiryForm.reportValidity()) return;
  const data = new FormData(enquiryForm);
  const message = [
   "Website enquiry — " + (cfg.businessName || "Parvathi LocalWeb Studio"),
   ...["name","phone","email","business","service","message"].map(key => key + ": " + (data.get(key) || "Not provided"))
  ].join("\n");
  openWhatsApp(message);
 });
 const projectForm = $("#project-form");
 if (projectForm) projectForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!projectForm.reportValidity()) return;
  const data = new FormData(projectForm);
  const labels = [
   ["name","Name"],["phone","Phone / WhatsApp"],["email","Email"],["business","Business name"],
   ["business type","Business type"],["package","Website package"],["pages","Approximate page count"],
   ["budget","Budget range"],["goal","Main website goal"],["details","Project details"]
  ];
  const message = [
   "New website project enquiry — " + (cfg.businessName || "Parvathi LocalWeb Studio"),
   ...labels.map(([key,label]) => label + ": " + (data.get(key) || "Not provided"))
  ].join("\\n");
  openWhatsApp(message);
 });
 const paintingForm = $("#paint-form");
 if (paintingForm) paintingForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!paintingForm.reportValidity()) return;
  const data = new FormData(paintingForm);
  const message = [
   "Painting enquiry — Parvathi Painting Contractor",
   ...["name","phone","area","property","service","details"].map(key => key + ": " + (data.get(key) || "Not provided"))
  ].join("\n");
  openWhatsApp(message);
 });
 const year = $("#year");
 if (year) year.textContent = new Date().getFullYear();
 window.PLW = { wa: openWhatsApp, language: () => lang, phone: formattedPhone, email: emailAddress };
})();