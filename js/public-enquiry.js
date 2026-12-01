(() => {
 "use strict";
 const cfg=window.PARVATHI_CONFIG||{};
 const copy={
  en:{saving:"Saving your enquiry securely…",saved:"Thank you — your enquiry has been saved. Please send the WhatsApp draft too so our team can reply.",failed:"Your WhatsApp draft is ready, but automatic CRM saving failed. Please send the WhatsApp message or contact us directly.",unavailable:"The online enquiry form is temporarily unavailable. Please send the WhatsApp message instead.",disclosure:"Submitting this form saves your enquiry to our customer workspace. WhatsApp opens separately and is not sent until you press Send.",privacy:"Read our Privacy notice."},
  kn:{saving:"ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗುತ್ತಿದೆ…",saved:"ಧನ್ಯವಾದಗಳು — ನಿಮ್ಮ ವಿಚಾರಣೆ ಉಳಿಸಲಾಗಿದೆ. ನಮ್ಮ ತಂಡ ಉತ್ತರಿಸಲು WhatsApp ಕರಡು ಸಂದೇಶವನ್ನೂ ಕಳುಹಿಸಿ.",failed:"WhatsApp ಕರಡು ಸಿದ್ಧವಾಗಿದೆ, ಆದರೆ CRMನಲ್ಲಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು WhatsApp ಸಂದೇಶ ಕಳುಹಿಸಿ ಅಥವಾ ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.",unavailable:"ಆನ್‌ಲೈನ್ ವಿಚಾರಣೆ ಫಾರ್ಮ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು WhatsApp ಸಂದೇಶ ಕಳುಹಿಸಿ.",disclosure:"ಈ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಿದಾಗ ನಿಮ್ಮ ವಿಚಾರಣೆ ನಮ್ಮ ಗ್ರಾಹಕ ವ್ಯವಸ್ಥೆಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ. WhatsApp ಪ್ರತ್ಯೇಕವಾಗಿ ತೆರೆಯುತ್ತದೆ; Send ಒತ್ತುವವರೆಗೆ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.",privacy:"ನಮ್ಮ ಗೌಪ್ಯತಾ ಸೂಚನೆ ಓದಿ."},
  hi:{saving:"आपकी पूछताछ सुरक्षित रूप से सेव हो रही है…",saved:"धन्यवाद — आपकी पूछताछ सेव हो गई है। हमारी टीम के जवाब के लिए WhatsApp ड्राफ़्ट भी भेजें।",failed:"WhatsApp ड्राफ़्ट तैयार है, लेकिन CRM में सेव नहीं हो पाया। कृपया WhatsApp संदेश भेजें या सीधे संपर्क करें।",unavailable:"ऑनलाइन पूछताछ फ़ॉर्म अभी उपलब्ध नहीं है। कृपया WhatsApp संदेश भेजें।",disclosure:"यह फ़ॉर्म जमा करने पर आपकी पूछताछ हमारे ग्राहक कार्यक्षेत्र में सेव होगी। WhatsApp अलग से खुलेगा; Send दबाने तक संदेश नहीं भेजा जाएगा।",privacy:"हमारी गोपनीयता सूचना पढ़ें।"}
 };
 const language=()=>window.PLW?.language?.()||"en";
 const text=(value)=>String(value??"").trim();
 const get=(form,key)=>text(new FormData(form).get(key));
 function labels(){
  return copy[language()]||copy.en;
 }
 function prepare(form){
  if(form.dataset.plwEnquiryPrepared==="true")return;
  const trap=document.createElement("div");
  trap.className="plw-honeypot";
  trap.setAttribute("aria-hidden","true");
  const label=document.createElement("label");
  label.textContent="Leave this field empty";
  const input=document.createElement("input");
  input.type="text";
  input.name="website";
  input.autocomplete="off";
  input.tabIndex=-1;
  input.setAttribute("aria-hidden","true");
  label.appendChild(input);
  trap.appendChild(label);
  form.appendChild(trap);
  const disclosure=document.createElement("p");
  disclosure.className="plw-enquiry-disclosure";
  disclosure.textContent=labels().disclosure+" ";
  const privacyLink=document.createElement("a");
  privacyLink.href="/privacy.html";
  privacyLink.textContent=labels().privacy;
  disclosure.appendChild(privacyLink);
  form.appendChild(disclosure);
  const status=document.createElement("p");
  status.className="plw-enquiry-status";
  status.setAttribute("role","status");
  status.setAttribute("aria-live","polite");
  status.textContent="";
  form.appendChild(status);
  form.dataset.plwEnquiryPrepared="true";
 }
 function payloadFor(form){
  const formData=new FormData(form);
  const read=(key)=>text(formData.get(key));
  if(form.id==="enquiry-form"){
   return {formType:"contact",name:read("name"),phone:read("phone"),email:read("email"),business:read("business"),service:read("service"),message:read("message"),website:read("website")};
  }
  if(form.id==="project-form"){
   return {formType:"project",name:read("name"),phone:read("phone"),email:read("email"),business:read("business"),businessType:read("business type"),package:read("package"),pages:read("pages"),budget:read("budget"),goal:read("goal"),details:read("details"),website:read("website")};
  }
  if(form.id==="demo-project-form"){
   return {formType:"demo",demoName:text(form.dataset.demoName)||"Portfolio website concept",name:read("name"),phone:read("phone"),business:read("business"),interest:read("interest"),details:read("details"),website:read("website")};
  }
  if(form.id==="paint-form"){
   return {formType:"painting-demo",demoName:"Parvathi Painting Contractor website concept",name:read("name"),phone:read("phone"),area:read("area"),property:read("property"),service:read("service"),details:read("details"),website:read("website")};
  }
  return null;
 }
 function whatsappMessage(form,payload){
  if(form.id==="enquiry-form"){
   return ["Website enquiry — "+(cfg.businessName||"Parvathi LocalWeb Studio"),"Name: "+(payload.name||"Not provided"),"Phone: "+(payload.phone||"Not provided"),"Email: "+(payload.email||"Not provided"),"Business: "+(payload.business||"Not provided"),"Service: "+(payload.service||"Not provided"),"Message: "+(payload.message||"Not provided")].join("\n");
  }
  if(form.id==="project-form"){
   return ["New website project enquiry — "+(cfg.businessName||"Parvathi LocalWeb Studio"),"Name: "+payload.name,"Phone / WhatsApp: "+payload.phone,"Email: "+(payload.email||"Not provided"),"Business name: "+payload.business,"Business type: "+payload.businessType,"Website package: "+payload.package,"Approximate page count: "+payload.pages,"Budget range: "+payload.budget,"Main website goal: "+payload.goal,"Project details: "+payload.details].join("\n");
  }
  if(form.id==="demo-project-form"){
   return ["I'm viewing the "+payload.demoName+" and would like to discuss a similar website for my business.","Name: "+payload.name,"Phone: "+payload.phone,"Business: "+(payload.business||"Not provided"),"Interested in: "+(payload.interest||"Not provided"),"Details: "+(payload.details||"Not provided")].join("\n");
  }
  return ["Painting enquiry — Parvathi Painting Contractor demo","Name: "+payload.name,"Phone: "+payload.phone,"Area / locality: "+(payload.area||"Not provided"),"Property type: "+(payload.property||"Not provided"),"Service: "+(payload.service||"Not provided"),"Details: "+(payload.details||"Not provided")].join("\n");
 }
 function openWhatsapp(message){
  if(typeof window.PLW?.wa==="function"){window.PLW.wa(message);return;}
  const phone=String(cfg.whatsappNumber||"").replace(/\D/g,"");
  if(phone)window.open("https://wa.me/"+phone+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
 }
 async function saveToCrm(form,payload){
  const status=form.querySelector(".plw-enquiry-status");
  const endpoint=String(cfg.supabaseUrl||"").replace(/\/+$/,"")+"/functions/v1/submit-public-enquiry";
  const key=String(cfg.supabasePublishableKey||"");
  if(!cfg.supabaseUrl||!key){status.textContent=labels().unavailable;return;}
  status.textContent=labels().saving;
  try{
   const response=await fetch(endpoint,{
    method:"POST",mode:"cors",
    headers:{"apikey":key,"Content-Type":"application/json"},
    body:JSON.stringify(payload)
   });
   let result={};
   try{result=await response.json();}catch(_error){}
   if(!response.ok||result.ok!==true)throw new Error("Public enquiry save failed.");
   status.textContent=labels().saved;
  }catch(_error){
   status.textContent=labels().failed;
  }
 }
 const supportedIds=new Set(["enquiry-form","project-form","demo-project-form","paint-form"]);
 supportedIds.forEach(id=>{const form=document.getElementById(id);if(form)prepare(form);});
 document.addEventListener("submit",event=>{
  const form=event.target;
  if(!(form instanceof HTMLFormElement)||!supportedIds.has(form.id))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if(!form.reportValidity())return;
  prepare(form);
  const payload=payloadFor(form);
  if(!payload)return;
  // Open WhatsApp immediately within the user's click, then save the CRM record.
  openWhatsapp(whatsappMessage(form,payload));
  void saveToCrm(form,payload);
 },true);
})();