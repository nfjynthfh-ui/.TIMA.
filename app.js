const $ = (id) => document.getElementById(id);
const storageKey = "tima-meetings-v1";
let meetings = [];
try { meetings = JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch { meetings = []; }
let toastTimer;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);}
function saveMeetings(){localStorage.setItem(storageKey,JSON.stringify(meetings));renderMeetings();}
function makeCode(){return Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase();}
function renderList(targetId,emptyId){const target=$(targetId);target.innerHTML="";meetings.slice().reverse().forEach(m=>{const row=document.createElement("div");row.className="meeting-item";row.innerHTML='<div class="meeting-symbol">▣</div><div class="meeting-info"><b></b><small></small></div><span class="meeting-code"></span>';row.querySelector("b").textContent=m.name;row.querySelector("small").textContent=m.date;row.querySelector(".meeting-code").textContent=m.code;target.appendChild(row);});$(emptyId).classList.toggle("hidden",meetings.length>0);target.classList.toggle("hidden",meetings.length===0);}
function renderMeetings(){renderList("meetingList","emptyMeetings");renderList("allMeetingList","allEmpty");}
function openModal(){ $("meetingName").value="";$("modalBackdrop").classList.remove("hidden");setTimeout(()=>$("meetingName").focus(),50);}
function closeModal(){$("modalBackdrop").classList.add("hidden");}
function createMeeting(){const name=$("meetingName").value.trim()||"جلسه بدون عنوان";const meeting={name,code:makeCode(),date:new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date())};meetings.push(meeting);saveMeetings();closeModal();toast("اتاق جلسه ساخته شد؛ کد دعوت: "+meeting.code);}
function showView(view){["home","meetings","calendar","settings"].forEach(v=>$(v+"View").classList.toggle("hidden",v!==view));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("pageName").textContent=({home:"پیشخوان",meetings:"جلسه‌های من",calendar:"برنامه جلسات",settings:"تنظیمات"})[view];$("sidebar").classList.remove("open");}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("createMeeting").addEventListener("click",openModal);$("createMeeting2").addEventListener("click",openModal);
$("confirmCreate").addEventListener("click",createMeeting);$("cancelCreate").addEventListener("click",closeModal);$("modalClose").addEventListener("click",closeModal);
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal();});
$("meetingName").addEventListener("keydown",e=>{if(e.key==="Enter")createMeeting();});
$("joinMeeting").addEventListener("click",()=>{const code=$("joinCode").value.trim();if(!code){toast("لطفاً کد یا لینک جلسه رو وارد کن.");return;}toast("کد دریافت شد. اتصال به اتاق جلسه در نسخه بعدی فعال می‌شود.");});
$("joinCode").addEventListener("keydown",e=>{if(e.key==="Enter")$("joinMeeting").click();});
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{const tool=b.dataset.tool;if(tool==="schedule")showView("calendar");else if(tool==="share"){const last=meetings[meetings.length-1];if(!last){toast("اول یک جلسه بساز.");return;}const invite=location.href.split("#")[0]+"?room="+last.code;navigator.clipboard?.writeText(invite).then(()=>toast("لینک دعوت کپی شد.")).catch(()=>toast("کد دعوت: "+last.code));}else toast("راهنمای کامل تیما به‌زودی اضافه می‌شود.");}));
$("saveSettings").addEventListener("click",()=>{const name=$("displayName").value.trim()||"کاربر تیما";localStorage.setItem("tima-display-name",name);toast("تنظیمات ذخیره شد.");});
const savedName=localStorage.getItem("tima-display-name");if(savedName)$("displayName").value=savedName;
const roomParam=new URLSearchParams(location.search).get("room");if(roomParam){$("joinCode").value=roomParam;toast("کد دعوت دریافت شد؛ برای پیوستن روی ورود بزن.");}
renderMeetings();