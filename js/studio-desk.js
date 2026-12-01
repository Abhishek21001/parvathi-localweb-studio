(() => {
 "use strict";
 const $=(selector,root=document)=>root.querySelector(selector);
 const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
 const CFG=window.PARVATHI_CONFIG||{};
 const STORE_KEY="parvathi-localweb-studio.desk.v1";
 const STATUSES=["New","Contacted","Quote sent","Follow-up","Won","In progress","Completed","Lost"];
 const money=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
 const state=loadState();
 let toastTimer=null;

 function uid(){return "id-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8)}
 function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
 function fmt(value){return money.format(Number(value)||0)}
 function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
 function safeNumber(value){const n=Number(value);return Number.isFinite(n)&&n>0?n:0}
 function loadState(){
  try{
   const parsed=JSON.parse(localStorage.getItem(STORE_KEY)||"{}");
   return {version:1,leads:Array.isArray(parsed.leads)?parsed.leads:[],quotes:Array.isArray(parsed.quotes)?parsed.quotes:[]};
  }catch(_error){return {version:1,leads:[],quotes:[]}}
 }
 function persist(message){
  try{localStorage.setItem(STORE_KEY,JSON.stringify(state));renderAll();if(message)toast(message);return true}
  catch(_error){toast("Could not save. Export a backup and check browser storage space.");return false}
 }
 function toast(message){
  const node=$("#desk-toast");if(!node)return;
  node.textContent=message;node.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove("show"),2600);
 }
 function switchTab(name){
  $$(".desk-tab").forEach(btn=>btn.classList.toggle("active",btn.dataset.tab===name));
  $$(".desk-panel").forEach(panel=>panel.classList.toggle("active",panel.id==="panel-"+name));
  if(name==="quotes"){populateLeadOptions();updateQuotePreview()}
  if(name==="projects")renderProjects();
  window.scrollTo({top:0,behavior:"smooth"});
 }
 function renderAll(){renderMetrics();renderPipeline();renderRecent();renderLeads();renderQuoteHistory();renderProjects();$("#lead-tab-count").textContent=state.leads.length;$("#quote-tab-count").textContent=state.quotes.length}
 function renderMetrics(){
  $("#metric-leads").textContent=state.leads.length;
  const due=state.leads.filter(l=>!["Won","In progress","Completed","Lost"].includes(l.status)&&l.followUp&&l.followUp<=today()).length;
  $("#metric-followup").textContent=due;
  $("#metric-quotes").textContent=state.quotes.length;
  $("#metric-projects").textContent=state.leads.filter(l=>["Won","In progress"].includes(l.status)).length;
 }
 function renderPipeline(){
  const root=$("#pipeline-list");const max=Math.max(1,state.leads.length);
  root.innerHTML=STATUSES.map(status=>{
   const count=state.leads.filter(l=>l.status===status).length;
   return '<div class="pipeline-row"><span>'+escapeHtml(status)+'</span><div class="pipeline-track"><i style="width:'+Math.round(count/max*100)+'%"></i></div><b>'+count+'</b></div>';
  }).join("");
 }
 function renderRecent(){
  const root=$("#recent-leads");const rows=[...state.leads].sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||"")).slice(0,5);
  if(!rows.length){root.innerHTML='<p class="desk-empty">No enquiries yet. Add your first one.</p>';return}
  root.innerHTML=rows.map(l=>'<div class="recent-lead"><div><strong>'+escapeHtml(l.name)+'</strong><small>'+escapeHtml(l.business||l.service||"Website enquiry")+'</small></div><span class="status-badge">'+escapeHtml(l.status)+'</span></div>').join("");
 }
 function renderLeads(){
  const root=$("#leads-table");if(!root)return;
  const q=($("#lead-search").value||"").trim().toLowerCase();const filter=$("#lead-filter").value;
  const rows=[...state.leads].filter(l=>{
   const hay=[l.name,l.phone,l.email,l.business,l.service,l.notes].join(" ").toLowerCase();
   return (!q||hay.includes(q))&&(!filter||l.status===filter);
  }).sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||""));
  $("#lead-list-count").textContent=rows.length+" record"+(rows.length===1?"":"s");
  if(!rows.length){root.innerHTML='<tr><td colspan="5" class="desk-empty-cell">No matching enquiries. Add a new one or adjust your filters.</td></tr>';return}
  root.innerHTML=rows.map(l=>{
   const statusOptions=STATUSES.map(s=>'<option'+(l.status===s?' selected':'')+'>'+escapeHtml(s)+'</option>').join("");
   return '<tr data-lead-row="'+escapeHtml(l.id)+'"><td><span class="lead-name">'+escapeHtml(l.name)+'</span><span class="lead-sub">'+escapeHtml(l.business||l.phone)+'</span></td><td>'+escapeHtml(l.service||"—")+'<span class="lead-sub">'+(l.value?fmt(l.value):"Value not set")+'</span></td><td><select class="status-select" data-lead-status="'+escapeHtml(l.id)+'" aria-label="Status for '+escapeHtml(l.name)+'">'+statusOptions+'</select></td><td>'+escapeHtml(l.followUp||"—")+'</td><td><button class="table-action" data-action="edit" data-id="'+escapeHtml(l.id)+'">Edit</button><button class="table-action" data-action="quote" data-id="'+escapeHtml(l.id)+'">Quote</button><button class="table-action danger" data-action="delete" data-id="'+escapeHtml(l.id)+'">Delete</button></td></tr>';
  }).join("");
 }
 function renderProjects(){
  const root=$("#projects-list");if(!root)return;
  const projects=state.leads.filter(l=>["Won","In progress","Completed"].includes(l.status)).sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||""));
  $("#project-list-count").textContent=projects.length+" project"+(projects.length===1?"":"s");
  if(!projects.length){root.innerHTML='<p class="desk-empty">No projects yet. Mark an enquiry as Won or In progress to track it here.</p>';return}
  root.innerHTML=projects.map(l=>'<article class="project-card"><strong>'+escapeHtml(l.business||l.name)+'</strong><p>'+escapeHtml(l.service||"Website project")+' · '+escapeHtml(l.name)+'</p><select data-project-status="'+escapeHtml(l.id)+'" aria-label="Project status"><option'+(l.status==="Won"?" selected":"")+'>Won</option><option'+(l.status==="In progress"?" selected":"")+'>In progress</option><option'+(l.status==="Completed"?" selected":"")+'>Completed</option></select><p style="margin-top:8px">'+escapeHtml(l.phone||"")+'</p></article>').join("");
 }
 function resetLead(){
  $("#lead-form").reset();$("#lead-id").value="";$("#lead-status").value="New";$("#lead-form-title").textContent="Add an enquiry";$("#lead-feedback").textContent="";
 }
 function fillLead(lead){
  const form=$("#lead-form");if(!lead)return;
  $("#lead-id").value=lead.id;
  ["name","phone","email","business","source","service","status","followUp","notes"].forEach(key=>{if(form.elements[key])form.elements[key].value=lead[key]||""});
  form.querySelector('[name="value"]').value=lead.value??"";
  $("#lead-form-title").textContent="Edit enquiry";
  switchTab("leads");$("#lead-editor").scrollIntoView({behavior:"smooth",block:"start"});
 }
 function saveLead(event){
  event.preventDefault();const form=$("#lead-form");if(!form.reportValidity())return;
  const data=new FormData(form);const id=$("#lead-id").value||uid();const previous=state.leads.find(l=>l.id===id);
  const lead={id,name:String(data.get("name")||"").trim(),phone:String(data.get("phone")||"").trim(),email:String(data.get("email")||"").trim(),business:String(data.get("business")||"").trim(),source:data.get("source"),service:data.get("service"),value:safeNumber(data.get("value")),status:data.get("status")||"New",followUp:data.get("followUp")||"",notes:String(data.get("notes")||"").trim(),createdAt:previous?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
  if(previous){state.leads=state.leads.map(l=>l.id===id?lead:l)}else state.leads.unshift(lead);
  if(persist(previous?"Enquiry updated.":"Enquiry saved.")){resetLead();renderLeads()}
 }
 function populateLeadOptions(selectedId){
  const select=$("#quote-lead");const old=selectedId||select.value;
  select.innerHTML='<option value="">Select an enquiry</option>'+state.leads.map(l=>'<option value="'+escapeHtml(l.id)+'">'+escapeHtml(l.name+(l.business?" · "+l.business:"")+" · "+l.phone)+'</option>').join("");
  if(state.leads.some(l=>l.id===old))select.value=old;
 }
 function addQuoteItem(item={description:"Website design and development",quantity:1,price:0}){
  const row=document.createElement("div");row.className="quote-item-row";
  row.innerHTML='<input data-item-description maxlength="140" placeholder="Description" aria-label="Item description"><input data-item-quantity type="number" min="1" step="1" value="1" aria-label="Quantity"><input data-item-price type="number" min="0" step="1" value="0" placeholder="₹ amount" aria-label="Unit price"><button class="quote-item-remove" type="button" aria-label="Remove line">×</button>';
  row.querySelector("[data-item-description]").value=item.description||"";
  row.querySelector("[data-item-quantity]").value=item.quantity||1;
  row.querySelector("[data-item-price]").value=item.price||0;
  $("#quote-items").appendChild(row);updateQuotePreview();
 }
 function getQuoteDraft(){
  const form=$("#quote-form");const data=new FormData(form);
  const lead=state.leads.find(l=>l.id===data.get("leadId"));
  const items=$$(".quote-item-row",$("#quote-items")).map(row=>({
   description:row.querySelector("[data-item-description]").value.trim(),
   quantity:Math.max(1,Math.floor(Number(row.querySelector("[data-item-quantity]").value)||1)),
   price:safeNumber(row.querySelector("[data-item-price]").value)
  })).filter(item=>item.description);
  const subtotal=items.reduce((sum,item)=>sum+item.quantity*item.price,0);
  const discount=Math.min(subtotal,safeNumber(data.get("discount")));
  const taxRate=Math.min(100,safeNumber(data.get("tax")));
  const tax=Math.max(0,(subtotal-discount)*taxRate/100);
  return {lead,leadId:data.get("leadId"),package:data.get("package"),date:data.get("date"),validUntil:data.get("validUntil"),items,subtotal,discount,taxRate,tax,total:subtotal-discount+tax,terms:String(data.get("terms")||"").trim()};
 }
 function quoteMarkup(q,number){
  if(!q.lead)return '<div class="quote-preview-empty">Select an enquiry and add at least one item to preview a quote.</div>';
  const phone=escapeHtml(q.lead.phone||"");
  const rows=q.items.map(item=>'<tr><td>'+escapeHtml(item.description)+'</td><td>'+item.quantity+'</td><td>'+fmt(item.price)+'</td><td>'+fmt(item.price*item.quantity)+'</td></tr>').join("");
  return '<div class="quote-head"><div><strong>PARVATHI LOCALWEB STUDIO</strong><small>'+escapeHtml(CFG.email||"")+'</small><small>'+escapeHtml(CFG.city||"Bengaluru, Karnataka")+'</small></div><div class="quote-number"><b>QUOTATION</b><small>'+escapeHtml(number||"Draft quote")+'</small><small>Date: '+escapeHtml(q.date||today())+'</small><small>Valid until: '+escapeHtml(q.validUntil||"As agreed")+'</small></div></div>'+
   '<div class="quote-client"><div><span>Prepared for</span><strong>'+escapeHtml(q.lead.name)+'</strong><span>'+escapeHtml(q.lead.business||"")+'</span><span>'+phone+'</span><span>'+escapeHtml(q.lead.email||"")+'</span></div><div><span>Website package</span><strong>'+escapeHtml(q.package||"Custom project")+'</strong></div></div>'+
   '<table class="quote-preview-table"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>'+rows+'</tbody></table>'+
   '<div class="quote-sums"><div><span>Subtotal</span><strong>'+fmt(q.subtotal)+'</strong></div><div><span>Discount</span><strong>− '+fmt(q.discount)+'</strong></div><div><span>Tax ('+q.taxRate+'%)</span><strong>'+fmt(q.tax)+'</strong></div><div class="grand"><span>Grand total</span><strong>'+fmt(q.total)+'</strong></div></div>'+
   '<div class="quote-terms"><strong>Scope and terms</strong><br>'+escapeHtml(q.terms||"As agreed in writing.")+'</div>';
 }
 function updateQuotePreview(){
  if(!$("#quote-form"))return;const q=getQuoteDraft();$("#quote-total").textContent=fmt(q.total);
  $("#quote-preview").innerHTML=quoteMarkup(q,$("#quote-id").dataset.number||"Draft quote");
 }
 function resetQuote(){
  $("#quote-form").reset();$("#quote-id").value="";$("#quote-id").dataset.number="";
  $("#quote-date").value=today();const valid=new Date();valid.setDate(valid.getDate()+14);$("#quote-valid").value=[valid.getFullYear(),String(valid.getMonth()+1).padStart(2,"0"),String(valid.getDate()).padStart(2,"0")].join("-");
  $("#quote-items").innerHTML="";addQuoteItem();$("#quote-feedback").textContent="";
  updateQuotePreview();
 }
 function openQuoteForLead(leadId){
  const lead=state.leads.find(l=>l.id===leadId);if(!lead)return;
  resetQuote();populateLeadOptions(leadId);
  $("#quote-lead").value=leadId;
  const row=$("#quote-items").firstElementChild;
  row.querySelector("[data-item-description]").value=lead.service||"Website design and development";
  row.querySelector("[data-item-price]").value=lead.value||0;
  switchTab("quotes");updateQuotePreview();
 }
 function makeQuoteNumber(){const year=new Date().getFullYear();const count=state.quotes.filter(q=>String(q.number||"").includes(String(year))).length+1;return "PLW-"+year+"-"+String(count).padStart(3,"0")}
 function saveQuote(event){
  event.preventDefault();const form=$("#quote-form");if(!form.reportValidity())return;
  const draft=getQuoteDraft();if(!draft.lead){toast("Select a customer enquiry first.");return}if(!draft.items.length){toast("Add at least one quote line.");return}
  let id=$("#quote-id").value;const old=state.quotes.find(q=>q.id===id);
  const quote={...draft,lead:{id:draft.lead.id,name:draft.lead.name,phone:draft.lead.phone,email:draft.lead.email,business:draft.lead.business},id:id||uid(),number:old?.number||makeQuoteNumber(),createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
  if(old)state.quotes=state.quotes.map(q=>q.id===id?quote:q);else state.quotes.unshift(quote);
  if(persist("Quotation saved.")){$("#quote-id").value=quote.id;$("#quote-id").dataset.number=quote.number;updateQuotePreview();$("#quote-feedback").textContent=quote.number+" saved"}
 }
 function renderQuoteHistory(){
  const root=$("#quotes-list");if(!root)return;$("#quote-list-count").textContent=state.quotes.length+" quote"+(state.quotes.length===1?"":"s");
  if(!state.quotes.length){root.innerHTML='<p class="desk-empty">Saved quotes will appear here.</p>';return}
  root.innerHTML=[...state.quotes].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).map(q=>'<div class="saved-quote"><div><strong>'+escapeHtml(q.number)+' · '+escapeHtml(q.lead?.name||"Customer")+'</strong><small>'+fmt(q.total)+' · '+escapeHtml(q.date||"")+'</small></div><div class="saved-quote-actions"><button type="button" data-quote-load="'+escapeHtml(q.id)+'">Load</button></div></div>').join("");
 }
 function loadQuote(id){
  const q=state.quotes.find(item=>item.id===id);if(!q)return;
  $("#quote-form").reset();$("#quote-id").value=q.id;$("#quote-id").dataset.number=q.number;
  populateLeadOptions(q.leadId);$("#quote-lead").value=q.leadId;
  $("#quote-package").value=q.package||"Custom project";$("#quote-date").value=q.date||today();$("#quote-valid").value=q.validUntil||"";
  $("#quote-discount").value=q.discount||0;$("#quote-tax").value=q.taxRate||0;$("#quote-terms").value=q.terms||"";
  $("#quote-items").innerHTML="";q.items.forEach(item=>addQuoteItem(item));
  switchTab("quotes");updateQuotePreview();
 }
 function printQuote(){
  const q=getQuoteDraft();if(!q.lead||!q.items.length){toast("Select a customer and add at least one item first.");return}
  const number=$("#quote-id").dataset.number||"Draft quotation";
  const rows=q.items.map(i=>'<tr><td>'+escapeHtml(i.description)+'</td><td>'+i.quantity+'</td><td>'+fmt(i.price)+'</td><td>'+fmt(i.price*i.quantity)+'</td></tr>').join("");
  $("#quote-print-sheet").innerHTML='<div class="quote-head"><div><strong>PARVATHI LOCALWEB STUDIO</strong><p>'+escapeHtml(CFG.email||"")+'<br>'+escapeHtml(CFG.city||"Bengaluru, Karnataka")+'</p></div><div><strong>QUOTATION</strong><p>'+escapeHtml(number)+'<br>Date: '+escapeHtml(q.date||today())+'<br>Valid until: '+escapeHtml(q.validUntil||"As agreed")+'</p></div></div><p><b>Prepared for:</b> '+escapeHtml(q.lead.name)+' · '+escapeHtml(q.lead.business||"")+'<br>'+escapeHtml(q.lead.phone||"")+' · '+escapeHtml(q.lead.email||"")+'</p><table><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>'+rows+'</tbody></table><div class="quote-print-total"><div><span>Subtotal</span><b>'+fmt(q.subtotal)+'</b></div><div><span>Discount</span><b>'+fmt(q.discount)+'</b></div><div><span>Tax ('+q.taxRate+'%)</span><b>'+fmt(q.tax)+'</b></div><div class="grand"><span>Grand total</span><b>'+fmt(q.total)+'</b></div></div><div class="quote-print-terms"><b>Scope and terms</b><br>'+escapeHtml(q.terms||"As agreed in writing.")+'</div><div class="quote-print-footer">Thank you for considering Parvathi LocalWeb Studio. This estimate is subject to the final written scope and approval.</div>';
  window.print();
 }
 function quoteSummary(){
  const q=getQuoteDraft();if(!q.lead||!q.items.length)return "";
  const num=$("#quote-id").dataset.number||"Draft";
  return ["Quotation from Parvathi LocalWeb Studio",num,"Prepared for: "+q.lead.name+(q.lead.business?" ("+q.lead.business+")":""),"Package: "+q.package,...q.items.map(i=>i.description+" × "+i.quantity+" — "+fmt(i.price*i.quantity)),"Subtotal: "+fmt(q.subtotal),"Discount: "+fmt(q.discount),"Tax: "+fmt(q.tax),"Total: "+fmt(q.total),"This is a quote summary. A PDF copy can be attached separately."].join("\n");
 }
 function openWhatsAppQuote(){
  const q=getQuoteDraft();
  const text=quoteSummary();
  if(!text||!q.lead){toast("Select a customer and add a quote item first.");return}
  let customerPhone=String(q.lead.phone||"").replace(/\D/g,"");
  if(customerPhone.length===10)customerPhone="91"+customerPhone;
  if(customerPhone.length<11||customerPhone.length>15){toast("Add the customer's full phone number, including country code, to this enquiry first.");return}
  const url="https://wa.me/"+customerPhone+"?text="+encodeURIComponent("Hello "+q.lead.name+",\n\n"+text);
  window.open(url,"_blank","noopener,noreferrer");
 }
 function copyQuote(){
  const text=quoteSummary();if(!text){toast("Prepare a quote first.");return}
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>toast("Quote summary copied.")).catch(()=>toast("Copy was blocked by your browser."));
  else toast("Clipboard is unavailable in this browser.");
 }
 function exportBackup(){
  const payload={app:"Parvathi LocalWeb Studio · Studio Desk",version:1,exportedAt:new Date().toISOString(),leads:state.leads,quotes:state.quotes};
  downloadFile("parvathi-studio-desk-backup-"+today()+".json",JSON.stringify(payload,null,2),"application/json");
  toast("Backup exported. Keep the file somewhere safe.");
 }
 function downloadFile(name,content,type){
  const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 function importBackup(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
   try{
    const parsed=JSON.parse(String(reader.result||""));
    if(!parsed||!Array.isArray(parsed.leads)||!Array.isArray(parsed.quotes))throw new Error("This file is not a Studio Desk backup.");
    if(!confirm("Import "+parsed.leads.length+" enquiries and "+parsed.quotes.length+" quotes? This replaces the records currently in this browser."))return;
    state.leads=parsed.leads;state.quotes=parsed.quotes;
    persist("Backup imported.");
   }catch(error){toast(error.message||"Could not read that backup file.")}
   $("#import-backup").value="";
  };
  reader.onerror=()=>toast("Could not read the selected file.");
  reader.readAsText(file);
 }
 function clearData(){
  if(!confirm("Delete all Studio Desk enquiries and quotes stored in this browser? Export a backup first if you may need these records."))return;
  state.leads=[];state.quotes=[];localStorage.removeItem(STORE_KEY);resetLead();resetQuote();renderAll();toast("Local workspace cleared.");
 }
 function init(){
  $("#today-label").textContent=new Intl.DateTimeFormat("en-IN",{dateStyle:"full"}).format(new Date());
  $$(".desk-tab").forEach(btn=>btn.addEventListener("click",()=>switchTab(btn.dataset.tab)));
  $$("[data-open-tab]").forEach(btn=>btn.addEventListener("click",()=>switchTab(btn.dataset.openTab)));
  $("#lead-form").addEventListener("submit",saveLead);
  $("#reset-lead").addEventListener("click",resetLead);
  $("#new-lead").addEventListener("click",()=>{resetLead();switchTab("leads");$("#lead-editor").scrollIntoView({behavior:"smooth"})});
  $("#leads-table")?.addEventListener("click",event=>{
   const button=event.target.closest("[data-action]");if(!button)return;
   const lead=state.leads.find(l=>l.id===button.dataset.id);if(!lead)return;
   if(button.dataset.action==="edit")fillLead(lead);
   if(button.dataset.action==="quote")openQuoteForLead(lead.id);
   if(button.dataset.action==="delete"&&confirm("Delete the enquiry for "+lead.name+"?")){state.leads=state.leads.filter(l=>l.id!==lead.id);persist("Enquiry deleted.")}
  });
  $("#leads-table")?.addEventListener("change",event=>{
   const select=event.target.closest("[data-lead-status]");if(!select)return;
   const lead=state.leads.find(l=>l.id===select.dataset.leadStatus);if(!lead)return;
   lead.status=select.value;lead.updatedAt=new Date().toISOString();persist("Status updated.");
  });
  $("#projects-list")?.addEventListener("change",event=>{
   const select=event.target.closest("[data-project-status]");if(!select)return;
   const lead=state.leads.find(l=>l.id===select.dataset.projectStatus);if(!lead)return;
   lead.status=select.value;lead.updatedAt=new Date().toISOString();persist("Project status updated.");
  });
  $("#lead-search").addEventListener("input",renderLeads);$("#lead-filter").addEventListener("change",renderLeads);
  $("#quote-form").addEventListener("submit",saveQuote);
  $("#new-quote").addEventListener("click",()=>{resetQuote();populateLeadOptions()});
  $("#add-quote-item").addEventListener("click",()=>addQuoteItem({description:"",quantity:1,price:0}));
  $("#quote-items").addEventListener("click",event=>{
   if(event.target.closest(".quote-item-remove")){event.target.closest(".quote-item-row").remove();updateQuotePreview()}
  });
  $("#quote-form").addEventListener("input",updateQuotePreview);
  $("#quote-form").addEventListener("change",updateQuotePreview);
  $("#quotes-list").addEventListener("click",event=>{
   const button=event.target.closest("[data-quote-load]");if(button)loadQuote(button.dataset.quoteLoad);
  });
  $("#quote-lead").addEventListener("change",updateQuotePreview);
  $("#print-quote").addEventListener("click",printQuote);
  $("#copy-quote").addEventListener("click",copyQuote);
  $("#whatsapp-quote").addEventListener("click",openWhatsAppQuote);
  $("#export-backup").addEventListener("click",exportBackup);
  $("#import-backup").addEventListener("change",event=>importBackup(event.target.files?.[0]));
  $("#clear-data").addEventListener("click",clearData);
  resetLead();populateLeadOptions();resetQuote();renderAll();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();