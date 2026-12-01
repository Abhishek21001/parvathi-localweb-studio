(() => {
 const launch=document.querySelector(".chat-launch"),panel=document.querySelector(".chat-panel");
 if(!launch||!panel)return;
 const messages=panel.querySelector(".chat-messages"),form=panel.querySelector(".chat-form"),input=form.querySelector("input"),close=panel.querySelector(".chat-close");
 const faqs=[
  {keys:["price","cost","ಪ", "कीमत","कितना"],answer:"Our introductory packages start at ₹1,999 for a one-page website, ₹4,999 for a 4–5 page website and ₹6,999 for an AI-enhanced website. Final pricing depends on scope."},
  {keys:["time","delivery","days","ಸಮಯ","समय"],answer:"A simple website usually takes around 3–7 working days after we receive the content and approvals. Larger projects need a project-specific timeline."},
  {keys:["whatsapp","contact","call","ಸಂಪರ್ಕ","संपर्क"],answer:"Use the WhatsApp enquiry button or the Contact page. Add your real WhatsApp number in js/config.js before publishing."},
  {keys:["ai","chatbot","ಕೃತಕ","एआई"],answer:"The built-in FAQ assistant works without an API key. Optional real-AI replies can be enabled through the secure server proxy included in ai-server/."},
  {keys:["hosting","domain","ಹೋಸ್ಟಿಂಗ್","डोमेन"],answer:"Static hosting can use a free provider tier. A custom domain usually costs extra and should be purchased in the client's own account."},
  {keys:["maintenance","support","ಬೆಂಬಲ","सपोर्ट"],answer:"Optional website maintenance starts at ₹499/month as a suggested introductory package. Exact scope should be agreed in writing."}
 ];
 function add(text,who){const b=document.createElement("div");b.className="bubble "+who;b.textContent=text;messages.appendChild(b);messages.scrollTop=messages.scrollHeight}
 function fallback(q){const s=q.toLowerCase();const found=faqs.find(x=>x.keys.some(k=>s.includes(k)));return found?found.answer:"I can help with website packages, delivery time, hosting, maintenance and AI features. For a custom quote, please use the Contact page or WhatsApp enquiry button."}
 async function answer(q){add(q,"user");input.value="";const endpoint=(window.PARVATHI_CONFIG||{}).aiEndpoint;
  if(endpoint){try{const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q})});if(!r.ok)throw new Error("AI service unavailable");const data=await r.json();add(data.reply||fallback(q),"bot");return}catch(e){add("The live AI assistant is temporarily unavailable. Here's the local FAQ answer: "+fallback(q),"bot");return}}
  add(fallback(q),"bot");
 }
 function setOpen(open){panel.classList.toggle("open",open);panel.setAttribute("aria-hidden",String(!open));launch.setAttribute("aria-expanded",String(open));if(open){input.focus();if(!messages.dataset.started){add("Hi! I'm the LocalWeb assistant. Ask about websites, pricing, delivery or support.","bot");messages.dataset.started="1"}}else launch.focus()}
 launch.addEventListener("click",()=>setOpen(!panel.classList.contains("open")));
 close.addEventListener("click",()=>setOpen(false));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panel.classList.contains("open"))setOpen(false)});
 form.addEventListener("submit",e=>{e.preventDefault();const q=input.value.trim();if(q)answer(q)});
})();