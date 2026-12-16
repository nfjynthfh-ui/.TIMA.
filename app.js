const $ = id => document.getElementById(id);
const storageKey="tima-meetings-v2", usersKey="tima-users-v1";
let meetings=[], users=[];
try{meetings=JSON.parse(localStorage.getItem(storageKey)||"[]")}catch{}
try{users=JSON.parse(localStorage.getItem(usersKey)||"[]")}catch{}
if(!users.length){users=[{id:"u1",name:"آرین رضایی",role:"مهمان"},{id:"u2",name:"سارا محمدی",role:"مهمان"},{id:"u3",name:"پارسا احمدی",role:"مهمان"},{id:"u4",name:"نگار کریمی",role:"مهمان"}];localStorage.setItem(usersKey,JSON.stringify(users))}
let currentRoom=null, raised=[], participants=[], toastTimer, managerMic=false,managerCamera=false;
function toast(m){const e=$("toast");e.textContent=m;e.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove("show"),2800)}
function makeCode(){return Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase()}
function roomLink(code){return location.origin+location.pathname+"?room="+encodeURIComponent(code)}
function save(){localStorage.setItem(storageKey,JSON.stringify(meetings));renderMeetings()}
function renderList(target,empty){const el=$(target);el.innerHTML="";meetings.slice().reverse().forEach(m=>{const row=document.createElement("div");row.className="meeting-item";row.innerHTML='<div class="meeting-symbol">▣</div><div class="meeting-info"><b></b><small></small></div><span class="meeting-code"></span><button class="btn btn-blue open-room">ورود به کلاس</button>';row.querySelector("b").textContent=m.name;row.querySelector("small").textContent=m.date;row.querySelector(".meeting-code").textContent=m.code;row.querySelector(".open-room").onclick=()=>openRoom(m.code);el.append(row)});$(empty).classList.toggle("hidden",meetings.length>0);el.classList.toggle("hidden",!meetings.length)}
function renderMeetings(){renderList("meetingList","emptyMeetings");renderList("allMeetingList","allEmpty")}
function openModal(){$("meetingName").value="";$("modalBackdrop").classList.remove("hidden");setTimeout(()=>$("meetingName").focus(),50)}
function closeModal(){$("modalBackdrop").classList.add("hidden")}
function createMeeting(){const name=$("meetingName").value.trim()||"کلاس بدون عنوان";const m={name,code:makeCode(),date:new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date()),active:true};meetings.push(m);save();closeModal();openRoom(m.code);toast("کلاس فعال شد و لینک اختصاصی ساخته شد.")}
function showView(v){["home","meetings","calendar","settings","users","classroom","join","guest"].forEach(x=>$(x+"View").classList.toggle("hidden",x!==v));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===v));$("pageName").textContent=({home:"پیشخوان",meetings:"کلاس‌های من",calendar:"برنامه جلسات",settings:"تنظیمات",users:"کاربران و مهمان‌ها",classroom:"اتاق کلاس",join:"ورود به کلاس",guest:"کلاس مهمان"})[v]||"اتاق کلاس";$("sidebar").classList.remove("open")}
function renderUsers(){const target=$("userList");target.innerHTML="";users.forEach(u=>{const row=document.createElement("div");row.className="user-row";row.innerHTML='<div class="avatar">م</div><div class="user-meta"><b></b><small>حساب کاربری TIMA · مهمان</small></div><span class="role-chip">مهمان</span>';row.querySelector("b").textContent=u.name;target.append(row)})}
function openRoom(code){currentRoom=meetings.find(m=>m.code===code)||{name:"کلاس مهمان",code};if(!currentRoom){toast("کلاس پیدا نشد.");return}if(!participants.length)participants=[{id:"manager",name:"مدیر کلاس",mic:false,camera:false}];$("classTitle").textContent=currentRoom.name;$("classLinkText").textContent=roomLink(code);renderRoom();showView("classroom")}
function renderRoom(){$("classParticipants").innerHTML="";participants.forEach(p=>{const row=document.createElement("div");row.className="participant-row";const status=p.id==="manager"?"مدیر":(p.mic?"اجازه صحبت دارد":"شنونده");row.innerHTML='<span class="mini-avatar">●</span><b></b><small></small><button class="permission-mic" aria-label="کنترل میکروفون">🎙</button><button class="permission-camera" aria-label="کنترل دوربین">📷</button>';row.querySelector("b").textContent=p.name;row.querySelector("small").textContent=status;const mic=row.querySelector(".permission-mic"),cam=row.querySelector(".permission-camera");mic.classList.toggle("permission-on",!!p.mic);cam.classList.toggle("permission-on",!!p.camera);mic.title=p.mic?"لغو اجازه میکروفون":"اجازه میکروفون";cam.title=p.camera?"لغو اجازه تصویر":"اجازه تصویر";mic.onclick=()=>{p.mic=!p.mic;renderRoom();toast(p.mic?"میکروفون مجاز شد.":"اجازه میکروفون برداشته شد.")};cam.onclick=()=>{p.camera=!p.camera;renderRoom();toast(p.camera?"تصویر مجاز شد.":"اجازه تصویر برداشته شد.")};$("classParticipants").append(row)});$("raisedHands").innerHTML="";if(!raised.length)$("raisedHands").innerHTML='<div class="empty-mini">درخواستی وجود ندارد.</div>';raised.forEach(r=>{const card=document.createElement("div");card.className="request-card";card.innerHTML='<b></b><div class="request-actions"><button class="btn btn-blue accept">پذیرش و اجازه صحبت</button><button class="btn btn-ghost lower-hand">پایین آوردن دست</button><button class="btn btn-ghost reject">رد درخواست</button></div>';card.querySelector("b").textContent="✋ "+r.name;card.querySelector(".accept").onclick=()=>{r.accepted=true;let p=participants.find(x=>x.id===r.id);if(!p)participants.push(p={id:r.id,name:r.name,mic:true,camera:false});else{p.mic=true}raised=raised.filter(x=>x.id!==r.id);renderRoom();toast("درخواست پذیرفته شد؛ اجازه میکروفون داده شد. دوربین جداگانه قابل‌کنترل است.")};card.querySelector(".lower-hand").onclick=()=>{raised=raised.filter(x=>x.id!==r.id);renderRoom();toast("دست مهمان پایین آورده شد و از صف خارج شد.")};card.querySelector(".reject").onclick=()=>{raised=raised.filter(x=>x.id!==r.id);const p=participants.find(x=>x.id===r.id);if(p)p.mic=false;renderRoom();toast("درخواست رد شد.")};$("raisedHands").append(card)});$("inviteUsers").innerHTML="";users.forEach(u=>{const row=document.createElement("div");row.className="invite-row";row.innerHTML='<span></span><button class="btn btn-ghost">دعوت</button>';row.querySelector("span").textContent=u.name;row.querySelector("button").onclick=()=>{if(!participants.some(p=>p.id===u.id))participants.push({id:u.id,name:u.name,mic:false,camera:false});renderRoom();toast(u.name+" به فهرست شرکت‌کنندگان اضافه شد.")};$("inviteUsers").append(row)})}
function setPermission(id,kind,enabled){const p=participants.find(x=>x.id===id);if(!p)return;p[kind]=enabled;renderRoom()}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("createMeeting").onclick=openModal;$("createMeeting2").onclick=openModal;$("confirmCreate").onclick=createMeeting;$("cancelCreate").onclick=closeModal;$("modalClose").onclick=closeModal;
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal()});$("meetingName").addEventListener("keydown",e=>{if(e.key==="Enter")createMeeting()});
$("joinMeeting").onclick=()=>{let raw=$("joinCode").value.trim();if(!raw){toast("لینک یا کد کلاس را وارد کن.");return}try{if(raw.startsWith("http"))raw=new URL(raw).searchParams.get("room")||raw}catch{}const m=meetings.find(x=>x.code.toLowerCase()===raw.toLowerCase());if(m)openRoom(m.code);else toast("این کد در نسخه آزمایشی این مرورگر پیدا نشد؛ اتصال مهمان‌ها با سرور فعال می‌شود.")};
$("joinCode").addEventListener("keydown",e=>{if(e.key==="Enter")$("joinMeeting").click()});
$("mobileMenu").onclick=()=>$("sidebar").classList.toggle("open");
$("demoRaiseHand").onclick=()=>{const guest=users[0];if(!raised.some(x=>x.id===guest.id)){raised.push({id:guest.id,name:guest.name});renderRoom();toast("درخواست دست بلند کردن برای مدیر ارسال شد.")}else toast("این مهمان از قبل درخواست داده است.")};
$("copyClassLink").onclick=()=>{const link=roomLink(currentRoom.code);if(navigator.clipboard?.writeText)navigator.clipboard.writeText(link).then(()=>toast("لینک کلاس کپی شد.")).catch(()=>toast(link));else toast(link)};
$("endClass").onclick=()=>{if(currentRoom){const m=meetings.find(x=>x.code===currentRoom.code);if(m)m.active=false;save()}currentRoom=null;raised=[];participants=[];showView("meetings");toast("کلاس پایان یافت.")};
$("managerMic").onclick=()=>{managerMic=!managerMic;$("managerMic").textContent="🎙 میکروفون مدیر: "+(managerMic?"روشن":"خاموش")};
$("managerCamera").onclick=()=>{managerCamera=!managerCamera;$("managerCamera").textContent="📷 تصویر مدیر: "+(managerCamera?"روشن":"خاموش")};
document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>{if(b.dataset.tool==="schedule")showView("calendar");else if(b.dataset.tool==="share"){const m=meetings.at(-1);if(!m){toast("اول یک کلاس بساز.");return}navigator.clipboard?.writeText(roomLink(m.code)).then(()=>toast("لینک دعوت کپی شد.")).catch(()=>toast(roomLink(m.code)))}else toast("راهنمای تیما به‌زودی اضافه می‌شود.")});
$("saveSettings").onclick=()=>{const n=$("displayName").value.trim()||"کاربر تیما";localStorage.setItem("tima-display-name",n);toast("تنظیمات ذخیره شد.")};
const saved=localStorage.getItem("tima-display-name");if(saved)$("displayName").value=saved;
function showJoinScreen(code){
  currentRoom=meetings.find(m=>m.code===code)||{name:"کلاس تیما",code};
  $("joinClassName").textContent=currentRoom.name;
  $("joinRoomCode").value=code;
  $("entryName").value=localStorage.getItem("tima-display-name")||"";
  showView("join");
}
function enterRoomAsGuest(){
  const name=$("entryName").value.trim();
  if(!name){toast("لطفاً نام نمایشی‌ات را بنویس.");$("entryName").focus();return}
  const code=$("joinRoomCode").value.trim();
  currentRoom=meetings.find(m=>m.code===code)||{name:$("joinClassName").textContent,code};
  localStorage.setItem("tima-display-name",name);
  $("guestClassTitle").textContent=currentRoom.name;
  $("guestNameLabel").textContent=name;
  $("guestMic").textContent="🎙 میکروفون: خاموش";
  $("guestCamera").textContent="📷 دوربین: خاموش";
  $("guestHand").textContent="✋ درخواست صحبت";
  $("guestStatus").textContent="شما به‌عنوان مهمان وارد نمای آزمایشی کلاس شده‌اید.";
  showView("guest");
}
function enterRoomAsManager(){
  const name=$("entryName").value.trim();
  if(!name){toast("نام مدیر را وارد کن.");$("entryName").focus();return}
  const code=$("joinRoomCode").value.trim();
  let m=meetings.find(x=>x.code===code);
  if(!m){m={name:$("joinClassName").textContent||"کلاس تیما",code,active:true,date:""};meetings.push(m);save()}
  currentRoom=m;
  participants=[{id:"manager",name,mic:false,camera:false}];
  raised=[];
  $("classTitle").textContent=m.name;
  $("classLinkText").textContent=roomLink(code);
  renderRoom();
  showView("classroom");
  toast("پنل مدیر باز شد.");
}
$("enterAsGuest").onclick=enterRoomAsGuest;
$("enterAsManager").onclick=enterRoomAsManager;
$("guestMic").onclick=()=>{guestMicOn=!guestMicOn;$("guestMic").textContent="🎙 میکروفون: "+(guestMicOn?"روشن":"خاموش")};
$("guestCamera").onclick=()=>{guestCameraOn=!guestCameraOn;$("guestCamera").textContent="📷 دوربین: "+(guestCameraOn?"روشن":"خاموش")};
$("guestHand").onclick=()=>{guestHandOn=!guestHandOn;$("guestHand").textContent=guestHandOn?"✋ لغو درخواست صحبت":"✋ درخواست صحبت";$("guestStatus").textContent=guestHandOn?"درخواست صحبت ثبت شد؛ منتظر اجازه مدیر بمان.":"درخواست صحبت لغو شد."};
$("guestLeave").onclick=()=>{guestMicOn=false;guestCameraOn=false;showView("home")};
let guestMicOn=false,guestCameraOn=false,guestHandOn=false;
const param=new URLSearchParams(location.search).get("room");
if(param){$("joinCode").value=param;showJoinScreen(param)}
renderMeetings();renderUsers();