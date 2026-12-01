(() => {
 const cfg=window.PARVATHI_CONFIG||{};
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const words={
  en:{home:"Home",services:"Services",portfolio:"Portfolio",about:"About",pricing:"Pricing",contact:"Contact",quote:"Get a quote"},
  kn:{home:"ಮುಖಪುಟ",services:"ಸೇವೆಗಳು",portfolio:"ಪೋರ್ಟ್‌ಫೋಲಿಯೊ",about:"ನಮ್ಮ ಬಗ್ಗೆ",pricing:"ಬೆಲೆ",contact:"ಸಂಪರ್ಕಿಸಿ",quote:"ಬೆಲೆ ಕೇಳಿ"},
  hi:{home:"होम",services:"सेवाएँ",portfolio:"पोर्टफोलियो",about:"हमारे बारे में",pricing:"कीमत",contact:"संपर्क",quote:"कोटेशन लें"}
 };
 let lang=localStorage.getItem("plw-lang")||"en";
 function applyLang(){const dict=words[lang]||words.en;$$("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(dict[k])el.textContent=dict[k]});const sel=$("#language");if(sel)sel.value=lang;document.documentElement.lang=lang}
 const sel=$("#language");if(sel)sel.addEventListener("change",e=>{lang=e.target.value;localStorage.setItem("plw-lang",lang);applyLang()});applyLang();
 $$(".menu-btn").forEach(btn=>btn.addEventListener("click",()=>{const nav=btn.parentElement.querySelector(".nav-links");if(!nav)return;const open=nav.classList.toggle("show");btn.setAttribute("aria-expanded",String(open))}));
 $$(".nav-links a").forEach(a=>a.addEventListener("click",()=>{const nav=a.closest(".nav-links");nav?.classList.remove("show")}));
 const page=location.pathname.split("/").pop()||"index.html";$$(".nav-links a").forEach(a=>{if(a.getAttribute("href")===page)a.classList.add("active")});
 function wa(message){const number=String(cfg.whatsappNumber||"").replace(/\D/g,"");if(!number){alert("WhatsApp is not configured yet. We will add the business number before launch.");return}window.open("https://wa.me/"+number+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer")}
 $$("[data-wa]").forEach(el=>el.addEventListener("click",e=>{if(el.tagName==="A")e.preventDefault();wa(el.dataset.wa||"Hello, I would like to enquire.")}));
 const form=$("#enquiry-form");if(form)form.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(form);const msg=["Website enquiry — "+(cfg.businessName||"Parvathi LocalWeb Studio"),...["name","phone","email","business","service","message"].map(k=>k+": "+(d.get(k)||"Not provided"))].join("\n");wa(msg)});
 const paintForm=$("#paint-form");if(paintForm)paintForm.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(paintForm);const msg=["Painting enquiry — Parvathi Painting Contractor",...["name","phone","area","property","service","details"].map(k=>k+": "+(d.get(k)||"Not provided"))].join("\n");wa(msg)});
 const year=$("#year");if(year)year.textContent=new Date().getFullYear();
 window.PLW={wa,language:()=>lang};
})();