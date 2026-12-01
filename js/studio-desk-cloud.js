(() => {
 "use strict";
 const $=(selector,root=document)=>root.querySelector(selector);
 const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
 const CFG=window.PARVATHI_CONFIG||{};
 const STORE_KEY="parvathi-localweb-studio.desk.v1";
 const MIGRATED_KEY="parvathi-localweb-studio.desk.v1.migrated";
 const STATUSES=["New","Contacted","Quote sent","Follow-up","Won","In progress","Completed","Lost"];
 const money=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
 let client=null;
 let currentUser=null;
 let leads=[];
 let quotes=[];
 let toastTimer=null;
 let quoteLeadSnapshot=null;
 let workspaceEventsBound=false;
 let activeUserId="";

 function today(){
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
 }
 function fmt(value){return money.format(Number(value)||0)}
 function uid(){return "id-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8)}
 function safeNumber(value){const n=Number(value);return Number.isFinite(n)&&n>0?n:0}
 function escapeHtml(value){
  return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 }
 function showAuthMode(mode,message){
  $("#desk-auth").hidden=false;
  $("#studio-desk-app").hidden=true;
  $("#desk-setup-panel").hidden=mode!=="setup";
  $("#desk-login-panel").hidden=mode!=="login";
  $("#desk-loading-panel").hidden=mode!=="loading";
  $("#desk-signout").hidden=true;
  $("#desk-user-email").hidden=true;
  if(message)$("#desk-loading-message").textContent=message;
 }
 function showApp(){
  $("#desk-auth").hidden=true;
  $("#studio-desk-app").hidden=false;
  $("#desk-signout").hidden=false;
  $("#desk-user-email").hidden=false;
  $("#desk-user-email").textContent=currentUser?.email||"Signed in";
  checkLocalMigration();
 }
 function toast(message){
  const node=$("#desk-toast");
  if(!node)return;
  node.textContent=message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>node.classList.remove("show"),3200);
 }
 function friendlyError(error){
  const message=String(error?.message||error||"Something went wrong.");
  if(/Invalid login credentials/i.test(message))return "Email or password is incorrect.";
  if(/Failed to fetch|NetworkError|fetch/i.test(message))return "Could not reach Supabase. Check your project URL, internet connection and API settings.";
  if(/relation .* does not exist|Could not find the table/i.test(message))return "The CRM tables are missing. Run supabase/schema.sql in the Supabase SQL Editor.";
  if(/row-level security|permission denied/i.test(message))return "Database access was blocked. Check that the Studio Desk SQL policies were installed and you signed in with the correct account.";
  return message;
 }
 function mapLead(row){
  return {
   id:row.id,name:row.name,phone:row.phone,email:row.email||"",business:row.business||"",
   source:row.source||"WhatsApp",service:row.service||"Business website",value:Number(row.project_value)||0,
   status:row.status||"New",followUp:row.follow_up||"",notes:row.notes||"",
   createdAt:row.created_at,updatedAt:row.updated_at
  };
 }
 function mapQuote(row){
  return {
   id:row.id,leadId:row.lead_id,number:row.quote_number,
   lead:{id:row.lead_id,name:row.customer_name,phone:row.customer_phone||"",email:row.customer_email||"",business:row.customer_business||""},
   package:row.package_name||"Custom project",date:row.quote_date,validUntil:row.valid_until||"",
   items:Array.isArray(row.items)?row.items:[],subtotal:Number(row.subtotal)||0,discount:Number(row.discount)||0,
   taxRate:Number(row.tax_rate)||0,tax:Number(row.tax_amount)||0,total:Number(row.total)||0,
   terms:row.terms||"",createdAt:row.created_at,updatedAt:row.updated_at
  };
 }
 async function loadData(){
  const [leadResult,quoteResult]=await Promise.all([
   client.from("studio_leads").select("*").order("created_at",{ascending:false}),
   client.from("studio_quotes").select("*").order("created_at",{ascending:false})
  ]);
  if(leadResult.error)throw leadResult.error;
  if(quoteResult.error)throw quoteResult.error;
  leads=(leadResult.data||[]).map(mapLead);
  quotes=(quoteResult.data||[]).map(mapQuote);
  renderAll();
 }
 function switchTab(name){
  $$(".desk-tab").forEach(btn=>btn.classList.toggle("active",btn.dataset.tab===name));
  $$(".desk-panel").forEach(panel=>panel.classList.toggle("active",panel.id==="panel-"+name));
  if(name==="quotes"){populateLeadOptions();updateQuotePreview()}
  if(name==="projects")renderProjects();
  window.scrollTo({top:0,behavior:"smooth"});
 }
 function renderAll(){
  renderMetrics();renderPipeline();renderRecent();renderLeads();renderQuoteHistory();renderProjects();
  $("#lead-tab-count").textContent=leads.length;
  $("#quote-tab-count").textContent=quotes.length;
 }
 function renderMetrics(){
  $("#metric-leads").textContent=leads.length;
  const due=leads.filter(l=>!["Won","In progress","Completed","Lost"].includes(l.status)&&l.followUp&&l.followUp<=today()).length;
  $("#metric-followup").textContent=due;
  $("#metric-quotes").textContent=quotes.length;
  $("#metric-projects").textContent=leads.filter(l=>["Won","In progress"].includes(l.status)).length;
 }
 function renderPipeline(){
  const root=$("#pipeline-list"),max=Math.max(1,leads.length);
  root.innerHTML=STATUSES.map(status=>{
   const count=leads.filter(l=>l.status===status).length;
   return '<div class="pipeline-row"><span>'+escapeHtml(status)+'</span><div class="pipeline-track"><i style="width:'+Math.round(count/max*100)+'%"></i></div><b>'+count+'</b></div>';
  }).join("");
 }
 function renderRecent(){
  const root=$("#recent-leads");
  const rows=[...leads].sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||"")).slice(0,5);
  if(!rows.length){root.innerHTML='<p class="desk-empty">No enquiries yet. Add your first one.</p>';return}
  root.innerHTML=rows.map(l=>'<div class="recent-lead"><div><strong>'+escapeHtml(l.name)+'</strong><small>'+escapeHtml(l.business||l.service||"Website enquiry")+'</small></div><span class="status-badge">'+escapeHtml(l.status)+'</span></div>').join("");
 }
 function renderLeads(){
  const root=$("#leads-table");if(!root)return;
  const q=($("#lead-search").value||"").trim().toLowerCase();
  const filter=$("#lead-filter").value;
  const rows=[...leads].filter(l=>{
   const hay=[l.name,l.phone,l.email,l.business,l.service,l.notes].join(" ").toLowerCase();
   return (!q||hay.includes(q))&&(!filter||l.status===filter);
  }).sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||""));
  $("#lead-list-count").textContent=rows.length+" record"+(rows.length===1?"":"s");
  if(!rows.length){root.innerHTML='<tr><td colspan="5" class="desk-empty-cell">No matching enquiries. Add a new one or adjust your filters.</td></tr>';return}
  root.innerHTML=rows.map(l=>{
   const options=STATUSES.map(s=>'<option'+(l.status===s?' selected':'')+'>'+escapeHtml(s)+'</option>').join("");
   return '<tr><td><span class="lead-name">'+escapeHtml(l.name)+'</span><span class="lead-sub">'+escapeHtml(l.business||l.phone)+'</span></td><td>'+escapeHtml(l.service||"—")+'<span class="lead-sub">'+(l.value?fmt(l.value):"Value not set")+'</span></td><td><select class="status-select" data-lead-status="'+escapeHtml(l.id)+'" aria-label="Status for '+escapeHtml(l.name)+'">'+options+'</select></td><td>'+escapeHtml(l.followUp||"—")+'</td><td><button class="table-action" data-action="edit" data-id="'+escapeHtml(l.id)+'">Edit</button><button class="table-action" data-action="quote" data-id="'+escapeHtml(l.id)+'">Quote</button><button class="table-action danger" data-action="delete" data-id="'+escapeHtml(l.id)+'">Delete</button></td></tr>';
  }).join("");
 }
 function renderProjects(){
  const root=$("#projects-list");
  const projects=leads.filter(l=>["Won","In progress","Completed"].includes(l.status)).sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||""));
  $("#project-list-count").textContent=projects.length+" project"+(projects.length===1?"":"s");
  if(!projects.length){root.innerHTML='<p class="desk-empty">No projects yet. Mark an enquiry as Won or In progress to track it here.</p>';return}
  root.innerHTML=projects.map(l=>'<article class="project-card"><strong>'+escapeHtml(l.business||l.name)+'</strong><p>'+escapeHtml(l.service||"Website project")+' · '+escapeHtml(l.name)+'</p><select data-project-status="'+escapeHtml(l.id)+'" aria-label="Project status"><option'+(l.status==="Won"?" selected":"")+'>Won</option><option'+(l.status==="In progress"?" selected":"")+'>In progress</option><option'+(l.status==="Completed"?" selected":"")+'>Completed</option></select><p style="margin-top:8px">'+escapeHtml(l.phone||"")+'</p></article>').join("");
 }
 function resetLead(){
  $("#lead-form").reset();$("#lead-id").value="";$("#lead-status").value="New";
  $("#lead-form-title").textContent="Add an enquiry";$("#lead-feedback").textContent="";
 }
 function fillLead(lead){
  if(!lead)return;
  const form=$("#lead-form");
  $("#lead-id").value=lead.id;
  ["name","phone","email","business","source","service","status","followUp","notes"].forEach(key=>{
   if(form.elements[key])form.elements[key].value=lead[key]||"";
  });
  form.querySelector('[name="value"]').value=lead.value??"";
  $("#lead-form-title").textContent="Edit enquiry";
  switchTab("leads");$("#lead-editor").scrollIntoView({behavior:"smooth",block:"start"});
 }
 async function saveLead(event){
  event.preventDefault();
  const form=$("#lead-form");
  if(!form.reportValidity())return;
  const data=new FormData(form),id=$("#lead-id").value;
  const payload={
   name:String(data.get("name")||"").trim(),phone:String(data.get("phone")||"").trim(),
   email:String(data.get("email")||"").trim(),business:String(data.get("business")||"").trim(),
   source:data.get("source"),service:data.get("service"),project_value:safeNumber(data.get("value")),
   status:data.get("status")||"New",follow_up:data.get("followUp")||null,
   notes:String(data.get("notes")||"").trim(),updated_at:new Date().toISOString()
  };
  $("#save-lead").disabled=true;
  try{
   const result=id
    ? await client.from("studio_leads").update(payload).eq("id",id).select().single()
    : await client.from("studio_leads").insert(payload).select().single();
   if(result.error)throw result.error;
   await loadData();resetLead();toast(id?"Enquiry updated in cloud.":"Enquiry saved to cloud.");
  }catch(error){$("#lead-feedback").textContent=friendlyError(error)}
  finally{$("#save-lead").disabled=false}
 }
 function populateLeadOptions(selectedId){
  const select=$("#quote-lead"),old=selectedId||select.value;
  select.innerHTML='<option value="">Select an enquiry</option>'+leads.map(l=>'<option value="'+escapeHtml(l.id)+'">'+escapeHtml(l.name+(l.business?" · "+l.business:"")+" · "+l.phone)+'</option>').join("");
  if(leads.some(l=>l.id===old))select.value=old;
 }
 function addQuoteItem(item={description:"Website design and development",quantity:1,price:0}){
  const row=document.createElement("div");row.className="quote-item-row";
  row.innerHTML='<input data-item-description maxlength="140" placeholder="Description" aria-label="Item description"><input data-item-quantity type="number" min="1" step="1" value="1" aria-label="Quantity"><input data-item-price type="number" min="0" step="1" value="0" placeholder="₹ amount" aria-label="Unit price"><button class="quote-item-remove" type="button" aria-label="Remove line">×</button>';
  row.querySelector("[data-item-description]").value=item.description||"";
  row.querySelector("[data-item-quantity]").value=item.quantity||1;
  row.querySelector("[data-item-price]").value=item.price||0;
  $("#quote-items").appendChild(row);updateQuotePreview();
 }
 function selectedQuoteLead(){
  const id=$("#quote-lead").value;
  return leads.find(l=>l.id===id)||quoteLeadSnapshot||null;
 }
 function getQuoteDraft(){
  const data=new FormData($("#quote-form"));
  const lead=selectedQuoteLead();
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
  const rows=q.items.map(item=>'<tr><td>'+escapeHtml(item.description)+'</td><td>'+item.quantity+'</td><td>'+fmt(item.price)+'</td><td>'+fmt(item.price*item.quantity)+'</td></tr>').join("");
  return '<div class="quote-head"><div><strong>PARVATHI LOCALWEB STUDIO</strong><small>'+escapeHtml(CFG.email||"")+'</small><small>'+escapeHtml(CFG.city||"Bengaluru, Karnataka")+'</small></div><div class="quote-number"><b>QUOTATION</b><small>'+escapeHtml(number||"Draft quote")+'</small><small>Date: '+escapeHtml(q.date||today())+'</small><small>Valid until: '+escapeHtml(q.validUntil||"As agreed")+'</small></div></div>'+
   '<div class="quote-client"><div><span>Prepared for</span><strong>'+escapeHtml(q.lead.name)+'</strong><span>'+escapeHtml(q.lead.business||"")+'</span><span>'+escapeHtml(q.lead.phone||"")+'</span><span>'+escapeHtml(q.lead.email||"")+'</span></div><div><span>Website package</span><strong>'+escapeHtml(q.package||"Custom project")+'</strong></div></div>'+
   '<table class="quote-preview-table"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>'+rows+'</tbody></table>'+
   '<div class="quote-sums"><div><span>Subtotal</span><strong>'+fmt(q.subtotal)+'</strong></div><div><span>Discount</span><strong>− '+fmt(q.discount)+'</strong></div><div><span>Tax ('+q.taxRate+'%)</span><strong>'+fmt(q.tax)+'</strong></div><div class="grand"><span>Grand total</span><strong>'+fmt(q.total)+'</strong></div></div>'+
   '<div class="quote-terms"><strong>Scope and terms</strong><br>'+escapeHtml(q.terms||"As agreed in writing.")+'</div>';
 }
 function updateQuotePreview(){
  if(!$("#quote-form"))return;
  const q=getQuoteDraft();$("#quote-total").textContent=fmt(q.total);
  $("#quote-preview").innerHTML=quoteMarkup(q,$("#quote-id").dataset.number||"Draft quote");
 }
 function resetQuote(){
  quoteLeadSnapshot=null;
  $("#quote-form").reset();$("#quote-id").value="";$("#quote-id").dataset.number="";
  $("#quote-date").value=today();
  const valid=new Date();valid.setDate(valid.getDate()+14);
  $("#quote-valid").value=[valid.getFullYear(),String(valid.getMonth()+1).padStart(2,"0"),String(valid.getDate()).padStart(2,"0")].join("-");
  $("#quote-items").innerHTML="";addQuoteItem();$("#quote-feedback").textContent="";
  updateQuotePreview();
 }
 function openQuoteForLead(leadId){
  const lead=leads.find(l=>l.id===leadId);if(!lead)return;
  resetQuote();populateLeadOptions(leadId);$("#quote-lead").value=leadId;
  const row=$("#quote-items").firstElementChild;
  row.querySelector("[data-item-description]").value=lead.service||"Website design and development";
  row.querySelector("[data-item-price]").value=lead.value||0;
  switchTab("quotes");updateQuotePreview();
 }
 function makeQuoteNumber(){
  const year=new Date().getFullYear();
  const nums=quotes.filter(q=>String(q.number||"").startsWith("PLW-"+year+"-")).map(q=>Number(String(q.number).split("-").pop())||0);
  return "PLW-"+year+"-"+String(Math.max(0,...nums)+1).padStart(3,"0");
 }
 async function saveQuote(event){
  event.preventDefault();
  const form=$("#quote-form");if(!form.reportValidity())return;
  const draft=getQuoteDraft();
  if(!draft.lead){toast("Select a customer enquiry first.");return}
  if(!draft.items.length){toast("Add at least one quote line.");return}
  const id=$("#quote-id").value;
  const old=quotes.find(q=>q.id===id);
  const quoteNumber=old?.number||makeQuoteNumber();
  const payload={
   lead_id:draft.leadId||draft.lead.id,
   quote_number:quoteNumber,customer_name:draft.lead.name,
   customer_phone:draft.lead.phone||"",customer_email:draft.lead.email||"",
   customer_business:draft.lead.business||"",package_name:draft.package||"Custom project",
   quote_date:draft.date||today(),valid_until:draft.validUntil||null,
   items:draft.items,subtotal:draft.subtotal,discount:draft.discount,
   tax_rate:draft.taxRate,tax_amount:draft.tax,total:draft.total,terms:draft.terms,
   updated_at:new Date().toISOString()
  };
  try{
   const result=id
    ? await client.from("studio_quotes").update(payload).eq("id",id).select().single()
    : await client.from("studio_quotes").insert(payload).select().single();
   if(result.error)throw result.error;
   await loadData();
   $("#quote-id").value=result.data.id;$("#quote-id").dataset.number=result.data.quote_number;
   $("#quote-feedback").textContent=result.data.quote_number+" saved to cloud";
   toast("Quotation saved to cloud.");
  }catch(error){$("#quote-feedback").textContent=friendlyError(error)}
 }
 function renderQuoteHistory(){
  const root=$("#quotes-list");
  $("#quote-list-count").textContent=quotes.length+" quote"+(quotes.length===1?"":"s");
  if(!quotes.length){root.innerHTML='<p class="desk-empty">Saved quotes will appear here.</p>';return}
  root.innerHTML=[...quotes].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).map(q=>'<div class="saved-quote"><div><strong>'+escapeHtml(q.number)+' · '+escapeHtml(q.lead?.name||"Customer")+'</strong><small>'+fmt(q.total)+' · '+escapeHtml(q.date||"")+'</small></div><div class="saved-quote-actions"><button type="button" data-quote-load="'+escapeHtml(q.id)+'">Load</button></div></div>').join("");
 }
 function loadQuote(id){
  const q=quotes.find(item=>item.id===id);if(!q)return;
  $("#quote-form").reset();quoteLeadSnapshot=q.lead;
  $("#quote-id").value=q.id;$("#quote-id").dataset.number=q.number;
  populateLeadOptions(q.leadId);
  if(leads.some(l=>l.id===q.leadId))$("#quote-lead").value=q.leadId;
  $("#quote-package").value=q.package||"Custom project";$("#quote-date").value=q.date||today();$("#quote-valid").value=q.validUntil||"";
  $("#quote-discount").value=q.discount||0;$("#quote-tax").value=q.taxRate||0;$("#quote-terms").value=q.terms||"";
  $("#quote-items").innerHTML="";q.items.forEach(item=>addQuoteItem(item));
  switchTab("quotes");updateQuotePreview();
 }
 function printQuote(){
  const q=getQuoteDraft();
  if(!q.lead||!q.items.length){toast("Select a customer and add at least one item first.");return}
  const number=$("#quote-id").dataset.number||"Draft quotation";
  const rows=q.items.map(i=>'<tr><td>'+escapeHtml(i.description)+'</td><td>'+i.quantity+'</td><td>'+fmt(i.price)+'</td><td>'+fmt(i.price*i.quantity)+'</td></tr>').join("");
  $("#quote-print-sheet").innerHTML='<div class="quote-head"><div><strong>PARVATHI LOCALWEB STUDIO</strong><p>'+escapeHtml(CFG.email||"")+'<br>'+escapeHtml(CFG.city||"Bengaluru, Karnataka")+'</p></div><div><strong>QUOTATION</strong><p>'+escapeHtml(number)+'<br>Date: '+escapeHtml(q.date||today())+'<br>Valid until: '+escapeHtml(q.validUntil||"As agreed")+'</p></div></div><p><b>Prepared for:</b> '+escapeHtml(q.lead.name)+' · '+escapeHtml(q.lead.business||"")+'<br>'+escapeHtml(q.lead.phone||"")+' · '+escapeHtml(q.lead.email||"")+'</p><table><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>'+rows+'</tbody></table><div class="quote-print-total"><div><span>Subtotal</span><b>'+fmt(q.subtotal)+'</b></div><div><span>Discount</span><b>'+fmt(q.discount)+'</b></div><div><span>Tax ('+q.taxRate+'%)</span><b>'+fmt(q.tax)+'</b></div><div class="grand"><span>Grand total</span><b>'+fmt(q.total)+'</b></div></div><div class="quote-print-terms"><b>Scope and terms</b><br>'+escapeHtml(q.terms||"As agreed in writing.")+'</div><div class="quote-print-footer">Thank you for considering Parvathi LocalWeb Studio. This estimate is subject to the final written scope and approval.</div>';
  window.print();
 }
 function quoteSummary(){
  const q=getQuoteDraft();if(!q.lead||!q.items.length)return "";
  const num=$("#quote-id").dataset.number||"Draft";
  return ["Quotation from Parvathi LocalWeb Studio",num,"Prepared for: "+q.lead.name+(q.lead.business?" ("+q.lead.business+")":""),"Package: "+q.package,...q.items.map(i=>i.description+" × "+i.quantity+" — "+fmt(i.price*i.quantity)),"Subtotal: "+fmt(q.subtotal),"Discount: "+fmt(q.discount),"Tax: "+fmt(q.tax),"Total: "+fmt(q.total),"This is a quote summary. A PDF copy can be attached separately by the studio."].join("\n");
 }
 function openWhatsAppQuote(){
  const q=getQuoteDraft(),text=quoteSummary();
  if(!text||!q.lead){toast("Select a customer and add a quote item first.");return}
  let phone=String(q.lead.phone||"").replace(/\D/g,"");
  if(phone.length===10)phone="91"+phone;
  if(phone.length<11||phone.length>15){toast("Add the customer's full phone number, including country code, first.");return}
  const url="https://wa.me/"+phone+"?text="+encodeURIComponent("Hello "+q.lead.name+",\n\n"+text);
  window.open(url,"_blank","noopener,noreferrer");
 }
 function copyQuote(){
  const text=quoteSummary();if(!text){toast("Prepare a quote first.");return}
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>toast("Quote summary copied.")).catch(()=>toast("Copy was blocked by your browser."));
  else toast("Clipboard is unavailable in this browser.");
 }
 function downloadFile(name,content,type){
  const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 function exportBackup(){
  const payload={app:"Parvathi LocalWeb Studio · Studio Desk",version:2,exportedAt:new Date().toISOString(),leads,quotes};
  downloadFile("parvathi-studio-desk-cloud-backup-"+today()+".json",JSON.stringify(payload,null,2),"application/json");
  toast("Cloud backup exported. Keep it somewhere private.");
 }
 function leadPayload(l){
  return {
   name:String(l.name||"").trim(),phone:String(l.phone||"").trim(),email:String(l.email||"").trim(),
   business:String(l.business||"").trim(),source:l.source||"Other",service:l.service||"Business website",
   project_value:safeNumber(l.value??l.project_value),status:STATUSES.includes(l.status)?l.status:"New",
   follow_up:l.followUp||l.follow_up||null,notes:String(l.notes||"").slice(0,1200)
  };
 }
 async function importPayload(parsed){
  if(!parsed||!Array.isArray(parsed.leads)||!Array.isArray(parsed.quotes))throw new Error("This is not a Studio Desk backup.");
  const idMap=new Map(),importedLeads=[];
  for(const old of parsed.leads){
   const result=await client.from("studio_leads").insert(leadPayload(old)).select().single();
   if(result.error)throw result.error;
   idMap.set(old.id,result.data.id);importedLeads.push(result.data);
  }
  const usedQuoteNumbers=new Set(quotes.map(q=>q.number));
  function nextImportedQuoteNumber(){
   const year=new Date().getFullYear();
   let n=1,number="";
   do{number="PLW-"+year+"-"+String(n++).padStart(3,"0")}while(usedQuoteNumbers.has(number));
   usedQuoteNumbers.add(number);
   return number;
  }
  for(const old of parsed.quotes){
   const oldLeadId=old.leadId||old.lead_id||null;
   const matched=importedLeads.find(l=>l.id===idMap.get(oldLeadId))||leads.find(l=>l.id===oldLeadId)||null;
   const customer=old.lead||{};
   const quoteNumber=nextImportedQuoteNumber();
   const itemRows=Array.isArray(old.items)?old.items:[];
   const subtotal=safeNumber(old.subtotal)||itemRows.reduce((sum,i)=>sum+(safeNumber(i.price)*Math.max(1,Number(i.quantity)||1)),0);
   const discount=safeNumber(old.discount);
   const taxRate=safeNumber(old.taxRate??old.tax_rate);
   const tax=safeNumber(old.tax??old.tax_amount);
   const total=safeNumber(old.total)||Math.max(0,subtotal-discount+tax);
   const payload={
    lead_id:matched?.id||null,quote_number:quoteNumber,
    customer_name:customer.name||old.customer_name||"Customer",
    customer_phone:customer.phone||old.customer_phone||"",
    customer_email:customer.email||old.customer_email||"",
    customer_business:customer.business||old.customer_business||"",
    package_name:old.package||old.package_name||"Custom project",
    quote_date:old.date||old.quote_date||today(),valid_until:old.validUntil||old.valid_until||null,
    items:itemRows,subtotal,discount,tax_rate:taxRate,tax_amount:tax,total,terms:String(old.terms||"").slice(0,3000)
   };
   const result=await client.from("studio_quotes").insert(payload);
   if(result.error)throw result.error;
  }
  await loadData();
 }
 async function importBackup(file){
  if(!file)return;
  try{
   const parsed=JSON.parse(await file.text());
   const leadCount=Array.isArray(parsed.leads)?parsed.leads.length:0;
   const quoteCount=Array.isArray(parsed.quotes)?parsed.quotes.length:0;
   if(!confirm("Import "+leadCount+" enquiries and "+quoteCount+" quotations into your cloud account? Existing records will remain."))return;
   await importPayload(parsed);toast("Backup imported to your cloud account.");
  }catch(error){toast(friendlyError(error))}
  finally{$("#import-backup").value=""}
 }
 function checkLocalMigration(){
  try{
   if(localStorage.getItem(MIGRATED_KEY))return;
   const old=JSON.parse(localStorage.getItem(STORE_KEY)||"{}");
   const has=(old.leads?.length||0)+(old.quotes?.length||0)>0;
   $("#local-migration-banner").hidden=!has;
  }catch(_error){$("#local-migration-banner").hidden=true}
 }
 async function migrateLocalData(){
  try{
   const old=JSON.parse(localStorage.getItem(STORE_KEY)||"{}");
   const count=(old.leads?.length||0)+(old.quotes?.length||0);
   if(!count){toast("No older browser records were found.");return}
   if(!confirm("Import "+(old.leads?.length||0)+" enquiries and "+(old.quotes?.length||0)+" quotations into the cloud? The original browser copy will be kept as a backup."))return;
   await importPayload(old);
   localStorage.setItem(MIGRATED_KEY,new Date().toISOString());
   $("#local-migration-banner").hidden=true;
   toast("Old browser records copied to the cloud. Original local backup was kept.");
  }catch(error){toast(friendlyError(error))}
 }
 async function clearData(){
  if(!confirm("Delete ALL enquiries and quotations in this signed-in account? This cannot be undone. Export a backup first if you may need these records."))return;
  try{
   const q=await client.from("studio_quotes").delete().gte("created_at","1970-01-01T00:00:00.000Z");
   if(q.error)throw q.error;
   const l=await client.from("studio_leads").delete().gte("created_at","1970-01-01T00:00:00.000Z");
   if(l.error)throw l.error;
   await loadData();resetLead();resetQuote();toast("Your cloud workspace was cleared.");
  }catch(error){toast(friendlyError(error))}
 }
 async function changeLeadStatus(id,status){
  try{
   const result=await client.from("studio_leads").update({status,updated_at:new Date().toISOString()}).eq("id",id);
   if(result.error)throw result.error;
   await loadData();toast("Enquiry status updated.");
  }catch(error){toast(friendlyError(error))}
 }
 async function deleteLead(id){
  const lead=leads.find(l=>l.id===id);if(!lead)return;
  if(!confirm("Delete the enquiry for "+lead.name+"? Saved quotations will remain with their customer snapshot."))return;
  try{
   const result=await client.from("studio_leads").delete().eq("id",id);
   if(result.error)throw result.error;
   await loadData();toast("Enquiry deleted.");
  }catch(error){toast(friendlyError(error))}
 }
 function bindEvents(){
  $$(".desk-tab").forEach(btn=>btn.addEventListener("click",()=>switchTab(btn.dataset.tab)));
  $$("[data-open-tab]").forEach(btn=>btn.addEventListener("click",()=>switchTab(btn.dataset.openTab)));
  $("#lead-form").addEventListener("submit",saveLead);
  $("#reset-lead").addEventListener("click",resetLead);
  $("#new-lead").addEventListener("click",()=>{resetLead();switchTab("leads");$("#lead-editor").scrollIntoView({behavior:"smooth"})});
  $("#leads-table").addEventListener("click",event=>{
   const button=event.target.closest("[data-action]");if(!button)return;
   const lead=leads.find(l=>l.id===button.dataset.id);if(!lead)return;
   if(button.dataset.action==="edit")fillLead(lead);
   if(button.dataset.action==="quote")openQuoteForLead(lead.id);
   if(button.dataset.action==="delete")deleteLead(lead.id);
  });
  $("#leads-table").addEventListener("change",event=>{
   const select=event.target.closest("[data-lead-status]");if(select)changeLeadStatus(select.dataset.leadStatus,select.value);
  });
  $("#projects-list").addEventListener("change",event=>{
   const select=event.target.closest("[data-project-status]");if(select)changeLeadStatus(select.dataset.projectStatus,select.value);
  });
  $("#lead-search").addEventListener("input",renderLeads);
  $("#lead-filter").addEventListener("change",renderLeads);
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
  $("#quote-lead").addEventListener("change",()=>{quoteLeadSnapshot=null;updateQuotePreview()});
  $("#print-quote").addEventListener("click",printQuote);
  $("#copy-quote").addEventListener("click",copyQuote);
  $("#whatsapp-quote").addEventListener("click",openWhatsAppQuote);
  $("#export-backup").addEventListener("click",exportBackup);
  $("#import-backup").addEventListener("change",event=>importBackup(event.target.files?.[0]));
  $("#clear-data").addEventListener("click",clearData);
  $("#migrate-local-data").addEventListener("click",migrateLocalData);
 }
 async function enterApp(){
  if(!currentUser)return;
  if(activeUserId===currentUser.id&&!$("#studio-desk-app").hidden){
   await loadData();
   return;
  }
  // Never display a previous account's in-memory records while another account loads.
  leads=[];quotes=[];quoteLeadSnapshot=null;
  activeUserId=currentUser.id;
  showApp();
  renderAll();
  $("#today-label").textContent=new Intl.DateTimeFormat("en-IN",{dateStyle:"full"}).format(new Date());
  try{
   await loadData();
   if(!workspaceEventsBound){bindEvents();workspaceEventsBound=true}
   resetLead();populateLeadOptions();resetQuote();renderAll();
  }catch(error){
   activeUserId="";
   $("#desk-auth").hidden=false;$("#studio-desk-app").hidden=true;
   $("#desk-login-panel").hidden=false;$("#desk-setup-panel").hidden=true;$("#desk-loading-panel").hidden=true;
   $("#desk-auth-message").textContent=friendlyError(error);
  }
 }
 async function init(){
  const url=String(CFG.supabaseUrl||"").trim();
  const key=String(CFG.supabasePublishableKey||"").trim();
  if(!url||!key){
   showAuthMode("setup");
   return;
  }
  if(!window.supabase?.createClient){
   showAuthMode("setup");
   const note=$("#desk-setup-panel .desk-auth-foot");
   if(note)note.textContent="The Supabase client library did not load. Check your internet connection or try again after refreshing this page.";
   return;
  }
  try{
   client=window.supabase.createClient(url,key);
  }catch(error){
   showAuthMode("setup");
   const note=$("#desk-setup-panel .desk-auth-foot");
   if(note)note.textContent="The Supabase URL or publishable key looks invalid. Recheck js/config.js and deploy again. Details: "+friendlyError(error);
   return;
  }
  bindEventsOnceAuthReady();
  client.auth.onAuthStateChange((event,session)=>{
   if(event==="SIGNED_OUT"||!session){
    currentUser=null;activeUserId="";leads=[];quotes=[];quoteLeadSnapshot=null;
    showAuthMode("login");
   }else{
    currentUser=session.user;
    if(activeUserId!==session.user.id||$("#studio-desk-app").hidden)setTimeout(()=>enterApp(),0);
   }
  });
  try{
   const result=await client.auth.getSession();
   if(result.error)throw result.error;
   if(result.data.session){currentUser=result.data.session.user;await enterApp()}
   else showAuthMode("login");
  }catch(error){
   showAuthMode("login");
   $("#desk-auth-message").textContent=friendlyError(error);
  }
 }
 let eventsBound=false;
 function bindEventsOnceAuthReady(){
  if(eventsBound)return;
  eventsBound=true;
  // Authentication events are bound before the protected workspace is shown.
  $("#desk-login-form").addEventListener("submit",async event=>{
   event.preventDefault();
   const button=$("#desk-login-button"),message=$("#desk-auth-message");
   button.disabled=true;message.textContent="Signing in…";
   try{
    const result=await client.auth.signInWithPassword({email:$("#desk-login-email").value.trim(),password:$("#desk-login-password").value});
    if(result.error)throw result.error;
    currentUser=result.data.user;
   }catch(error){message.textContent=friendlyError(error)}
   finally{button.disabled=false}
  });
  $("#desk-signout").addEventListener("click",async()=>{
   const result=await client.auth.signOut();
   if(result.error)toast(friendlyError(result.error));
  });
 }
 document.addEventListener("DOMContentLoaded",init);
})();