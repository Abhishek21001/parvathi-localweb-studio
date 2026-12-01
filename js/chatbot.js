(() => {
 "use strict";
 const launch = document.querySelector(".chat-launch");
 const panel = document.querySelector(".chat-panel");
 if (!launch || !panel) return;
 const config = window.PARVATHI_CONFIG || {};
 const messages = panel.querySelector(".chat-messages");
 const form = panel.querySelector(".chat-form");
 const input = form.querySelector("input");
 const close = panel.querySelector(".chat-close");
 const phone = String(config.whatsappNumber || "").replace(/\D/g, "");
 const email = String(config.email || "");
 const formattedPhone = phone.length === 12 && phone.startsWith("91")
  ? "+91 " + phone.slice(2,7) + " " + phone.slice(7)
  : (phone ? "+" + phone : "our Contact page");
 const faqs = [
  {keys:["price","cost","package","₹","ಕಾಸು","कीमत"],answer:"Our introductory packages start at ₹1,999 for a one-page website, ₹4,999 for a 4–5 page website and ₹6,999 for an AI-enhanced website. Final pricing depends on scope."},
  {keys:["time","delivery","days","timeline","ಸಮಯ","समय"],answer:"A simple website often takes around 3–7 working days after we receive the required content and approvals. Larger projects need a project-specific timeline."},
  {keys:["whatsapp","phone","call","number","ಸಂಪರ್ಕ","संपर्क"],answer:"You can reach Parvathi LocalWeb Studio on WhatsApp or phone at " + formattedPhone + ". Use the Contact page to prepare an enquiry."},
  {keys:["email","mail"],answer:"Our email address is " + (email || "listed on the Contact page") + ". Please include your business name and the type of website you need."},
  {keys:["ai","chatbot","ಕೃತಕ","एआई"],answer:"The built-in FAQ assistant works without an API key. Optional AI replies can be enabled through a separately hosted secure server proxy; API usage may cost extra."},
  {keys:["hosting","domain","ಡೊಮೇನ್","डोमेन"],answer:"A static website can use a free hosting plan. A custom domain usually costs extra and should ideally be registered in the business owner's account."},
  {keys:["maintenance","support","update","ಬೆಂಬಲ","सपोर्ट"],answer:"Optional maintenance can include content updates, backups and technical checks. The exact monthly scope and price are agreed before work begins."},
  {keys:["payment","advance","pay","ಪಾವತಿ","भुगतान"],answer:"Payment milestones are agreed in the written quote before development starts. Third-party costs such as domain, premium assets or AI usage are shown separately."}
 ];
 function addBubble(text, role) {
  const bubble = document.createElement("div");
  bubble.className = "bubble " + role;
  bubble.textContent = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
 }
 function localAnswer(question) {
  const query = question.toLowerCase();
  const match = faqs.find(item => item.keys.some(key => query.includes(key)));
  return match ? match.answer : "I can help with website packages, timelines, contact details, hosting, maintenance and AI features. For a tailored quote, use our Contact page.";
 }
 async function answer(question) {
  addBubble(question, "user");
  input.value = "";
  const endpoint = String(config.aiEndpoint || "").trim();
  if (endpoint) {
   try {
    const response = await fetch(endpoint, {
     method: "POST",
     headers: {"Content-Type":"application/json"},
     body: JSON.stringify({message: question})
    });
    if (!response.ok) throw new Error("AI service unavailable");
    const data = await response.json();
    addBubble(data.reply || localAnswer(question), "bot");
    return;
   } catch (_error) {
    addBubble("The live AI assistant is temporarily unavailable. Here's the local FAQ answer: " + localAnswer(question), "bot");
    return;
   }
  }
  addBubble(localAnswer(question), "bot");
 }
 function setOpen(open) {
  panel.classList.toggle("open", open);
  panel.setAttribute("aria-hidden", String(!open));
  launch.setAttribute("aria-expanded", String(open));
  if (open) {
   input.focus();
   if (!messages.dataset.started) {
    addBubble("Hi! I'm the Parvathi LocalWeb Studio assistant. Ask about packages, timings, hosting or how to contact us.", "bot");
    messages.dataset.started = "1";
   }
  } else launch.focus();
 }
 launch.addEventListener("click", () => setOpen(!panel.classList.contains("open")));
 close?.addEventListener("click", () => setOpen(false));
 document.addEventListener("keydown", event => { if (event.key === "Escape" && panel.classList.contains("open")) setOpen(false); });
 form.addEventListener("submit", event => {
  event.preventDefault();
  const question = input.value.trim();
  if (question) answer(question);
 });
})();