(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var esc=window.escapeHTML||function(v){v=v==null?"":String(v);return v.replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var ENQ="sammaSkylineEnquiries",REV="sammaSkylineReviews";
function readLS(k,f){try{return JSON.parse(localStorage.getItem(k))!=null?JSON.parse(localStorage.getItem(k)):f}catch(e){return f}}
function writeLS(k,v){localStorage.setItem(k,JSON.stringify(v))}
function money(n){var v=parseFloat(String(n||"").replace(/[^0-9.]/g,""));return isNaN(v)?null:v}
function fmtK(v){return v>=1e6?(v/1e6).toFixed(1)+"M":v>=1e3?Math.round(v/1e3)+"K":String(Math.round(v))}
function dayKey(d){return new Date(d).toISOString().slice(0,10)}
var loginView=$("admin-login"),app=$("admin-app");
function showApp(){loginView.hidden=true;app.hidden=false;renderAll()}
function showLogin(){loginView.hidden=false;app.hidden=true;if(new URLSearchParams(location.search).get("signin"))$("login-password").focus()}
$("login-form").addEventListener("submit",function(e){e.preventDefault();var a=$("login-alert");a.hidden=true;var b=$("login-submit");b.disabled=true;SammaAuth.login($("login-password").value).then(showApp).catch(function(err){a.textContent=err.message;a.hidden=false}).finally(function(){b.disabled=false;$("login-password").value=""})});
$("logout-btn").addEventListener("click",function(){SammaAuth.logout()});
/* ---- data ---- */
var enqs=function(){return readLS(ENQ,[])};
var reviews=function(){return readLS(REV,[])};
function ensureIds(){var E=enqs(),ch=false;E.forEach(function(e){if(!e.id){e.id="enq-"+Date.now()+"-"+Math.random().toString(36).slice(2,7);ch=true}});if(ch)writeLS(ENQ,E)}
/* ---- KPIs ---- */
function kpi(label,value,sub,tone){return '<div class="kpi'+(tone?" "+tone:"")+'"><span>'+esc(label)+"</span><b>"+esc(value)+"</b>"+(sub?"<small>"+esc(sub)+"</small>":"")+"</div>"}
function renderKpis(){var P=getProperties(),E=enqs(),R=reviews();var sale=P.filter(function(p){return p.status==="For Sale"}),rent=P.filter(function(p){return p.status==="For Rent"});var prices=sale.map(function(p){return money(p.price)}).filter(function(v){return v!=null});var avg=prices.length?Math.round(prices.reduce(function(a,b){return a+b},0)/prices.length):0;var unread=E.filter(function(e){return !e.handled}).length;var feat=P.filter(function(p){return p.featured}).length;var rates=R.filter(function(r){return r.rating}).map(function(r){return Number(r.rating)});var avgR=rates.length?(rates.reduce(function(a,b){return a+b},0)/rates.length).toFixed(1):"—";
$("kpi-grid").innerHTML=[kpi("Active listings",P.length,sale.length+" sale · "+rent.length+" rent"),kpi("Featured",feat,feat<3?"target 3–6 — add more":"carousel ready",feat<3?"warn":""),kpi("Cities covered",String(new Set(P.map(function(p){return p.city||p.location})).size),"unique locations"),kpi("Avg sale guide",prices.length?"KES "+fmtK(avg):"—",sale.length+" priced listings"),kpi("Open enquiries",String(unread),E.length+" total received",unread?"warn":""),kpi("Review rating",avgR==="—"?"—":avgR+" / 5",R.length+" submissions")].join("")}
/* ---- charts ---- */
function bars(id,rows,gold){var max=Math.max(1,rows.reduce(function(m,r){return Math.max(m,r.v)},0));$(id).innerHTML=rows.length?rows.map(function(r){return '<div class="bar-row"><span class="bar-label" title="'+esc(r.k)+'">'+esc(r.k)+'</span><div class="bar-track"><div class="bar-fill'+(gold?" gold":"")+'" style="width:'+Math.round(r.v/max*100)+'%"></div></div><b class="bar-val">'+r.v+"</b></div>"}).join(""):'<p class="muted">No data yet.</p>'}
function renderCharts(){var P=getProperties();
var byCity={};P.forEach(function(p){var c=p.city||p.location||"—";byCity[c]=(byCity[c]||0)+1});
bars("chart-city",Object.keys(byCity).map(function(k){return{k:k,v:byCity[k]}}).sort(function(a,b){return b.v-a.v}),true);
var sale=P.filter(function(p){return p.status==="For Sale"}).length,rent=P.filter(function(p){return p.status==="For Rent"}).length,other=P.length-sale-rent;
var st=[["For Sale",sale,"#0B1F3A"],["For Rent",rent,"#C9A227"],["Other",other,"#9aa7b8"]].filter(function(x){return x[1]>0});
$("chart-status").innerHTML=P.length?st.map(function(x){return '<div style="width:'+Math.round(x[1]/P.length*100)+'%;background:'+x[2]+'" title="'+esc(x[0])+": "+x[1]+'"></div>'}).join(""):"";
$("legend-status").innerHTML=st.length?st.map(function(x){return '<span><i style="background:'+x[2]+'"></i>'+esc(x[0])+" "+x[1]+"</span>"}).join(""):'<span class="muted">No data.</span>';
var bands=[["< 5M",0,5e6],["5–20M",5e6,2e7],["20–50M",2e7,5e7],["50M +",5e7,Infinity]];
bars("chart-price",bands.map(function(b){return{k:b[0],v:P.filter(function(p){var m=money(p.price);return m!=null&&m>=b[1]&&m<b[2]&&p.status==="For Sale"}).length}}));
var E=enqs();var days=[0,1,2,3,4,5,6].map(function(i){var d=new Date();d.setDate(d.getDate()-(6-i));return dayKey(d)});
var labels=["6d","5d","4d","3d","2d","1d","Today"];
bars("chart-enq",labels.map(function(k,i){return{k:k,v:E.filter(function(e){return dayKey(e.at||e.date||Date.now())===days[i]}).length}}),true);
$("enq-pill").textContent=E.length+" total";
$("mix-total").textContent=P.length+" listings"}
/* ---- next actions ---- */
function renderActions(){var E=enqs().slice().reverse(),P=getProperties();var items=[];
var unread=E.filter(function(e){return !e.handled});
if(unread.length)items.push({t:"Reply to "+unread.length+" open "+(unread.length===1?"enquiry":"enquiries")+" below.",tone:"warn"});
var noImg=P.filter(function(p){return !p.image&&!(Array.isArray(p.images)&&p.images.length)}),noDesc=P.filter(function(p){return !p.description}),noPrice=P.filter(function(p){return money(p.price)==null});
var feat=P.filter(function(p){return p.featured}).length;
if(feat<3)items.push({t:"Feature at least 3 listings so the homepage carousel has content.",tone:"info"});
if(noImg.length)items.push({t:noImg.length+" listing(s) missing a photo: "+noImg.slice(0,3).map(function(p){return p.title}).join(", ")+(noImg.length>3?"…":""),tone:"bad"});
if(noPrice.length)items.push({t:noPrice.length+" listing(s) missing a usable price.",tone:"bad"});
if(noDesc.length)items.push({t:noDesc.length+" listing(s) missing a description.",tone:"warn"});
if(!items.length)items.push({t:"All clear — nothing urgent.",tone:"ok"});
var wa=window.waLink?waLink(""):null;
$("actions-list").innerHTML=items.map(function(i){return '<p class="action '+i.tone+'">'+esc(i.t)+"</p>"}).join("")+(unread.length?'<div class="inbox">'+unread.slice(0,6).map(function(e){return '<div class="enq"><b>'+esc(e.name)+"</b> <small>"+esc(e.kind||"Enquiry")+" · "+new Date(e.at||e.date||Date.now()).toLocaleDateString()+'</small><p>'+esc(e.message||"")+"</p><small>"+esc(e.phone||"")+(e.email?" · "+esc(e.email):"")+'</small><div class="enq-actions">'+(e.phone&&wa?'<a class="tbtn" style="color:var(--navy);border-color:var(--line);text-decoration:none" target="_blank" rel="noopener" href="'+esc(waLink("Hello "+e.name+", thank you for your enquiry to Samma Skyline. Regarding: "+(e.message||"").slice(0,80)))+'">WhatsApp reply ↗</a>':"")+'<button type="button" data-enq-done="'+esc(e.id||"")+'">Mark handled</button></div></div>'}).join("")+"</div>":"")}
/* ---- properties table ---- */
var query="";
function renderProps(){var P=getProperties().filter(function(p){return !query||(p.title+" "+p.location+" "+(p.city||"")).toLowerCase().indexOf(query)>-1});
$("admin-properties").innerHTML=P.length?P.map(function(p){var img=(Array.isArray(p.images)&&p.images[0])||p.image||"";return '<tr><td class="tlist">'+(img?'<img src="'+esc(img)+'" alt="" onerror="this.style.display=\'none\'">':"")+'<div><b>'+esc(p.title)+"</b><small>"+esc(p.location)+(p.city?" · "+esc(p.city):"")+'</small></div></td><td>'+esc(p.type||"—")+'</td><td><span class="tag '+(p.status==="For Rent"?"rent":"sale")+'">'+esc(p.status||"—")+"</span></td><td>"+esc(p.price||"—")+'</td><td><button type="button" class="star'+(p.featured?" on":"")+'" data-feat="'+esc(p.id)+'" aria-label="Toggle featured">★</button></td><td class="tactions"><button type="button" data-edit="'+esc(p.id)+'">Edit</button> <button type="button" data-dup="'+esc(p.id)+'">Duplicate</button> <button type="button" class="del" data-delete="'+esc(p.id)+'">Delete</button></td></tr>'}).join(""):'<tr><td colspan="6" class="empty">No properties match.</td></tr>'}
/* ---- property form ---- */
var form=$("property-form"),backdrop=$("prop-modal");
function openForm(p){$("form-title").textContent=p?"Edit property":"Add property";form.reset();form.elements.id.value=p?p.id:"";
["title","location","city","type","status","price","beds","baths","size","image","description"].forEach(function(k){if(p&&form.elements[k]&&p[k]!=null)form.elements[k].value=p[k]});
form.elements["images-extra"].value=(p&&Array.isArray(p.images)?p.images.slice(1).filter(Boolean).join(", "):"");
form.elements.featured.checked=!!(p&&p.featured);backdrop.hidden=false}
function closeForm(){backdrop.hidden=true}
$("new-property").addEventListener("click",function(){openForm(null)});
$("cancel-property").addEventListener("click",closeForm);
$("close-x").addEventListener("click",closeForm);
backdrop.addEventListener("click",function(e){if(e.target===backdrop)closeForm()});
form.addEventListener("submit",function(e){e.preventDefault();var d=Object.fromEntries(new FormData(form).entries());var extras=String(d["images-extra"]||"").split(",").map(function(s){return s.trim()}).filter(Boolean);delete d["images-extra"];
var props=getProperties();
if(d.id){var i=props.findIndex(function(p){return p.id===d.id});if(i<0)return;var merged=Object.assign({},props[i],d,{updatedAt:new Date().toISOString()});merged.images=[d.image].concat(extras).filter(Boolean);if(!merged.id)merged.id=props[i].id;props[i]=merged}
else{d.id="ss-"+Date.now();d.createdAt=new Date().toISOString();d.images=[d.image].concat(extras).filter(Boolean);props.unshift(d)}
saveProperties(props);closeForm();toast("Property saved");renderAll()});
$("prop-search").addEventListener("input",function(e){query=e.target.value.toLowerCase().trim();renderProps()});
$("admin-properties").addEventListener("click",function(e){var t=e.target,id=t.getAttribute&&(t.getAttribute("data-edit")||t.getAttribute("data-delete")||t.getAttribute("data-feat")||t.getAttribute("data-dup"));if(!id)return;var props=getProperties();
if(t.hasAttribute("data-feat")){var p=props.find(function(x){return x.id===id});if(p){p.featured=!p.featured;saveProperties(props);renderAll();toast(p.featured?"Marked as featured":"Removed from featured")}return}
if(t.hasAttribute("data-dup")){var p2=props.find(function(x){return x.id===id});if(p2){var c=Object.assign({},p2,{id:"ss-"+Date.now(),title:p2.title+" (copy)",createdAt:new Date().toISOString()});delete c.updatedAt;var i=props.indexOf(p2);props.splice(i+1,0,c);saveProperties(props);renderAll();toast("Duplicated")}return}
if(t.hasAttribute("data-delete")){if(confirm("Delete this property listing?")){saveProperties(props.filter(function(p){return p.id!==id}));renderAll();toast("Deleted")}return}
var p3=props.find(function(x){return x.id===id});if(p3)openForm(p3)});
/* ---- enquiries ---- */
$("actions-list").addEventListener("click",function(e){var b=e.target.closest("[data-enq-done]");if(!b)return;var E=enqs(),i=E.findIndex(function(x){return x.id===b.getAttribute("data-enq-done")});if(i>-1){E[i].handled=true;writeLS(ENQ,E);renderAll();toast("Marked as handled")}});
/* ---- reviews ---- */
var rform=$("review-moderation-form");
function renderReviews(){var R=reviews();$("rev-pill").textContent=R.length+" submissions";
$("admin-reviews").innerHTML=R.length?R.map(function(r){return '<tr><td><b>'+esc(r.name||"—")+"</b><br><small>"+esc(r.category||"")+'</small></td><td>'+esc(r.message||"")+(r.response?'<br><b>Response:</b> '+esc(r.response):"")+"</td><td>"+esc(r.rating?r.rating+"/5":"—")+"</td><td>"+esc(r.kind||"")+"<br><small>"+esc(r.kind==="Complaint"?r.complaintStatus||"Open":r.status||"Pending")+(r.verified?" · Verified":"")+'</small></td><td class="tactions"><button type="button" data-rev-edit="'+esc(r.id)+'">Manage</button> <button type="button" class="del" data-rev-delete="'+esc(r.id)+'">Delete</button></td></tr>'}).join(""):'<tr><td colspan="5" class="empty">No feedback submitted in this browser.</td></tr>'}
$("admin-reviews").addEventListener("click",function(e){var t=e.target,id=t.getAttribute&&(t.getAttribute("data-rev-edit")||t.getAttribute("data-rev-delete"));if(!id)return;var R=reviews();
if(t.hasAttribute("data-rev-delete")){if(confirm("Permanently delete this feedback?")){writeLS(REV,R.filter(function(r){return r.id!==id}));renderReviews()}return}
var r=R.find(function(x){return x.id===id});if(!r)return;rform.elements.id.value=r.id;rform.elements.response.value=r.response||"";rform.elements.status.value=r.status||"Pending";rform.elements.complaintStatus.value=r.complaintStatus||"Open";rform.elements.verified.checked=!!r.verified;rform.hidden=false;rform.scrollIntoView({behavior:"smooth"})});
rform.addEventListener("submit",function(e){e.preventDefault();var d=Object.fromEntries(new FormData(rform).entries());var R=reviews(),i=R.findIndex(function(r){return r.id===d.id});if(i<0)return;R[i]=Object.assign({},R[i],{response:d.response.trim(),status:d.status,complaintStatus:d.complaintStatus,verified:rform.elements.verified.checked});writeLS(REV,R);rform.hidden=true;renderReviews();toast("Moderation saved")});
$("cancel-review-moderation").addEventListener("click",function(){rform.hidden=true});
/* ---- backup / restore ---- */
$("export-btn").addEventListener("click",function(){var data={exported:new Date().toISOString(),properties:getProperties(),enquiries:enqs(),reviews:reviews()};var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="samma-admin-backup-"+dayKey(Date.now()).replace(/-/g,"")+".json";a.click();URL.revokeObjectURL(a.href);toast("Backup downloaded")});
$("import-file").addEventListener("change",function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(Array.isArray(d.properties))saveProperties(d.properties);if(Array.isArray(d.enquiries))writeLS(ENQ,d.enquiries);if(Array.isArray(d.reviews))writeLS(REV,d.reviews);toast("Import complete");renderAll()}catch(err){toast("Invalid backup file")}};r.readAsText(f);e.target.value=""});
/* ---- boot ---- */
function renderAll(){ensureIds();renderKpis();renderCharts();renderActions();renderProps();renderReviews()}
(async function(){try{if(await SammaAuth.verify())showApp();else showLogin()}catch(e){showLogin()}})();
})();
