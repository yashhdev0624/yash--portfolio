import {profile as defaults} from "./data.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const validUrl = (url, allowLocal = false) => {
  if (!url) return "";
  if (allowLocal && /^(#[-\w]+|assets\/[-\w.]+)$/.test(url)) return url;
  try { const parsed = new URL(url); return ["https:","http:"].includes(parsed.protocol) ? parsed.href : ""; } catch { return ""; }
};
const STORAGE = "yash-portfolio-profile-v1";
function loadProfile(){
  try{
    const saved = JSON.parse(localStorage.getItem(STORAGE) || "{}");
    return {...structuredClone(defaults), ...saved, email:saved.email || defaults.email, skills:defaults.skills, learning:defaults.learning};
  }catch {return structuredClone(defaults);}
}
let profile = loadProfile();
let activeFilter = "all";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let toastTimer;
function toast(message){
  const el = $("#toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.classList.remove("show"),3500);
}
function renderSkills(){
  $("#skills-grid").innerHTML = profile.skills.map(group => `<article class="skill-card reveal"><div class="skill-icon" aria-hidden="true">${escape(group.icon)}</div><h3>${escape(group.title)}</h3><ul class="skill-list">${group.items.map(item=>`<li>${escape(item)}<small>${escape(profile.levels[item] || "Learning / exploring")}</small></li>`).join("")}</ul></article>`).join("");
}
function projectVisual(p){
  if (p.visual==="portfolio") return '<div class="mock-content"><img src="assets/yash-hero-cutout.webp" alt="Portfolio visual preview" loading="lazy"></div>';
  if(p.visual==="chart") return '<div class="mock-content chart-demo" aria-label="Illustrative chart, not project data"><i style="height:32%"></i><i style="height:57%"></i><i style="height:42%"></i><i style="height:80%"></i><i style="height:65%"></i><i style="height:93%"></i></div>';
  const symbol = {python:"Py",ml:"AI",academic:"{ C }"}[p.visual] || "⌘";
  return `<div class="mock-content" aria-hidden="true">${symbol}</div>`;
}
function projectLink(label,url){
  const safe = validUrl(url,true);
  return safe ? `<a href="${escape(safe)}" ${safe.startsWith("http")?'target="_blank" rel="noopener noreferrer"':""}>${label}</a>` : `<button type="button" class="disabled missing-link" title="Not yet available">${label} · soon</button>`;
}
function renderProjects(){
  $("#project-grid").innerHTML = profile.projects.map(p=>`<article class="project-card reveal" data-category="${escape(p.category)}" ${activeFilter!=="all"&&p.category!==activeFilter?"hidden":""}><div class="project-visual"><span class="status">${escape(p.status)}</span><div class="mock-window"><div class="mock-bar"><i></i><i></i><i></i></div>${projectVisual(p)}</div></div><div class="project-body"><h3>${escape(p.title)}</h3><p>${escape(p.description)}</p><div class="tags">${p.tags.map(t=>`<span>${escape(t)}</span>`).join("")}</div><div class="project-actions">${projectLink("GitHub",p.repo)}${projectLink("Live demo",p.demo)}</div></div></article>`).join("");
  $$(".missing-link").forEach(b=>b.addEventListener("click",()=>toast("This link has not been added yet.")));
  addTiltCards(); observeReveals();
}
function renderJourney(){
  $("#edu10").textContent = profile.education10 || "Details to be added";
  $("#edu12").textContent = profile.education12 || "Details to be added";
  $("#learning-list").innerHTML = profile.learning.map(item=>`<div class="learning-row"><span class="learn-label"><i class="learn-marker" aria-hidden="true"></i>${escape(item)}</span><span class="learn-level">${escape(profile.learningLevels[item]||"Exploring")}</span></div>`).join("");
  $("#achievement-list").innerHTML = Object.entries(profile.achievements).map(([key,value])=>`<article class="achievement"><strong>${escape(key)}</strong><span>${escape(value || "Not added yet")}</span></article>`).join("");
}
const socials = {email:["@","Email"],github:["GH","GitHub"],linkedin:["in","LinkedIn"],instagram:["IG","Instagram"]};
function handleSocial(key){
  const value=profile[key];
  if(key==="email"&&value){ location.href="mailto:"+encodeURIComponent(value);return; }
  const url=validUrl(value);
  if(url) window.open(url,"_blank","noopener,noreferrer"); else toast(socials[key][1]+" details have not been added.");
}
function renderContacts(){
  $("#contacts").innerHTML = Object.entries(socials).map(([key,[icon,label]])=>`<button class="contact-link" type="button" data-contact="${key}"><b aria-hidden="true">${icon}</b><span>${label}<small>${key==="email"&&profile.email?escape(profile.email):(profile[key]?"Available":"Not added yet")}</small></span></button>`).join("");
  $$("[data-contact]").forEach(b=>b.addEventListener("click",()=>handleSocial(b.dataset.contact)));
  $("#resume-link").href=validUrl(profile.resume,true)||defaults.resume;
  $("#form-status").textContent=profile.email?"This opens a message draft in your email app. No message is sent automatically.":"Contact address not added. You can prepare and copy a draft; no message is sent.";
}
function render(){renderSkills();renderProjects();renderJourney();renderContacts();observeReveals();}
$$("[data-social]").forEach(b=>b.addEventListener("click",()=>handleSocial(b.dataset.social)));
$$(".filter").forEach(b=>b.addEventListener("click",()=>{
  activeFilter=b.dataset.filter;
  $$(".filter").forEach(x=>{ x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b)); });
  $$(".project-card").forEach(c=>c.hidden=activeFilter!=="all"&&c.dataset.category!==activeFilter);
  observeReveals();
}));
$$("dialog .close-dialog").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
$$("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close();}));
$("#contact-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=new FormData(e.currentTarget);
  const body=`Hello Yash,\n\n${form.get("message")}\n\nFrom: ${form.get("name")}\nEmail: ${form.get("email")}`;
  if(profile.email){
    location.href="mailto:"+encodeURIComponent(profile.email)+"?subject="+encodeURIComponent("Portfolio inquiry")+"&body="+encodeURIComponent(body);
    $("#form-status").textContent="Your email app should open a draft. Review it before sending.";
  }else{
    try{ await navigator.clipboard.writeText(body);$("#form-status").textContent="Draft copied. No message was sent."; }
    catch{ $("#form-status").textContent="No contact address is configured. Copy your message manually."; }
  }
});
const settings=$("#settings-dialog");
const field=(key,label,value,type="text")=>`<label for="${key}">${escape(label)}</label><input id="${key}" name="${key}" type="${type}" value="${escape(value)}" placeholder="Not added" maxlength="300">`;
const stage=(key,label,value,options)=>`<label for="${key}">${escape(label)}</label><select id="${key}" name="${key}">${options.map(o=>`<option ${o===value?"selected":""}>${escape(o)}</option>`).join("")}</select>`;
function openSettings(){
  $("#settings-fields").innerHTML = '<h3>Contact and resume</h3>'+field("email","Professional email",profile.email,"email")+field("github","GitHub URL",profile.github,"url")+field("linkedin","LinkedIn URL",profile.linkedin,"url")+field("instagram","Instagram URL (optional)",profile.instagram,"url")+field("resume","Resume file path or URL",profile.resume)
  +'<h3>Education</h3>'+field("education12","12th / Diploma",profile.education12)+field("education10","10th Education",profile.education10)
  +'<h3>Skill levels</h3>'+profile.skills.flatMap(g=>g.items).map((s,i)=>stage("skill"+i,s,profile.levels[s]||"Learning / exploring",["Learning / exploring","Beginner","Practicing","Comfortable"])).join("")
  +'<h3>Learning progress</h3>'+profile.learning.map((s,i)=>stage("learn"+i,s,profile.learningLevels[s]||"Exploring",["Exploring","Studying","Practicing","Building"])).join("")
  +'<h3>Verified achievements</h3>'+Object.entries(profile.achievements).map(([k,v],i)=>field("ach"+i,k,v)).join("")
  +'<h3>Projects</h3>'+profile.projects.map((p,i)=>`<h4>${escape(p.title)}</h4>`+stage("status"+i,"Status",p.status,["Coming soon","In progress","Completed"])+field("repo"+i,"GitHub repository URL",p.repo,"url")+field("demo"+i,"Demo URL or page anchor",p.demo)).join("");
  settings.showModal();
}
$("#edit-profile").addEventListener("click",openSettings);
$("#settings-form").addEventListener("submit",e=>{
  e.preventDefault();const fd=new FormData(e.currentTarget);
  ["email","github","linkedin","instagram","resume","education10","education12"].forEach(k=>profile[k]=String(fd.get(k)||"").trim());
  profile.skills.flatMap(g=>g.items).forEach((s,i)=>profile.levels[s]=fd.get("skill"+i));
  profile.learning.forEach((s,i)=>profile.learningLevels[s]=fd.get("learn"+i));
  Object.keys(profile.achievements).forEach((k,i)=>profile.achievements[k]=String(fd.get("ach"+i)||"").trim());
  profile.projects.forEach((p,i)=>{p.status=fd.get("status"+i);p.repo=validUrl(fd.get("repo"+i));p.demo=validUrl(fd.get("demo"+i),true);});
  try{localStorage.setItem(STORAGE,JSON.stringify(profile));toast("Portfolio details saved in this browser.");}catch{toast("Updated for this session; browser storage unavailable.");}
  settings.close();render();
});
$("#reset-profile").addEventListener("click",()=>{if(confirm("Reset browser-local edits to the original portfolio details?")){profile=structuredClone(defaults);try{localStorage.removeItem(STORAGE);}catch{}settings.close();render();toast("Default portfolio restored.");}});
const menu=$(".menu"),nav=$("#navigation");
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");});
$$("nav a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open navigation");}));
$("#year").textContent=new Date().getFullYear();
function updateScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  $(".progress").style.width=(max>0?scrollY/max*100:0)+"%";
  const sections=$$("main section[id]").filter(s=>["home","about","skills","projects","journey"].includes(s.id));
  const current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).pop();
  $$("nav a").forEach(a=>a.classList.toggle("active",a.hash==="#"+current?.id));
}
let scrollQueued=false;
window.addEventListener("scroll",()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(()=>{updateScroll();scrollQueued=false;});}},{passive:true});
const revealObserver = !reduced && "IntersectionObserver" in window ? new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");revealObserver.unobserve(e.target);}}),{threshold:.08}) : null;
if(revealObserver) document.documentElement.classList.add("js-motion");
function observeReveals(){ $$(".reveal:not(.visible)").forEach(el=>revealObserver?revealObserver.observe(el):el.classList.add("visible")); }
function addTiltCards(){
  if(reduced||!matchMedia("(pointer:fine)").matches)return;
  $$(".project-card").forEach(card=>{
    card.addEventListener("pointermove",e=>{const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(900px) rotateX(${-y*7}deg) rotateY(${x*7}deg)`;});
    card.addEventListener("pointerleave",()=>card.style.transform="");
  });
}
if(!reduced&&matchMedia("(pointer:fine)").matches){
  const cursor=$(".cursor");
  document.addEventListener("pointermove",e=>{cursor.style.left=e.clientX+"px";cursor.style.top=e.clientY+"px";cursor.classList.add("active");cursor.classList.toggle("hovering",!!e.target.closest("a,button"));},{passive:true});
  document.addEventListener("pointerleave",()=>cursor.classList.remove("active"));
}
render();updateScroll();
import {createNeuralSphere} from "./neural.js";
createNeuralSphere($("#neural-canvas"));
