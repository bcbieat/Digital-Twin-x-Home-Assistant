/* Village Twin · dashboard extras (UI only, demo data)
   Loaded after room_3d_preview_v2.html's main script. Uses its globals:
   state, active, powered, applyVisuals, renderControls, setNight, isNight, setHeatmap, heatOn,
   camera, controls, cameraTween, setCamera, activeCameraMode, SPACE_BOUNDS, pinPoint,
   selectEquipmentPin, toast, currentLang, keyLabel, powerDeviceKeys, outletKeys, modeWatts.
   Ideas for a real Home Assistant feed are noted in docs/DASHBOARD_EXTRAS.md (not wired here). */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const TH=()=>typeof currentLang!=='undefined'&&currentLang==='TH';
const T=(en,th)=>TH()?th:en;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=(n,d=0)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
/* house facts: config/houses/<id>.js (window.IV_HOUSE), loaded before the dashboard */
const HOUSE=window.IV_HOUSE;
const RATE=HOUSE.tariff.bahtPerKwh; // ฿ per kWh (tariff.confirmed=false → still the demo flat rate)
const ROOMS=HOUSE.rooms.map(r=>r.id);
const HOUSE_TAG=HOUSE.id.toUpperCase(); // 'A3-4' in labels
const roomName=r=>r==='HOUSE'?T('Whole house','ทั้งบ้าน'):r==='TRANSITION'?T('Transition','ทางเชื่อม'):T('Room ','ห้อง ')+r;

/* ---------- settings (11: remembered in this browser) ---------- */
const DEF={hwOnly:false,filter:'all',labels:false,roomTags:true,groups:{light:true,device:true,sensor:true},dayMode:'manual',night:false,heat:false,quickbar:true,welcomed:false,touch:'auto'};
/* stored per house, so two houses opened in one browser never mix settings; the old single key is read once for A3-4 */
const KEY_S='iv-extras:'+HOUSE.id,KEY_ACT='iv-activity:'+HOUSE.id;
const lsGet=(k,old)=>{try{const v=localStorage.getItem(k);if(v!=null)return v;if(HOUSE.id==='a3-4')return localStorage.getItem(old)}catch(e){}return null};
let S;try{S=Object.assign({},DEF,JSON.parse(lsGet(KEY_S,'iv-extras')||'{}'));S.groups=Object.assign({},DEF.groups,S.groups||{})}catch(e){S=JSON.parse(JSON.stringify(DEF))}
function save(){try{localStorage.setItem(KEY_S,JSON.stringify(S))}catch(e){}}
/* touch screen mode (32" touch screen at IV): bigger tap targets. ?touch=1 / ?touch=0 beats the saved choice; auto = finger is the main pointer */
const TOUCH_Q=new URLSearchParams(location.search).get('touch');
const touchOn=()=>TOUCH_Q==='1'?true:TOUCH_Q==='0'?false:S.touch==='on'?true:S.touch==='off'?false:matchMedia('(pointer:coarse)').matches;
function applyTouch(){document.body.classList.toggle('xs-touch',touchOn());try{fitQuickbar()}catch(e){}}
try{matchMedia('(pointer:coarse)').addEventListener('change',()=>applyTouch())}catch(e){}

/* ---------- icons ---------- */
const I={
 sliders:'<svg viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
 history:'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 2"/></svg>',
 full:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 bolt:'<svg viewBox="0 0 24 24"><path d="M13 2 5 13h6l-1 9 8-11h-6Z"/></svg>',
 help:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5h0"/></svg>',
 down:'<svg viewBox="0 0 24 24"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
 chip:'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M5 3 2 6M19 3l3 3"/></svg>',
 x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 play:'<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7Z"/></svg>',
 pause:'<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
 left:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
 right:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
 power:'<svg viewBox="0 0 24 24"><path d="M12 3v8"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/></svg>',
 door:'<svg viewBox="0 0 24 24"><path d="M5 21V4h10v17"/><path d="M15 6h4v15"/><path d="M12 12h0"/></svg>',
 snow:'<svg viewBox="0 0 24 24"><path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/></svg>',
 bulb:'<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/></svg>',
 sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 cloudsun:'<svg viewBox="0 0 24 24"><path d="M8 4v1M3.5 8.5h1M4.6 4.6l.8.8M11.4 4.6l-.8.8"/><path d="M5.5 11a3 3 0 0 1 5.6-1.5"/><path d="M7 19h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.6A3.2 3.2 0 0 0 7 19Z"/></svg>',
 moon:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
 drop:'<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/></svg>',
 therm:'<svg viewBox="0 0 24 24"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0Z"/></svg>',
 cam:'<svg viewBox="0 0 24 24"><path d="M3 7l12 3.5-1.4 4.6L2 11.6Z"/><path d="M15 10.5l4-1.2 1 3.2-4.6 1.4"/><path d="M7 13.2 6 18H3"/></svg>',
 person:'<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>',
 bell:'<svg viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></svg>',
 check:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16.5 9.5"/></svg>',
 wrench:'<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-3 3-2.3-2.3a4 4 0 0 1-5-5L4 17.4 6.6 20l7.7-7.7"/></svg>',
 list:'<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
 tv:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/></svg>',
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg>'
};

const _rank=k=>{const d=HOUSE.devices.find(x=>x.key===k);return -ROOMS.indexOf(d.space)},_kind=k=>HOUSE.devices.filter(d=>d.kind===k).map(d=>d.key).sort((a,b)=>_rank(a)-_rank(b));
const LIGHTS=_kind('light'),ACS=_kind('ac');
const devName=k=>({lightA3:T('Light A3','ไฟ A3'),lightMiddle:T('Transition light','ไฟทางเชื่อม'),lightA4:T('Light A4','ไฟ A4'),acA3:T('AC A3','แอร์ A3'),acA4:T('AC A4','แอร์ A4'),tv:T('TV','ทีวี'),cctv:'CCTV'})[k]||(typeof keyLabel!=='undefined'&&keyLabel[k])||k;
/* ---------- simulated day model (shared by energy panel + replay) ---------- */
function hashDay(d){const k=d.getFullYear()*372+d.getMonth()*31+d.getDate();let x=Math.sin(k*12.9898)*43758.5453;return x-Math.floor(x)}
function dayAt(offset){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+offset);return d}
function isWeekend(d){const w=d.getDay();return w===0||w===6}
const inR=(m,a,b)=>m>=a&&m<b;
const hm=(h,m=0)=>h*60+m;
/* schedule for a weekday in the innovation space; weekend = only CCTV + standby */
function schedule(d){
  const j=hashDay(d),sh=Math.round((j-.5)*20); // ±10 min shift per day
  if(isWeekend(d))return{weekend:true,j};
  return{weekend:false,j,
    lightA3:[hm(7,45)+sh,hm(18,30)+sh],lightA4:[hm(8,10)+sh,hm(18,0)+sh],lightMiddle:[hm(8,0)+sh,hm(19,0)+sh],
    acA3:[hm(9,0)+sh,hm(17,0)+sh],acA4:[hm(10,0)+sh,hm(16,30)+sh],
    tv:[[hm(10,0)+sh,hm(12,0)+sh],[hm(13,30)+sh,hm(16,0)+sh]],
    occ:[hm(8,0)+sh,hm(18,0)+sh]};
}
function demo_simAt(d,min){
  const s=schedule(d),dev={},dim={};
  const on=k=>!s.weekend&&inR(min,s[k][0],s[k][1]);
  ['lightA3','lightA4','lightMiddle','acA3','acA4'].forEach(k=>dev[k]=on(k));
  dev.tv=!s.weekend&&s.tv.some(r=>inR(min,r[0],r[1]));
  dev.cctv=true;
  outletKeys.forEach(k=>dev[k]=true);
  ['lightA3','lightA4','lightMiddle'].forEach(k=>dim[k]=100);
  const occ=!s.weekend&&inR(min,s.occ[0],s.occ[1]);
  // room temperature: outdoor curve + AC pull-down
  const out=outdoorTemp(min);
  const room=k=>{const r=s[k];if(s.weekend||min<r[0])return Math.min(31,out+1.2);if(min<r[1]){const t=Math.min(1,(min-r[0])/50);return +(out+1.2-(out+1.2-24.6)*t).toFixed(1)}const t=Math.min(1,(min-r[1])/90);return +(24.6+(out+1-24.6)*t).toFixed(1)};
  const acW={};ACS.forEach((k,i)=>{acW[k]=dev[k]?acDuty(min-s[k][0],i*6):0});
  return{dev,dim,occ,acW,temp:{acA3:room('acA3'),acA4:room('acA4')},w:wattsOf(dev,dim,occ,acW)};
}
/* Each breaker board has one 2-clamp meter: clamp 1 = board total, clamp 2 = that room's AC.
   A3 board: light A3, AC A3, A3 outlets, CCTV.  A4 board: lights A4 + transition, AC A4, A4 outlets, TV. */
const BOARD={A3:['lightA3','acA3','plugA3SE','plugA3NE','plugA3TransitionSouth','cctv'],A4:['lightA4','lightMiddle','acA4','plugA4TransitionNorth','plugA4SW','plugA4NW','tv']};
function wattsOf(dev,dim,occ,acW){
  const c={acA3:0,acA4:0,lights:0,plugs:0,tv:0,cctv:0};
  ACS.forEach(k=>{if(dev[k])c[k]=acW&&acW[k]!=null?acW[k]:1200});
  LIGHTS.forEach(k=>{if(dev[k])c.lights+=36});   // on/off switches: no dimming
  const plug={};outletKeys.forEach(k=>{plug[k]=dev[k]?(occ?65:6):0;c.plugs+=plug[k]});
  if(dev.tv)c.tv=150;if(dev.cctv)c.cctv=12;
  c.total=c.acA3+c.acA4+c.lights+c.plugs+c.tv+c.cctv;
  c.A3=c.acA3+(dev.lightA3?36:0)+plug.plugA3SE+plug.plugA3NE+plug.plugA3TransitionSouth+c.cctv;
  c.A4=c.total-c.A3;c.otherA3=c.A3-c.acA3;c.otherA4=c.A4-c.acA4;
  return c;
}
/* compressor: full power for the first 15 min, then cycles (≈80 % duty) */
function acDuty(minSinceOn,phase=0){if(minSinceOn<15)return 1200;return ((minSinceOn+phase)%15)<11?1180:85}
function outdoorTemp(min){const h=min/60;return +(27.5+5*Math.sin((h-8.5)/24*2*Math.PI)).toFixed(1)}
/* integrate a day; upTo minutes (default whole day). step 5 min */
function demo_dayEnergy(d,upTo=1440){
  const r={total:0,acA3:0,acA4:0,lights:0,plugs:0,tv:0,cctv:0,A3:0,A4:0,otherA3:0,otherA4:0,acRun:{acA3:0,acA4:0},hourly:new Array(24).fill(0)};
  const f=1+(hashDay(d)-.5)*.12;
  for(let m=0;m<upTo;m+=5){const sm=simAt(d,m),w=sm.w,k=5/60/1000*f;['total','acA3','acA4','lights','plugs','tv','cctv','A3','A4','otherA3','otherA4'].forEach(x=>r[x]+=w[x]*k);ACS.forEach(a=>{if(sm.acW[a]>500)r.acRun[a]+=5/60});r.hourly[Math.floor(m/60)]+=w.total*k}
  return r;
}
const nowMin=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};

/* ---------- live helpers ---------- */
function liveWatts(){const dev={};powerDeviceKeys.forEach(k=>dev[k]=active(k));return wattsOf(dev,state.dim,true)}
function onList(){return powerDeviceKeys.filter(k=>!outletKeys.includes(k)&&active(k))}
function refresh(){try{applyVisuals()}catch(e){try{renderControls()}catch(_){}}}

/* ---------- DOM scaffolding ---------- */
function el(html){const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild}
let stage,toolbar;
function buildUI(){
  stage=$('.stage');toolbar=$('.map-toolbar');if(!stage||!toolbar)return false;
  // toolbar additions
  toolbar.appendChild(el('<span class="toolbar-divider"></span>'));
  const tb=(id,icon,label,fn)=>{const b=el(`<button type="button" id="${id}" aria-label="${label}" title="${label}">${icon}</button>`);b.addEventListener('click',fn);toolbar.appendChild(b);return b};
  tb('xs-today-btn',I.sun,'Today overview',()=>Today.open());
  tb('xs-replay-btn',I.history,'Replay the day',()=>Replay.toggle());
  tb('xs-energy-btn',I.bolt,'Energy & cost',()=>Energy.open());
  tb('xs-climate-btn',I.therm,'Temperature & humidity',()=>Climate.open());
  tb('xs-log-btn',I.list,'Activity log',()=>Log.open());
  tb('xs-settings-btn',I.sliders,'Display settings',e=>{e.stopPropagation();Settings.toggle()});
  tb('xs-full-btn',I.full,'Full screen',()=>toggleFull());
  // filter chips (5)
  ($('.stage-title')||stage).appendChild(el(`<div class="xs-filters" role="toolbar" aria-label="Icon filter">
    <button type="button" data-f="all"><span data-en="All" data-th="ทั้งหมด"></span></button>
    <button type="button" data-f="light">${I.bulb}<span data-en="Lights" data-th="ไฟ"></span></button>
    <button type="button" data-f="device">${I.power}<span data-en="Devices" data-th="อุปกรณ์"></span></button>
    <button type="button" data-f="sensor">${I.therm}<span data-en="Sensors" data-th="เซนเซอร์"></span></button></div>`));
  $$('.xs-filters button').forEach(b=>b.addEventListener('click',()=>{S.filter=b.dataset.f;save();applyPinClasses()}));
  // room tags layer (4) + cluster layer (13) + room nav (9)
  stage.appendChild(el('<div id="xs-rooms" class="xs-rooms" aria-label="Room readings"></div>'));
  stage.appendChild(el('<div id="xs-clusters" class="xs-clusters"></div>'));
  stage.appendChild(el('<div id="xs-campins" class="xs-campins"></div>'));
  stage.appendChild(el(`<div id="xs-roomnav" class="xs-roomnav" hidden><button type="button" data-d="-1" aria-label="Previous room">${I.left}</button><b id="xs-roomnav-name"></b><button type="button" data-d="1" aria-label="Next room">${I.right}</button><button type="button" class="xs-roomnav-x" aria-label="Back to whole building">${I.x}</button></div>`));
  $$('#xs-roomnav [data-d]').forEach(b=>b.addEventListener('click',()=>Room.step(+b.dataset.d)));
  $('#xs-roomnav .xs-roomnav-x').addEventListener('click',()=>Room.exit());
  // quick bar (2)
  stage.appendChild(el('<div id="xs-quickbar" class="xs-quickbar"></div>'));
  // replay panel (1)
  stage.appendChild(el('<div id="xs-replay" class="xs-replay" hidden></div>'));
  // weather + clock (7) in topbar
  const act=$('.topbar-actions');
  if(act){act.insertBefore(el('<button type="button" id="xs-wx" class="xs-wx" title="Weather (demo) · day/night"></button>'),act.firstChild);
    $('#xs-wx').addEventListener('click',e=>{e.stopPropagation();Settings.toggle()});
    const sys=el('<button type="button" id="xs-sys" class="xs-sys ok" title="System health"></button>');sys.addEventListener('click',()=>Health.open());act.insertBefore(sys,$('#xs-wx').nextSibling);
    const help=el(`<button type="button" id="xs-help-btn" class="topbar-action xs-help-btn" aria-label="Help" title="Help · how to use">${I.help}</button>`);help.addEventListener('click',()=>Welcome.open());
    const lang=$('#language-toggle');lang?lang.parentNode.insertBefore(help,lang):act.appendChild(help)}
  // modals root
  document.body.appendChild(el('<div id="xs-modal" class="xs-modal" hidden><div class="xs-modal-card" role="dialog" aria-modal="true"></div></div>'));
  $('#xs-modal').addEventListener('click',e=>{if(e.target.id==='xs-modal')Modal.close()});
  // settings popover
  document.body.appendChild(el('<div id="xs-settings" class="xs-settings" hidden></div>'));applyTouch();
  document.addEventListener('click',e=>{if(!e.target.closest('#xs-settings,#xs-settings-btn,#xs-wx'))Settings.close()});
  // ask popover (8)
  const sb=$('.topbar-search');if(sb){sb.style.position='relative';sb.appendChild(el('<div id="xs-ask" class="xs-ask" hidden></div>'))}
  // energy entry on Building health card
  const sum=$('.summary');if(sum){sum.classList.add('xs-clickable');sum.setAttribute('role','button');sum.tabIndex=0;sum.title='Open energy & cost';sum.appendChild(el('<div class="xs-sum-more"><span data-en="Energy today" data-th="พลังงานวันนี้"></span> <b id="xs-sum-kwh"></b> ›</div>'));sum.addEventListener('click',()=>Energy.open());sum.addEventListener('keydown',e=>{if(e.key==='Enter')Energy.open()})}
  return true;
}
function i18n(root=document){$$('[data-en]',root).forEach(n=>n.textContent=TH()?n.dataset.th:n.dataset.en)}

/* ---------- 5 / 10: pin filter + groups + labels ---------- */
function applyPinClasses(){
  const pins=$('#equipment-pins');if(pins){
    ['light','device','sensor'].forEach(g=>pins.classList.toggle('xs-hide-'+g,S.filter!=='all'&&S.filter!==g||!S.groups[g]));
    pins.classList.toggle('xs-labels',!!S.labels)}
  $$('.xs-filters button').forEach(b=>b.classList.toggle('active',b.dataset.f===S.filter));
  if('acStatus' in (window.VillageDataSource||{})&&!Replay.on)$$('#equipment-pins .equipment-pin').forEach(p=>{const k=p.dataset.world; /* state not known: neither on nor off */
    if(ACS.includes(k)?!!acInfo(k):linked('ha')||!(LIGHTS.includes(k)||k==='tv'))return;p.classList.remove('on');p.classList.add('off');const sm=$('small',p);if(sm)sm.textContent=T('State unknown','ไม่ทราบสถานะ')});
  document.body.classList.toggle('xs-hw-only',!!S.hwOnly);
  const rooms=$('#xs-rooms');if(rooms)rooms.classList.toggle('xs-off',!S.roomTags||S.filter==='light'||S.filter==='device'||!S.groups.sensor);
  const q=$('#xs-quickbar');if(q)q.hidden=!S.quickbar||Replay.on;
  const sb=$('.stage-bottom');if(sb)sb.style.visibility=S.quickbar?'hidden':'';
}

/* ---------- 4: room tags · 13: pin clusters · overlay loop ---------- */
const roomCenter=r=>{const b=SPACE_BOUNDS[r];return new THREE.Vector3((b[0]+b[1])/2+(r==='A3'?.35:0),.05,-.55)};
function demo_roomReading(r){
  const t3=state.ac.acA3.room+(Sim.hot.A3?4.6:0),t4=state.ac.acA4.room+(Sim.hot.A4?4.6:0);
  const t=r==='A3'?t3:r==='A4'?t4:(t3+t4)/2+.4;
  const hum=Math.round(r==='A3'?58+(28-t)*-1.5:r==='A4'?61+(28-t)*-1.5:63);
  const o={t:+t.toFixed(1),hum:Math.max(45,Math.min(75,hum))};
  if(r==='TRANSITION'){o.est=true;return o}
  const s=Math.floor(Date.now()/1000);o.bat=r==='A3'?86:71;
  if(Sim.sensorOff[r]){o.offline=true;o.lqi=0;o.seen=1140}else{o.lqi=(r==='A3'?152:131)+(s%7);o.seen=20+(s%45)}
  return o;
}
function renderRoomTags(){
  const root=$('#xs-rooms');if(!root)return;
  if(!root.children.length)root.innerHTML=ROOMS.map(r=>`<button type="button" class="xs-room" data-room="${r}"><b></b><span><i class="xs-t"></i><i class="xs-h"></i><i class="xs-p"></i></span></button>`).join('');
  $$('.xs-room',root).forEach(n=>{const r=n.dataset.room,v=roomReading(r);n.querySelector('b').textContent=roomName(r);
    n.querySelector('.xs-t').innerHTML=I.therm+(v.offline?'—':v.t.toFixed(1)+'°');n.querySelector('.xs-h').innerHTML=I.drop+(v.offline?'—':v.hum+'%');n.classList.toggle('off',!!v.offline);n.title=v.offline&&!linked('ha')?T('Room sensors not connected yet','ยังไม่ได้เชื่อมต่อเซนเซอร์ห้อง'):'';const pp=n.querySelector('.xs-p');if(pp&&HOUSE_MODE&&r!=='TRANSITION'){pp.hidden=true}else if(pp){const c=HOUSE_MODE?occN('HOUSE'):r==='TRANSITION'?occBase('TRANSITION'):occN(r);pp.hidden=false;pp.title=HOUSE_MODE?T('people in the whole house','คนทั้งบ้าน'):'';pp.innerHTML=I.person+c;pp.classList.toggle('zero',!c);pp.classList.toggle('stale',r!=='TRANSITION'&&!camOk(r))}
    n.classList.toggle('hot',!v.offline&&v.t>=27.5);n.classList.toggle('cool',!v.offline&&v.t<=25);
    if(!n._b){n._b=1;n.addEventListener('click',()=>Room.enter(r))}});
}
let frame=0;
function overlayLoop(){
  requestAnimationFrame(overlayLoop);
  if(typeof camera==='undefined'||!camera)return;
  frame++;
  Keys.step();
  const top=activeCameraMode==='topOverview'&&!(typeof selected!=='undefined'&&selected);
  const rooms=$('#xs-rooms');
  if(rooms){rooms.style.display=top?'block':'none';
    if(top){const w=stage.clientWidth,h=stage.clientHeight,canvas=$('#scene');const cr=canvas.getBoundingClientRect(),sr=stage.getBoundingClientRect();
      $$('.xs-room',rooms).forEach(n=>{const p=roomCenter(n.dataset.room).project(camera);const vis=p.z<1&&p.z>-1&&(!Room.cur||Room.cur===n.dataset.room);
        n.style.display=vis?'':'none';n.style.left=(cr.left-sr.left+(p.x*.5+.5)*cr.width)+'px';n.style.top=(cr.top-sr.top+(-p.y*.5+.5)*cr.height)+'px'});
      if(!Room.cur){const a=$('.xs-room[data-room="A4"]',rooms),b=$('.xs-room[data-room="A3"]',rooms);const gap=Math.hypot(parseFloat(a.style.left)-parseFloat(b.style.left),parseFloat(a.style.top)-parseFloat(b.style.top));rooms.classList.toggle('xs-tight',gap<230)}else rooms.classList.remove('xs-tight')}}
  if(frame%6===0)clusterPins(top);
  if(frame%2===0)try{renderCamPins(top&&activeCameraMode==='topOverview')}catch(e){}
  if(frame%10===0)try{Zones.update(activeCameraMode==='topOverview')}catch(e){}
  try{People3D.frame()}catch(e){}
  if(frame%30===0)renderRoomTags();
}
function clusterPins(top){
  const layer=$('#xs-clusters');if(!layer)return;
  const pins=$$('#equipment-pins .equipment-pin');pins.forEach(p=>p.classList.remove('xs-clustered'));
  if(!top||Room.cur){layer.innerHTML='';return}
  const sr=stage.getBoundingClientRect();
  const vis=pins.filter(p=>p.style.display!=='none'&&getComputedStyle(p).display!=='none'&&!p.classList.contains('selected')).map(p=>{const r=p.getBoundingClientRect();return{p,x:r.left+r.width/2-sr.left,y:r.top+r.height/2-sr.top}}).filter(o=>o.x>0&&o.y>0);
  const R=stage.clientWidth<700?30:24,groups=[];
  vis.forEach(o=>{const g=groups.find(g=>Math.hypot(g.x-o.x,g.y-o.y)<R);if(g){g.m.push(o);g.x=(g.x*(g.m.length-1)+o.x)/g.m.length;g.y=(g.y*(g.m.length-1)+o.y)/g.m.length}else groups.push({x:o.x,y:o.y,m:[o]})});
  const multi=groups.filter(g=>g.m.length>1);
  layer.innerHTML=multi.map((g,i)=>`<button type="button" class="xs-cluster" data-i="${i}" style="left:${g.x}px;top:${g.y}px" title="${g.m.length} ${T('devices','อุปกรณ์')}">${g.m.length}</button>`).join('');
  multi.forEach((g,i)=>{g.m.forEach(o=>o.p.classList.add('xs-clustered'));layer.children[i].addEventListener('click',()=>{const wk=g.m[0].p.dataset.world;const pt=pinPoint(wk);Room.enter(pt?roomOfX(pt.x):'A3')})});
}
const roomOfX=x=>x<2.4?'A4':x<4.4?'TRANSITION':'A3';

/* ---------- 9: room zoom + next/prev ---------- */
const Room={cur:null,
  enter(r){if(Replay.scrubbing)return;this.cur=r;const b=SPACE_BOUNDS[r];const c=new THREE.Vector3((b[0]+b[1])/2,.7,-1.78);
    if(activeCameraMode!=='topOverview')setCamera('topOverview');
    const dir=new THREE.Vector3(.12,1,.42).normalize();const asp=Math.max(.6,camera.aspect||1.4);const end=c.clone().add(dir.multiplyScalar((r==='TRANSITION'?6.4:7.4)*Math.max(1,1.25/asp)));
    cameraTween={t0:performance.now(),duration:650,startPos:camera.position.clone(),endPos:end,startTarget:controls.target.clone(),endTarget:c};
    $('#xs-roomnav').hidden=false;$('#xs-roomnav-name').textContent=roomName(r);
    try{setScope(r)}catch(e){}
    $$('.room-btn').forEach(x=>x.classList.toggle('active',x.dataset.space===r));
    try{flashSpace(r)}catch(e){}
    const d=$('#view-description');if(d)d.textContent=T(`${roomName(r)} · ‹ › next room · Esc whole building`,`${roomName(r)} · ‹ › ไปห้องข้าง ๆ · Esc ดูทั้งอาคาร`)},
  step(d){const i=ROOMS.indexOf(this.cur);this.enter(ROOMS[(i+d+ROOMS.length)%ROOMS.length])},
  exit(){if(!this.cur)return;this.cur=null;cameraTween=null;$('#xs-roomnav').hidden=true;const btn=$('.room-btn[data-space="ALL"]');try{focusView('topOverview',btn)}catch(e){setCamera('topOverview')}}
};
function setupFloorPick(){
  const canvas=$('#scene');if(!canvas)return;
  canvas.addEventListener('dblclick',e=>{
    if(activeCameraMode!=='topOverview'||(typeof selected!=='undefined'&&selected))return;
    const r=canvas.getBoundingClientRect(),m=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    const rc=new THREE.Raycaster();rc.setFromCamera(m,camera);
    // intersect floor plane y=0 (fast, avoids raycasting 1,900 meshes)
    const p=new THREE.Vector3();if(!rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p))return;
    if(p.x<0||p.x>6.8||p.z>0||p.z<-3.56)return;
    Room.enter(roomOfX(p.x));
  });
}

/* ---------- 12: fullscreen + keyboard ---------- */
function toggleFull(){const s=stage;if(!document.fullscreenElement){(s.requestFullscreen||s.webkitRequestFullscreen||function(){}).call(s)}else{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}}
document.addEventListener('fullscreenchange',()=>{const b=$('#xs-full-btn');if(b)b.classList.toggle('active',!!document.fullscreenElement);setTimeout(()=>{try{resize()}catch(e){}},60)});
const Keys={down:new Set(),
  init(){
    document.addEventListener('keydown',e=>{
      const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select,[contenteditable]'))return;
      const k=e.key.length===1?e.key.toLowerCase():e.key;
      if(k==='Escape'){if(!$('#xs-modal').hidden){Modal.close();return}if(!$('#xs-settings').hidden){Settings.close();return}if(Replay.on){Replay.exit();return}if(Room.cur){Room.exit();return}}
      if(k==='/'){e.preventDefault();$('#device-search')?.focus();return}
      if(k==='+'||k==='='){zoomScene(.85);return}
      if(k==='-'||k==='_'){zoomScene(1.18);return}
      if(Room.cur&&(k==='['||k===']')){Room.step(k===']'?1:-1);return}
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','q','e'].includes(k)){if(!stage.matches(':hover')&&document.activeElement!==document.body&&!document.fullscreenElement)return;e.preventDefault();this.down.add(e.shiftKey&&k.startsWith('Arrow')?'S'+k:k)}
    });
    document.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;this.down.delete(k);this.down.delete('S'+k)});
    window.addEventListener('blur',()=>this.down.clear());
  },
  step(){
    if(!this.down.size||typeof controls==='undefined')return;
    const d=this.down,off=camera.position.clone().sub(controls.target),dist=off.length();
    const fwd=new THREE.Vector3(-off.x,0,-off.z).normalize(),right=new THREE.Vector3().crossVectors(fwd,new THREE.Vector3(0,1,0));
    const sp=dist*.012,mv=new THREE.Vector3();
    if(d.has('ArrowUp')||d.has('w'))mv.add(fwd);if(d.has('ArrowDown')||d.has('s'))mv.sub(fwd);
    if(d.has('ArrowRight')||d.has('d'))mv.add(right);if(d.has('ArrowLeft')||d.has('a'))mv.sub(right);
    if(mv.lengthSq()){mv.normalize().multiplyScalar(sp);camera.position.add(mv);controls.target.add(mv)}
    let rot=0;if(d.has('q')||d.has('SArrowLeft'))rot+=.025;if(d.has('e')||d.has('SArrowRight'))rot-=.025;
    if(rot){off.applyAxisAngle(new THREE.Vector3(0,1,0),rot);camera.position.copy(controls.target).add(off)}
    let tilt=0;if(d.has('SArrowUp'))tilt-=.02;if(d.has('SArrowDown'))tilt+=.02;
    if(tilt){const sph=new THREE.Spherical().setFromVector3(off);sph.phi=Math.max(.08,Math.min(controls.maxPolarAngle||1.5,sph.phi+tilt));off.setFromSpherical(sph);camera.position.copy(controls.target).add(off)}
    cameraTween=null;controls.update();
  }
};

/* ---------- 2: quick action bar ---------- */
function renderQuickbar(){
  const q=$('#xs-quickbar');if(!q)return;
  const on=onList(),lights=LIGHTS.filter(active).length,acs=ACS.filter(active).length;
  q.innerHTML=`<div class="xs-q-count"><b>${linked('ha')?on.length:'—'}</b><span>${T('devices on','อุปกรณ์เปิดอยู่')}</span><small>${linked('ha')?T(`${lights} lights · ${acs} AC`,`ไฟ ${lights} · แอร์ ${acs}`):T('not connected yet','ยังไม่ได้เชื่อมต่อ')}</small></div>
   <button type="button" data-q="leave">${I.door}<span>${T('Leaving check','ก่อนออกจากห้อง')}</span></button>
   <button type="button" data-q="alloff">${I.power}<span>${T('All off','ปิดทั้งหมด')}</span></button>
   <button type="button" data-q="lights">${I.bulb}<span>${lights===3?T('Lights off','ปิดไฟทั้งหมด'):T('Lights on','เปิดไฟทั้งหมด')}</span></button>
   <button type="button" data-q="ac">${I.snow}<span>${acs===2?T('AC off','ปิดแอร์ทั้งหมด'):T('AC on · 25°','เปิดแอร์ · 25°')}</span></button>`;
  $$('[data-q]',q).forEach(b=>{b.title=b.textContent.trim();b.addEventListener('click',()=>Quick[b.dataset.q]())});
  try{renderSchedChip()}catch(e){}
  fitQuickbar();
}
/* quick bar: drop labels step by step when it is wider than the 3D view (laptops, tablets) */
function fitQuickbar(){const q=$('#xs-quickbar');if(!q||q.hidden)return fitToolbar();q.classList.remove('c1','c2');const st=stage?stage.clientWidth-24:1e4;const over=()=>q.scrollWidth>Math.min(st,q.clientWidth+1)||q.scrollWidth>st;
  if(over())q.classList.add('c1');if(over())q.classList.add('c2');fitToolbar()}
/* right toolbar: stays one tall column; on short screens slide it up so it ends above the quick bar, and use smaller buttons if it still does not fit */
function fitToolbar(){const tb=$('.map-toolbar');if(!tb)return;tb.classList.remove('xs-tbs','xs-tbs2');tb.style.top='';tb.style.transform='';if(getComputedStyle(tb).gridAutoFlow.includes('column'))return;
  const par=(tb.offsetParent||tb.parentElement).getBoundingClientRect(),s=(stage||tb.parentElement).getBoundingClientRect(),q=$('#xs-quickbar');
  const lim=()=>{const a=tb.getBoundingClientRect();let lo=s.bottom-10;if(q&&!q.hidden){const b=q.getBoundingClientRect();if(a.left<b.right+8&&a.right>b.left-8)lo=Math.min(lo,b.top-10)}return lo};
  let hi=s.top+10;{const t0=tb.getBoundingClientRect();$$('.stage-top button,.stage-top a,.stage-top input,.stage-top select').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.height&&r.left<t0.right+6&&r.right>t0.left-6)hi=Math.max(hi,r.bottom+8)})}
  let a=tb.getBoundingClientRect();
  if(a.height>lim()-hi){tb.classList.add('xs-tbs');a=tb.getBoundingClientRect()}
  if(a.height>lim()-hi){tb.classList.add('xs-tbs2');a=tb.getBoundingClientRect()}
  const lo=lim();if(a.bottom>lo||a.top<hi){const top=Math.max(hi,Math.min(a.top,lo-a.height));tb.style.transform='none';tb.style.top=(top-par.top)+'px'}}
window.addEventListener('resize',()=>{clearTimeout(fitQuickbar.t);fitQuickbar.t=setTimeout(fitQuickbar,150)});
function setDev(k,v){if(!(k in state.devices))return;if(v){const room=k.startsWith('acA3')||k==='lightA3'||k==='cctv'||k.startsWith('plugA3')?'A3':'A4';state.mains[room]=true;const br=k.startsWith('light')?(k==='lightA3'?'lightA3':'lightA4'):k.startsWith('ac')?k:(room==='A3'?'plugA3':'plugA4');if(br in state.breakers)state.breakers[br]=true;if(typeof pluggedInto!=='undefined'&&pluggedInto[k])state.devices[pluggedInto[k]]=true}state.devices[k]=v}
const Quick={
  alloff(){return act('quick',()=>this._alloff())},lights(){return act('quick',()=>this._lights())},ac(){return act('quick',()=>this._ac())},
  _alloff(){if(Replay.on)return Replay.blocked();[...LIGHTS,...ACS,'tv'].forEach(k=>state.devices[k]=false);refresh();toast(T('All off: 3 lights (Zigbee) + both AC and TV (IR). Outlets and CCTV have no smart control.','ปิดทั้งหมดแล้ว: ไฟ 3 จุด (Zigbee) + แอร์ 2 เครื่องและทีวี (IR) · ปลั๊กและกล้องไม่มีตัวสั่งงาน'))},
  _lights(){if(Replay.on)return Replay.blocked();const allOn=LIGHTS.every(active);LIGHTS.forEach(k=>{setDev(k,!allOn);if(!allOn)state.dim[k]=100});refresh();toast(allOn?T('All lights off','ปิดไฟทั้งหมดแล้ว'):T('All lights on · 100%','เปิดไฟทั้งหมด · 100%'))},
  _ac(){if(Replay.on)return Replay.blocked();const allOn=ACS.every(active);ACS.forEach(k=>{setDev(k,!allOn);if(!allOn){state.ac[k].mode='cool';state.ac[k].set=25}});refresh();toast(allOn?T('Both AC off','ปิดแอร์ทั้ง 2 ห้องแล้ว'):T('Both AC on · cool 25°C','เปิดแอร์ทั้ง 2 ห้อง · cool 25°C'))},
  leave(){Leave.open()}
};
const Leave={open(){
  const items=onList().filter(k=>k!=='cctv');
  const row=k=>`<label class="xs-check"><input type="checkbox" data-k="${k}" checked><span><b>${esc(keyLabel[k]||k)}</b><small>${esc(roomName(/Transition|Middle/.test(k)||k==='tv'?'TRANSITION':deviceRoom[k]==='A3'?'A3':'A4'))}</small></span></label>`;
  Modal.open(`<div class="xs-mh"><div><small>${T('Before you leave','ก่อนออกจากห้อง')}</small><h3>${items.length?T(`${items.length} things are still on`,`ยังเปิดอยู่ ${items.length} อย่าง`):T('All clear','เรียบร้อย ไม่มีอะไรเปิดค้าง')}</h3></div><button class="xs-x" data-close>${I.x}</button></div>
   ${items.length?`<p class="xs-muted">${T('Tick what to switch off. CCTV stays on.','เลือกสิ่งที่จะปิด กล้อง CCTV เปิดไว้ตลอด')}</p><div class="xs-checks">${items.map(row).join('')}</div>
   <div class="xs-mf"><button class="xs-btn" data-close>${T('Cancel','ยกเลิก')}</button><button class="xs-btn primary" id="xs-leave-go">${I.power}${T('Switch off selected','ปิดที่เลือก')}</button></div>`:`<p class="xs-muted">${T('Lights, AC, TV and outlets are off. CCTV is recording.','ไฟ แอร์ ทีวี และปลั๊กปิดหมดแล้ว กล้อง CCTV ยังบันทึกอยู่')}</p><div class="xs-mf"><button class="xs-btn primary" data-close>OK</button></div>`}`,'xs-leave');
  const go=$('#xs-leave-go');if(go)go.addEventListener('click',()=>{if(Replay.on){Modal.close();return Replay.blocked()}let n=0;act('leave',()=>{$$('#xs-modal input[data-k]').forEach(c=>{if(c.checked){state.devices[c.dataset.k]=false;n++}});refresh()});Modal.close();toast(T(`Switched off ${n} · ready to leave`,`ปิดแล้ว ${n} อย่าง · ออกจากห้องได้เลย`))});
}};

/* ---------- modal helper ---------- */
const Modal={open(html,cls=''){setVVH();document.documentElement.classList.add('xs-modal-open');const m=$('#xs-modal'),c=$('.xs-modal-card',m);c.scrollTop=0;c.className='xs-modal-card '+cls;c.innerHTML=html;m.hidden=false;$$('[data-close]',c).forEach(b=>b.addEventListener('click',()=>Modal.close()));i18n(c)},
  close(){const m=$('#xs-modal');if(m.hidden)return;m.hidden=true;document.documentElement.classList.remove('xs-modal-open');if(Welcome.isOpen){Welcome.isOpen=false;S.welcomed=true;save()}}};

/* ---------- 10: display settings ---------- */
const Settings={
  toggle(){const p=$('#xs-settings');p.hidden?this.open():this.close()},
  close(){const p=$('#xs-settings');if(p)p.hidden=true;$('#xs-settings-btn')?.classList.remove('active')},
  open(){const p=$('#xs-settings');const seg=(v,l)=>`<button type="button" data-day="${v}" class="${S.dayMode===v||(v==='manual'&&false)?'active':''}">${l}</button>`;
    const dm=S.dayMode==='auto'?'auto':(typeof isNight!=='undefined'&&isNight?'night':'day');
    const chk=(id,on,l,sub='')=>`<label class="xs-sw"><input type="checkbox" id="${id}" ${on?'checked':''}><span><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
    p.innerHTML=`<div class="xs-sh"><b>${T('Display settings','ตั้งค่าการแสดงผล')}</b><button class="xs-x" type="button" id="xs-set-x">${I.x}</button></div>
     <div class="xs-sl">${T('Day / night','กลางวัน / กลางคืน')}</div>
     <div class="xs-seg">${['auto','day','night'].map(v=>`<button type="button" data-day="${v}" class="${dm===v?'active':''}">${v==='auto'?I.history+T('Auto','อัตโนมัติ'):v==='day'?I.sun+T('Day','กลางวัน'):I.moon+T('Night','กลางคืน')}</button>`).join('')}</div>
     <small class="xs-note">${T('Auto follows the real clock: night 18:00–06:00','อัตโนมัติเปลี่ยนตามเวลาจริง: กลางคืน 18:00–06:00')}</small>
     <div class="xs-sl">${T('Touch screen','จอสัมผัส')}</div>
     <div class="xs-seg">${['auto','on','off'].map(v=>`<button type="button" data-touch="${v}" class="${(S.touch||'auto')===v?'active':''}">${v==='auto'?T('Auto','อัตโนมัติ'):v==='on'?T('Big buttons','ปุ่มใหญ่'):T('Off','ปิด')}</button>`).join('')}</div>
     <small class="xs-note">${TOUCH_Q?T('Set by ?touch= in the link','ตั้งจาก ?touch= ในลิงก์'):T('Bigger buttons for finger taps · auto turns on for touch screens','ปุ่มใหญ่ขึ้นสำหรับกดด้วยนิ้ว · อัตโนมัติจะเปิดเองเมื่อเป็นจอสัมผัส')}</small>
     <div class="xs-sl">${T('Labels','ป้ายชื่อ')}</div>
     ${chk('xs-o-labels',S.labels,T('Always show device names','แสดงชื่ออุปกรณ์ตลอด'),T('Otherwise on hover / tap','ถ้าปิด ชื่อขึ้นเมื่อชี้หรือแตะ'))}
     ${chk('xs-o-rooms',S.roomTags,T('Room names + temperature','ชื่อห้อง + อุณหภูมิ/ความชื้น'))}
     <div class="xs-sl">${T('Icon groups','กลุ่มไอคอน')}</div>
     ${chk('xs-o-g-light',S.groups.light,T('Lights','ไฟ'))}${chk('xs-o-g-device',S.groups.device,T('AC · TV · breakers','แอร์ · ทีวี · เบรกเกอร์'))}${chk('xs-o-g-sensor',S.groups.sensor,T('Sensors · CCTV','เซนเซอร์ · กล้อง'))}
     <div class="xs-sl">${T('Layout','หน้าจอ')}</div>
     ${chk('xs-o-quick',S.quickbar,T('Quick action bar','แถบปุ่มลัดด้านล่าง'))}
     ${chk('xs-o-hw',S.hwOnly,T('Only devices we really have','แสดงเฉพาะอุปกรณ์ที่มีจริง'),T('Hides simulated outlets and CCTV','ซ่อนปลั๊กและกล้องที่ยังเป็นข้อมูลจำลอง'))}
     <div class="xs-sl">${T('Simulate events (demo)','จำลองเหตุการณ์ (เดโม)')}</div>
     ${chk('xs-s-acfail',Sim.acFail.acA4,T('AC A4 ignores the IR command','แอร์ A4 สั่งแล้วไม่ติด'))}
     ${chk('xs-s-meteroff',Sim.meterOff.A4,T('Meter A4 goes offline','มิเตอร์ตู้ A4 ขาดการติดต่อ'))}
     ${chk('xs-s-load',Sim.highLoad.A3,T('High load on board A3','ตู้ A3 โหลดสูง'))}
     ${chk('xs-s-sensoroff',Sim.sensorOff.A4,T('Room A4 sensor goes offline','เซนเซอร์ห้อง A4 ขาดการติดต่อ'))}
     ${chk('xs-s-hot',Sim.hot.A4,T('Room A4 too hot (AC can\'t keep up)','ห้อง A4 ร้อนเกิน (แอร์เย็นไม่ทัน)'))}
     ${chk('xs-s-lightfail',Sim.lightFail.lightA4,T('Light A4 switched on but stays dark','ไฟ A4 สั่งเปิดแล้วไม่ติด'))}
     ${chk('xs-s-camoff',Sim.camOff[2],T('Counting camera 2 (A4) goes offline','กล้องนับคน 2 (A4) ขาดการติดต่อ'))}
     ${chk('xs-s-edgeoff',Sim.edgeOff,T(`Edge ${HOUSE_TAG} loses the server`,`Edge ${HOUSE_TAG} ต่อ Server ไม่ได้`))}
     ${chk('xs-s-after',Sim.afterHours,T('Pretend it is after hours (19:00)','สมมติว่าเลยเวลาเลิกงาน (19:00)'))}
     <div class="xs-sf"><small>${T('Saved in this browser','จำไว้ในเบราว์เซอร์นี้')}</small><button type="button" class="xs-link" id="xs-reset">${T('Reset','คืนค่าเริ่มต้น')}</button></div>`;
    p.hidden=false;$('#xs-settings-btn')?.classList.add('active');
    $('#xs-set-x').onclick=()=>this.close();
    $$('[data-day]',p).forEach(b=>b.onclick=()=>{Day.set(b.dataset.day);this.open()});
    $$('[data-touch]',p).forEach(b=>b.onclick=()=>{S.touch=b.dataset.touch;save();applyTouch();this.open()});
    const bind=(id,fn)=>{$('#'+id).onchange=e=>{fn(e.target.checked);save();applyPinClasses();renderQuickbar()}};
    bind('xs-o-labels',v=>S.labels=v);bind('xs-o-hw',v=>S.hwOnly=v);
    const sim=(id,fn)=>{$('#'+id).onchange=e=>{fn(e.target.checked);meterTick()}};
    sim('xs-s-acfail',v=>{Sim.acFail.acA4=v;if(active('acA4'))acOnAt.acA4=Date.now();else if(v){setDev('acA4',true);refresh()}});sim('xs-s-meteroff',v=>Sim.meterOff.A4=v);sim('xs-s-load',v=>Sim.highLoad.A3=v);sim('xs-s-after',v=>Sim.afterHours=v);sim('xs-s-sensoroff',v=>Sim.sensorOff.A4=v);sim('xs-s-hot',v=>Sim.hot.A4=v);sim('xs-s-edgeoff',v=>Sim.edgeOff=v);sim('xs-s-camoff',v=>Sim.camOff[2]=v);sim('xs-s-lightfail',v=>{Sim.lightFail.lightA4=v;if(v&&!active('lightA4'))act('device',()=>{setDev('lightA4',true);refresh()});lightOnAt.lightA4=Date.now()});bind('xs-o-rooms',v=>S.roomTags=v);bind('xs-o-quick',v=>S.quickbar=v);
    ['light','device','sensor'].forEach(g=>bind('xs-o-g-'+g,v=>S.groups[g]=v));
    $('#xs-reset').onclick=()=>{const w=S.welcomed;S=JSON.parse(JSON.stringify(DEF));S.welcomed=w;save();applyTouch();Day.set('day');try{setHeatmap(false)}catch(e){}applyPinClasses();renderQuickbar();this.open();toast(T('Display settings reset','คืนค่าการแสดงผลแล้ว'))};
    // place under the button / weather chip
    const anchor=$('#xs-settings-btn');const r=anchor.getBoundingClientRect();const w=280;
    if(window.innerWidth<=860){p.style.left='8px';p.style.right='8px';p.style.top='auto';p.style.bottom='8px';p.style.width='auto'}
    else{p.style.width=w+'px';p.style.left=Math.max(8,r.left-w-10)+'px';p.style.top=Math.max(70,Math.min(window.innerHeight-p.offsetHeight-12,r.top-120))+'px';p.style.right='auto';p.style.bottom='auto'}
  }
};

/* ---------- 7: weather + clock + auto day/night ---------- */
const Day={
  set(mode){S.dayMode=mode==='auto'?'auto':'manual';if(mode==='auto')this.auto(true);else{S.night=mode==='night';try{setNight(S.night)}catch(e){}}save();renderWx()},
  nightNow(){const h=new Date().getHours();return h>=18||h<6},
  auto(force){if(S.dayMode!=='auto'||Replay.on)return;const n=this.nightNow();if(force||n!==isNight){try{setNight(n)}catch(e){}}}
};
function demo_weatherNow(){const m=nowMin(),t=outdoorTemp(m),h=m/60;const night=h>=18||h<6;const cond=night?'moon':(h>=13&&h<17?'cloudsun':'sun');
  return{t,icon:I[cond],label:night?T('Clear night','ฟ้าโปร่ง'):cond==='cloudsun'?T('Partly cloudy','มีเมฆบางส่วน'):T('Sunny','แดดจัด'),hum:Math.round(70-(t-27)*3)}}
function renderWx(){const b=$('#xs-wx');if(!b)return;const w=weatherNow(),n=new Date();
  const d=n.toLocaleDateString(TH()?'th-TH':'en-GB',{weekday:'short',day:'numeric',month:'short'});
  b.innerHTML=`${w.icon}<span class="xs-wx-t">${w.t==null?'—':w.t.toFixed(0)+'°C'}</span><span class="xs-wx-c"><b>${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}</b><small>${d}</small></span>${S.dayMode==='auto'?`<em>${T('AUTO','อัตโนมัติ')}</em>`:''}`;
  b.title=w.t==null?T('Outdoor weather: not connected yet','อากาศภายนอก: ยังไม่ได้เชื่อมต่อ'):`${w.label} · ${w.t}°C · ${T('humidity','ความชื้น')} ${w.hum==null?'—':w.hum+'%'}${'weatherNow' in (window.VillageDataSource||{})?'':' (demo)'}`}

/* ---------- 3: energy panel ---------- */
const Energy={tab:'today',
  open(tab){this.tab=tab||this.tab;Modal.open('<div id="xs-energy"></div>','xs-energy-card');this.render();clearInterval(this.iv);if(noKwh())this.iv=setInterval(()=>{if($('#xs-energy'))this.renderNow();else clearInterval(this.iv)},5000)},
  /* real source without day totals: only what the meters report now. No kWh, cost, charts or CSV made from the demo day. */
  renderNow(){
    const box=$('#xs-energy');if(!box)return;const nc=!linked('ha'),R=['A3','A4'].map(r=>[r,meter(r)||{offline:true}]),ok=R.filter(([,m])=>!m.offline),W=ok.reduce((a,[,m])=>a+(m.W||0),0),miss=R.filter(([,m])=>m.offline).map(([r])=>r);
    const kpi=(l,v,u,sub,c='')=>`<div class="xs-kpi ${c}"><small>${l}</small><b>${v}${v==='—'?'':`<em>${u}</em>`}</b><span>${sub}</span></div>`;
    const html=`<div class="xs-mh"><div><small>${T('Energy & cost','พลังงานและค่าไฟ')} · ${srcBadge(['meter'])}</small><h3>${T('Room A3 / A4','ห้อง A3 / A4')}</h3></div><div class="xs-mh-r"><button class="xs-x" data-close aria-label="${T('Close','ปิด')}">${I.x}</button></div></div>
      <div class="xs-kpis three">${kpi(T('Using now','ใช้อยู่ตอนนี้'),ok.length?fmt(W/1000,2):'—','kW',nc?T('meters not connected yet','ยังไม่ได้เชื่อมต่อมิเตอร์'):!ok.length?T('no meter data','ไม่มีข้อมูลมิเตอร์'):miss.length?T(`without board ${miss[0]} (no data)`,`ไม่รวมตู้ ${miss[0]} (ไม่มีข้อมูล)`):T('from the 2 meters','จากมิเตอร์ 2 ตัว'),'big')}
       ${kpi(T('Used today','ใช้ไปวันนี้'),'—','',T('no daily total yet','ยังไม่มียอดรายวัน'))}${kpi(T('Cost today','ค่าไฟวันนี้'),'—','',T('needs the daily total','ต้องมียอดรายวันก่อน'))}</div>
      <div class="xs-chart-h"><b>${T('By board, right now','แยกตามตู้ ตอนนี้')}</b></div>
      ${R.map(([r,m])=>`<div class="xs-room-e"><span>${r==='A3'?T('Board A3','ตู้ A3'):T('Board A4 (A4 + transition)','ตู้ A4 (A4 + ทางเชื่อม)')}</span><b>${m.offline?'—':fmt(m.W)+' W'}</b><small>${m.offline?(nc?T('meter not connected yet','ยังไม่ได้เชื่อมต่อมิเตอร์'):T('no meter data','ไม่มีข้อมูลมิเตอร์')):m.outage?T('no power','ไม่มีไฟ'):`${T('AC','แอร์')} ${fmt(m.acW)} W · ${T('other','อื่น ๆ')} ${fmt(m.other)} W · ${m.A.toFixed(2)} A`}</small></div>`).join('')}
      <p class="xs-tip">${T('Daily totals, cost, charts and the CSV file appear once the energy history from the meters is linked.','ยอดรายวัน ค่าไฟ กราฟ และไฟล์ CSV จะขึ้นเมื่อเชื่อมต่อประวัติพลังงานจากมิเตอร์แล้ว')}</p>`;
    if(box._h===html)return;box._h=html;box.innerHTML=html;$$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close())},
  render(){
    const box=$('#xs-energy');if(!box)return;if(noKwh())return this.renderNow();
    const today=dayAt(0),nm=nowMin(),e=dayEnergy(today,nm),ref=dayAt(-7),y=dayEnergy(ref,nm),yFull=dayEnergy(ref);const wd=ref.toLocaleDateString(TH()?'th-TH':'en-GB',{weekday:'long'});
    const live={total:meterTotals().W},diff=y.total?((e.total-y.total)/y.total*100):0;
    const cat=[['acA3',T('AC · A3 (clamp 2)','แอร์ A3 (สาย 2)'),'#3aa0ff'],['otherA3',T('Other · A3','อื่น ๆ A3'),'#8b9cff'],['acA4',T('AC · A4 (clamp 2)','แอร์ A4 (สาย 2)'),'#22c6dd'],['otherA4',T('Other · A4 + transition','อื่น ๆ A4 + ทางเชื่อม'),'#f5c542']];
    const tabs=`<div class="xs-tabs">${[['today',T('Today','วันนี้')],['week',T('7 days','7 วัน')]].map(([k,l])=>`<button type="button" data-t="${k}" class="${this.tab===k?'active':''}">${l}</button>`).join('')}</div>`;
    let body='';
    if(this.tab==='today'){
      const max=Math.max(...e.hourly,...yFull.hourly,.01);const hNow=Math.floor(nm/60);
      const bars=e.hourly.map((v,i)=>`<i class="${i>hNow?'future':''}${i===hNow?' now':''}" style="height:${(v/max*100).toFixed(1)}%" title="${String(i).padStart(2,'0')}:00 · ${v.toFixed(2)} kWh"></i>`).join('');
      const line=yFull.hourly.map((v,i)=>`${(i+.5)/24*100},${(100-v/max*100).toFixed(1)}`).join(' ');
      body=`<div class="xs-kpis">
        <div class="xs-kpi big"><small>${T('Used today (so far)','ใช้ไปวันนี้ (ถึงตอนนี้)')}</small><b>${e.total.toFixed(1)}<em>kWh</em></b><span class="${diff>0?'up':'down'}">${diff>0?'▲':'▼'} ${Math.abs(diff).toFixed(0)}% ${T(`vs last ${wd}, same time`,`เทียบ${wd}ที่แล้ว เวลาเดียวกัน`)}</span></div>
        <div class="xs-kpi"><small>${T('Cost today','ค่าไฟวันนี้')}</small><b>฿${fmt(e.total*RATE)}</b><span>${T(`at ฿${RATE}/kWh`,`หน่วยละ ฿${RATE}`)}</span></div>
        <div class="xs-kpi"><small>${T('Using now','ใช้อยู่ตอนนี้')}</small><b>${fmt(live.total/1000,2)}<em>kW</em></b><span>${T('from the 2 meters (demo)','จากมิเตอร์ 2 ตัว (จำลอง)')}</span></div>
        <div class="xs-kpi"><small>${T(`Last ${wd} total`,`ทั้ง${wd}ที่แล้ว`)}</small><b>${yFull.total.toFixed(1)}<em>kWh</em></b><span>฿${fmt(yFull.total*RATE)}</span></div></div>
       <div class="xs-chart-h"><b>${T('By hour','รายชั่วโมง')}</b><span><i class="sw today"></i>${T('today','วันนี้')} <i class="sw yest"></i>${T(`last ${wd}`,`${wd}ที่แล้ว`)}</span></div>
       <div class="xs-chart"><div class="xs-bars">${bars}</div><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${line}"/></svg></div>
       <div class="xs-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
       <div class="xs-split"><div><div class="xs-chart-h"><b>${T('What the meters measure','แยกตามที่มิเตอร์วัดได้')}</b></div>${cat.map(([k,l,c])=>{const v=e[k],p=e.total?v/e.total*100:0;return`<div class="xs-row"><span><i style="background:${c}"></i>${l}</span><div class="xs-bar"><i style="width:${p.toFixed(1)}%;background:${c}"></i></div><b>${v.toFixed(1)} kWh</b><em>${p.toFixed(0)}%</em></div>`}).join('')}<p class="xs-note">${T('Other = board total (clamp 1) − AC (clamp 2): lights, outlets, TV and CCTV together. The hardware cannot split them further.','อื่น ๆ = ไฟรวม (สาย 1) − แอร์ (สาย 2) คือไฟ ปลั๊ก ทีวี และกล้องรวมกัน อุปกรณ์ชุดนี้แยกละเอียดกว่านี้ไม่ได้')}</p></div>
       <div><div class="xs-chart-h"><b>${T('By room','แยกตามห้อง')}</b></div>${[['A3',T('Board A3','ตู้ A3')],['A4',T('Board A4 (A4 + transition)','ตู้ A4 (A4 + ทางเชื่อม)')]].map(([k,l])=>{const v=e[k],p=e.total?v/e.total*100:0;return`<div class="xs-room-e"><span>${l}</span><b>${v.toFixed(1)} kWh</b><small>฿${fmt(v*RATE)} · ${p.toFixed(0)}% · ${T('compressor','คอมเพรสเซอร์')} ${e.acRun['ac'+k].toFixed(1)} ${T('h','ชม.')}</small><div class="xs-bar"><i style="width:${p.toFixed(1)}%"></i></div></div>`}).join('')}
       <p class="xs-tip">${tipFor(e)}</p></div></div>`;
    }else{
      const days=[...Array(7)].map((_,i)=>{const d=dayAt(i-6);const en=i===6?e:dayEnergy(d);return{d,en}});const max=Math.max(...days.map(x=>x.en.total),.01);const sum=days.reduce((a,x)=>a+x.en.total,0);
      body=`<div class="xs-kpis three"><div class="xs-kpi big"><small>${T('Last 7 days','7 วันล่าสุด')}</small><b>${sum.toFixed(1)}<em>kWh</em></b><span>฿${fmt(sum*RATE)}</span></div><div class="xs-kpi"><small>${T('Daily average','เฉลี่ยต่อวัน')}</small><b>${(sum/7).toFixed(1)}<em>kWh</em></b><span>฿${fmt(sum/7*RATE)}</span></div><div class="xs-kpi"><small>${T('Month estimate','ประมาณทั้งเดือน')}</small><b>฿${fmt(sum/7*30*RATE)}</b><span>${T('30 days at this pace','30 วันถ้าใช้แบบนี้')}</span></div></div>
       <div class="xs-week">${days.map(({d,en},i)=>`<div class="${isWeekend(d)?'we':''}${i===6?' today':''}"><b>${en.total.toFixed(1)}</b><i style="height:${(en.total/max*100).toFixed(1)}%"></i><span>${d.toLocaleDateString(TH()?'th-TH':'en-GB',{weekday:'short'})}<small>${d.getDate()}</small></span></div>`).join('')}</div>
       <p class="xs-tip">${T('Weekends use almost nothing: only CCTV and outlet standby. Today counts up to now.','วันเสาร์-อาทิตย์แทบไม่ใช้ไฟ เหลือแค่กล้องและปลั๊ก standby · วันนี้นับถึงตอนนี้')}</p>`;
    }
    box.innerHTML=`<div class="xs-mh"><div><small>${T('Energy & cost','พลังงานและค่าไฟ')} · ${srcBadge(['meter','dayEnergy'])}</small><h3>${T('Room A3 / A4','ห้อง A3 / A4')}</h3></div><div class="xs-mh-r"><button class="xs-btn" id="xs-csv" type="button">${I.down}${T('CSV · 30 days','CSV · 30 วัน')}</button><button class="xs-x" data-close>${I.x}</button></div></div>${tabs}${body}`;
    $('#xs-csv',box).onclick=()=>downloadCSV(30);
    $$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close());
    $$('[data-t]',box).forEach(b=>b.onclick=()=>{this.tab=b.dataset.t;this.render()});
  }
};
function tipFor(e){const ac=e.acA3+e.acA4,p=e.total?ac/e.total*100:0;return T(`AC is ${p.toFixed(0)}% of today's use. Raising both setpoints by 1°C saves roughly 6–8% of AC energy.`,`แอร์คิดเป็น ${p.toFixed(0)}% ของไฟวันนี้ ตั้งแอร์สูงขึ้น 1°C ประหยัดไฟแอร์ได้ราว 6–8%`)}

/* ---------- 1: replay the day ---------- */
const Replay={on:false,day:0,min:0,playing:false,timer:0,snap:null,nightBefore:false,scrubbing:false,
  toggle(){this.on?this.exit():this.enter()},
  blocked(){toast(T('Replay is on · press "Back to now" to control devices','กำลังย้อนดู · กด "กลับมาตอนนี้" ก่อนสั่งงาน'))},
  enter(){
    if(Room.cur)Room.exit();
    this.snap=JSON.parse(JSON.stringify({devices:state.devices,dim:state.dim,ac:state.ac,mains:state.mains,breakers:state.breakers}));
    this.nightBefore=typeof isNight!=='undefined'&&isNight;this.on=true;this.day=0;this.min=Math.max(0,nowMin()-60);
    $('#xs-replay').hidden=false;$('#xs-replay-btn')?.classList.add('active');stage.classList.add('xs-replaying');applyPinClasses();this.render();this.apply();
  },
  exit(){
    if(!this.on)return;this.pause();this.on=false;const s=this.snap;
    if(s){Object.assign(state.devices,s.devices);Object.assign(state.dim,s.dim);state.ac.acA3=s.ac.acA3;state.ac.acA4=s.ac.acA4;Object.assign(state.mains,s.mains);Object.assign(state.breakers,s.breakers)}
    try{setNight(this.nightBefore)}catch(e){}Day.auto();
    $('#xs-replay').hidden=true;$('#xs-replay-btn')?.classList.remove('active');stage.classList.remove('xs-replaying');applyPinClasses();refresh();toast(T('Back to now','กลับมาตอนนี้แล้ว'));
  },
  maxMin(){return this.day===0?nowMin():1439},
  apply(){
    const d=dayAt(this.day),sim=simAt(d,this.min);
    Object.assign(state.devices,sim.dev);Object.assign(state.dim,sim.dim);state.mains.A3=state.mains.A4=true;Object.keys(state.breakers).forEach(k=>state.breakers[k]=true);
    state.ac.acA3.room=sim.temp.acA3;state.ac.acA4.room=sim.temp.acA4;
    const h=this.min/60;try{setNight(h>=18||h<6)}catch(e){}
    refresh();this.renderNow(sim);
  },
  play(){if(this.playing)return this.pause();this.playing=true;if(this.min>=this.maxMin()-5)this.min=0;this.renderBtn();
    this.timer=setInterval(()=>{this.min=Math.min(this.maxMin(),this.min+10);this.apply();this.renderHead();if(this.min>=this.maxMin())this.pause()},220)},
  pause(){this.playing=false;clearInterval(this.timer);this.renderBtn()},
  events(d){
    const s=schedule(d),ev=[];if(s.weekend)return[{m:0,t:T('Weekend · building closed, CCTV recording','วันหยุด · ปิดอาคาร กล้องบันทึกตลอด'),c:'cctv'}];
    const add=(m,en,th,c)=>ev.push({m,t:T(en,th),c});
    add(s.lightA3[0],'Light A3 on','เปิดไฟ A3','light');add(s.lightMiddle[0],'Transition light on','เปิดไฟทางเชื่อม','light');add(s.lightA4[0],'Light A4 on','เปิดไฟ A4','light');
    add(s.acA3[0],'AC A3 on · cool 24°C','เปิดแอร์ A3 · 24°C','ac');add(s.acA4[0],'AC A4 on · cool 24°C','เปิดแอร์ A4 · 24°C','ac');
    s.tv.forEach(r=>{add(r[0],'TV on','เปิดทีวี','tv');add(r[1],'TV off','ปิดทีวี','tv')});
    add(s.acA4[1],'AC A4 off','ปิดแอร์ A4','ac');add(s.acA3[1],'AC A3 off','ปิดแอร์ A3','ac');
    add(s.lightA4[1],'Light A4 off','ปิดไฟ A4','light');add(s.lightA3[1],'Light A3 off','ปิดไฟ A3','light');add(s.lightMiddle[1],'Transition light off · building empty','ปิดไฟทางเชื่อม · ไม่มีคนแล้ว','light');
    return ev.sort((a,b)=>a.m-b.m);
  },
  hhmm(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},
  render(){
    const p=$('#xs-replay'),d=dayAt(this.day),s=schedule(d),ev=this.events(d),cap=this.maxMin();
    const lane=(k,cls,label)=>{const rs=s.weekend?[]:(k==='tv'?s.tv:[s[k]]);return`<div class="xs-lane"><span>${label}</span><div>${rs.map(r=>`<i class="${cls}" style="left:${r[0]/14.4}%;width:${(r[1]-r[0])/14.4}%"></i>`).join('')}</div></div>`};
    const dl=d.toLocaleDateString(TH()?'th-TH':'en-GB',{weekday:'long',day:'numeric',month:'short'});
    p.innerHTML=`<div class="xs-rp-head">
      <button type="button" class="xs-ib" data-day="-1" aria-label="Previous day">${I.left}</button>
      <div class="xs-rp-day"><b>${this.day===0?T('Today','วันนี้'):this.day===-1?T('Yesterday','เมื่อวาน'):dl}</b><small>${dl}</small></div>
      <button type="button" class="xs-ib" data-day="1" aria-label="Next day" ${this.day>=0?'disabled':''}>${I.right}</button>
      <button type="button" class="xs-play" id="xs-rp-play" aria-label="Play">${I.play}</button>
      <div class="xs-rp-now"><b id="xs-rp-time"></b><span id="xs-rp-sum"></span></div>
      <button type="button" class="xs-btn danger" id="xs-rp-exit">${I.x}${T('Back to now','กลับมาตอนนี้')}</button></div>
     <div class="xs-rp-track">
      ${lane('lightA3','l',T('Light A3','ไฟ A3'))}${lane('lightA4','l',T('Light A4','ไฟ A4'))}${lane('acA3','a',T('AC A3','แอร์ A3'))}${lane('acA4','a',T('AC A4','แอร์ A4'))}${lane('tv','t',T('TV','ทีวี'))}
      <div class="xs-rp-ev">${ev.map(x=>`<i class="${x.c}" style="left:${x.m/14.4}%" title="${this.hhmm(x.m)} · ${esc(x.t)}"></i>`).join('')}</div>
      <div class="xs-rp-area">${this.day===0?`<div class="xs-rp-future" style="left:${cap/14.4}%"></div>`:''}<div class="xs-rp-cursor" id="xs-rp-cursor"></div><input type="range" min="0" max="1439" step="5" id="xs-rp-range" aria-label="Time of day"></div>
     </div>
     <div class="xs-rp-axis">${[0,3,6,9,12,15,18,21,24].map(h=>`<span style="left:${h/24*100}%">${String(h).padStart(2,'0')}</span>`).join('')}</div>
     <details class="xs-rp-log"><summary>${T('Building log','บันทึกประจำวัน')} · ${ev.length} ${T('events','เหตุการณ์')}</summary><ul>${ev.map(x=>`<li data-m="${x.m}" class="${x.m>cap?'future':''}"><b>${this.hhmm(Math.max(0,x.m))}</b>${esc(x.t)}</li>`).join('')}</ul></details>`;
    $$('[data-day]',p).forEach(b=>b.onclick=()=>{this.day=Math.min(0,Math.max(-6,this.day+ +b.dataset.day));this.min=Math.min(this.min,this.maxMin());this.render();this.apply()});
    $('#xs-rp-play').onclick=()=>this.play();$('#xs-rp-exit').onclick=()=>this.exit();
    const rg=$('#xs-rp-range');rg.value=this.min;
    rg.oninput=()=>{this.pause();this.scrubbing=true;this.min=Math.min(+rg.value,cap);this.apply();this.renderHead()};rg.onchange=()=>{this.scrubbing=false;rg.value=this.min};
    $$('.xs-rp-log li',p).forEach(li=>li.onclick=()=>{const m=+li.dataset.m;if(m>cap)return;this.pause();this.min=Math.max(0,m);this.apply();this.renderHead()});
    this.renderHead();this.renderBtn();
  },
  renderHead(){const c=$('#xs-rp-cursor'),t=$('#xs-rp-time'),r=$('#xs-rp-range');if(!c)return;c.style.left=(this.min/14.4)+'%';t.textContent=this.hhmm(this.min);if(r&&!this.scrubbing)r.value=this.min},
  renderNow(sim){const s=$('#xs-rp-sum');if(!s)return;const l=LIGHTS.filter(k=>sim.dev[k]).length,a=ACS.filter(k=>sim.dev[k]).length;s.textContent=T(`${l} lights · ${a} AC · ${(sim.w.total/1000).toFixed(2)} kW · A3 ${sim.temp.acA3}° · A4 ${sim.temp.acA4}°`,`ไฟ ${l} · แอร์ ${a} · ${(sim.w.total/1000).toFixed(2)} kW · A3 ${sim.temp.acA3}° · A4 ${sim.temp.acA4}°`)},
  renderBtn(){const b=$('#xs-rp-play');if(b)b.innerHTML=this.playing?I.pause:I.play}
};

/* ---------- 8: ask the building ---------- */
const Ask={
  isQuestion(q){return /[?？]|กี่|ไหน|อะไร|เท่าไ|ไหม|มั้ย|หรือยัง|ยังไง|อย่างไร|^(how|which|what|is|are|any|show|where|why|when)\b/i.test(q.trim())},
  answer(q){
    const s=q.toLowerCase(),L=[];const was=currentLang;if(/[\u0E00-\u0E7F]/.test(q))currentLang='TH';else if(/[a-z]/i.test(q))currentLang='EN';try{
    const on=k=>active(k),lab=k=>keyLabel[k]||k;
    const lightsOn=LIGHTS.filter(on),acOn=ACS.filter(on),w=liveWatts(),e=dayEnergy(dayAt(0),nowMin());
    const has=(...a)=>a.some(x=>s.includes(x));
    const kw=has('ไฟฟ้า','พลังงาน','วัตต์','กิน','power','watt','kw','energy'),cost=has('ค่าไฟ','บาท','cost','bill','price','เงิน');
    if(noKwh()&&(kw||cost)){const t=meterTotals(),ok=[t.a,t.b].some(m=>!m.offline);L.push((ok?T(`Using <b>${fmt(t.W)} W</b> now. `,`ตอนนี้ใช้ไฟ <b>${fmt(t.W)} W</b> · `):T('No meter data right now. ','ตอนนี้ไม่มีข้อมูลมิเตอร์ · '))+T("Today's total is not available yet.",'ยอดรวมวันนี้ยังไม่มีข้อมูล'))}
    else if(kw)L.push(T(`Using <b>${fmt(w.total)} W</b> now · <b>${e.total.toFixed(1)} kWh</b> today so far (≈ ฿${fmt(e.total*RATE)}).`,`ตอนนี้ใช้ไฟ <b>${fmt(w.total)} W</b> · วันนี้ใช้ไปแล้ว <b>${e.total.toFixed(1)} หน่วย</b> (≈ ฿${fmt(e.total*RATE)})`));
    else if(has('ค่าไฟ','บาท','cost','bill','price','เงิน'))L.push(T(`About <b>฿${fmt(e.total*RATE)}</b> today so far (${e.total.toFixed(1)} kWh at ฿${RATE}).`,`ค่าไฟวันนี้ถึงตอนนี้ประมาณ <b>฿${fmt(e.total*RATE)}</b> (${e.total.toFixed(1)} หน่วย × ฿${RATE})`));
    else if(has('แอร์','ac','air','cool','เย็น')&&acReal())L.push(ACS.map(k=>{const i=acInfo(k),v=roomReading(k.slice(2));return `${devName(k)} <b>${!i?T('state unknown','ไม่ทราบสถานะ'):i.on?T('on','เปิดอยู่')+(i.set!=null?` · ${i.set}°C`:''):T('off','ปิดอยู่')}</b> (${T('room','ห้อง')} ${v.offline||v.t==null?'—':v.t.toFixed(1)+'°C'})`}).join('<br>'));
    else if(has('แอร์','ac','air','cool','เย็น'))L.push(acOn.length?T(`<b>${acOn.length} AC on</b>: `,`<b>แอร์เปิดอยู่ ${acOn.length} เครื่อง</b>: `)+acOn.map(k=>`${lab(k)} · ${state.ac[k].mode} ${state.ac[k].set}°C (${T('room','ห้อง')} ${(+state.ac[k].room).toFixed(1)}°C)`).join(' · '):T('No AC is on.','ไม่มีแอร์เปิดอยู่'));
    else if(has('ร้อน','อุณหภูมิ','กี่องศา','temp','hot','warm','ชื้น','humid'))L.push(['A3','TRANSITION','A4'].map(r=>{const v=roomReading(r);return v.offline||v.t==null?`${roomName(r)} <b>—</b> ${T('no sensor data','ไม่มีข้อมูลเซนเซอร์')}`:`${roomName(r)} <b>${v.t.toFixed(1)}°C</b> · ${v.hum}%`}).join('<br>'));
    else if(has('ไฟ','light','lamp','สว่าง'))L.push(lightsOn.length?T(`<b>${lightsOn.length} of 3 lights on</b>: `,`<b>ไฟเปิดอยู่ ${lightsOn.length} จาก 3 ดวง</b>: `)+lightsOn.map(k=>`${lab(k)} ${state.dim[k]}%`).join(' · '):T('All lights are off.','ไฟปิดหมดแล้ว'));
    else if(has('เบรกเกอร์','breaker','ตัด','trip','main'))L.push((()=>{const off=Object.keys(state.breakers).filter(k=>!state.breakers[k]),mo=Object.keys(state.mains).filter(k=>!state.mains[k]);return off.length||mo.length?T('Off: ','ปิดอยู่: ')+[...mo.map(r=>'MAIN '+r),...off].join(', '):T('All breakers and mains are on.','เบรกเกอร์และเมนเปิดครบทุกตัว')})());
    else if(has('ปัญหา','แจ้งเตือน','offline','ออฟไลน์','alert','error','เสีย'))L.push((()=>{const n=$('#notif-badge')?.textContent||'0';return T(`<b>${n}</b> devices need attention · open the bell for the list.`,`มีอุปกรณ์ต้องดู <b>${n}</b> ชิ้น · กดกระดิ่งเพื่อดูรายการ`)})());
    else if(has('ทีวี','tv'))L.push(T(`TV is <b>${on('tv')?'on':'off'}</b>.`,`ทีวี<b>${on('tv')?'เปิด':'ปิด'}</b>อยู่`));
    else if(has('กล้อง','cctv','camera'))L.push(T(`CCTV A3 is <b>${on('cctv')?'recording':'off'}</b>.`,`กล้อง CCTV A3 <b>${on('cctv')?'กำลังบันทึก':'ปิดอยู่'}</b>`));
    else if(has('นาฬิกา','clock'))L.push(T(`Clock is <b>${on('plugA4NW')?'on':'dark'}</b> (NW outlet).`,`นาฬิกา<b>${on('plugA4NW')?'ติดอยู่':'ดับ'}</b> (ปลั๊ก NW)`));
    else if(has('เปิด','on','อะไร','what','ค้าง','leave','ออก'))L.push((()=>{const l=onList();return T(`<b>${l.length} things on</b>: `,`<b>เปิดอยู่ ${l.length} อย่าง</b>: `)+l.map(lab).join(', ')})());
    return L.length?L.join('<br>'):null;
    }finally{currentLang=was}
  },
  show(q){const box=$('#xs-ask');if(!box)return;const a=q?this.answer(q):null;
    const sug=[T('Which AC is on?','แอร์ห้องไหนเปิดอยู่'),T('How many lights are on?','ไฟเปิดอยู่กี่ดวง'),T('How much power now?','ตอนนี้ใช้ไฟเท่าไร'),T('Electricity cost today?','ค่าไฟวันนี้เท่าไร'),T('Which room is hottest?','ห้องไหนร้อนสุด'),T('What is still on?','มีอะไรเปิดค้างอยู่ไหม')];
    box.innerHTML=`${q?`<div class="xs-ask-q">${I.search}<span>${esc(q)}</span></div><div class="xs-ask-a">${a||T("I can answer about lights, AC, temperature, power, cost, breakers, alerts, TV, CCTV and the clock.","ตอบได้เรื่อง ไฟ แอร์ อุณหภูมิ ไฟฟ้า ค่าไฟ เบรกเกอร์ แจ้งเตือน ทีวี กล้อง และนาฬิกา")}</div>`:`<div class="xs-ask-a xs-muted">${T('Ask the building (demo data)','ถามอาคาร (ตอบจากข้อมูลจำลอง)')}</div>`}<div class="xs-ask-s">${sug.map(x=>`<button type="button">${esc(x)}</button>`).join('')}</div>`;
    box.hidden=false;$$('.xs-ask-s button',box).forEach(b=>b.onmousedown=ev=>{ev.preventDefault();const i=$('#device-search');i.value=b.textContent;this.show(b.textContent)})},
  hide(){const b=$('#xs-ask');if(b)b.hidden=true},
  init(){const i=$('#device-search');if(!i)return;
    i.addEventListener('keydown',e=>{if(e.key==='Enter'){const q=i.value.trim();if(this.isQuestion(q)){e.preventDefault();this.show(q)}}else if(e.key==='Escape'){this.hide();i.blur()}});
    i.addEventListener('focus',()=>{if(!i.value.trim())this.show('')});
    i.addEventListener('input',()=>{const q=i.value.trim();if(!q)this.show('');else if(!this.isQuestion(q))this.hide()});
    i.addEventListener('blur',()=>setTimeout(()=>this.hide(),150));
    const ph=()=>{i.placeholder=T('Search devices, or ask: "Which AC is on?"','ค้นหาอุปกรณ์ หรือถาม: "แอร์ห้องไหนเปิดอยู่"')};ph();Ask.ph=ph}
};

/* ---------- 6: welcome / help ---------- */
/* say honestly what is real: demo page, partly connected server, or fully live */
function welcomeNote(){
  if(!LIVE_KEYS.length)return T('Everything here is demo data, not connected to the real building. Press anything — nothing can break.','ทุกค่าในหน้านี้เป็นข้อมูลจำลอง ไม่ได้ต่อกับอาคารจริง กดได้ทุกอย่างไม่ต้องกลัวพัง');
  if(linked('ha'))return T('This page is connected to the building. Switching lights or AC here can switch the real ones.','หน้านี้เชื่อมต่อกับอาคารแล้ว · กดเปิด/ปิดไฟหรือแอร์อาจสั่งของจริง');
  return linked('people')?T('The people count comes from the server. Lights, AC, meters and sensors are not connected yet; outlets, energy history and similar are examples.','จำนวนคนมาจาก server จริง · ไฟ แอร์ มิเตอร์ และเซนเซอร์ยังไม่ได้เชื่อมต่อ · ปลั๊ก ประวัติพลังงาน และส่วนอื่นเป็นค่าตัวอย่าง'):T('Waiting for the server. No real data has arrived yet.','กำลังรอ server · ยังไม่มีข้อมูลจริงเข้ามา')}
const Welcome={isOpen:false,
  tries(){return[
    ['clock',I.power,T('Unplug the clock','ปิดปลั๊ก NW · นาฬิกาดับ'),()=>{Modal.close();setCamera('iso');setTimeout(()=>{cameraTween={t0:performance.now(),duration:900,startPos:camera.position.clone(),endPos:new THREE.Vector3(.75,.8,-2.62),startTarget:controls.target.clone(),endTarget:new THREE.Vector3(.05,.55,-3.05)};setTimeout(()=>{if(state.devices.plugA4NW)toggleDevice('plugA4NW');setTimeout(()=>{if(!state.devices.plugA4NW)toggleDevice('plugA4NW')},2600)},1100)},60)}],
    ['ac',I.snow,T('Turn off AC A3','ปิดแอร์ห้อง A3'),()=>{Modal.close();selectEquipmentPin('acA3');setTimeout(()=>{if(state.devices.acA3)toggleDevice('acA3')},900)}],
    ['cctv',I.cam,T('Look through CCTV','ดูมุมกล้อง CCTV'),()=>{Modal.close();focusView('iso')}],
    ['room',I.full,T('Zoom into Room A4','ซูมเข้าห้อง A4'),()=>{Modal.close();Room.enter('A4')}],
    ['heat',I.therm,T('Temperature heatmap','ดู heatmap อุณหภูมิ'),()=>{Modal.close();if(!heatOn)setHeatmap(true)}],
    ['replay',I.history,T('Replay today','ย้อนดูทั้งวัน'),()=>{Modal.close();if(!Replay.on)Replay.enter();setTimeout(()=>Replay.play(),400)}],
    ['energy',I.bolt,T('Energy & cost','ดูพลังงานและค่าไฟ'),()=>{Energy.open('today')}],
    ['night',I.moon,T('Night mode','โหมดกลางคืน'),()=>{Modal.close();Day.set('night')}],
    ['ask',I.search,T('Ask the building','ถามอาคาร'),()=>{Modal.close();const i=$('#device-search');i.focus();i.value=T('Which AC is on?','แอร์ห้องไหนเปิดอยู่');Ask.show(i.value)}],
    ['leave',I.door,T('Leaving check','ตรวจก่อนออกจากห้อง'),()=>Leave.open()],
    ['sched',I.clock,T('Schedules','ตั้งเวลา'),()=>Sched.open()],
    ['health',I.chip,T('System health','สถานะระบบ'),()=>Health.open()]]},
  open(){
    this.isOpen=true;const tr=this.tries();
    const ctl=[[T('Rotate','หมุน'),T('Drag','ลาก'),T('One finger','ลากนิ้วเดียว'),'Q E'],[T('Pan','เลื่อน'),T('Right-drag / Shift-drag','คลิกขวาลาก / Shift+ลาก'),T('Two fingers','ลากสองนิ้ว'),'W A S D / ↑↓←→'],[T('Zoom','ซูม'),T('Scroll','หมุนลูกกลิ้ง'),T('Pinch','ถ่าง-บีบ'),'+ −'],[T('Tilt','เงย-ก้ม'),'','','Shift + ↑ ↓'],[T('Enter a room','เข้าห้อง'),T('Double-click the floor','ดับเบิลคลิกที่พื้น'),T('Double-tap the floor','แตะสองครั้งที่พื้น'),'[ ]  Esc'],[T('Search / ask','ค้นหา / ถาม'),'','','/']];
    Modal.open(`<div class="xs-w-hero"><div class="xs-w-mark">IV</div><div><h2>Village Twin</h2><p>${T('Innovative Village · Room A3 / A4 digital twin','Innovative Village · ดิจิทัลทวินห้อง A3 / A4')}</p></div><button class="xs-x" data-close>${I.x}</button></div>
     <p class="xs-w-lead">${T('A 3D model of the real rooms, built from photos and a video tour. Click any device to control it where it sits.','โมเดล 3 มิติของห้องจริง สร้างจากรูปถ่ายและวิดีโอ คลิกอุปกรณ์ในโมเดลเพื่อสั่งงานตรงจุดที่มันอยู่')}</p>
     <div class="xs-w-note" id="xs-w-note">${welcomeNote()}</div>
     <div class="xs-sl">${T('Try it','ลองกดดู')}</div>
     <div class="xs-w-try">${tr.map(([k,ic,l])=>`<button type="button" data-try="${k}">${ic}<span>${l}</span></button>`).join('')}</div>
     <div class="xs-sl">${T('Controls','วิธีควบคุม')}</div>
     <table class="xs-w-ctl"><thead><tr><th></th><th>${T('Mouse','เมาส์')}</th><th>${T('Touch','มือถือ')}</th><th>${T('Keyboard','คีย์บอร์ด')}</th></tr></thead><tbody>${ctl.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td><kbd>${r[3]}</kbd></td></tr>`).join('')}</tbody></table>
     <div class="xs-mf"><small class="xs-muted">${T('Open this again with the ? button at the top.','เปิดหน้านี้อีกครั้งได้ที่ปุ่ม ? ด้านบน')}</small><button class="xs-btn primary" data-close>${T('Start','เริ่มใช้งาน')}</button></div>`,'xs-welcome');
    const map=Object.fromEntries(tr.map(x=>[x[0],x[3]]));
    $$('[data-try]').forEach(b=>b.onclick=()=>{this.isOpen&&(S.welcomed=true,save());map[b.dataset.try]()});
  }
};

/* ====================== REAL HARDWARE LAYER (14 Dec, from the backend team's IoT list) ======================
   IRIV SmartHub CM5 (Edge) + SONOFF Dongle-E · Tuya Zigbee switch 2-gang + 1-gang (no neutral: on/off only) ·
   2 × Tuya 2-clamp 80 A meters (one per breaker board: clamp 1 = board total, clamp 2 = room AC) · 1 × Zemismart Zigbee IR remote */
const HW={
  lightA3:{s:'real',en:'Tuya Zigbee switch 2-gang · CH1 (on/off)',th:'สวิตช์ Tuya Zigbee 2 ช่อง · ช่อง 1 (เปิด/ปิด)'},
  lightMiddle:{s:'real',en:'Tuya Zigbee switch 2-gang · CH2 (on/off)',th:'สวิตช์ Tuya Zigbee 2 ช่อง · ช่อง 2 (เปิด/ปิด)'},
  lightA4:{s:'real',en:'Tuya Zigbee switch 1-gang (on/off)',th:'สวิตช์ Tuya Zigbee 1 ช่อง (เปิด/ปิด)'},
  acA3:{s:'real',en:'Zemismart IR remote + AC clamp A3',th:'IR remote Zemismart + แค้มป์แอร์ A3'},
  acA4:{s:'partial',en:'AC clamp A4 measures · needs a 2nd IR remote to control',th:'แค้มป์แอร์ A4 วัดได้ · ต้องมี IR ตัวที่ 2 ถึงจะสั่งได้'},
  tv:{s:'partial',en:'IR control only if the IR remote can see the TV',th:'สั่งผ่าน IR ได้ถ้า IR มองเห็นทีวี'},
  cctv:{s:'partial',en:'Counting camera 1 (backend plan, 16 Dec) · count from Cogniser, demo for now',th:'กล้องนับคน 1 (แผนทีมหลังบ้าน 16 ธ.ค.) · จำนวนคนจาก Cogniser ตอนนี้เป็นค่าจำลอง'}
};
outletKeys.forEach(k=>HW[k]={s:'sim',en:'No smart outlet in the device list',th:'ยังไม่มีปลั๊กอัจฉริยะในรายการ'});
const hwOf=k=>HW[k]||{s:'sim',en:'Simulated',th:'จำลอง'};
const Sim={acFail:{acA3:false,acA4:false},meterOff:{A3:false,A4:false},highLoad:{A3:false,A4:false},afterHours:false,sensorOff:{A3:false,A4:false},hot:{A3:false,A4:false},edgeOff:false,camOff:{1:false,2:false},lightFail:{lightA3:false,lightMiddle:false,lightA4:false}};
const AC_CONFIRM_MS=6000;
/* lights: confirmed by the board's clamp 1 (on/off Zigbee switches without neutral can stick, a lamp can fail) */
const LIGHT_W=HOUSE.power.lightW,LIGHT_CONFIRM_MS=5000,lightOnAt={},lastLight={};
const lightRoom=k=>k==='lightA3'?'A3':'A4';
function trackLights(){LIGHTS.forEach(k=>{const a=active(k);if(a&&!lastLight[k])lightOnAt[k]=lastLight[k]===undefined?Date.now()-60000:Date.now();if(!a)delete lightOnAt[k];lastLight[k]=a})}
function demo_lightStatus(k){if(!active(k))return{st:'off',w:0};const ms=Date.now()-(lightOnAt[k]||Date.now());if(ms<LIGHT_CONFIRM_MS)return{st:'wait',w:0};if(Sim.lightFail[k])return{st:'fail',w:0};return{st:'ok',w:LIGHT_W}}
function lightStatus(k){
  /* live meter but no reading for that room → cannot confirm (never a demo '✓') */
  if(LIVE_KEYS.includes('meter')&&!LIVE_KEYS.includes('lightStatus')&&active(k)){const d=HOUSE.devices.find(x=>x.key===k);if(d&&meter(d.room).offline)return{st:'nodata',w:0}}
  try{return DataSource.lightStatus(k)}catch(e){return demo_lightStatus(k)}}
const acOnAt={},lastAct={};
function trackAc(){ACS.forEach(k=>{const a=active(k);if(a&&!lastAct[k])acOnAt[k]=lastAct[k]===undefined?Date.now()-Math.max(20,nowMin()-540)*60000:Date.now();if(!a)delete acOnAt[k];lastAct[k]=a})}
function demo_acStatus(k){
  if(!active(k))return{st:'off',w:0};
  const ms=Date.now()-(acOnAt[k]||Date.now());
  if(Sim.acFail[k])return ms<AC_CONFIRM_MS?{st:'wait',w:0}:{st:'fail',w:3};
  if(ms<AC_CONFIRM_MS)return{st:'wait',w:Math.round(1200*ms/AC_CONFIRM_MS*.25)};
  const w=acDuty(ms/60000,k==='acA3'?0:6);return{st:w>500?'comp':'fan',w};
}
const occNow=()=>{const d=new Date(),m=nowMin();return !isWeekend(d)&&m>=480&&m<1080};
function demo_meter(room){
  if(Sim.meterOff[room])return{offline:true};
  if(!state.mains[room])return{V:0,A:0,W:0,PF:0,acW:0,other:0,pct:0,outage:true};
  const dev={};powerDeviceKeys.forEach(k=>dev[k]=active(k));
  const acW={};ACS.forEach(k=>acW[k]=acStatus(k).w);
  const w=wattsOf(dev,state.dim,occNow(),acW);
  let W=w[room];const ac=w['ac'+room];if(Sim.highLoad[room])W+=10200;
  LIGHTS.forEach(k=>{if(Sim.lightFail[k]&&active(k)&&lightRoom(k)===room)W-=LIGHT_W});
  const V=229.2+Math.sin(Date.now()/90000+(room==='A3'?0:2))*1.4;
  const PF=ac>500?.93:.97,A=W/(V*PF);
  return{V,A,W,PF,acW:ac,other:W-ac,pct:A/63*100};
}
function meterTotals(){const a=meter('A3'),b=meter('A4');const W=(a.W||0)+(b.W||0),A=(a.A||0)+(b.A||0);return{a,b,W,A}}

/* --- Building health follows the meters --- */
function applyMeterToRail(){
  const t=meterTotals(),rw=$('#rail-watts'),ra=$('#rail-amps'),rl=$('#rail-load');
  const nc=!linked('ha');if(rw)rw.innerHTML=nc?'—<em> W</em>':`${fmt(t.W)}<em> W</em>`;if(ra)ra.textContent=nc?'—':`${t.A.toFixed(2)} A`;if(rl)rl.style.width=`${Math.min(100,t.W/35)}%`;
  try{window.powerNow=t.W;pushPower(t.W,true)}catch(e){}
  let r=$('#xs-rail-rooms');const sum=$('.summary');if(!r&&sum){r=el('<div id="xs-rail-rooms" class="xs-rail-rooms"></div>');const more=$('.xs-sum-more',sum);sum.insertBefore(r,more||null)}
  if(r)r.innerHTML=[['A3',t.a],['A4',t.b]].map(([k,m])=>`<span class="${m.offline?'off':m.outage?'bad':''}"><b>${k}</b>${m.offline&&nc?T('meter not connected yet','ยังไม่ได้เชื่อมต่อมิเตอร์'):m.offline?T('meter offline','มิเตอร์ขาดการติดต่อ'):m.outage?T('no power','ไม่มีไฟ'):`${fmt(m.W)} W · ${T('AC','แอร์')} ${fmt(m.acW)} W`}</span>`).join('');
}

/* --- meter cards (Breakers tab) --- */
function renderMeters(){
  const pane=$('.itab-pane[data-pane="breakers"]');if(!pane)return;
  let box=$('#xs-meters');if(!box){box=el('<div id="xs-meters" class="xs-meters"></div>');pane.insertBefore(box,pane.firstChild)}
  const rooms=selectedRoom==='A3'?['A3']:selectedRoom==='A4'||selectedRoom==='TRANSITION'?['A4']:['A3','A4'];
  const e=dayEnergy(dayAt(0),nowMin());
  box.innerHTML=`<div class="control-title"><strong>${T('Clamp meters','มิเตอร์แค้มป์')} ${srcBadge(['meter','acStatus'])}</strong><span>${T('2 clamps per board','ตู้ละ 2 สาย')}</span></div>`+rooms.map(r=>{
    const m=meter(r),ak='ac'+r,st=acStatus(ak);
    if(m.offline&&!linked('ha'))return`<div class="xs-meter off"><div class="xs-mt"><b>${T('Board','ตู้')} ${r}</b><span class="xs-pill">${T('Not connected yet','ยังไม่ได้เชื่อมต่อ')}</span></div><p class="xs-muted">${T('Readings appear once the meters are linked through Home Assistant.','ค่าจะขึ้นเมื่อเชื่อมต่อมิเตอร์ผ่าน Home Assistant แล้ว')}</p></div>`;
    if(m.offline)return`<div class="xs-meter off"><div class="xs-mt"><b>${T('Board','ตู้')} ${r}</b><span class="xs-pill warn">${T('Offline · last seen 12 min ago','ขาดการติดต่อ · เห็นล่าสุด 12 นาทีที่แล้ว')}</span></div><p class="xs-muted">${T('No readings. Check the meter Wi-Fi/Zigbee link and its breaker.','ไม่มีค่าจากมิเตอร์ ตรวจการเชื่อมต่อ Wi-Fi/Zigbee และเบรกเกอร์ที่จ่ายไฟให้มิเตอร์')}</p></div>`;
    const lvl=m.outage||m.pct>=80?'bad':m.pct>=60?'warn':'ok';
    const acTxt={off:T('off','ปิด'),wait:T('waiting for meter…','รอมิเตอร์ยืนยัน…'),fail:T('⚠ not responding','⚠ ไม่ตอบสนอง'),comp:T('compressor running','คอมเพรสเซอร์ทำงาน'),fan:T('fan only (compressor resting)','พัดลมอย่างเดียว (คอมเพรสเซอร์พัก)'),nodata:T('no meter data','ไม่มีข้อมูลมิเตอร์')}[st.st];
    return`<div class="xs-meter ${lvl}"><div class="xs-mt"><b>${T('Board','ตู้')} ${r}</b><span class="xs-pill ${m.outage?'bad':'ok'}">${m.outage?T('No power · 0 V','ไม่มีไฟ · 0 V'):T('Online','ออนไลน์')}</span></div>
      <div class="xs-mv"><span><small>V</small>${m.V.toFixed(1)}</span><span><small>A</small>${m.A.toFixed(2)}</span><span><small>W</small>${fmt(m.W)}</span><span><small>PF</small>${m.PF.toFixed(2)}</span></div>
      <div class="xs-mload"><div class="xs-bar"><i style="width:${Math.min(100,m.pct).toFixed(1)}%"></i></div><small>${m.pct.toFixed(0)}% ${T('of MAIN 63 A','ของเมน 63 A')}</small></div>
      <div class="xs-mclamps"><div><small>${T('Clamp 1 · board total','สาย 1 · ไฟรวม')}</small><b>${fmt(m.W)} W</b></div><div class="ac-${st.st}"><small>${T('Clamp 2 · AC','สาย 2 · แอร์')}</small><b>${fmt(m.acW)} W</b><em>${acTxt}</em></div></div>
      <div class="xs-mday">${noKwh()?T('Today: no daily total yet','วันนี้: ยังไม่มียอดรายวัน'):`${T('Today','วันนี้')} <b>${e[r].toFixed(1)} kWh</b> · ${T('AC','แอร์')} ${e['ac'+r].toFixed(1)} kWh · ${T('compressor','คอมเพรสเซอร์')} ${e.acRun['ac'+r].toFixed(1)} ${T('h','ชม.')} · ฿${fmt(e[r]*RATE)}`}</div></div>`}).join('')+
    `<p class="xs-note">${T('Breaker switches below are simulated events. The real breakers are manual; the meters only report what happens.','สวิตช์เบรกเกอร์ด้านล่างเป็นการจำลองเหตุการณ์ เบรกเกอร์จริงสั่งจากระบบไม่ได้ มิเตอร์แค่รายงานสิ่งที่เกิดขึ้น')}</p>`;
}

/* --- device rows: hardware badges, AC confirmation, hide simulated --- */
function decorateRows(){
  $$('#quick-controls .device-row, #breaker-controls .device-row').forEach(row=>{
    const b=row.querySelector('button.toggle[onclick]');if(!b)return;const m=/toggle(Device|Breaker)\('(\w+)'\)/.exec(b.getAttribute('onclick'));if(!m)return;
    const k=m[2],isBr=m[1]==='Breaker',info=row.querySelector('.device-info');if(!info||info.querySelector('.xs-hw'))return;
    const h=isBr?{s:'sim',en:'Simulated event · real breakers are manual',th:'จำลองเหตุการณ์ · เบรกเกอร์จริงสั่งจากระบบไม่ได้'}:hwOf(k);
    if(!isBr&&k!=='cctv'&&h.s!=='sim'&&!linked('ha')){ /* real hardware, but no feed yet: its state is unknown and cannot be switched from here */
      row.classList.add('xs-nc');info.querySelector('strong')?.appendChild(el(`<span class="xs-hw nc">${T('Not connected','ยังไม่เชื่อมต่อ')}</span>`));
      const sm=info.querySelector('small');if(sm)sm.textContent=T('State unknown · Home Assistant is not connected yet','ไม่ทราบสถานะ · ยังไม่ได้เชื่อมต่อ Home Assistant');
      b.disabled=true;b.setAttribute('aria-pressed','false');return}
    const tag=el(`<span class="xs-hw ${h.s}" title="${esc(T(h.en,h.th))}">${h.s==='real'?T('Real','ของจริง'):h.s==='partial'?T('Partial','บางส่วน'):T('Simulated','จำลอง')}</span>`);
    info.querySelector('strong')?.appendChild(tag);
    if(!isBr){row.classList.add('xs-hw-'+h.s);if(LIGHTS.includes(k)&&active(k)){const st=lightStatus(k);const sm=info.querySelector('small');if(sm)sm.innerHTML+=` · <span class="xs-acs ${st.st==='ok'?'comp':st.st}">${st.st==='nodata'?T('no meter data','ไม่มีข้อมูลมิเตอร์'):st.st==='wait'?T('sent · waiting for meter','สั่งแล้ว · รอมิเตอร์'):st.st==='fail'?T('⚠ meter sees no light load','⚠ มิเตอร์ไม่พบไฟ'):T(`meter ✓ +${st.w} W`,`มิเตอร์ยืนยัน ✓ +${st.w} W`)}</span>`}if(ACS.includes(k)&&active(k)){const st=acStatus(k);const sm=info.querySelector('small');if(sm)sm.innerHTML+=` · <span class="xs-acs ${st.st}">${st.st==='nodata'?T('no meter data','ไม่มีข้อมูลมิเตอร์'):st.st==='wait'?T('IR sent · waiting for meter','ส่ง IR แล้ว · รอมิเตอร์'):st.st==='fail'?T('⚠ meter sees no load','⚠ มิเตอร์ไม่พบการใช้ไฟ'):T(`meter ✓ ${fmt(st.w)} W`,`มิเตอร์ยืนยัน ✓ ${fmt(st.w)} W`)}</span>`}}
  });
  document.body.classList.toggle('xs-hw-only',!!S.hwOnly);
}
/* AC card with a data source: only reported values, "—" when a value is not known, and the real result of a command.
   The demo keeps the base card (marked as demo data there). */
const acSent={};   // key → {at, on, st:'sent'|'ok'|'failed', error}
window.addEventListener('village:command',e=>{const d=e.detail||{};if(ACS.includes(d.key)&&!d.kind){acSent[d.key]={at:Date.now(),on:!!d.on,st:'sent'};renderAcCard(d.key)}});
['ok','failed'].forEach(r=>window.addEventListener('village:command-'+r,e=>{const d=e.detail||{};if(acSent[d.key]&&(!d.house||d.house===HOUSE.id)){Object.assign(acSent[d.key],{st:r,error:d.error||''});renderAcCard(d.key)}}));
/* a data source without dayEnergy(): the day totals would be demo figures */
const noKwh=()=>{const V=window.VillageDataSource;return !!V&&'acStatus' in V&&!('dayEnergy' in V)};
const acReal=()=>'acStatus' in (window.VillageDataSource||{})&&!Replay.on;
function acInfo(k){const V=window.VillageDataSource||{};if(!linked('ha'))return null;
  if(typeof V.acState==='function'){try{return V.acState(k)}catch(e){return null}}
  const a=state.ac[k];return acStatus(k).st==='nodata'?null:{on:active(k),set:a.set,mode:a.mode,fan:null}}
function renderAcCard(k){
  if(!acReal()||typeof selected==='undefined'||!selected||selected.key!==k)return;const card=$('#selected-card');if(!card)return;
  const r=k.slice(2),nc=!linked('ha'),i=acInfo(k),st=acStatus(k),m=meter(r)||{},v=roomReading(r)||{},c=acSent[k],V=window.VillageDataSource||{};
  const D='—',w=m.offline||m.acW==null?null:m.acW,MODE={cool:T('Cool','เย็น'),fan:T('Fan only','พัดลม'),dry:T('Dry','ลดความชื้น')},FAN={auto:T('Auto','อัตโนมัติ'),low:T('Low','เบา'),mid:T('Medium','กลาง'),medium:T('Medium','กลาง'),high:T('High','แรง')};
  const pill=nc?['offline',T('Not connected yet','ยังไม่ได้เชื่อมต่อ')]:!i?['offline',T('No data','ไม่มีข้อมูล')]:!i.on?['standby',T('Off','ปิดอยู่')]:st.st==='fail'?['warning',T('Not responding','ไม่ตอบสนอง')]:st.st==='wait'?['standby',T('Waiting','รอยืนยัน')]:st.st==='nodata'?['warning',T('Not confirmed','ยังยืนยันไม่ได้')]:['',T('Running','ทำงาน')];
  const run=nc?T('The AC, its meter and the room sensor are not connected yet. Nothing can be switched from here.','แอร์ มิเตอร์ และเซนเซอร์ห้องยังไม่ได้เชื่อมต่อ สั่งงานจากหน้านี้ยังไม่ได้')
    :!i?T('No state from the AC right now, so it is not known whether it is on.','ตอนนี้ไม่ได้รับสถานะแอร์ จึงไม่ทราบว่าเปิดหรือปิดอยู่')
    :!i.on?T('Off','ปิดอยู่'):{wait:T('Command sent · waiting for the meter (up to 3 min)','ส่งคำสั่งแล้ว · รอมิเตอร์ยืนยัน (ไม่เกิน 3 นาที)'),fail:T('⚠ The meter sees no AC load. Check that the remote faces the AC.','⚠ มิเตอร์ไม่พบการใช้ไฟของแอร์ ตรวจว่า IR หันไปทางแอร์'),comp:T('Compressor on','คอมเพรสเซอร์ทำงาน'),fan:T('Fan running, compressor resting','พัดลมทำงาน คอมเพรสเซอร์พัก'),nodata:T('No meter data, cannot confirm it is running','ไม่มีข้อมูลมิเตอร์ ยืนยันไม่ได้ว่าแอร์ทำงาน'),off:T('Waiting for the new state','รอสถานะใหม่')}[st.st]||'';
  const cell=(l,x)=>`<div class="dash-metric"><small>${l}</small><b>${x}</b></div>`,row=(l,x)=>`<div class="dash-detail-row"><span>${l}</span><b>${x}</b></div>`;
  const busy=!!c&&c.st==='sent'&&Date.now()-c.at<20000,can=!!i&&!busy,dis=can?'':'disabled',canSet=can&&i.on&&i.set!=null?'':'disabled';
  const cmd=!c||Date.now()-c.at>10*60e3?'':`<p class="dash-note" role="status">${hhmmOf(c.at)} · ${c.st==='failed'?T('⚠ Not delivered','⚠ สั่งไม่สำเร็จ')+(c.error?' · '+esc(c.error):''):c.st==='ok'?T('Accepted by the server','Server รับคำสั่งแล้ว'):busy?T('Sending…','กำลังส่งคำสั่ง…'):T('No answer from the server','Server ยังไม่ตอบ')}</p>`;
  const log=activity().filter(e=>e.key===k).slice(0,4),L=SRC_LBL();
  const html=`<div class="dash-kicker">${T('AIR CONDITIONER','เครื่องปรับอากาศ')}</div><div class="dash-heading"><h4>${esc(devName(k))}</h4><span class="dash-status ${pill[0]}">${pill[1]}</span></div><p class="dash-sub">Mitsubishi MU-GK15VA · ${roomName(r)}</p>
    <div class="xs-hwnote ac-${nc||!i?'nodata':st.st}">${I.snow}<span><b>${T('Status','สถานะ')}</b><small>${run}</small></span></div>
    <div class="dash-grid">${cell(T('Room temperature','อุณหภูมิห้อง'),v.offline||v.t==null?D:v.t.toFixed(1)+'°C')}${cell(T('Humidity','ความชื้น'),v.offline||v.hum==null?D:v.hum+'%')}${cell(T('Power now (AC clamp)','ใช้ไฟตอนนี้ (แค้มป์แอร์)'),w==null?D:fmt(w)+' W')}${cell(T('Mode','โหมด'),!i||!i.on||!i.mode?D:esc(MODE[i.mode]||i.mode))}</div>
    <div class="dash-controls"><div class="dash-stepper"><div><strong>${i&&i.set!=null?i.set+'°C':D}</strong><small> ${T('target','ตั้งไว้')}</small></div><div class="dash-stepper-actions"><button type="button" data-ac="-1" ${canSet} aria-label="${T('Decrease temperature','ลดอุณหภูมิ')}">−</button><button type="button" data-ac="1" ${canSet} aria-label="${T('Increase temperature','เพิ่มอุณหภูมิ')}">+</button></div></div>
     <div class="dash-pills xs-ac-modes">${Object.entries(MODE).map(([x,l])=>`<button type="button" data-acm="${x}" class="${i&&i.on&&i.mode===x?'active':''}" ${can&&i.on?'':'disabled'}>${l}</button>`).join('')}</div></div>
    <button type="button" class="dash-action" data-acp ${dis}>${!i?T('Cannot be switched right now','ยังสั่งงานไม่ได้'):i.on?T('Turn AC off','ปิดแอร์'):T('Turn AC on','เปิดแอร์')}</button>${cmd}
    <div class="dash-detail-grid" style="margin-top:12px">${row(T('Fan speed','ความแรงลม'),i&&i.fan?esc(FAN[i.fan]||i.fan):D)}${row(T('AC energy today','แอร์ใช้ไฟวันนี้'),'dayEnergy' in V&&!nc?dayEnergy(dayAt(0),nowMin())['ac'+r].toFixed(1)+' kWh':D)}${row(T('Circuit','วงจรไฟ'),'MCB 16A · '+r)}</div>
    <div class="dash-events" style="margin-top:12px">${log.length?log.map(e=>`<article class="dash-event"><strong>${e.on?T('On','เปิด'):T('Off','ปิด')}</strong><small>${hhmmOf(e.at)} · ${esc(String(L[e.src]||e.src||''))}</small></article>`).join(''):`<small class="xs-muted">${T('No activity recorded today','วันนี้ยังไม่มีบันทึกการใช้งาน')}</small>`}</div>
    <button class="dash-link locate-action" type="button" data-acl><span aria-hidden="true">⌖</span> ${T('Locate in 3D','ดูตำแหน่งใน 3D')}</button>`;
  if(card._ac===html)return;   // unchanged: keep the DOM, so a tap is never lost to the 2 s refresh
  card._ac=html;card.innerHTML=html;
  $$('[data-ac]',card).forEach(b=>b.onclick=()=>{state.ac[k].set=i.set;adjustSelectedAC(k,+b.dataset.ac)});
  $$('[data-acm]',card).forEach(b=>b.onclick=()=>{if(b.dataset.acm!==i.mode)setSelectedAC(k,'mode',b.dataset.acm)});
  $('[data-acp]',card).onclick=()=>act('device',()=>{state.devices[k]=!i.on;refresh()});
  $('[data-acl]',card).onclick=()=>showDeviceCloseup(k)}
/* selected device card: lights become on/off only; AC shows IR + meter state */
function decorateSelected(key){
  const card=$('#selected-card');if(!card)return;
  if(ACS.includes(key)&&acReal())return renderAcCard(key);
  if(key&&key.startsWith('light')){$$('*',card).filter(n=>!n.children.length&&n.textContent.trim()==='Dimming').forEach(n=>{n.textContent=T('Control','การสั่งงาน');const v=n.nextElementSibling||n.parentElement.querySelector('b,strong,span:last-child');if(v&&v!==n)v.textContent=T('Zigbee · on/off','Zigbee · เปิด/ปิด')});const r=$('.dash-range',card);if(r){const prev=r.previousElementSibling;if(prev&&prev.classList.contains('dash-control-label'))prev.remove();r.replaceWith(el(`<div class="xs-hwnote">${I.bulb}<span><b>${T('On / off only','เปิด/ปิดเท่านั้น')}</b><small>${esc(T(hwOf(key).en,hwOf(key).th))} · ${T('no-neutral switches cannot dim','สวิตช์แบบไม่ต่อ N หรี่ไฟไม่ได้')}</small></span></div>`))}}
  if(ACS.includes(key)){let n=$('.xs-hwnote',card);if(!n){n=el('<div class="xs-hwnote"></div>');const c=$('.dash-controls',card)||card;c.insertBefore(n,c.firstChild)}const st=acStatus(key),m=meter(key.slice(2));
    n.className='xs-hwnote ac-'+st.st;n.innerHTML=`${I.snow}<span><b>${T('IR command · confirmed by the AC clamp','สั่งผ่าน IR · ยืนยันด้วยแค้มป์แอร์')}</b><small>${{off:T('Off','ปิดอยู่'),wait:T('IR sent · waiting for the meter…','ส่ง IR แล้ว · รอมิเตอร์ยืนยัน…'),fail:T('⚠ Not responding: no load on the AC clamp. Check the remote faces the AC.','⚠ ไม่ตอบสนอง: แค้มป์แอร์ไม่พบการใช้ไฟ ตรวจว่า IR หันไปทางแอร์'),comp:T('Running · compressor on','ทำงาน · คอมเพรสเซอร์ทำงาน'),fan:T('Running · fan only, compressor resting','ทำงาน · พัดลมอย่างเดียว คอมเพรสเซอร์พัก'),nodata:T('No meter data — cannot confirm the AC is running','ไม่มีข้อมูลมิเตอร์ — ยืนยันไม่ได้ว่าแอร์ทำงาน')}[st.st]} · ${m.offline?'—':fmt(m.acW)+' W'}</small>${hwOf(key).s==='partial'?`<small class="xs-warnt">${esc(T(hwOf(key).en,hwOf(key).th))}</small>`:''}</span>`}
}

/* --- alerts from the meters (group 2) --- */
let alertSeen=new Set(),alertsNow=[],alertsLive=[];
const isAcked=id=>!!(S.ack&&S.ack[id]&&S.ack[id]>Date.now());
let alertFilter='all';const alertFirst={};
const CAT_IC={people:()=>I.person,climate:()=>I.therm,power:()=>I.bolt,system:()=>I.chip,maint:()=>I.wrench,usage:()=>I.clock};
const CAT_LBL={people:()=>T('People','คน · กล้อง'),climate:()=>T('Climate','อุณหภูมิ'),power:()=>T('Power','ไฟฟ้า'),system:()=>T('System','ระบบ'),maint:()=>T('Maintenance','บำรุงรักษา'),usage:()=>T('Usage','การใช้งาน')};
function alertCatKey(a){const id=a.id;return /^(camoff|camall|overcap|noshow|walkin)/.test(id)?'people':/^(hot|humid|sensoroff)/.test(id)?'climate':/^(edge|link|cmdfail)/.test(id)?'system':/^maint/.test(id)?'maint':id==='after'?'usage':'power'}
function alertCat(a){const id=a.id;if(/^maint/.test(id))return T('Maintenance','บำรุงรักษา');return /^(camoff|camall|overcap|noshow|walkin)/.test(id)?T('People','คน · กล้อง'):/^(hot|humid|sensoroff)/.test(id)?T('Climate','อุณหภูมิ'):/^(edge|link|cmdfail)/.test(id)?T('System','ระบบ'):id==='after'?T('Usage','การใช้งาน'):T('Power','ไฟฟ้า')}
function computeAlerts(){
  const A=[],t=meterTotals();
  {const L=linkStatus();if(L&&!L.ok)A.push({id:'link',lvl:'bad',t:T('No connection to the server','ขาดการติดต่อกับ Server'),d:T(`Values are from ${L.lastOk?hhmmOf(L.lastOk):'—'} and may be out of date. Commands may not reach the devices.`,`ค่าที่เห็นเป็นของเวลา ${L.lastOk?hhmmOf(L.lastOk):'—'} อาจไม่ตรงปัจจุบัน และคำสั่งอาจไม่ถึงอุปกรณ์`)})}
  Object.entries(cmdFails).forEach(([k,f])=>{if(Date.now()-f.at<10*60e3)A.push({id:'cmdfail-'+k,lvl:'bad',k,t:T(`Command not delivered: ${f.on?'turn on':'turn off'} ${devName(k)}`,`สั่งไม่สำเร็จ: ${f.on?'เปิด':'ปิด'} ${devName(k)}`),d:T(`At ${hhmmOf(f.at)} · ${f.error||'server did not accept the command'}. The switch shows the real state again on the next update.`,`เวลา ${hhmmOf(f.at)} · ${f.error||'Server ไม่รับคำสั่ง'} · ปุ่มจะกลับไปตามสถานะจริงในรอบอัปเดตถัดไป`)})});
  ACS.forEach(k=>{if(acStatus(k).st==='fail')A.push({id:'acfail-'+k,lvl:'bad',k,t:T(`${k==='acA3'?'AC A3':'AC A4'} is not responding`,`แอร์ ${k==='acA3'?'A3':'A4'} ไม่ตอบสนอง`),d:T('IR command sent, but the AC clamp sees no load.','ส่งคำสั่ง IR แล้ว แต่แค้มป์แอร์ไม่พบการใช้ไฟ'),act:'retry'})});
  [['A3',t.a],['A4',t.b]].forEach(([r,m])=>{
    if(m.offline&&!linked('ha'))return;
    if(m.offline)A.push({id:'meteroff-'+r,lvl:'warn',t:T(`Meter ${r} offline`,`มิเตอร์ตู้ ${r} ขาดการติดต่อ`),d:T('No reading for 12 min. Energy totals for this board are paused.','ไม่มีค่ามา 12 นาที ยอดพลังงานของตู้นี้หยุดนับชั่วคราว')});
    else if(m.outage)A.push({id:'outage-'+r,lvl:'bad',t:T(`Board ${r} has no power`,`ตู้ ${r} ไม่มีไฟ`),d:T('Meter reads 0 V: main breaker off or a power cut.','มิเตอร์อ่านได้ 0 V: เมนเบรกเกอร์ตัด หรือไฟดับ')});
    else if(m.pct>=80)A.push({id:'load-'+r,lvl:'bad',t:T(`Board ${r} near its limit`,`ตู้ ${r} ใกล้พิกัด`),d:T(`${m.A.toFixed(1)} A = ${m.pct.toFixed(0)}% of MAIN 63 A.`,`${m.A.toFixed(1)} A = ${m.pct.toFixed(0)}% ของเมน 63 A`)});
    else if(m.pct>=60)A.push({id:'load-'+r,lvl:'warn',t:T(`Board ${r} load is high`,`ตู้ ${r} โหลดสูง`),d:`${m.A.toFixed(1)} A · ${m.pct.toFixed(0)}%`})});
  const d=new Date(),m=nowMin(),after=Sim.afterHours||isWeekend(d)||m>=1110||m<420;
  if(after&&!Replay.on&&linked('ha')){const on=[...LIGHTS,...ACS].filter(active);if(on.length)A.push({id:'after',lvl:'warn',t:T('Still on after hours','ยังเปิดอยู่หลังเลิกงาน'),d:on.map(k=>keyLabel[k]||k).join(', '),act:'offnow'})}
  LIGHTS.forEach(k=>{if(lightStatus(k).st==='fail')A.push({id:'lightfail-'+k,lvl:'warn',k,t:T(`${devName(k)} is on but dark`,`${devName(k)} สั่งเปิดแล้วไม่ติด`),d:T(`Board ${lightRoom(k)} meter did not rise (expected +${LIGHT_W} W) · switch stuck or lamp failed`,`มิเตอร์ตู้ ${lightRoom(k)} ไม่เพิ่ม (ควร +${LIGHT_W} W) · สวิตช์อาจค้าง หรือหลอดเสีย`),act:'relight'})});
  if(linked('ha'))maintItems().filter(m=>m.st!=='ok').forEach(m=>A.push({id:'maint-'+m.id,lvl:'warn',t:m.alert,d:m.detail}));
  {const off=cams().filter(c=>!c.online);if(off.length&&off.length===cams().length)A.push({id:'camall',lvl:'bad',t:T('Both counting cameras offline','กล้องนับคนหลุดทั้ง 2 ตัว'),d:T('People counts are frozen · auto-off paused in every room','ค่าคนค้างไว้ · หยุดปิดไฟ/แอร์อัตโนมัติทุกห้อง')});
    else off.forEach(c=>A.push({id:'camoff-'+c.id,lvl:'warn',t:T(`Counting camera ${c.id} offline`,`กล้องนับคน ${c.id} ขาดการติดต่อ`),d:T('The other camera keeps counting · coverage about 85% until it is back','อีกตัวนับแทน · ความครอบคลุมราว 85% จนกว่ากล้องจะกลับมา')}))}
  {const tot=occTotal();if(tot>OCC_CAP)A.push({id:'overcap',lvl:'warn',t:T(`Over capacity: ${tot} / ${OCC_CAP} people`,`คนเกินความจุ ${tot} / ${OCC_CAP} ที่นั่ง`),d:`A3 ${occBase('A3')} · ${T('transition','ทางเชื่อม')} ${occBase('TRANSITION')} · A4 ${occBase('A4')}`})}
  if(linked('bookings')){const b=bookingNow(),ns=mmMin(MM.ns),wi=mmMin(MM.wi);
    if(b&&MM.ns!=null&&ns>=15)A.push({id:'noshow',lvl:'warn',t:T(`Booked but nobody inside (${Math.floor(ns)} min)`,`จองแล้วแต่ยังไม่มีคน ${Math.floor(ns)} นาที`),d:`${b.title} · ${b.start}–${b.end} · ${T('release the room?','ปล่อยห้องให้คนอื่นจองไหม')}`});
    if(!b&&MM.wi!=null&&wi>=10)A.push({id:'walkin',lvl:'warn',t:T(`People inside with no booking (${Math.floor(wi)} min)`,`มีคนใช้ห้องแต่ไม่มีการจอง ${Math.floor(wi)} นาที`),d:T(`${occTotal()} people · check in at the Cafe kiosk`,`${occTotal()} คน · ให้ลงทะเบียนที่ Kiosk หน้า Cafe`)})}
  {const e=edge();if(!e.serverOk&&linked('edge'))A.push({id:'edge',lvl:'bad',t:T(`Edge ${HOUSE_TAG} cannot reach the server`,`Edge ${HOUSE_TAG} ส่งข้อมูลขึ้น Server ไม่ได้`),d:T(`${fmt(e.queue)} readings queued on the Edge · auto-off still runs on the Edge`,`ค้างบน Edge ${fmt(e.queue)} รายการ · กฎปิดเองยังทำงานบน Edge`)})}
  ['A3','A4'].forEach(r=>{const v=roomReading(r),n=occFor(r),ak='ac'+r,on=active(ak);
    if(v.offline&&!linked('ha'))return;
    if(v.offline){A.push({id:'sensoroff-'+r,lvl:'warn',t:T(`Room ${r} sensor offline`,`เซนเซอร์ห้อง ${r} ขาดการติดต่อ`),d:T('No temperature/humidity for 19 min · check the battery or signal','ไม่มีค่าอุณหภูมิ/ความชื้นมา 19 นาที · ตรวจแบตหรือสัญญาณ')});return}
    if(v.t>=CL_HOT&&n>0)A.push({id:'hot-'+r,lvl:'warn',k:ak,t:T(`Room ${r} is hot: ${v.t.toFixed(1)}°C`,`ห้อง ${r} ร้อน ${v.t.toFixed(1)}°C`),d:on?T(`${n} people inside · AC is on but not keeping up`,`มีคน ${n} คน · แอร์เปิดอยู่แต่เย็นไม่ทัน`):T(`${n} people inside · AC is off`,`มีคน ${n} คน · แอร์ปิดอยู่`),act:on?null:'cool'});
    if(v.hum>=CL_HUMID)A.push({id:'humid-'+r,lvl:'warn',t:T(`Room ${r} humidity ${v.hum}%`,`ห้อง ${r} ความชื้น ${v.hum}%`),d:T('Above 70% · mould risk for wood and equipment','เกิน 70% · เสี่ยงเชื้อราบนไม้และอุปกรณ์')})});
  return A;
}
function renderAlerts(){
  alertsNow=computeAlerts();
  if(!S.ack||typeof S.ack!=='object')S.ack={};let ch=0;Object.keys(S.ack).forEach(id=>{if(S.ack[id]<Date.now()||!alertsNow.some(a=>a.id===id)){delete S.ack[id];ch=1}});if(ch)save();
  alertsLive=alertsNow.filter(a=>!isAcked(a.id));
  const panel=$('#incident-strip');if(panel){let box=$('#xs-alerts');if(!box){box=el('<div id="xs-alerts" class="xs-alerts"></div>');panel.insertBefore(box,panel.firstChild)}
    const ago=a=>{const t=(Date.now()-(alertFirst[a.id]||Date.now()))/60000;return t<1?T('just now','เมื่อสักครู่'):t<60?T(`${Math.floor(t)} min ago`,`${Math.floor(t)} นาทีที่แล้ว`):T(`${Math.floor(t/60)} h ago`,`${Math.floor(t/60)} ชม.ที่แล้ว`)};
    const actLbl=a=>a.act==='relight'?T('Send again','สั่งอีกครั้ง'):a.act==='retry'?T('Send again','สั่งอีกครั้ง'):a.act==='cool'?T('AC on · 25°','เปิดแอร์ 25°'):T('Switch off','ปิดเลย');
    const card=(a,ack)=>{const c=alertCatKey(a);return`<div class="xs-al ${a.lvl}${ack?' ack':''}"><span class="xs-al-ic">${CAT_IC[c]()}</span><div class="xs-al-m"><b>${esc(a.t)}</b><small>${esc(a.d)}</small>
      <div class="xs-al-f"><em>${alertCat(a)} · ${ago(a)}</em><span>${!ack&&a.act?`<button type="button" class="pri" data-act="${a.act}" data-k="${a.k||''}">${actLbl(a)}</button>`:''}<button type="button" class="xs-al-ack" data-ack="${a.id}" title="${ack?T('Show again','แสดงอีกครั้ง'):T('Hide for 1 hour (comes back if it clears and happens again)','ซ่อน 1 ชม. (ถ้าหายแล้วเกิดใหม่จะเด้งอีก)')}">${ack?T('Unmute','เปิดอีก'):T('Got it','รับทราบ')}</button></span></div></div></div>`};
    const cats=['bad',...Object.keys(CAT_IC)].filter(k=>k==='bad'?alertsLive.some(a=>a.lvl==='bad'):alertsLive.some(a=>alertCatKey(a)===k));if(alertFilter!=='all'&&!cats.includes(alertFilter))alertFilter='all';
    const shown=alertsLive.filter(a=>alertFilter==='all'||(alertFilter==='bad'?a.lvl==='bad':alertCatKey(a)===alertFilter)).sort((x,y)=>(x.lvl==='bad'?0:1)-(y.lvl==='bad'?0:1));
    const acked=alertsNow.filter(a=>isAcked(a.id)),nb=alertsLive.filter(a=>a.lvl==='bad').length;
    box.innerHTML=`<div class="xs-al-h"><div class="xs-al-t">${I.bell}<b>${T('Notifications','การแจ้งเตือน')}</b>${alertsLive.length?`<span class="xs-al-n ${nb?'bad':''}">${alertsLive.length}</span>`:''}</div>${alertsLive.length?`<button type="button" class="xs-al-all" data-ackall>${T('Mark all as seen','รับทราบทั้งหมด')}</button>`:''}</div>`+
      (alertsLive.length?`<div class="xs-al-chips"><button type="button" data-af="all" class="${alertFilter==='all'?'active':''}">${T('All','ทั้งหมด')} <i>${alertsLive.length}</i></button>${cats.map(k=>`<button type="button" data-af="${k}" class="${alertFilter===k?'active':''}${k==='bad'?' bad':''}">${k==='bad'?T('Urgent','ด่วน'):CAT_LBL[k]()} <i>${k==='bad'?nb:alertsLive.filter(a=>alertCatKey(a)===k).length}</i></button>`).join('')}</div>
        <div class="xs-al-list">${shown.map(a=>card(a)).join('')}</div>`
      :`<div class="xs-al-ok">${I.check}<b>${T('All clear','ทุกอย่างปกติ')}</b><small>${linked('ha')&&linked('edge')?T('Meters, sensors, cameras and the Edge are fine.','มิเตอร์ เซนเซอร์ กล้อง และ Edge ทำงานปกติ'):T('No problems in the connected parts. Devices, sensors or the Edge are not connected yet.','ส่วนที่เชื่อมต่อแล้วไม่มีปัญหา · อุปกรณ์ เซนเซอร์ หรือ Edge ยังไม่ได้เชื่อมต่อ')}</small></div>`)+
      (acked.length?`<details class="xs-al-acked"><summary>${T(`Seen · ${acked.length}`,`รับทราบแล้ว · ${acked.length}`)}</summary><div class="xs-al-list">${acked.map(a=>card(a,true)).join('')}</div></details>`:'');
    {const hs=$('.incident-strip-head strong',panel);if(hs&&!hs.dataset.xs){hs.dataset.xs=1}if(hs)hs.textContent=T('Device status (mock HA)','สถานะอุปกรณ์ (จำลอง HA)')}
    $$('[data-af]',box).forEach(b=>b.onclick=e=>{e.stopPropagation();alertFilter=b.dataset.af;renderAlerts()});
    const all=$('[data-ackall]',box);if(all)all.onclick=e=>{e.stopPropagation();alertsLive.forEach(a=>S.ack[a.id]=Date.now()+3600e3);save();renderAlerts()};
    $$('[data-ack]',box).forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.ack;if(isAcked(id))delete S.ack[id];else S.ack[id]=Date.now()+3600e3;save();renderAlerts()});
    $$('[data-act]',box).forEach(b=>b.onclick=e=>{e.stopPropagation();if(b.dataset.act==='retry'){const k=b.dataset.k;acOnAt[k]=Date.now();emitCommand(k,true,'alert',{retry:true,setpoint:state.ac[k].set,mode:state.ac[k].mode});toast(T('IR command sent again','ส่งคำสั่ง IR อีกครั้งแล้ว'))}else if(b.dataset.act==='relight'){const k=b.dataset.k;lightOnAt[k]=Date.now();emitCommand(k,true,'alert',{retry:true});toast(T('Switch command sent again','ส่งคำสั่งสวิตช์อีกครั้งแล้ว'))}else if(b.dataset.act==='cool'){const k=b.dataset.k;act('alert',()=>{setDev(k,true);state.ac[k].set=25;state.ac[k].mode='cool';refresh()});toast(T('AC on · cool 25°C','เปิดแอร์ · cool 25°C'))}else{act('alert',()=>{[...LIGHTS,...ACS].forEach(k=>state.devices[k]=false);refresh()});toast(T('Lights and AC switched off','ปิดไฟและแอร์แล้ว'))}renderAlerts()})}
  const badge=$('#notif-badge');if(badge){if(badge.dataset.base===undefined)badge.dataset.base=parseInt(badge.textContent)||0;const n=(+badge.dataset.base)+alertsLive.length;badge.textContent=n||'';badge.style.display=n?'':'none'}
  alertsNow.forEach(a=>{if(!alertFirst[a.id])alertFirst[a.id]=Date.now();if(!alertSeen.has(a.id)){alertSeen.add(a.id);if((a.lvl==='bad'||a.id==='after')&&!isAcked(a.id))toast(`⚠ ${a.t}`)}});
  alertSeen.forEach(id=>{if(!alertsNow.some(a=>a.id===id)){alertSeen.delete(id);delete alertFirst[id]}});
  $$('#equipment-pins .equipment-pin').forEach(p=>{const w=p.dataset.world;p.classList.toggle('xs-alert',alertsLive.some(a=>a.k===w||(a.id==='meteroff-A3'&&w==='a3breaker')||(a.id==='meteroff-A4'&&w==='a4breaker')||(a.id==='outage-A3'&&w==='a3breaker')||(a.id==='outage-A4'&&w==='a4breaker')))});
}

/* --- activity log: who switched what (wall switch · dashboard · schedule · auto · alert) ---
   Every village:command is logged here; state that changes without a dashboard command (pushState) is logged
   as the wall switch / outside the dashboard. Real history: DataSource.activity() from the HA logbook. */
const ACT_MAX=300;let actLog=[];try{actLog=JSON.parse(lsGet(KEY_ACT,'iv-activity')||'[]').filter(e=>e&&e.at>Date.now()-7*864e5)}catch(e){actLog=[]}
function logAct(e){actLog.unshift(e);if(actLog.length>ACT_MAX)actLog.length=ACT_MAX;try{localStorage.setItem(KEY_ACT,JSON.stringify(actLog))}catch(_){}if($('#xs-log'))Log.render()}
window.addEventListener('village:command',ev=>{const d=ev.detail||{};if(d.kind)return;logAct({at:Date.parse(d.at)||Date.now(),key:d.key,on:!!d.on,src:d.source||'device',set:d.setpoint})});
const SRC_LBL=()=>({wall:T('Wall switch / outside','สวิตช์ผนัง / ภายนอก'),device:T('Dashboard','แดชบอร์ด'),quick:T('Quick bar','ปุ่มลัด'),leave:T('Leaving check','ก่อนออกจากห้อง'),schedule:T('Schedule','ตั้งเวลา'),auto:T('Auto-off','ปิดเองอัตโนมัติ'),alert:T('From an alert','จากแจ้งเตือน'),remote:T('IR remote','รีโมท')});
function demo_activity(){/* today's demo history from the day model, before this page was opened */
  const d=dayAt(0),s=schedule(d),now=nowMin(),t0=d.getTime(),out=[];if(s.weekend)return out;
  const add=(m,key,on,src)=>{if(m<now)out.push({at:t0+m*60000,key,on,src,demo:1})};
  ['lightA3','lightA4','lightMiddle'].forEach(k=>{add(s[k][0],k,true,'wall');add(s[k][1],k,false,'wall')});
  add(s.acA3[0],'acA3',true,'schedule');add(s.acA3[1],'acA3',false,'schedule');add(s.acA4[0],'acA4',true,'schedule');add(s.acA4[1],'acA4',false,'auto');
  s.tv.forEach(r=>{add(r[0],'tv',true,'remote');add(r[1],'tv',false,'remote')});return out}
const noLog=()=>{const V=window.VillageDataSource;return !!V&&'acStatus' in V&&!('activity' in V)}; // the base list would be the demo day
function activity(){let base=[];if(!noLog())try{base=DataSource.activity()||[]}catch(e){}const since=dayAt(0).getTime();const mine=actLog.filter(e=>e.at>=since);
  const first=mine.length?Math.min(...mine.map(e=>e.at)):Date.now();return [...mine,...base.filter(e=>e.at<first)].sort((a,b)=>b.at-a.at)}
const LOG_GROUP={light:k=>LIGHTS.includes(k),ac:k=>ACS.includes(k),other:k=>!LIGHTS.includes(k)&&!ACS.includes(k)};
const Log={f:'all',src:'all',
  open(){Modal.open('<div id="xs-log"></div>','xs-log-card');this.render()},
  render(){const box=$('#xs-log');if(!box)return;const all=activity(),L=SRC_LBL();
    const list=all.filter(e=>(this.f==='all'||LOG_GROUP[this.f](e.key))&&(this.src==='all'||e.src===this.src));
    const cnt={};all.forEach(e=>cnt[e.src]=(cnt[e.src]||0)+1);
    const ic=k=>LIGHTS.includes(k)?I.bulb:ACS.includes(k)?I.snow:k==='tv'?I.tv:I.power;
    const hm2=t=>{const d=new Date(t);return`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
    box.innerHTML=`<div class="xs-mh"><div><small>${T('Activity','บันทึกการสั่งงาน')} · ${srcBadge(['activity'])}</small><h3>${T(`Today · ${all.length} switchings`,`วันนี้ · สั่งงาน ${all.length} ครั้ง`)}</h3></div><button class="xs-x" data-close>${I.x}</button></div>
      <div class="xs-log-sum">${Object.keys(L).filter(k=>cnt[k]).map(k=>`<button type="button" data-src="${k}" class="${this.src===k?'active':''}"><b>${cnt[k]}</b><small>${L[k]}</small></button>`).join('')}</div>
      <div class="xs-seg xs-log-f">${[['all',T('All','ทั้งหมด')],['light',T('Lights','ไฟ')],['ac',T('AC','แอร์')],['other',T('TV · other','ทีวี · อื่นๆ')]].map(([k,l])=>`<button type="button" data-f="${k}" class="${this.f===k?'active':''}">${l}</button>`).join('')}</div>
      <div class="xs-log-list">${list.length?list.map(e=>`<div class="xs-log-row ${e.on?'on':'off'}"><time>${hm2(e.at)}</time><span class="ic">${ic(e.key)}</span><b>${e.on?T('On','เปิด'):T('Off','ปิด')} ${esc(devName(e.key))}${e.set&&e.on&&ACS.includes(e.key)?` · ${e.set}°C`:''}</b><em class="src-${e.src}">${L[e.src]||e.src}</em></div>`).join(''):`<p class="xs-muted">${T('Nothing yet today.','ยังไม่มีการสั่งงานวันนี้')}</p>`}</div>
      <div class="xs-mf"><small class="xs-muted">${T('Wall-switch presses come in from Home Assistant (state changed without a dashboard command).','การกดสวิตช์ผนังมาจาก Home Assistant (สถานะเปลี่ยนโดยไม่ได้สั่งจาก dashboard)')} ${noLog()?T('Only what happened while this page was open is listed.','แสดงเฉพาะที่เกิดขึ้นตอนเปิดหน้านี้อยู่'):T('Before this page was opened the list is the demo day.','ก่อนเปิดหน้านี้เป็นข้อมูลจำลองของวัน')}</small><button class="xs-btn" id="xs-log-wall" ${noLog()?'hidden':''}>${T('Try: press the A3 wall switch','ลอง: กดสวิตช์ผนัง A3')}</button><button class="xs-btn primary" data-close>${T('Done','เสร็จ')}</button></div>`;
    $$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close());
    $$('[data-f]',box).forEach(b=>b.onclick=()=>{this.f=b.dataset.f;this.render()});
    $$('[data-src]',box).forEach(b=>b.onclick=()=>{this.src=this.src===b.dataset.src?'all':b.dataset.src;this.render()});
    $('#xs-log-wall').onclick=()=>pushState({devices:{lightA3:!active('lightA3')},source:'wall'})}};

/* --- Today overview (16 Dec): one screen that answers "how is the house today?" from data we already have --- */
const Today={
  open(){Modal.open('<div id="xs-today"></div>','xs-today-card');this.render();clearInterval(this.iv);this.iv=setInterval(()=>{if($('#xs-today'))this.render();else clearInterval(this.iv)},5000)},
  render(){const box=$('#xs-today');if(!box)return;
    const nm=nowMin(),H=Math.floor(nm/60),hm=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(Math.round(m%60)).padStart(2,'0')}`;
    const hm2=t=>{const d=new Date(t);return hm(d.getHours()*60+d.getMinutes())};
    const noE=noKwh(),zero={total:0,hourly:Array(24).fill(0),acRun:{}},e=noE?zero:dayEnergy(dayAt(0),nm),y=noE?zero:dayEnergy(dayAt(-7),nm),diff=Math.round(y.total?(e.total-y.total)/y.total*100:0)||0;
    const nA=HOUSE_MODE?0:occN('A3')||0,nB=HOUSE_MODE?0:occN('A4')||0,n=HOUSE_MODE?occN('HOUSE')||0:nA+nB;
    const hA=occupancyHistory(HOUSE_MODE?'HOUSE':'A3'),hB=HOUSE_MODE?[]:occupancyHistory('A4'),ppl={},pk={};
    [...hA,...hB].forEach(o=>{ppl[o.h]=(ppl[o.h]||0)+(+o.avg||0);pk[o.h]=(pk[o.h]||0)+(+o.max||0)});
    let peak=n,peakH=H;Object.keys(pk).forEach(h=>{if(pk[h]>peak){peak=pk[h];peakH=+h}});
    const bk=bookings().slice().sort((a,b)=>toMin(a.start)-toMin(b.start)),cur=bookingNow(),next=bk.find(b=>toMin(b.start)>nm);
    const rA=roomReading('A3')||{},rB=roomReading('A4')||{},wx=weatherNow()||{};
    const tt=r=>r.offline||r.t==null?'—':fmt(r.t,1)+'°';
    const al=(alertsNow||[]).filter(a=>!isAcked(a.id)),bad=al.filter(a=>a.lvl==='bad').length;
    let mt=[];try{mt=maintItems().filter(m=>m.st!=='ok'&&!al.some(a=>a.id.includes(m.id)))}catch(_){}
    const act=activity(),acOn=ACS.filter(k=>active(k)),acH=ACS.reduce((s,k)=>s+((e.acRun||{})[k]||0),0);
    /* headline in one sentence */
    const parts=[n?T(`${n} ${n===1?'person':'people'} in the house`,`ในบ้านมี ${n} คน`):T('Nobody in the house','ไม่มีคนในบ้าน')];
    if(cur)parts.push(T(`${cur.title} until ${cur.end}`,`${cur.title} ถึง ${cur.end}`));else if(next)parts.push(T(`next: ${next.title} at ${next.start}`,`ถัดไป: ${next.title} ${next.start}`));else parts.push(T('no more bookings today','ไม่มีการจองแล้ววันนี้'));
    parts.push(acReal()&&ACS.some(k=>!acInfo(k))?T('AC state unknown','ไม่ทราบสถานะแอร์'):acOn.length?T(`AC on: ${acOn.map(k=>k.slice(2)).join(', ')}`,`แอร์เปิด: ${acOn.map(k=>k.slice(2)).join(', ')}`):T('all AC off','แอร์ปิดทั้งหมด'));
    /* timeline 06–22 */
    const h0=6,h1=22,W=640,HH=132,top=14,base=HH-18,cw=W/(h1-h0),x=h=>(h-h0)*cw;
    const maxE=Math.max(.5,...e.hourly.slice(h0,h1)),maxP=Math.max(OCC_CAP,...Object.values(ppl));
    const bars=e.hourly.slice(h0,h1).map((v,i)=>{const bh=v/maxE*(base-top-6);return v>0?`<rect x="${(x(h0+i)+cw*.18).toFixed(1)}" y="${(base-bh).toFixed(1)}" width="${(cw*.64).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" class="e"><title>${hm((h0+i)*60)} · ${fmt(v,2)} kWh</title></rect>`:''}).join('');
    const pts=Object.keys(ppl).map(Number).filter(h=>h>=h0&&h<h1&&h<=H).sort((a,b)=>a-b).map(h=>`${(x(h)+cw/2).toFixed(1)},${(base-ppl[h]/maxP*(base-top-6)).toFixed(1)}`);
    const bands=bk.map(b=>{const a=Math.max(h0,toMin(b.start)/60),z=Math.min(h1,toMin(b.end)/60);return z>a?`<g class="bk"><rect x="${x(a).toFixed(1)}" y="2" width="${(x(z)-x(a)).toFixed(1)}" height="${base-2}" rx="4"/>${(()=>{const mx=Math.floor((x(z)-x(a)-8)/5.4);return mx>=4?`<text x="${(x(a)+4).toFixed(1)}" y="11">${esc(b.title.length>mx?b.title.slice(0,mx-1)+'…':b.title)}</text>`:''})()}</g>`:''}).join('');
    const nowX=x(Math.min(h1,Math.max(h0,nm/60)));
    const ticks=[];for(let h=h0;h<=h1;h+=2)ticks.push(`<text x="${x(h).toFixed(1)}" y="${HH-4}" class="tk" text-anchor="${h===h0?'start':h===h1?'end':'middle'}">${String(h).padStart(2,'0')}</text>`);
    const chart=`<svg viewBox="0 0 ${W} ${HH}" class="xs-td-chart" role="img" aria-label="${T('Energy and people by hour','พลังงานและจำนวนคนรายชั่วโมง')}">${bands}${bars}${pts.length>1?`<polyline points="${pts.join(' ')}" class="p"/>`:''}${pts.map(p=>`<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="2.6" class="p"/>`).join('')}<line x1="${nowX}" x2="${nowX}" y1="2" y2="${base}" class="now"/><line x1="0" x2="${W}" y1="${base}" y2="${base}" class="ax"/>${ticks.join('')}</svg>`;
    const kpi=(go,ic,lbl,val,sub,cls='')=>`<button type="button" class="xs-td-kpi ${cls}" ${go?`data-go="${go}"`:'disabled'}><small>${ic}${lbl}</small><b>${val}</b><em>${sub}</em></button>`;
    const bkSt=b=>{const a=toMin(b.start),z=toMin(b.end);return nm>=z?'done':nm>=a?'now':'next'};
    const bkRows=bk.length?bk.map(b=>{const st=bkSt(b);return`<li class="${st}"><time>${b.start}–${b.end}</time><span><b>${esc(b.title)}</b><small>${st==='now'?T(`now · ${n} here / ${b.seats} booked`,`กำลังใช้ · อยู่ ${n} / จอง ${b.seats}`):st==='done'?T('finished','จบแล้ว'):T(`${b.seats} booked`,`จอง ${b.seats} ที่`)}</small></span></li>`}).join(''):`<li class="none">${T('No bookings today.','วันนี้ไม่มีการจอง')}</li>`;
    const need=[...al.slice(0,4).map(a=>`<li class="${a.lvl==='bad'?'bad':'warn'}"><span class="ic">${(CAT_IC[alertCatKey(a)]||CAT_IC.power)()}</span><span><b>${esc(a.t)}</b><small>${esc(a.d||'')}</small></span></li>`),...mt.slice(0,3).map(m=>`<li class="${m.st==='due'?'bad':'warn'}"><span class="ic">${m.icon||I.wrench}</span><span><b>${esc(m.title)}</b><small>${esc(m.val||'')}</small></span></li>`)];
    const L=SRC_LBL(),ic=k=>LIGHTS.includes(k)?I.bulb:ACS.includes(k)?I.snow:k==='tv'?I.tv:I.power;
    const acts=act.slice(0,5).map(a=>`<li><time>${hm2(a.at)}</time><span class="ic">${ic(a.key)}</span><span><b>${a.on?T('On','เปิด'):T('Off','ปิด')} ${esc(devName(a.key))}</b><small>${L[a.src]||a.src}</small></span></li>`).join('');
    const dateTxt=new Date().toLocaleDateString(TH()?'th-TH':'en-GB',{weekday:'long',day:'numeric',month:'long'});
    box.innerHTML=`<div class="xs-mh"><div><small>${T('Today','ภาพรวมวันนี้')} · ${esc(dateTxt)} · ${hm(nm)} · ${srcBadge(['occupancy','meter','roomReading','bookingsToday','activity'])}</small><h3>${esc(parts.join(' · '))}</h3></div><button class="xs-x" data-close>${I.x}</button></div>
      <div class="xs-td-kpis">
        ${kpi('',I.person,T('People now','คนตอนนี้'),n,HOUSE_MODE?T(`whole house · peak ${peak} at ${String(peakH).padStart(2,'0')}:00`,`ทั้งบ้าน · สูงสุด ${peak} คน ${String(peakH).padStart(2,'0')}:00`):T(`A3 ${nA} · A4 ${nB} · peak ${peak} at ${String(peakH).padStart(2,'0')}:00`,`A3 ${nA} · A4 ${nB} · สูงสุด ${peak} คน ${String(peakH).padStart(2,'0')}:00`))}
        ${kpi('energy',I.bolt,T('Energy today','ไฟฟ้าวันนี้'),noE?'—':`${fmt(e.total,1)}<i> kWh</i>`,noE?T('no daily total yet','ยังไม่มียอดรายวัน'):`≈ ฿${fmt(e.total*RATE)} · <span class="${diff>5?'up':diff<-5?'down':''}">${diff>=0?'+':''}${fmt(diff)}%</span> ${T('vs last week','เทียบสัปดาห์ก่อน')}`)}
        ${kpi('climate',I.therm,T('Room temp.','อุณหภูมิห้อง'),`${tt(rA)}<i>·</i>${tt(rB)}`,T(`A3 / A4 · outside ${wx.t!=null?fmt(wx.t,1)+'°':'—'}`,`A3 / A4 · ข้างนอก ${wx.t!=null?fmt(wx.t,1)+'°':'—'}`))}
        ${kpi('alerts',I.bell,T('Open alerts','แจ้งเตือนค้าง'),al.length,bad?T(`${bad} urgent`,`ด่วน ${bad}`):al.length?T('none urgent','ไม่มีเรื่องด่วน'):T('all clear','ปกติทั้งหมด'),bad?'bad':al.length?'warn':'ok')}
        ${kpi('log',I.snow,T('AC run time','แอร์ทำงาน'),noE?'—':`${fmt(acH,1)}<i> ${T('h','ชม.')}</i>`,T(`${act.length} switchings today`,`สั่งงานวันนี้ ${act.length} ครั้ง`))}
      </div>
      <div class="xs-td-sec"><div class="xs-td-h"><b>${T('Hour by hour','รายชั่วโมง')}</b><span class="xs-td-leg">${noE?'':'<i class="e"></i>kWh '}<i class="p"></i>${T('people','คน')} <i class="bk"></i>${T('booking','การจอง')}</span></div>${chart}</div>
      <div class="xs-td-grid">
        <div class="xs-td-sec"><div class="xs-td-h"><b>${T('Bookings','การจองวันนี้')}</b></div><ul class="xs-td-bk">${bkRows}</ul></div>
        <div class="xs-td-sec"><div class="xs-td-h"><b>${T('Needs attention','ต้องดูแล')}</b>${need.length?`<button type="button" class="xs-td-link" data-go="alerts">${T('All alerts','ดูทั้งหมด')}</button>`:''}</div><ul class="xs-td-need">${need.length?need.join(''):`<li class="ok"><span class="ic">${I.check}</span><span><b>${T('Nothing to do','ไม่มีอะไรต้องทำ')}</b><small>${T('No alerts, no maintenance due.','ไม่มีแจ้งเตือน ไม่มีงานบำรุงรักษาที่ถึงกำหนด')}</small></span></li>`}</ul></div>
        <div class="xs-td-sec"><div class="xs-td-h"><b>${T('Latest actions','สั่งงานล่าสุด')}</b><button type="button" class="xs-td-link" data-go="log">${T('Activity log','ดูบันทึก')}</button></div><ul class="xs-td-act">${acts||`<li class="none">${T('Nothing yet today.','ยังไม่มีการสั่งงานวันนี้')}</li>`}</ul></div>
      </div>`;
    $$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close());
    $$('[data-go]',box).forEach(b=>b.onclick=ev=>{const g=b.dataset.go;if(g==='alerts'){Modal.close();try{toggleNotif(ev)}catch(_){}return}({energy:()=>Energy.open('today'),climate:()=>Climate.open(),log:()=>Log.open()}[g]||(()=>{}))()})}};

/* --- CSV report (group 2) --- */
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function downloadCSV(days=30){
  if(noKwh()){toast(T('No energy history to download yet','ยังไม่มีประวัติพลังงานให้ดาวน์โหลด'));return}
  const rows=[['date','weekday','A3_total_kWh','A3_ac_kWh','A3_other_kWh','A4_total_kWh','A4_ac_kWh','A4_other_kWh','total_kWh','ac_A3_compressor_h','ac_A4_compressor_h',`cost_THB@${RATE}`]];
  for(let i=days-1;i>=0;i--){const d=dayAt(-i),e=i===0?dayEnergy(d,nowMin()):dayEnergy(d);const f=x=>x.toFixed(2);
    rows.push([ymd(d),d.toLocaleDateString('en-GB',{weekday:'short'}),f(e.A3),f(e.acA3),f(e.otherA3),f(e.A4),f(e.acA4),f(e.otherA4),f(e.total),f(e.acRun.acA3),f(e.acRun.acA4),f(e.total*RATE)])}
  const csv='﻿'+rows.map(r=>r.join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=`village-twin-${HOUSE.id}-energy-${ymd(dayAt(0))}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
  toast(T(`Downloaded ${days} days (demo data)`,`ดาวน์โหลด ${days} วันแล้ว (ข้อมูลจำลอง)`));
}

/* --- meter tick: every 2 s --- */
function meterTick(){if(typeof camera==='undefined')return;try{renderSysChip()}catch(e){}trackAc();trackLights();applyMeterToRail();renderMeters();decorateRows();renderAlerts();if(typeof selected!=='undefined'&&selected&&selected.key)decorateSelected(selected.key)}

/* ====================== GROUP 3: system health · schedules ====================== */
/* --- system health (Edge from config/houses/<id>.js → edge: A3-4 = IRIV SmartHub CM5 + SONOFF Dongle-E) — demo readings --- */
const EDGE_HW=Object.assign({model:'Edge',ramGB:4,storage:{kind:'sd',label:'microSD',gb:64},power:'',cooling:'',zigbee:''},HOUSE.edge||{});const STORE=EDGE_HW.storage.label||'storage';
const BOOT=(()=>{const d=new Date();d.setDate(d.getDate()-6);d.setHours(2,10,0,0);return d})();
const batTxt=v=>v.bat==null?'—':v.bat+'%';   // no battery value yet
function demo_zigbeeDevices(){
  const ago=s=>s==null?'—':s<60?T(`${s}s ago`,`${s} วินาทีที่แล้ว`):T(`${Math.round(s/60)} min ago`,`${Math.round(s/60)} นาทีที่แล้ว`);
  const t=Math.floor(Date.now()/1000);
  return[
    {n:T('Coordinator · SONOFF Dongle-E','ตัวประสาน · SONOFF Dongle-E'),r:'—',type:T('Coordinator','ตัวประสาน'),lqi:255,seen:T('USB on the Pi','USB ที่ Pi'),ok:true},
    {n:T('Light switch 2-gang (A3 + transition)','สวิตช์ไฟ 2 ช่อง (A3 + ทางเชื่อม)'),r:'A3',type:T('End device','อุปกรณ์ปลายทาง'),lqi:142+(t%7),seen:ago(8+(t%40)),ok:true},
    {n:T('Light switch 1-gang (A4)','สวิตช์ไฟ 1 ช่อง (A4)'),r:'A4',type:T('End device','อุปกรณ์ปลายทาง'),lqi:118+(t%9),seen:ago(14+(t%30)),ok:true},
    {n:T('Clamp meter · board A3','มิเตอร์แค้มป์ · ตู้ A3'),r:'A3',type:'Router',lqi:196+(t%5),seen:ago(2+(t%5)),ok:!Sim.meterOff.A3},
    {n:T('Clamp meter · board A4','มิเตอร์แค้มป์ · ตู้ A4'),r:'A4',type:'Router',lqi:Sim.meterOff.A4?0:171+(t%6),seen:Sim.meterOff.A4?ago(720):ago(3+(t%6)),ok:!Sim.meterOff.A4},
    {n:T('IR remote (Zemismart)','IR remote (Zemismart)'),r:'A3',type:'Router',lqi:184+(t%4),seen:ago(20+(t%50)),ok:true},
    ...['A3','A4'].map(r=>{const v=roomReading(r);return{n:T(`Temp/humidity sensor ${r} · battery ${batTxt(v)}`,`เซนเซอร์อุณหภูมิ/ความชื้น ${r} · แบต ${batTxt(v)}`),r,type:T('End device','อุปกรณ์ปลายทาง'),lqi:v.lqi,seen:ago(v.seen),ok:!v.offline}})];
}
function demo_health(){
  const m=nowMin(),cpu=Math.round(6+((m*37)%9)+(ACS.filter(active).length*2)),tmp=+(46.5+Math.sin(Date.now()/6e5)*2.4+cpu*.12).toFixed(1);
  const up=Date.now()-BOOT,dd=Math.floor(up/864e5),hh=Math.floor(up%864e5/36e5);
  const bk=dayAt(0);bk.setHours(2,0,0,0);if(bk>Date.now())bk.setDate(bk.getDate()-1);
  /* shape: cpu %, tmp °C, ram / ramTotal GB, sd / sdTotal GB, boot (ms), backup (ms of the last good backup | null), at (ms of this reading), z (zigbee) */
  return{cpu,tmp,ram:1.42,ramTotal:EDGE_HW.ramGB,sd:9.8,sdTotal:EDGE_HW.storage.gb,boot:BOOT.getTime(),backup:bk.getTime(),at:Date.now()-((Math.floor(Date.now()/1000)%30)*1000),up:T(`${dd} d ${hh} h`,`${dd} วัน ${hh} ชม.`),z:zigbeeDevices()};
}
function sysState(){const z=linked('ha')?zigbeeDevices().filter(d=>!d.ok).length:0,bad=alertsNow.filter(a=>a.lvl==='bad').length;return bad?'bad':z?'warn':linked('ha')&&linked('edge')?'ok':'part'}
function renderSysChip(){const b=$('#xs-sys');if(!b)return;const st=sysState();b.className='xs-sys '+st;b.innerHTML=`<i></i><span>${st==='ok'?T('System OK','ระบบปกติ'):st==='part'?T('Partly connected','เชื่อมต่อบางส่วน'):st==='warn'?T('Check system','ตรวจระบบ'):T('Problem','มีปัญหา')}</span>`}
/* --- Edge A3-4 (IRIV SmartHub CM5 + Zigbee gateway, confirmed 22 Dec) → central IV server (backend plan 15–16 Dec: one Edge per site + a central server) ---
   edge() → {id, site, serverOk, lastSync (s), queue, latency (ms|null), sw}. Real: the Edge's heartbeat, read from the server. */
const edgeSt={offAt:null};
function demo_edge(){const s=Math.floor(Date.now()/1000);if(Sim.edgeOff&&!edgeSt.offAt)edgeSt.offAt=Date.now();if(!Sim.edgeOff)edgeSt.offAt=null;
  const down=edgeSt.offAt?Math.floor((Date.now()-edgeSt.offAt)/1000):0;
  return{id:'edge-'+HOUSE.id,house:HOUSE.id,site:HOUSE.site,serverOk:!Sim.edgeOff,lastSync:Sim.edgeOff?down+3:1+(s%4),queue:Sim.edgeOff?down*6:0,latency:Sim.edgeOff?null:38+(s%9)*3,sw:'Home Assistant · Zigbee2MQTT',model:EDGE_HW.model,acLink:{acA3:null,acA4:null}}}
function edge(){try{return DataSource.edge()}catch(e){return demo_edge()}}
const EDGE_FEED=()=>{const e=edge(),d=k=>{const v=roomReading(k);return v.offline?'—':`${v.t.toFixed(1)}° · ${v.hum}%`},m=meterTotals();
  return[[HOUSE_MODE?T('People in the house','จำนวนคนทั้งบ้าน'):T('People per room','จำนวนคนต่อห้อง'),HOUSE_MODE?T('while people are seen','เมื่อเจอคน'):T('every 5 s','ทุก 5 วินาที'),HOUSE_MODE?`${occN('HOUSE')}`:`A3 ${occN('A3')} · A4 ${occN('A4')}`,T('V1 box, via cndb','กล่อง V1 ผ่าน cndb (ไม่ผ่าน Edge)'),'direct'],
    [T('Temperature · humidity','อุณหภูมิ · ความชื้น'),T('every 60 s','ทุก 60 วินาที'),`A3 ${d('A3')} · A4 ${d('A4')}`,T('Zigbee sensors','เซนเซอร์ Zigbee')],
    [T('Clamp meters','มิเตอร์แค้มป์'),T('every 10 s','ทุก 10 วินาที'),!linked('ha')?T('not connected yet','ยังไม่ได้เชื่อมต่อ'):m.a.offline||m.b.offline?T('A4 offline','A4 ขาดการติดต่อ'):`A3 ${fmt(m.a.W||0)} W · A4 ${fmt(m.b.W||0)} W`,'Zigbee'],
    [T('Lights · AC on/off','ไฟ · แอร์ เปิด/ปิด'),T('on change','เมื่อเปลี่ยน'),!linked('ha')?T('not connected yet','ยังไม่ได้เชื่อมต่อ'):`${T('lights','ไฟ')} ${LIGHTS.filter(active).length}/3 · ${T('AC','แอร์')} ${ACS.filter(active).length}/2`,T('switches · IR / Wi-Fi','สวิตช์ · IR / Wi-Fi')],
    [T('Commands from the dashboard','คำสั่งจาก dashboard'),T('on tap','เมื่อกด'),'Server → Edge',T('village:command','village:command')],
    [T('Edge heartbeat','สัญญาณชีพ Edge'),T('every 30 s','ทุก 30 วินาที'),!linked('edge')?T('not connected yet','ยังไม่ได้เชื่อมต่อ'):e.serverOk?`${e.latency} ms`:T('not reaching the server','ส่งไม่ถึง Server'),EDGE_HW.model]]};
/* --- maintenance: AC filters by compressor hours, sensor batteries, Edge storage (eMMC/microSD), backups, weak Zigbee links --- */
if(!S.maint||typeof S.maint!=='object')S.maint={};
S.maint=Object.assign({acA3:Date.now()-88*864e5,acA4:Date.now()-28*864e5,sd:Date.now()-210*864e5},S.maint);
const MAINT_AC_H=HOUSE.maintenance.acFilterHours,MAINT_BAT=HOUSE.maintenance.batteryPct,MAINT_SD_DAYS=HOUSE.maintenance.storageCheckDays||HOUSE.maintenance.sdCardDays||730;
const acHoursCache={};
function demo_acRunHours(k,since){/* compressor hours since a date, from the day model (real: clamp-2 statistics) */
  const key=k+Math.floor(since/36e5)+ymd(dayAt(0))+Math.floor(nowMin()/30);if(acHoursCache[key]!=null)return acHoursCache[key];
  let h=0;const s0=new Date(since);s0.setHours(0,0,0,0);for(let d=new Date(s0);d<=dayAt(0);d.setDate(d.getDate()+1)){const isToday=ymd(d)===ymd(dayAt(0));h+=(isToday?dayEnergy(new Date(d),nowMin()):dayEnergy(new Date(d))).acRun[k]}
  return acHoursCache[key]=h}
function acRunHours(k,since){try{return DataSource.acRunHours(k,since)}catch(e){return demo_acRunHours(k,since)}}
function maintItems(){const out=[],h=health();
  const V=window.VillageDataSource,noHrs=!!V&&'acStatus' in V&&!('acRunHours' in V); /* no run-hour history: never call a filter due from the demo day */
  ACS.forEach(k=>{if(noHrs){const r=k.slice(2);out.push({id:'filter-'+k,key:k,kind:'ac',icon:I.snow,title:T(`AC ${r} · clean the filter`,`แอร์ ${r} · ล้างแผ่นกรอง`),val:'—',p:0,st:'ok',nodata:true,sub:T('no compressor-hour history yet','ยังไม่มีข้อมูลชั่วโมงคอมเพรสเซอร์'),alert:'',detail:''});return}
    const hrs=acRunHours(k,S.maint[k]),p=hrs/MAINT_AC_H,r=k.slice(2);out.push({id:'filter-'+k,key:k,kind:'ac',icon:I.snow,title:T(`AC ${r} · clean the filter`,`แอร์ ${r} · ล้างแผ่นกรอง`),
    val:`${Math.round(hrs)} / ${MAINT_AC_H} ${T('h','ชม.')}`,p,st:p>=1?'due':p>=.8?'soon':'ok',
    sub:T(`compressor hours since ${new Date(S.maint[k]).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}`,`ชั่วโมงคอมเพรสเซอร์ตั้งแต่ ${new Date(S.maint[k]).toLocaleDateString('th-TH',{day:'numeric',month:'short'})}`),
    alert:T(`AC ${r}: filter cleaning due`,`แอร์ ${r} ถึงรอบล้างแผ่นกรอง`),detail:T(`${Math.round(hrs)} compressor hours since the last clean (every ${MAINT_AC_H} h)`,`คอมเพรสเซอร์ทำงาน ${Math.round(hrs)} ชม. ตั้งแต่ล้างครั้งก่อน (รอบละ ${MAINT_AC_H} ชม.)`),done:true})});
  ['A3','A4'].forEach(r=>{const v=roomReading(r);if(v.bat==null)return;const p=1-v.bat/100;out.push({id:'bat-'+r,kind:'bat',icon:I.therm,title:T(`Sensor ${r} · battery`,`เซนเซอร์ ${r} · แบตเตอรี่`),val:`${v.bat}%`,p,st:v.bat<=MAINT_BAT?'due':v.bat<=35?'soon':'ok',
    sub:T(`replace below ${MAINT_BAT}% (CR2032 / AAA as fitted)`,`เปลี่ยนเมื่อต่ำกว่า ${MAINT_BAT}% (ถ่านตามรุ่นที่ติด)`),alert:T(`Sensor ${r}: battery low (${v.bat}%)`,`เซนเซอร์ ${r} แบตใกล้หมด (${v.bat}%)`),detail:T('Replace soon so readings do not stop','เปลี่ยนก่อนเซนเซอร์หยุดส่งค่า')})});
  {const days=(Date.now()-S.maint.sd)/864e5,use=h.sd/(h.sdTotal||EDGE_HW.storage.gb),p=Math.max(days/MAINT_SD_DAYS,use/.9);out.push({id:'sd',kind:'sd',icon:I.chip,title:T(`Edge storage (${STORE})`,`หน่วยความจำ Edge (${STORE})`),val:`${Math.round(days)} ${T('days','วัน')} · ${Math.round(use*100)}%`,p,st:p>=1?'due':p>=.8?'soon':'ok',
    sub:T(`check or replace after ${MAINT_SD_DAYS/365} years, or above 90% full`,`ตรวจหรือเปลี่ยนเมื่อใช้ครบ ${MAINT_SD_DAYS/365} ปี หรือพื้นที่เกิน 90%`),alert:T(`Edge ${STORE}: check health or free space`,`${STORE} ของ Edge ควรตรวจสุขภาพหรือเคลียร์พื้นที่`),detail:EDGE_HW.storage.kind==='emmc'?T('Built-in eMMC cannot be swapped: it wears with constant writes, so keep the backup current and logs small','eMMC ฝังในเครื่อง เปลี่ยนเองไม่ได้ · เสื่อมจากการเขียนตลอดเวลา ให้มีสำรองข้อมูลล่าสุดและเก็บ log ให้น้อย'):T('Cards wear out with constant writes; keep the backup current','การ์ดเสื่อมจากการเขียนตลอดเวลา · ให้มีสำรองข้อมูลล่าสุด'),done:true})}
  {const age=h.backup?(Date.now()-h.backup)/36e5:1e9,p=age/36;out.push({id:'backup',kind:'backup',icon:I.down,title:T('Home Assistant backup','สำรองข้อมูล Home Assistant'),val:h.backup?T(`${Math.round(age)} h ago`,`${Math.round(age)} ชม.ที่แล้ว`):T('none','ไม่มี'),p:Math.min(1,p),st:p>=1?'due':'ok',
    sub:T('daily automatic backup expected','ควรมีสำรองอัตโนมัติทุกวัน'),alert:T('No recent backup','ไม่มีสำรองข้อมูลล่าสุด'),detail:T('Last good backup is older than 36 h','สำรองข้อมูลล่าสุดเก่ากว่า 36 ชม.')})}
  {const weak=(h.z||[]).filter(d=>d.ok&&d.lqi<60);out.push({id:'lqi',kind:'lqi',icon:I.chip,title:T('Zigbee signal','สัญญาณ Zigbee'),val:weak.length?T(`${weak.length} weak`,`อ่อน ${weak.length} ตัว`):T('all good','ดีทั้งหมด'),p:weak.length?1:0,st:weak.length?'soon':'ok',
    sub:weak.length?weak.map(d=>d.n).join(', '):T('every device LQI ≥ 60','ทุกตัว LQI ≥ 60'),alert:T('Weak Zigbee signal','สัญญาณ Zigbee อ่อน'),detail:T('Move the device or add a router (a smart plug) between it and the Edge','ย้ายอุปกรณ์ หรือเพิ่มตัวทวนสัญญาณ (ปลั๊ก Zigbee) ระหว่างอุปกรณ์กับ Edge')})}
  return out}
function maintHTML(){const it=maintItems(),due=it.filter(m=>m.st!=='ok').length;
  return`<div class="xs-maint-h"><b>${due?T(`${due} to look at`,`ต้องดูแล ${due} รายการ`):T('Nothing due','ยังไม่มีรายการถึงรอบ')}</b><small>${T('From the meters (compressor hours), sensors and the Edge','คำนวณจากมิเตอร์ (ชั่วโมงคอมเพรสเซอร์) เซนเซอร์ และ Edge')}</small></div>
   <div class="xs-maint">${it.map(m=>`<div class="xs-mi ${m.st}"><span class="ic">${m.icon}</span><div class="tx"><b>${m.title}</b><small>${esc(m.sub)}</small><div class="xs-bar ${m.st==='due'?'b':m.st==='soon'?'w':''}"><i style="width:${Math.min(100,m.p*100).toFixed(0)}%"></i></div></div><div class="vl"><b>${m.val}</b><span class="xs-pill ${m.nodata?'':m.st==='due'?'bad':m.st==='soon'?'warn':'ok'}">${m.st==='due'?T('Due','ถึงรอบ'):m.st==='soon'?T('Soon','ใกล้ถึง'):m.nodata?T('No data','ไม่มีข้อมูล'):T('OK','ปกติ')}</span>${m.done?`<button type="button" class="xs-btn" data-mdone="${m.key||m.id}">${T('Done today','ทำแล้ววันนี้')}</button>`:''}</div></div>`).join('')}</div>
   <p class="xs-note">${T(`AC filters: every ${MAINT_AC_H} compressor hours (from clamp 2). Tap "Done today" after the job to restart the count. Real data: DataSource.acRunHours(k, sinceMs).`,`แผ่นกรองแอร์: ทุก ${MAINT_AC_H} ชั่วโมงคอมเพรสเซอร์ (จากสาย 2) · ทำเสร็จแล้วกด "ทำแล้ววันนี้" เพื่อเริ่มนับใหม่ · ค่าจริง: DataSource.acRunHours(k, sinceMs)`)}</p>`}
const Health={tab:'net',open(tab){if(tab)this.tab=tab;Modal.open('<div id="xs-health"></div>','xs-health-card');this.render();clearInterval(this.t);this.t=setInterval(()=>{if($('#xs-health'))this.render();else clearInterval(this.t)},3000)},
  render(){const box=$('#xs-health');if(!box)return;const h=health();
    const bar=(v,max,warn,bad)=>`<div class="xs-bar ${v>=bad?'b':v>=warn?'w':''}"><i style="width:${Math.min(100,v/max*100)}%"></i></div>`;
    const HEALTH_STALE=120;const hAge=h.at?Math.max(0,Math.round((Date.now()-h.at)/1000)):null,hStale=hAge!=null&&hAge>HEALTH_STALE;
    const e=edge(),zOk=h.z.every(d=>d.ok),ago=s=>s<60?T(`${s}s ago`,`${s} วินาทีที่แล้ว`):s<3600?T(`${Math.floor(s/60)} min ago`,`${Math.floor(s/60)} นาทีที่แล้ว`):T(`${Math.floor(s/3600)} h ago`,`${Math.floor(s/3600)} ชม.ที่แล้ว`);
    const node=(st,icon,t,sub,at)=>`<div class="xs-topo-n ${st} t-${at}">${icon}<b>${t}</b><small>${sub}</small></div>`,link=(st,t,at)=>`<div class="xs-topo-l ${st} t-${at}"><i></i><small>${t}</small></div>`;
    /* two paths into the server: cameras → V1 box, and devices → Edge. srvOk: no status() (demo) counts as answering. ciOn: set by hand in the house config, the page cannot see the check-in system */
    const L=linkStatus(),srvOk=!L||L.ok,pOn=linked('people'),cs=cams(),on=pOn?cs.filter(c=>c.online):[],cOn=on.length,seen=Math.min(...on.map(c=>c.seen??0)),ciOn=!!(HOUSE.checkin&&HOUSE.checkin.connected);
    box.innerHTML=`<div class="xs-mh"><div><small>${T('System health','สถานะระบบ')} · ${srcBadge(['edge','health','zigbeeDevices','cameras'])}</small><h3>${this.tab==='maint'?T('Maintenance','บำรุงรักษา'):T(`Edge ${HOUSE_TAG} and network`,`Edge ${HOUSE_TAG} และเครือข่าย`)}</h3></div><button class="xs-x" data-close>${I.x}</button></div>
     <div class="xs-tabs">${[['net',T('Edge & network','Edge และเครือข่าย')],['maint',T('Maintenance','บำรุงรักษา')]].map(([k,l])=>`<button type="button" data-ht="${k}" class="${this.tab===k?'active':''}${k==='maint'&&maintItems().some(m=>m.st!=='ok')?' dot':''}">${l}<i></i></button>`).join('')}</div>
     ${this.tab==='maint'?maintHTML():`
     <div class="xs-topo">
      ${node(cOn===cs.length?'ok':'warn',I.cam,T('Counting cameras','กล้องนับคน'),!pOn?T(`${cs.length} cameras`,`${cs.length} ตัว`):T(`data from ${cOn} of ${cs.length}`,`มีข้อมูล ${cOn} จาก ${cs.length} ตัว`),'a1')}
      ${link(cOn?'ok':'warn',T('video','ภาพ'),'b1')}
      ${node(pOn&&cOn?'ok':'warn',I.person,T('V1 people counter','กล่องนับคน V1'),T('sends when it sees people','ส่งเมื่อเจอคน'),'c1')}
      ${link(!srvOk?'bad':!pOn||!cOn||seen>86400?'warn':'ok',!pOn?T('not connected yet','ยังไม่ได้เชื่อมต่อ'):!cOn?T('no data yet','ยังไม่มีข้อมูล'):T(`people · last ${ago(seen)}`,`จำนวนคน · ล่าสุด ${ago(seen)}`),'d1')}
      ${node(srvOk?'ok':'warn',I.bolt,'Server IV',srvOk?T('API · database','API · ฐานข้อมูล'):T('not answering','ไม่ตอบ'),'srv')}
      ${link(srvOk?'ok':'bad',T('inside IV','ใช้ใน IV'),'f1')}
      ${node(srvOk?'ok':'warn',I.sliders,'Digital Twin',T('+ signage','+ จอ Signage'),'g1')}
      ${link(ciOn?'ok':'warn',`<span class="xs-m">Server IV → </span>${T('people count only · HTTPS','จำนวนคนเท่านั้น · HTTPS')}`,'f2')}
      ${node(ciOn?'ok':'warn plan',I.door,T('Check-in system','ระบบเช็คอิน'),ciOn?T('outside IV','อยู่นอก IV'):T('outside IV · not connected yet','นอก IV · ยังไม่ได้ต่อ'),'g2')}
      ${node(!linked('ha')?'warn plan':zOk?'ok':'warn',I.therm,T('Devices in the rooms','อุปกรณ์ในห้อง'),T('AC · lights · meters · sensors','แอร์ · ไฟ · มิเตอร์ · เซนเซอร์'),'a2')}
      ${link(linked('ha')&&zOk?'ok':'warn','Zigbee · Wi-Fi','b2')}
      ${node(!linked('edge')?'warn plan':e.serverOk&&!hStale?'ok':'warn',I.chip,`Edge ${HOUSE_TAG}`,e.model||EDGE_HW.model,'c2')}
      ${!linked('edge')?link('warn',T('not connected yet','ยังไม่ได้เชื่อมต่อ'),'d2'):link(e.serverOk?'ok':'bad',e.serverOk?T(`sent ${ago(e.lastSync)}`,`ส่งล่าสุด ${ago(e.lastSync)}`):T(`down · queued ${fmt(e.queue)}`,`ส่งไม่ได้ · ค้าง ${fmt(e.queue)}`),'d2')}</div>
     <p class="xs-note">${T('People counts go from the V1 box through the CAS system (cndb) to the server, not through the Edge. Auto-off rules are planned to run on the Edge, so they keep working if the server is down.','จำนวนคนส่งจากกล่อง V1 ผ่านระบบ cndb ของ CAS เข้า Server ไม่ผ่าน Edge · กฎปิดเองวางแผนให้รันบน Edge จึงยังทำงานแม้ Server ล่ม')} <a class="xs-topo-more" href="system_diagram.html" target="_blank" rel="noopener">${T('Full diagram (Thai)','ดูแผนภาพเต็ม')}</a></p>
     ${linked('ha')&&linked('edge')?'':`<div class="xs-w-note">${T('The Edge and its devices are not connected yet. The figures below are examples, not real readings.','Edge และอุปกรณ์ยังไม่ได้เชื่อมต่อ · ตัวเลขด้านล่างเป็นค่าตัวอย่าง ไม่ใช่ค่าจริง')}</div>`}
     <div class="xs-hub ${hStale?'stale':''}">
      <div class="xs-hub-h">${I.chip}<div><b>Edge ${HOUSE_TAG} · ${esc(e.model||EDGE_HW.model)} · ${h.ramTotal||EDGE_HW.ramGB} GB</b><small>${esc(e.sw||'')} · ${esc([EDGE_HW.zigbee,EDGE_HW.power,EDGE_HW.storage.gb+' GB '+STORE,EDGE_HW.cooling==='fanless'?T('fanless','ไม่มีพัดลม'):EDGE_HW.cooling].filter(Boolean).join(' · '))}</small><small class="xs-fresh ${hStale?'old':''}">${!linked('ha')?T('example figures','ค่าตัวอย่าง'):hAge==null?T('reading time unknown','ไม่ทราบเวลาของค่า'):hStale?T(`⚠ readings are ${ago(hAge)} old · check the Edge`,`⚠ ค่าเก่า ${ago(hAge)} · ตรวจ Edge`):T(`updated ${ago(hAge)}`,`อัปเดต ${ago(hAge)}`)}</small></div><span class="xs-pill ${!linked('edge')?'':!e.serverOk?'bad':hStale?'warn':'ok'}">${!linked('edge')?T('Not connected yet','ยังไม่ได้เชื่อมต่อ'):!e.serverOk?T('No server link','ต่อ Server ไม่ได้'):hStale?T('Stale','ค่าค้าง'):T('Online','ออนไลน์')}</span></div>
      <div class="xs-hub-g">
       <div><small>${T('CPU temperature','อุณหภูมิ CPU')}</small><b>${h.tmp}°C</b>${bar(h.tmp,85,65,75)}</div>
       <div><small>${T('CPU load','การใช้ CPU')}</small><b>${h.cpu}%</b>${bar(h.cpu,100,70,90)}</div>
       <div><small>RAM</small><b>${h.ram} / ${h.ramTotal||4} GB</b>${bar(h.ram,h.ramTotal||4,(h.ramTotal||4)*.75,(h.ramTotal||4)*.9)}</div>
       <div><small>${STORE}</small><b>${h.sd} / ${h.sdTotal||EDGE_HW.storage.gb} GB</b>${bar(h.sd,h.sdTotal||EDGE_HW.storage.gb,(h.sdTotal||EDGE_HW.storage.gb)*.75,(h.sdTotal||EDGE_HW.storage.gb)*.9)}</div>
       <div><small>${T('Uptime','เปิดเครื่องมาแล้ว')}</small><b>${h.boot?(()=>{const u=Date.now()-h.boot,dd=Math.floor(u/864e5),hh=Math.floor(u%864e5/36e5);return T(`${dd} d ${hh} h`,`${dd} วัน ${hh} ชม.`)})():esc(h.up||'—')}</b></div>
       <div class="${h.backup&&Date.now()-h.backup>36*3600e3?'warn':''}"><small>${T('Last backup','สำรองข้อมูลล่าสุด')}</small><b>${h.backup?(()=>{const d=new Date(h.backup),same=ymd(d)===ymd(new Date()),hm2=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;return same?T(`Today ${hm2}`,`วันนี้ ${hm2}`):d.toLocaleDateString(TH()?'th-TH':'en-GB',{day:'numeric',month:'short'})+' '+hm2})():T('none','ไม่มี')}</b></div>
       <div><small>${T('Sent to server','ส่งขึ้น Server ล่าสุด')}</small><b class="${e.serverOk||!linked('edge')?'':'xs-bad'}">${e.lastSync==null?'—':ago(e.lastSync)}</b></div>
       <div><small>${T('Waiting to send','ค้างรอส่ง')}</small><b class="${e.queue?'xs-bad':''}">${fmt(e.queue)}</b></div>
       <div><small>${T('Round trip','เวลาตอบกลับ')}</small><b>${e.latency==null?'—':e.latency+' ms'}</b></div>
      </div></div>
     <div class="xs-chart-h"><b>${T('What the server receives','ข้อมูลที่ส่งขึ้น Server')}</b><span>${T('values right now','ค่าตอนนี้')}</span></div>
     <table class="xs-ztable xs-feed"><thead><tr><th>${T('Data','ข้อมูล')}</th><th>${T('Suggested rate','ความถี่ที่แนะนำ')}</th><th>${T('Now','ตอนนี้')}</th><th>${T('From','มาจาก')}</th></tr></thead><tbody>
      ${EDGE_FEED().map(r=>[r,r[4]==='direct'?srvOk&&cOn>0:e.serverOk]).map(([r,ok])=>`<tr class="${ok?'':'off'}"><td><i class="${ok?'ok':'off'}"></i>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table>
     <div class="xs-chart-h"><b>${T('Wi-Fi / LAN devices','อุปกรณ์ Wi-Fi / LAN')} (4)</b><span>${T('not on Zigbee','ไม่ได้ใช้ Zigbee')}</span></div>
     <table class="xs-ztable"><thead><tr><th>${T('Device','อุปกรณ์')}</th><th>${T('Room','ห้อง')}</th><th>${T('Status','สถานะ')}</th></tr></thead><tbody>
      ${cams().map(c=>`<tr class="${c.online?'':'off'}"><td><i class="${c.online?'ok':'off'}"></i>${c.id===1?T('Counting camera 1 · NE corner','กล้องนับคน 1 · มุม NE'):T('Counting camera 2 · SW corner','กล้องนับคน 2 · มุม SW')}</td><td>${c.room}</td><td>${c.online?(c.quiet?camInfo(c):[T('counting','กำลังนับ'),camInfo(c)].filter(Boolean).join(' · ')):T('offline','ขาดการติดต่อ')}</td></tr>`).join('')}
      ${['acA3','acA4'].map(k=>{const l=(e.acLink||{})[k],r=k.slice(2);return`<tr class="${l?'':'off'}"><td><i class="${l?'ok':'off'}"></i>${l==='wifi'?T(`AC ${r} · Wi-Fi`,`แอร์ ${r} · Wi-Fi`):l==='ir'?T(`AC ${r} · IR remote`,`แอร์ ${r} · IR remote`):T(`AC ${r} · Wi-Fi or IR?`,`แอร์ ${r} · Wi-Fi หรือ IR?`)}</td><td>${r}</td><td>${l?T('connected','เชื่อมแล้ว'):T('to confirm','รอยืนยัน')}</td></tr>`}).join('')}</tbody></table>
     <div class="xs-chart-h"><b>${T('Zigbee devices on the Edge','อุปกรณ์ Zigbee ที่ต่อกับ Edge')} (${h.z.length})</b><span>${T('LQI = link quality, 0–255','LQI = คุณภาพสัญญาณ 0–255')}</span></div>
     <table class="xs-ztable"><thead><tr><th>${T('Device','อุปกรณ์')}</th><th>${T('Room','ห้อง')}</th><th>${T('Role','บทบาท')}</th><th>LQI</th><th>${T('Last seen','เห็นล่าสุด')}</th></tr></thead><tbody>
      ${h.z.map(d=>`<tr class="${d.ok?'':'off'}"><td><i class="${d.ok?'ok':'off'}"></i>${d.n}</td><td>${d.r}</td><td>${d.type}</td><td><span class="xs-lqi"><span style="width:${(d.lqi||0)/2.55}%"></span></span>${d.lqi==null?'—':d.lqi}</td><td>${d.seen}</td></tr>`).join('')}</tbody></table>
     <p class="xs-note">${T('With the real hub these come from Home Assistant (System Monitor, backups) and Zigbee2MQTT (LQI, last seen). Room temp/humidity sensors: in the 16 Dec plan (demo values). Not in the list yet: smart outlets, CCTV.','ตอนต่อจริงค่าพวกนี้มาจาก Home Assistant (System Monitor, สำรองข้อมูล) และ Zigbee2MQTT (LQI, เห็นล่าสุด) · เซนเซอร์อุณหภูมิ/ความชื้น: อยู่ในแผน 16 ธ.ค. (ค่าจำลอง) · ยังไม่มีในรายการ: ปลั๊กอัจฉริยะ กล้อง')}</p>`}`;
    $$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close());
    $$('[data-ht]',box).forEach(b=>b.onclick=()=>{this.tab=b.dataset.ht;this.render()});
    $$('[data-mdone]',box).forEach(b=>b.onclick=()=>{const k=b.dataset.mdone;S.maint[k]=Date.now();save();Object.keys(acHoursCache).forEach(x=>delete acHoursCache[x]);toast(T('Saved · the count starts again','บันทึกแล้ว · เริ่มนับใหม่'));this.render()})}};

/* --- schedules (run in the demo; stored in this browser) --- */
const ACTIONS_=()=>({
  lights_on:[T('All lights on','เปิดไฟทั้งหมด'),()=>LIGHTS.forEach(k=>setDev(k,true))],
  lights_off:[T('All lights off','ปิดไฟทั้งหมด'),()=>LIGHTS.forEach(k=>state.devices[k]=false)],
  acA3_on:[T('AC A3 on · 25°C (IR)','เปิดแอร์ A3 · 25°C (IR)'),()=>{setDev('acA3',true);state.ac.acA3.set=25;state.ac.acA3.mode='cool'}],
  acA3_off:[T('AC A3 off (IR)','ปิดแอร์ A3 (IR)'),()=>state.devices.acA3=false],
  acA4_on:[T('AC A4 on · 25°C (IR*)','เปิดแอร์ A4 · 25°C (IR*)'),()=>{setDev('acA4',true);state.ac.acA4.set=25;state.ac.acA4.mode='cool'}],
  acA4_off:[T('AC A4 off (IR*)','ปิดแอร์ A4 (IR*)'),()=>state.devices.acA4=false],
  tv_off:[T('TV off (IR)','ปิดทีวี (IR)'),()=>state.devices.tv=false],
  all_off:[T('All off · lights + AC + TV','ปิดทั้งหมด · ไฟ + แอร์ + ทีวี'),()=>[...LIGHTS,...ACS,'tv'].forEach(k=>state.devices[k]=false)]});
const DAYS_=()=>({wk:[T('Mon–Fri','จ.–ศ.'),d=>!isWeekend(d)],all:[T('Every day','ทุกวัน'),()=>true],we:[T('Sat–Sun','ส.–อา.'),d=>isWeekend(d)]});
const DEF_RULES=[{id:'r1',on:true,t:'09:00',d:'wk',a:'acA3_on'},{id:'r2',on:true,t:'10:00',d:'wk',a:'acA4_on'},{id:'r3',on:true,t:'16:30',d:'wk',a:'acA4_off'},{id:'r4',on:true,t:'17:00',d:'wk',a:'acA3_off'},{id:'r5',on:true,t:'18:45',d:'wk',a:'lights_off'},{id:'r6',on:true,t:'19:00',d:'all',a:'all_off'}];
if(!Array.isArray(S.rules))S.rules=JSON.parse(JSON.stringify(DEF_RULES));if(!S.ran)S.ran={};
const toMin=t=>{const[a,b]=t.split(':').map(Number);return a*60+b};
function nextRule(){const now=nowMin(),d=new Date();let best=null;for(let add=0;add<8&&!best;add++){const day=dayAt(add);S.rules.filter(r=>r.on&&DAYS_()[r.d][1](day)).map(r=>({r,m:toMin(r.t)})).filter(x=>add>0||x.m>now).sort((a,b)=>a.m-b.m).slice(0,1).forEach(x=>best={...x,add})}return best}
function runRule(r,manual){if(Replay.on&&!manual)return;if(!linked('ha')){toast(T('Lights and AC are not connected yet','ไฟและแอร์ยังไม่ได้เชื่อมต่อ'));return}const a=ACTIONS_()[r.a];if(!a)return;act('schedule',()=>{a[1]();refresh()});toast(`${I.clock?'⏰ ':''}${manual?T('Ran now','สั่งทันที'):T('Schedule','ตั้งเวลา')} ${r.t} · ${a[0]}`)}
function schedTick(){const now=nowMin(),day=dayAt(0),key=ymd(day);S.rules.forEach(r=>{if(!linked('ha')||!r.on||!DAYS_()[r.d][1](day))return;const m=toMin(r.t);const id=r.id+'@'+key;if(now>=m&&now<m+3&&!S.ran[id]){S.ran[id]=1;save();runRule(r)}});
  Object.keys(S.ran).forEach(k=>{if(!k.endsWith(key))delete S.ran[k]});renderSchedChip()}
/* temperature heatmap: real room sensors when there is a data source; null = demo (also during replay) */
function heatTemps(){if(!('roomReading' in (window.VillageDataSource||{}))||Replay.on)return null;
  const v=r=>{const x=roomReading(r)||{};return x.offline||x.t==null?null:+x.t},A3=v('A3'),A4=v('A4'),miss=['A3','A4'].filter((r,i)=>[A3,A4][i]==null);
  return{A3,A4,note:!linked('ha')?T('Room sensors are not connected yet','ยังไม่ได้เชื่อมต่อเซนเซอร์อุณหภูมิ'):miss.length?T(`No data from the sensor: ${miss.join(', ')}`,`ไม่ได้รับข้อมูลจากเซนเซอร์: ${miss.join(', ')}`):''}}
function renderSchedChip(){const q=$('#xs-quickbar');if(!q)return;let c=$('#xs-next',q);const n=nextRule();if(!c){c=el('<button type="button" id="xs-next" class="xs-next"></button>');c.addEventListener('click',()=>Sched.open());q.appendChild(c)}
  c.innerHTML=`${I.clock}<span><small>${linked('ha')?T('Next','ถัดไป'):T('Schedule · not connected yet','ตั้งเวลา · ยังไม่ได้เชื่อมต่อ')}${n&&n.add?` · ${n.add===1?T('tomorrow','พรุ่งนี้'):dayAt(n.add).toLocaleDateString(TH()?'th-TH':'en-GB',{weekday:'short'})}`:''}</small><b>${n?`${n.r.t} ${ACTIONS_()[n.r.a][0]}`:T('No schedules','ไม่มีการตั้งเวลา')}</b></span>`;c.title=c.textContent.trim();try{renderAutoChip()}catch(e){}}
const Sched={open(){Modal.open('<div id="xs-sched"></div>','xs-sched-card');this.render()},
  render(){const box=$('#xs-sched');if(!box)return;const n=nextRule();
    const opt=(o,v)=>Object.entries(o).map(([k,x])=>`<option value="${k}" ${k===v?'selected':''}>${x[0]}</option>`).join('');
    box.innerHTML=`<div class="xs-mh"><div><small>${T('Schedules','ตั้งเวลา')} · ${linked('ha')?T('runs in this demo, saved in this browser','ทำงานจริงในเดโม จำไว้ในเบราว์เซอร์นี้'):T('lights and AC are not connected yet, nothing is switched','ไฟและแอร์ยังไม่ได้เชื่อมต่อ ระบบไม่สั่งอะไร')}</small><h3>${n?T(`Next: ${n.r.t} · ${ACTIONS_()[n.r.a][0]}`,`ถัดไป: ${n.r.t} · ${ACTIONS_()[n.r.a][0]}`):T('No schedules','ไม่มีการตั้งเวลา')}</h3></div><button class="xs-x" data-close>${I.x}</button></div>
     <div class="xs-rules">${S.rules.slice().sort((a,b)=>toMin(a.t)-toMin(b.t)).map(r=>`<div class="xs-rule ${r.on?'':'dis'}" data-id="${r.id}">
       <label class="xs-tog"><input type="checkbox" data-f="on" ${r.on?'checked':''}><span></span></label>
       <input type="time" data-f="t" value="${r.t}"><select data-f="d">${opt(DAYS_(),r.d)}</select><select data-f="a">${opt(ACTIONS_(),r.a)}</select>
       <button type="button" class="xs-ib" data-run title="${T('Run now','สั่งทันที')}">${I.play}</button><button type="button" class="xs-ib" data-del title="${T('Delete','ลบ')}">${I.x}</button></div>`).join('')}</div>
     <div class="xs-mf"><small class="xs-muted">${T('* AC A4 needs a 2nd IR remote in the real room. Lights use the Zigbee switches; AC and TV use the IR remote.','* แอร์ A4 ต้องมี IR ตัวที่ 2 ในห้องจริง · ไฟใช้สวิตช์ Zigbee แอร์และทีวีใช้ IR')}</small><button class="xs-btn" id="xs-r-reset">${T('Reset','คืนค่าเริ่มต้น')}</button><button class="xs-btn primary" id="xs-r-add">+ ${T('Add','เพิ่ม')}</button></div>`;
    $$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close());
    $$('.xs-rule',box).forEach(row=>{const r=S.rules.find(x=>x.id===row.dataset.id);
      $$('[data-f]',row).forEach(inp=>inp.onchange=()=>{const f=inp.dataset.f;r[f]=f==='on'?inp.checked:inp.value;save();this.render();renderSchedChip()});
      $('[data-run]',row).onclick=()=>runRule(r,true);
      $('[data-del]',row).onclick=()=>{S.rules=S.rules.filter(x=>x!==r);save();this.render();renderSchedChip()}});
    $('#xs-r-add').onclick=()=>{const h=new Date();h.setMinutes(h.getMinutes()+2);S.rules.push({id:'r'+Date.now(),on:true,t:`${String(h.getHours()).padStart(2,'0')}:${String(h.getMinutes()).padStart(2,'0')}`,d:'all',a:'lights_off'});save();this.render();renderSchedChip()};
    $('#xs-r-reset').onclick=()=>{S.rules=JSON.parse(JSON.stringify(DEF_RULES));save();this.render();renderSchedChip()}}};


/* ====================== ROOM SENSORS: temperature + humidity (Zigbee, one per room · backend plan 16 Dec) ======================
   roomReading(room) → {t, hum, bat?, lqi?, seen? (s), offline?, est? (transition = estimate from both rooms)}
   roomHistory(room) → [{m (minute of today), t, hum}] — today so far, every 10 min. */
const CL_COMFORT=HOUSE.climate.comfort.slice(),CL_HOT=HOUSE.climate.hot,CL_WARM=HOUSE.climate.warm,CL_COLD=HOUSE.climate.cold,CL_HUMID=HOUSE.climate.humid,CL_C={A3:'#4fb3ff',A4:'#ff9f5a'};
const clHistCache={};
function demo_roomHistory(r){if(r==='TRANSITION')return[];
  const d=dayAt(0),now=nowMin(),key=r+ymd(d)+Math.floor(now/10)+(Sim.sensorOff[r]?'x':'');let pts=clHistCache[key];
  if(!pts){const j=hashDay(d);pts=[];for(let m=0;m<=now;m+=10){const s=simAt(d,m);let t=s.temp['ac'+r]+Math.sin(m/37+(r==='A3'?0:2))*.15+(j-.5)*.4;
      const hum=Math.round(Math.max(45,Math.min(78,(r==='A3'?58:61)-(28-t)*1.5+Math.sin(m/53)*1.5)));pts.push({m,t:+t.toFixed(1),hum})}
    if(Sim.sensorOff[r])pts=pts.filter(p=>p.m<now-19);Object.keys(clHistCache).forEach(k=>delete clHistCache[k]);clHistCache[key]=pts}
  const c=roomReading(r);return c.offline?pts.slice():[...pts,{m:now,t:c.t,hum:c.hum}]}
function comfortOf(v){if(!v||v.offline)return{cls:'off',pill:'warn',txt:linked('ha')?T('Sensor offline','ขาดการติดต่อ'):T('Not connected yet','ยังไม่ได้เชื่อมต่อ')};
  if(v.t>=CL_HOT)return{cls:'bad',pill:'bad',txt:T('Hot','ร้อน')};if(v.t>=CL_WARM)return{cls:'warn',pill:'warn',txt:T('Warm','ค่อนข้างร้อน')};
  if(v.t<CL_COLD)return{cls:'warn',pill:'warn',txt:T('Too cold','เย็นเกิน')};if(v.hum>=CL_HUMID)return{cls:'warn',pill:'warn',txt:T('Humid','ชื้น')};
  return{cls:'ok',pill:'ok',txt:T('Comfortable','สบาย')}}
const agoS=s=>s==null?'—':s<60?T(`${s}s ago`,`${s} วินาทีที่แล้ว`):T(`${Math.round(s/60)} min ago`,`${Math.round(s/60)} นาทีที่แล้ว`);
const Climate={tab:'t',
  open(tab){if(tab)this.tab=tab;Modal.open('<div id="xs-climate"></div>','xs-climate-card');this.render();clearInterval(this.iv);this.iv=setInterval(()=>{if($('#xs-climate'))this.render();else clearInterval(this.iv)},3000)},
  chart(){const isT=this.tab==='t',lo=isT?22:40,hi=isT?32:80,now=nowMin();const y=v=>(100-(v-lo)/(hi-lo)*100);
    const lines=['A3','A4'].map(r=>{const h=roomHistory(r);if(!h.length)return'';const pts=h.map(p=>`${(p.m/1440*100).toFixed(2)},${y(isT?p.t:p.hum).toFixed(2)}`).join(' ');
      return`<polyline points="${pts}" style="stroke:${CL_C[r]}" vector-effect="non-scaling-stroke"/>`}).join('');
    const band=isT?CL_COMFORT:[40,65];const bt=y(band[1]),bb=y(band[0]);const lim=isT?y(CL_HOT):y(CL_HUMID);
    const ticks=isT?[22,24,26,28,30,32]:[40,50,60,70,80];
    return`<div class="xs-cl-chart"><div class="xs-cl-y">${ticks.map(v=>`<span style="top:${y(v)}%">${v}${isT?'°':'%'}</span>`).join('')}</div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="0" y="${bt}" width="100" height="${bb-bt}" class="band"/>
      ${ticks.map(v=>`<line x1="0" x2="100" y1="${y(v)}" y2="${y(v)}" class="grid" vector-effect="non-scaling-stroke"/>`).join('')}
      <line x1="0" x2="100" y1="${lim}" y2="${lim}" class="lim" vector-effect="non-scaling-stroke"/>
      <line x1="${now/1440*100}" x2="${now/1440*100}" y1="0" y2="100" class="now" vector-effect="non-scaling-stroke"/>${lines}</svg></div>
      <div class="xs-axis xs-cl-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>`},
  render(){const box=$('#xs-climate');if(!box)return;const live='roomReading' in (window.VillageDataSource||{});
    const card=r=>{const v=roomReading(r),c=comfortOf(v),h=roomHistory(r),ts=h.map(p=>p.t),n=occFor(r),ak='ac'+r,on=active(ak);
      const st=ts.length?`${T('Today','วันนี้')} ${T('min','ต่ำสุด')} <b>${ts.length?Math.min(...ts).toFixed(1)+'°':'—'}</b> · ${T('max','สูงสุด')} <b>${ts.length?Math.max(...ts).toFixed(1)+'°':'—'}</b> · ${T('avg','เฉลี่ย')} <b>${(ts.reduce((a,b)=>a+b,0)/ts.length).toFixed(1)}°</b>`:'';
      return`<div class="xs-cl-room ${c.cls}"><div class="xs-cl-h"><b><i style="background:${CL_C[r]}"></i>${roomName(r)}</b><span class="xs-pill ${c.pill}">${c.txt}</span></div>
        <div class="xs-cl-v"><span>${I.therm}<b>${v.offline?'—':v.t.toFixed(1)}</b><em>°C</em></span><span>${I.drop}<b>${v.offline?'—':v.hum}</b><em>%</em></span></div>
        ${v.offline&&v.t!=null?`<div class="xs-cl-meta">${T(`Last value ${v.t.toFixed(1)}°C · ${v.hum}% (19 min ago)`,`ค่าล่าสุด ${v.t.toFixed(1)}°C · ${v.hum}% (19 นาทีที่แล้ว)`)}</div>`:''}
        <div class="xs-cl-meta">${T('AC','แอร์')} ${acReal()&&!acInfo(ak)?T('state unknown','ไม่ทราบสถานะ'):on?T(`on · set ${state.ac[ak].set}°C`,`เปิด · ตั้ง ${state.ac[ak].set}°C`):T('off','ปิด')} · ${T('people','คน')} ${n}</div>
        <div class="xs-cl-meta">${st}</div>
        <div class="xs-cl-sensor">${I.chip}<span>${T('Zigbee temp/humidity sensor','เซนเซอร์อุณหภูมิ/ความชื้น Zigbee')} · ${v.offline?T('no data','ไม่มีข้อมูล'):`${T('battery','แบต')} ${batTxt(v)} · LQI ${v.lqi==null?'—':v.lqi} · ${agoS(v.seen)}`}</span></div></div>`};
    const tr=roomReading('TRANSITION');
    box.innerHTML=`<div class="xs-mh"><div><small>${T('Room sensors','เซนเซอร์ในห้อง')} · ${srcBadge(['roomReading','roomHistory'])}</small><h3>${T('Temperature & humidity','อุณหภูมิและความชื้น')}</h3></div><button class="xs-x" data-close>${I.x}</button></div>
      <div class="xs-cl-grid">${card('A3')}${card('A4')}</div>
      <p class="xs-note">${T(`Transition: no sensor · estimated ${tr.t==null?'—':tr.t.toFixed(1)}°C from both rooms`,`ทางเชื่อม: ไม่มีเซนเซอร์ · ประมาณ ${tr.t==null?'—':tr.t.toFixed(1)}°C จาก 2 ห้อง`)}</p>
      <div class="xs-chart-h"><b>${T('Last 24 h · today','24 ชม. · วันนี้')}</b><div class="xs-tabs sm">${[['t',T('Temperature','อุณหภูมิ')],['h',T('Humidity','ความชื้น')]].map(([k,l])=>`<button type="button" data-t="${k}" class="${this.tab===k?'active':''}">${l}</button>`).join('')}</div>
        <span><i class="sw" style="background:${CL_C.A3}"></i>A3 <i class="sw" style="background:${CL_C.A4}"></i>A4 <i class="sw band"></i>${T('comfort','ช่วงสบาย')} <i class="sw lim"></i>${T('alert','แจ้งเตือน')}</span></div>
      ${this.chart()}
      <div class="xs-mf"><small class="xs-muted">${T(`Alerts: ≥ ${CL_HOT}°C while people are inside · humidity ≥ ${CL_HUMID}% · sensor silent > 15 min. Real data: VillageDataSource.roomReading / roomHistory (Zigbee sensor → Home Assistant via the Edge).`,`แจ้งเตือน: ≥ ${CL_HOT}°C ขณะมีคน · ความชื้น ≥ ${CL_HUMID}% · เซนเซอร์เงียบเกิน 15 นาที · ค่าจริง: VillageDataSource.roomReading / roomHistory (เซนเซอร์ Zigbee → Home Assistant ผ่าน Edge)`)}</small><button class="xs-btn primary" data-close>${T('Done','เสร็จ')}</button></div>`;
    $$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close());
    $$('[data-t]',box).forEach(b=>b.onclick=()=>{this.tab=b.dataset.t;this.render()})}
};

/* ====================== PEOPLE-COUNTING CAMERAS + PEOPLE PER HOUR (16 Dec) ======================
   Both are counting cameras (backend team, 16 Dec): camera 1 in the A3 NE corner counts A3, camera 2 in the
   A4 SW corner (diagonal to camera 1) counts A4. One zone per camera.
   occupancyHistory(room) → [{h, avg, max}] for each hour of today so far. */
/* positions match the model (v86): DEV_A3_CAMERA_01 and DEV_A4_CAMERA_01, Blender (x, y, z) → web (x, z, -y) */
const CAM_DEF=HOUSE.cameras.map(c=>({id:c.id,room:c.room,pos:c.pos.slice(),dir:c.dir.slice(),x:c.x.slice(),c:c.color}));
const camName=c=>c.id===1?T('Counting camera 1 · A3 (NE corner)','กล้องนับคน 1 · A3 (มุม NE)'):T('Counting camera 2 · A4 (SW corner)','กล้องนับคน 2 · A4 (มุม SW)');
if(S.occZones===undefined)S.occZones=true;
if(S.occDots===undefined)S.occDots=false; /* people dots on the floor: off until real positions arrive */
/* both cameras count everything they can see (backend team, 16 Dec): each field of view is clipped to the whole house */
const zoneX=()=>[0.06,6.74];
const Zones={g:null,fan:{},
  rebuild(){if(this.g){scene.remove(this.g);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});this.g=null;this.fan={}}this.build();this.update(typeof activeCameraMode!=='undefined'&&activeCameraMode==='topOverview')},
  build(){if(this.g||typeof scene==='undefined'||!scene||typeof THREE==='undefined')return;const g=this.g=new THREE.Group();g.name='WEB_PEOPLE_ZONES';
    CAM_DEF.forEach(c=>{const ox=c.pos[0],oz=c.pos[2],a0=Math.atan2(c.dir[1],c.dir[0]),half=55*Math.PI/180,N=40,z0=-3.5,z1=-.06,[x0,x1]=zoneX(c),Y=.05;const pts=[];
      for(let i=0;i<=N;i++){const a=a0-half+2*half*i/N,dx=Math.cos(a),dz=Math.sin(a);let t=6;if(dx>0)t=Math.min(t,(x1-ox)/dx);if(dx<0)t=Math.min(t,(x0-ox)/dx);if(dz>0)t=Math.min(t,(z1-oz)/dz);if(dz<0)t=Math.min(t,(z0-oz)/dz);pts.push([ox+dx*t,oz+dz*t])}
      const pos=[];for(let i=0;i<N;i++)pos.push(ox,Y,oz,pts[i][0],Y,pts[i][1],pts[i+1][0],Y,pts[i+1][1]);
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      const fill=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c.c,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));fill.renderOrder=4;
      const lp=[[ox,oz],...pts,[ox,oz]].map(p=>new THREE.Vector3(p[0],Y+.005,p[1]));
      const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp),new THREE.LineBasicMaterial({color:c.c,transparent:true,opacity:.7,depthWrite:false,toneMapped:false}));line.renderOrder=5;
      g.add(fill,line);this.fan[c.room]={fill,line}});
    g.visible=false;scene.add(g)},
  update(top){if(!this.g)return;const heat=typeof heatOn!=='undefined'&&heatOn;
    const show=top&&S.occZones&&!heat&&(S.filter==='all'||S.filter==='sensor')&&S.groups.sensor&&!Replay.on;if(this.g.visible!==show)this.g.visible=show;if(!show)return;
    CAM_DEF.forEach(c=>{const f=this.fan[c.room];const vis=true;const on=(cams().find(x=>x.id===c.id)||{online:true}).online;f.fill.visible=f.line.visible=vis&&on;f.fill.material.opacity=occTotal()?.16:.08;f.line.material.opacity=occTotal()?.9:.5})}};
/* people dots on the floor (merged detections) */
const People3D={g:null,pool:[],
  sync(top){if(typeof scene==='undefined'||!scene||typeof THREE==='undefined')return;if(!this.g){this.g=new THREE.Group();this.g.name='WEB_PEOPLE_DOTS';scene.add(this.g)}
    const heat=typeof heatOn!=='undefined'&&heatOn,show=top&&S.occDots&&!heat&&(S.filter==='all'||S.filter==='sensor')&&S.groups.sensor&&!Replay.on&&!!detCache;this.g.visible=show;if(!show)return;
    const P=detCache.people,col={both:0x7fe0a8,1:0x4fb3ff,2:0xff9f5a};
    while(this.pool.length<P.length){const m=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.02,24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));
      const r=new THREE.Mesh(new THREE.RingGeometry(.2,.24,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));r.rotation.x=-Math.PI/2;r.position.y=.012;m.add(r);m.renderOrder=6;this.g.add(m);this.pool.push(m)}
    this.pool.forEach((m,i)=>{const p=P[i];m.visible=!!p&&(!Room.cur||Room.cur===p.room);if(!p)return;const c=p.cams.length===2?col.both:col[p.cams[0]];m.material.color.setHex(c);m.children[0].material.color.setHex(c);
      if(!m.userData.t)m.position.set(p.x,.07,p.z);m.userData.t=[p.x,p.z]})},
  frame(){if(!this.g||!this.g.visible)return;this.pool.forEach(m=>{const t=m.userData.t;if(!t)return;m.position.x+=(t[0]-m.position.x)*.12;m.position.z+=(t[1]-m.position.z)*.12})}};
/* camera 2 marker (camera 1 already has the CCTV pin) */
function renderCamPins(top){const layer=$('#xs-campins');if(!layer)return;
  if(!layer.children.length){layer.innerHTML=`<button type="button" class="xs-campin" data-cam="2" aria-label="${esc(camName(CAM_DEF[1]))}">${I.cam}<span></span></button>`;$('.xs-campin',layer).addEventListener('click',()=>Auto.open())}
  const near=camera.position.distanceTo(new THREE.Vector3(...CAM_DEF[1].pos))<2.4; /* close up: show the camera model itself, not the pin */
  const b=$('.xs-campin',layer);b.classList.toggle('off',!(cams().find(x=>x.id===2)||{online:true}).online);const show=top&&!near&&(S.filter==='all'||S.filter==='sensor')&&S.groups.sensor&&!S.hwOnly&&(!Room.cur||Room.cur==='A4');b.style.display=show?'':'none';if(!show)return;
  const canvas=$('#scene'),cr=canvas.getBoundingClientRect(),sr=stage.getBoundingClientRect(),p=new THREE.Vector3(...CAM_DEF[1].pos).project(camera);
  let px=cr.left+(p.x*.5+.5)*cr.width,py=cr.top+(-p.y*.5+.5)*cr.height; /* keep clear of device pins (A4 SW outlet sits right next to camera 2) */
  for(let it=0;it<3;it++){let moved=false;$$('.equipment-pin').forEach(e=>{if(e.style.display==='none'||!e.offsetParent)return;const r=e.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=px-cx,dy=py-cy,d=Math.hypot(dx,dy);const need=Math.max(r.width,40)+6;if(d<need){if(d<1){dx=-.6;dy=-.8;d=1}px=cx+dx/d*need;py=cy+dy/d*need;moved=true}});if(!moved)break}
  b.style.left=(px-sr.left)+'px';b.style.top=(py-sr.top)+'px';
  $('span',b).innerHTML=`<b>${esc(camName(CAM_DEF[1]))}</b>${(cams().find(x=>x.id===2)||{online:true}).online?`${T('Counts the whole house · sees','นับทั้งอาคาร · เห็น')} ${detCache?detCache.cams[2].length:'—'} ${T('people','คน')}`:T('Offline · camera 1 keeps counting','ขาดการติดต่อ · กล้อง 1 นับแทน')}`}
/* live samples per hour (what the dashboard saw while open) + demo for the rest of the day */
const occSamp={k:'',A3:{},A4:{}};
function sampleOcc(){const d=new Date(),k=ymd(d),h=d.getHours();if(occSamp.k!==k){occSamp.k=k;occSamp.A3={};occSamp.A4={};occSamp.HOUSE={}}occSamp.HOUSE=occSamp.HOUSE||{};
  [...['A3','A4'],...(HOUSE_MODE?['HOUSE']:[])].forEach(r=>{const n=occN(r),o=occSamp[r][h]||(occSamp[r][h]={s:0,c:0,mx:0});o.s+=n;o.c++;o.mx=Math.max(o.mx,n)})}
const OCC_BASE={A3:[0,0,0,0,0,0,0,0,2,3,4,4,2,1,3,4,3,2,1,0,0,0,0,0],A4:[0,0,0,0,0,0,0,0,1,2,2,3,1,1,2,3,2,1,0,0,0,0,0,0]};
function demoOccAt(d,r,h){const s=schedule(d);if(s.weekend||!inR(h*60+30,s.occ[0],s.occ[1]))return 0;const j=hashDay(d);return Math.max(0,OCC_BASE[r][h]+Math.round(Math.sin(h*1.7+j*9+(r==='A3'?0:3))))}
function demo_occupancyHistory(r){const d=dayAt(0),H=new Date().getHours(),out=[];
  if(r==='HOUSE'){const a=demo_occupancyHistory('A3'),b=demo_occupancyHistory('A4'),hs=occSamp.k===ymd(d)&&occSamp.HOUSE||{};return a.map((o,i)=>{const lv=hs[o.h];return lv?{h:o.h,avg:+(lv.s/lv.c).toFixed(1),max:lv.mx}:o.h===H?{h:o.h,avg:occN('HOUSE'),max:occN('HOUSE')}:{h:o.h,avg:+(o.avg+((b[i]||{}).avg||0)).toFixed(1),max:o.max+((b[i]||{}).max||0)}})}
  for(let h=0;h<=H;h++){const lv=occSamp.k===ymd(d)&&occSamp[r][h];
    if(lv)out.push({h,avg:+(lv.s/lv.c).toFixed(1),max:lv.mx});else if(h===H){const n=occN(r);out.push({h,avg:n,max:n})}else{const v=demoOccAt(d,r,h);out.push({h,avg:v,max:v?v+1:0})}}
  return out}
function occupancyHistory(r){try{return DataSource.occupancyHistory(r)||[]}catch(e){return[]}}
function peopleDay(){const a=occupancyHistory(HOUSE_MODE?'HOUSE':'A3'),b=HOUSE_MODE?[]:occupancyHistory('A4'),d=dayAt(0),H=new Date().getHours();
  const sum=h=>((a[h]||{}).avg||0)+((b[h]||{}).avg||0);let peak=null,ph=0,used=0,waste=0;
  for(let h=0;h<=H;h++){const v=sum(h);ph+=v;if(v>0)used++;if(v>0&&(!peak||v>peak.v))peak={h,v};
    ['A3','A4'].forEach(r=>{const o=(HOUSE_MODE||r==='A3'?a:b)[h];if(o&&o.avg===0){if(h===H)waste+=active('ac'+r)?new Date().getMinutes()/60:0;else if(simAt(d,h*60+30).dev['ac'+r])waste+=1}})}
  if(acReal()&&!('simAt' in window.VillageDataSource))waste=null; /* needs AC history */
  return{a,b,H,peak,ph,used,waste}}
function peopleChart(){const p=peopleDay(),cap=8,mx=Math.max(cap,...p.a.map((o,h)=>o.avg+((p.b[h]||{}).avg||0)));
  const cols=[...Array(24)].map((_,h)=>{const a=(p.a[h]||{}).avg||0,b=(p.b[h]||{}).avg||0,f=h>p.H;
    return`<div class="c${f?' f':''}${h===p.H?' now':''}" title="${String(h).padStart(2,'0')}:00 · ${HOUSE_MODE?T(`house ${a}`,`ทั้งบ้าน ${a}`):`A3 ${a} · A4 ${b}`}"><i style="height:${(a/mx*100).toFixed(1)}%;background:${CAM_DEF[0].c}"></i><i style="height:${(b/mx*100).toFixed(1)}%;background:${CAM_DEF[1].c}"></i></div>`}).join('');
  const hh=h=>`${String(h).padStart(2,'0')}:00`;
  return`<div class="xs-chart-h"><b>${T('People per hour · today','คนต่อชั่วโมง · วันนี้')}</b><span>${HOUSE_MODE?`<i class="sw" style="background:${CAM_DEF[0].c}"></i>${T('Whole house','ทั้งบ้าน')} `:`<i class="sw" style="background:${CAM_DEF[0].c}"></i>A3 <i class="sw" style="background:${CAM_DEF[1].c}"></i>A4 `}<i class="sw lim"></i>${T(`capacity ${cap}`,`ความจุ ${cap}`)}</span></div>
    <div class="xs-pph"><div class="xs-pph-cap" style="bottom:${(cap/mx*100).toFixed(1)}%"></div>${cols}</div>
    <div class="xs-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
    <div class="xs-pph-k"><div><small>${T('Busiest hour','ชั่วโมงที่คนเยอะสุด')}</small><b>${p.peak?`${hh(p.peak.h)} · ${+p.peak.v.toFixed(1)} ${T('people','คน')}`:'—'}</b></div>
      <div><small>${T('Rooms in use','มีคนใช้ห้อง')}</small><b>${p.used} ${T('h','ชม.')}</b></div>
      <div><small>${T('People-hours','คน-ชั่วโมง')}</small><b>${+p.ph.toFixed(1)}</b></div>
      <div class="${p.waste>=1?'warn':''}"><small>${T('AC on with nobody inside','แอร์เปิดตอนไม่มีคน')}</small><b>${p.waste==null?'—':`≈ ${p.waste.toFixed(1)} ${T('h','ชม.')}`}</b></div></div>
    <p class="xs-note">${T('Average count per hour. Hours before this page was opened are demo values; with the cameras connected they come from occupancyHistory(room).','ค่าเฉลี่ยจำนวนคนต่อชั่วโมง · ชั่วโมงก่อนเปิดหน้านี้เป็นค่าจำลอง · ตอนต่อกล้องจริงมาจาก occupancyHistory(room)')}</p>`}

/* ====================== SMART COWORK: auto-off by people count (backend plan · Miro IV2026, 16 Dec) ======================
   The camera system (Cogniser) counts people per room → DataSource.occupancy(room) returns {n}.
   Rules from the plan: no one for 5 min → lights off · no one for 30 min → AC off · 17:00 AC off · 17:15 lights off.
   Bypass (per room) stops the automation so people can use the room by hand. The real rules will run on the Edge;
   this demo runs them in the browser so the flow can be shown and tested. */
const AUTO_LIGHT_MIN=HOUSE.autoOff.lightsAfterEmptyMin,AUTO_AC_MIN=HOUSE.autoOff.acAfterEmptyMin,AUTO_FAST=60;
const AUTO_AC_AT=HOUSE.autoOff.acOffAt,AUTO_LIGHTS_AT=HOUSE.autoOff.lightsOffAt,AUTO_SHARED=HOUSE.autoOff.sharedLights||[];
/* people are counted per room (mode "room") or for the whole house (mode "house": A3-4, the V1 box gives one count per camera and
   both cameras see the same space → house = the larger camera count). Auto-off runs per group: the rooms, or one group HOUSE. */
const HOUSE_MODE=((HOUSE.occupancy||{}).mode)==='house';
const AUTO_ROOMS=HOUSE_MODE?{HOUSE:{lights:HOUSE.autoOff.house.lights.slice(),acs:HOUSE.autoOff.house.acs.slice()}}
  :Object.fromEntries(Object.entries(HOUSE.autoOff.rooms).map(([r,g])=>[r,{lights:g.lights.slice(),acs:g.acs?g.acs.slice():[g.ac].filter(Boolean)}]));
const OCC_GROUPS=Object.keys(AUTO_ROOMS);
const grpTxt=r=>r==='HOUSE'?'':' '+r;
const occFor=r=>HOUSE_MODE?occN('HOUSE'):occN(r);   /* people for a room's alerts/cards: the house count in house mode */
if(!S.auto||typeof S.auto!=='object')S.auto={};
S.auto=Object.assign({on:true,fast:false,ran:{}},S.auto);S.auto.bypass=Object.assign({A3:false,A4:false},S.auto.bypass||{});
const Occ={n:occNow()?{A3:3,A4:1,TRANSITION:0}:{A3:0,A4:0,TRANSITION:0},empty:{},done:{A3:{},A4:{}},mid:0,log:[]};
function demo_occupancy(r){const d=detCache;
  if(r==='HOUSE'){if(!d)return{n:(Occ.n.A3||0)+(Occ.n.A4||0)+(Occ.n.TRANSITION||0),src:'demo'};return{n:Math.max(d.cams[1].length,d.cams[2].length),src:'demo'}}   /* like the V1 box: the larger camera count */
  if(!d)return{n:Occ.n[r]||0,src:'demo'};return{n:d.people.filter(p=>p.room===r).length,src:'demo'}}
/* --- counting cameras: status, steady counts, the transition rule (16 Dec) ---
   cameras() → [{id, room, online, seen (s), fps, conf (0–1)}]. When a room's camera is offline its last
   steady count is kept and auto-off for that room is paused (a lost camera must not look like an empty room). */
/* --- multi-camera people tracking (demo) ---
   Demo people stand on the floor (web x, z). Each camera sees a person if they are inside its field of view
   and not in one of its blind spots (fixed 0.5 m cells behind furniture, more of them far from the camera).
   Detections from the two cameras that are within 0.5 m at the same moment are one person (in the real
   system: same place + same movement over 1–2 s, cameras time-synced with NTP). Rooms are decided by where
   the merged person stands, not by which camera saw them.
   detections() → {at, cams:{1:[{x,z}],2:[{x,z}]}, people:[{x,z,room,cams:[1,2]}]} in metres (web x, z = −Blender y). */
const ROOM_X={A4:[0.3,2.1],TRANSITION:[2.65,4.15],A3:[4.7,6.5]},Z_RANGE=[-3.2,-0.45];
const roomAtX=x=>x<2.4?'A4':x<4.4?'TRANSITION':'A3';
const simPeople=[];let simId=0;
function simSync(){const rnd=Math.random;['A3','TRANSITION','A4'].forEach(r=>{const want=Occ.n[r]||0,have=simPeople.filter(p=>p.room===r);
    for(let i=have.length;i<want;i++){const [a,b]=ROOM_X[r];simPeople.push({id:++simId,room:r,x:a+rnd()*(b-a),z:Z_RANGE[0]+rnd()*(Z_RANGE[1]-Z_RANGE[0]),tx:null,tz:null})}
    for(let i=want;i<have.length;i++)simPeople.splice(simPeople.indexOf(have[i]),1)});
  simPeople.forEach(p=>{const [a,b]=ROOM_X[p.room];if(p.tx==null||Math.hypot(p.tx-p.x,p.tz-p.z)<.05){if(Math.random()<.7){p.tx=p.x;p.tz=p.z}else{p.tx=a+Math.random()*(b-a);p.tz=Z_RANGE[0]+Math.random()*(Z_RANGE[1]-Z_RANGE[0])}}
    const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz),st=Math.min(d,.35);if(d>0){p.x+=dx/d*st;p.z+=dz/d*st}})}
function cellHash(ix,iz,c){let h=(ix*73856093)^(iz*19349663)^(c*83492791);h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296}
function camSees(c,p){const dx=p.x-c.pos[0],dz=p.z-c.pos[2],d=Math.hypot(dx,dz);if(d<.6)return false;
  const a=Math.atan2(dz,dx)-Math.atan2(c.dir[1],c.dir[0]),da=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(da>55*Math.PI/180)return false;
  const blind=.05+.03*d;return cellHash(Math.floor(p.x/.5),Math.floor(-p.z/.5),c.id)>=blind}
let detCache=null;
function demo_detections(){simSync();const on=id=>(cams().find(x=>x.id===id)||{online:true}).online,j=()=>(Math.random()-.5)*.24;
  const raw={1:[],2:[]};simPeople.forEach(p=>CAM_DEF.forEach(c=>{if(on(c.id)&&camSees(c,p))raw[c.id].push({x:p.x+j(),z:p.z+j(),pid:p.id})}));
  /* merge: greedy nearest pairs under 0.5 m */
  const used=new Set(),people=[];raw[1].forEach(a=>{let best=null,bd=.5;raw[2].forEach((b,i)=>{if(used.has(i))return;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<bd){bd=d;best=i}});
    if(best!=null){used.add(best);const b=raw[2][best];people.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,cams:[1,2]})}else people.push({x:a.x,z:a.z,cams:[1]})});
  raw[2].forEach((b,i)=>{if(!used.has(i))people.push({x:b.x,z:b.z,cams:[2]})});people.forEach(p=>p.room=roomAtX(p.x));
  return{at:Date.now(),cams:raw,people}}
function detections(){try{return DataSource.detections()}catch(e){return null}}
function detTick(){detCache=detections()}
const OCC_CAP=HOUSE.capacity;
const camOffAt={};
function demo_cameras(){const t=Math.floor(Date.now()/1000);return CAM_DEF.map(c=>{const off=!!Sim.camOff[c.id];if(off&&!camOffAt[c.id])camOffAt[c.id]=Date.now();if(!off)delete camOffAt[c.id];
  return{id:c.id,room:c.room,online:!off,seen:off?45+Math.floor((Date.now()-camOffAt[c.id])/1000):1+(t%3),fps:off?0:5,conf:off?null:(c.id===1?.93:.89)}})}
/* camera detail text; quiet = no message for a while, which for the V1 box means nobody is seen (it cannot send 0) */
const camInfo=c=>c.quiet?T('quiet · nobody seen (the box sends only when it sees people)','เงียบ · ไม่เจอคน (กล่องส่งเฉพาะตอนเจอคน)'):[c.fps!=null?`${c.fps} fps`:'',c.conf!=null?T(`confidence ${Math.round(c.conf*100)}%`,`ความมั่นใจ ${Math.round(c.conf*100)}%`):''].filter(Boolean).join(' · ');
function cams(){try{return DataSource.cameras()||demo_cameras()}catch(e){return demo_cameras()}}
/* both cameras cover every room: a room can still be counted while at least one camera is online */
function camOk(r){const c=cams();return !c.length||c.some(x=>x.online)}
const camsOnline=()=>cams().filter(x=>x.online).length;
const occBuf={A3:[],A4:[],TRANSITION:[],HOUSE:[]},occLast={A3:0,A4:0,TRANSITION:0,HOUSE:0};
function occRaw(r){try{const v=DataSource.occupancy(r);return Math.max(0,(v&&v.n)|0)}catch(e){return 0}}
/* steady count = median of the last 3 samples (one per second): one bad frame does not flip a room */
function occFilterTick(){['A3','A4','TRANSITION',...(HOUSE_MODE?['HOUSE']:[])].forEach(r=>{if(!camOk(r))return;const b=occBuf[r];b.push(occRaw(r));if(b.length>3)b.shift();const q=[...b].sort((x,y)=>x-y);occLast[r]=q[Math.floor(q.length/2)]})}
function occBase(r){return occBuf[r].length||!camOk(r)?occLast[r]:occRaw(r)}
function occN(r){return occBase(r)}
function occTotal(){return HOUSE_MODE?occBase('HOUSE'):occBase('A3')+occBase('A4')+occBase('TRANSITION')}
/* bookings (booking portal) vs people actually inside */
function demo_bookingsToday(){const d=new Date().getDay();if(d===0||d===6)return[];
  return[{title:T('Workshop · IoT for smart farming','Workshop · IoT สำหรับฟาร์มอัจฉริยะ'),start:'09:00',end:'12:00',seats:7},
    {title:T('Digital Twin project meeting','ประชุมโครงการ Digital Twin'),start:'13:00',end:'15:00',seats:5},
    {title:T('Co-working · day members','Co-working · สมาชิกรายวัน'),start:'15:30',end:'17:00',seats:3}]}
function bookings(){try{return DataSource.bookingsToday()||[]}catch(e){return[]}}
function bookingNow(){const m=nowMin();return bookings().find(b=>m>=toMin(b.start)&&m<toMin(b.end))||null}
function bookingNext(){const m=nowMin();return bookings().filter(b=>toMin(b.start)>m).sort((a,b)=>toMin(a.start)-toMin(b.start))[0]||null}
const MM={ns:null,wi:null};
function mmTick(){const b=bookingNow(),tot=occTotal(),t=Date.now(),ok=camOk('A3')&&camOk('A4');
  if(b&&tot===0&&ok){if(MM.ns==null)MM.ns=t}else MM.ns=null;
  if(!b&&tot>0&&ok){if(MM.wi==null)MM.wi=t}else MM.wi=null}
const mmMin=since=>since==null?0:(Date.now()-since)/60000*autoK();
const autoK=()=>S.auto.fast?AUTO_FAST:1;
function emptyMin(r){return Occ.empty[r]==null?0:(Date.now()-Occ.empty[r])/60000*autoK()}
const mmss=min=>{const s=Math.max(0,Math.ceil(min*60));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
function autoDo(fn,msg){act('auto',()=>{fn();refresh()});const d=new Date();Occ.log.unshift({t:`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`,msg});Occ.log.length=Math.min(Occ.log.length,6);toast(T('Auto · ','อัตโนมัติ · ')+msg)}
function autoTick(){
  if(typeof state==='undefined')return;
  const live=S.auto.on&&!Replay.on&&linked('ha');detTick();occFilterTick();mmTick();
  OCC_GROUPS.forEach(r=>{
    const n=occN(r),c=AUTO_ROOMS[r],who=r==='HOUSE'?T('Nobody in the house','ทั้งบ้านไม่มีคน'):T(`Room ${r} empty`,`ห้อง ${r} ไม่มีคน`);
    if(!camOk(r)){Occ.empty[r]=null;Occ.done[r]={};return}
    if(n>0){Occ.empty[r]=null;Occ.done[r]={};return}
    if(Occ.empty[r]==null){Occ.empty[r]=Date.now();Occ.done[r]={}}
    if(!live||S.auto.bypass[r])return;
    const m=emptyMin(r),d=Occ.done[r];
    if(m>=AUTO_LIGHT_MIN&&!d.l){d.l=1;const on=c.lights.filter(active);if(on.length)autoDo(()=>on.forEach(k=>state.devices[k]=false),`${who} ${AUTO_LIGHT_MIN} ${T('min → lights off','นาที → ปิดไฟ')}`)}
    if(m>=AUTO_AC_MIN&&!d.a){d.a=1;const on=c.acs.filter(active);if(on.length)autoDo(()=>on.forEach(k=>state.devices[k]=false),`${who} ${AUTO_AC_MIN} ${T('min → AC off','นาที → ปิดแอร์')}`)}
  });
  /* transition light: off once both rooms have been empty 5 min */
  const both=!HOUSE_MODE&&occBase('TRANSITION')===0&&['A3','A4'].every(r=>camOk(r)&&!S.auto.bypass[r]&&occN(r)===0&&emptyMin(r)>=AUTO_LIGHT_MIN);
  if(!both)Occ.mid=0;else if(live&&!Occ.mid){Occ.mid=1;if(active('lightMiddle'))autoDo(()=>state.devices.lightMiddle=false,T('Both rooms empty → transition light off','ทั้ง 2 ห้องไม่มีคน → ปิดไฟทางเชื่อม'))}
  /* fixed times (every day): 17:00 AC off · 17:15 lights off — skipped for rooms on bypass */
  const now=nowMin(),key=ymd(dayAt(0));
  Object.keys(S.auto.ran).forEach(k=>{if(!k.endsWith(key))delete S.auto.ran[k]});
  [[toMin(AUTO_AC_AT),'ac'],[toMin(AUTO_LIGHTS_AT),'lights']].forEach(([t,w])=>{const id=w+'@'+key;if(!live||now<t||now>=t+3||S.auto.ran[id])return;S.auto.ran[id]=1;save();
    const AR=Object.keys(AUTO_ROOMS),rs=AR.filter(r=>!S.auto.bypass[r]);
    const ks=w==='ac'?rs.flatMap(r=>AUTO_ROOMS[r].acs):[...new Set([...rs.flatMap(r=>AUTO_ROOMS[r].lights),...(rs.length===AR.length?AUTO_SHARED:[])])];
    const on=ks.filter(active);if(on.length)autoDo(()=>on.forEach(k=>state.devices[k]=false),w==='ac'?T(`${AUTO_AC_AT} → AC off`,`${AUTO_AC_AT} → ปิดแอร์`):T(`${AUTO_LIGHTS_AT} → lights off`,`${AUTO_LIGHTS_AT} → ปิดไฟ`))});
  sampleOcc();try{renderRoomTags()}catch(e){}try{const tp=typeof activeCameraMode!=='undefined'&&activeCameraMode==='topOverview';Zones.update(tp);People3D.sync(tp)}catch(e){}renderAutoChip();if($('#xs-auto-m'))Auto.update();
  /* share people + room readings with the signage page open in this browser (signage.html) */
  try{if(!autoTick.bc&&'BroadcastChannel' in window)autoTick.bc=new BroadcastChannel('iv-twin');if(autoTick.bc)autoTick.bc.postMessage({type:'state',house:HOUSE.id,src:window.VillageDataSource?'api':'demo',link:Object.fromEntries(['ha','people','bookings'].map(k=>[k,linked(k)])),occOk:camOk('HOUSE'),bk:linked('bookings')?bookings():null,occ:HOUSE_MODE?{HOUSE:occN('HOUSE')}:{A3:occN('A3'),A4:occN('A4')},rd:{A3:roomReading('A3'),A4:roomReading('A4')}})}catch(e){}
}
/* what happens next in a room, for the chip and the panel */
function autoState(r){
  const n=occN(r),c=AUTO_ROOMS[r],m=emptyMin(r),lOn=c.lights.some(active),aOn=c.acs.some(active);
  const step=(lim,on)=>({p:Math.min(1,m/lim),left:lim-m,on,done:m>=lim});
  return{n,m,lOn,aOn,cam:!camOk(r),byp:!!S.auto.bypass[r],off:!S.auto.on,l:step(AUTO_LIGHT_MIN,lOn),a:step(AUTO_AC_MIN,aOn)};
}
function nextAuto(){if(!S.auto.on||!linked('ha'))return null;let best=null;OCC_GROUPS.forEach(r=>{const s=autoState(r);if(s.n||s.byp||s.cam)return;
  [['l',T('lights','ไฟ')],['a',T('AC','แอร์')]].forEach(([k,lbl])=>{const x=s[k];if(x.on&&!x.done&&(!best||x.left<best.left))best={r,lbl,left:x.left}})});return best}
function renderAutoChip(){const q=$('#xs-quickbar');if(!q)return;let c=$('#xs-autochip',q);
  if(!c){c=el('<button type="button" id="xs-autochip" class="xs-next xs-autochip"></button>');c.addEventListener('click',()=>Auto.open(cams().some(x=>!x.online)?'cam':undefined));const nx=$('#xs-next',q);q.insertBefore(c,nx||null)}
  const nx=nextAuto(),sum=HOUSE_MODE?T(`${occN('HOUSE')} in the house`,`ในบ้าน ${occN('HOUSE')} คน`):`A3 ${occN('A3')} · A4 ${occN('A4')}`;
  c.classList.toggle('off',!S.auto.on);c.classList.toggle('pending',!!nx);c.title=(!linked('ha')?T('Auto-off waits until lights and AC are connected','ปิดเองจะทำงานเมื่อต่อไฟและแอร์แล้ว'):!S.auto.on?T('Auto-off paused','ปิดโหมดอัตโนมัติ'):nx?T(`${nx.lbl}${grpTxt(nx.r)} off in ${mmss(nx.left)}`,`ปิด${nx.lbl}${grpTxt(nx.r)} ใน ${mmss(nx.left)}`):T('Auto-off by people count','ปิดเองตามจำนวนคน'))+' · '+sum;
  c.innerHTML=`${I.person}<span><small>${!linked('ha')?T('People count','จำนวนคน'):!S.auto.on?T('Auto-off paused','ปิดโหมดอัตโนมัติ'):nx?T(`${nx.lbl}${grpTxt(nx.r)} off in ${mmss(nx.left)}`,`ปิด${nx.lbl}${grpTxt(nx.r)} ใน ${mmss(nx.left)}`):T('Auto-off · people count','ปิดเองตามจำนวนคน')}</small><b>${sum}</b></span>`}
const Auto={tab:'room',
  open(tab){if(tab)this.tab=tab;Modal.open('<div id="xs-auto-m"></div>','xs-auto-card');this.render()},
  showTab(t){const box=$('#xs-auto-m');if(!box)return;this.tab=t;$$('[data-ot]',box).forEach(b=>b.classList.toggle('active',b.dataset.ot===t));$$('.xs-pane',box).forEach(p=>p.hidden=p.dataset.pane!==t);if(t==='chart'){const pb=$('#xs-pph-box',box);if(pb)pb.innerHTML=peopleChart()}const c=box.closest('.xs-modal-card');if(c)c.scrollTop=0},
  render(){const box=$('#xs-auto-m');if(!box)return;const live='occupancy' in (window.VillageDataSource||{});
    const card=r=>`<div class="xs-occ" data-r="${r}">
      <div class="xs-occ-h"><b>${roomName(r)}</b><label class="xs-occ-byp" title="${T('Use the room by hand: the automation leaves it alone','ใช้งานเอง: ระบบอัตโนมัติไม่สั่งห้องนี้')}"><span>Bypass</span><span class="xs-tog"><input type="checkbox" data-byp ${S.auto.bypass[r]?'checked':''}><span></span></span></label></div>
      <div class="xs-occ-n">${live?'':`<button type="button" class="xs-ib" data-d="-1" aria-label="−1">−</button>`}<strong data-n></strong><span>${T('people','คน')}</span>${live?'':`<button type="button" class="xs-ib" data-d="1" aria-label="+1">+</button>`}</div>
      <div class="xs-occ-st" data-st></div><div class="xs-occ-eff" data-eff></div>
      <div class="xs-occ-row"><span>${I.bulb}${T('Lights','ไฟ')}</span><div class="xs-bar"><i data-bl></i></div><em data-tl></em></div>
      <div class="xs-occ-row"><span>${I.snow}${T('AC','แอร์')}</span><div class="xs-bar"><i data-ba></i></div><em data-ta></em></div></div>`;
    box.innerHTML=`<div class="xs-mh"><div><small>Smart Cowork · ${srcBadge(['occupancy','cameras','detections','bookingsToday','occupancyHistory'])}${live?'':` · ${T('tap − / + to try','กด − / + เพื่อลอง')}`}</small><h3>${HOUSE_MODE?T('People in the house · auto-off','คนในบ้าน · ปิดเองตามจำนวนคน'):T('People in the rooms · auto-off','คนในห้อง · ปิดเองตามจำนวนคน')}</h3></div><button class="xs-x" data-close>${I.x}</button></div>
      <div class="xs-tabs xs-occ-tabs" id="xs-occ-tabs">${[['room',HOUSE_MODE?T('People','คนในบ้าน'):T('Rooms','คนในห้อง')],['cam',T('Cameras','กล้อง')],['book',T('Booking','การจอง')],['chart',T('Per hour','รายชั่วโมง')]].map(([k,l])=>`<button type="button" data-ot="${k}">${l}<i></i></button>`).join('')}</div>
      <div class="xs-pane" data-pane="room">
      <div class="xs-occ-top"><label class="xs-sw"><input type="checkbox" id="xs-auto-on" ${S.auto.on?'checked':''}><span><b>${T('Automation on','เปิดโหมดอัตโนมัติ')}</b><small>${T('Off = nothing is switched automatically','ปิด = ระบบไม่สั่งอะไรเอง')}</small></span></label>
        <label class="xs-sw"><input type="checkbox" id="xs-auto-fast" ${S.auto.fast?'checked':''}><span><b>${T('Fast demo time','เร่งเวลาเดโม')}</b><small>${T('1 min = 1 s, for showing the flow','1 นาที = 1 วินาที ไว้สาธิต')}</small></span></label></div>
      <div class="xs-occ-grid${OCC_GROUPS.length===1?' one':''}">${OCC_GROUPS.map(card).join('')}</div>${HOUSE_MODE?`<p class="xs-note">${T('Counted for the whole house: the two cameras see the same space from two corners, so the larger of their counts is used (never the sum). The camera box sends only while it sees people, so no message for '+((HOUSE.occupancy||{}).emptyAfterS||60)+' s counts as empty; a camera that stops working looks the same as an empty house.','นับทั้งบ้าน: กล้อง 2 ตัวเห็นพื้นที่เดียวกันจากคนละมุม จึงใช้ค่ามากกว่า (ไม่บวกกัน) · กล่องส่งเฉพาะตอนเจอคน ไม่มีข้อความเกิน '+((HOUSE.occupancy||{}).emptyAfterS||60)+' วินาที = ว่าง · กล้องเสียจะดูเหมือนบ้านว่าง')}</p>`:''}
      <div class="xs-occ-rules"><b>${T('Rules (backend plan)','กฎจากแผนทีมหลังบ้าน')}</b><ul>
        <li>${HOUSE_MODE?T(`Nobody in the house for ${AUTO_LIGHT_MIN} min → all lights off`,`ทั้งบ้านไม่มีคน ${AUTO_LIGHT_MIN} นาที → ปิดไฟทั้งหมด`):T(`No one for ${AUTO_LIGHT_MIN} min → lights off`,`ไม่มีคน ${AUTO_LIGHT_MIN} นาที → ปิดไฟ`)}</li><li>${HOUSE_MODE?T(`Nobody in the house for ${AUTO_AC_MIN} min → both ACs off`,`ทั้งบ้านไม่มีคน ${AUTO_AC_MIN} นาที → ปิดแอร์ทั้ง 2 เครื่อง`):T(`No one for ${AUTO_AC_MIN} min → AC off`,`ไม่มีคน ${AUTO_AC_MIN} นาที → ปิดแอร์`)}</li>
        <li>${T(`${AUTO_AC_AT} → AC off · ${AUTO_LIGHTS_AT} → lights off`,`${AUTO_AC_AT} → ปิดแอร์ · ${AUTO_LIGHTS_AT} → ปิดไฟ`)}</li><li>${(HOUSE_MODE?T('Bypass = the house is used by hand; nothing is switched','Bypass = ใช้บ้านเอง ระบบไม่สั่งปิด'):T('Bypass = the room is used by hand; nothing is switched','Bypass = ใช้ห้องเอง ระบบไม่สั่งปิด'))}</li></ul></div>
      <div class="xs-occ-log"><b>${T('Recent automatic actions','สั่งอัตโนมัติล่าสุด')}</b><div data-log></div></div>
      </div>
      <div class="xs-pane" data-pane="cam">
      <div class="xs-occ-sec"><div class="xs-occ-sh"><b>${T('Counting cameras','กล้องนับคน')}</b><span class="xs-occ-togs"><label class="xs-sw"><input type="checkbox" id="xs-occ-zones" ${S.occZones?'checked':''}><span><b>${T('Camera views','มุมกล้องบนพื้น')}</b></span></label><label class="xs-sw"><input type="checkbox" id="xs-occ-dots" ${S.occDots?'checked':''}><span><b>${T('People dots (demo)','จุดตำแหน่งคน (ตัวอย่าง)')}</b></span></label></span></div><div class="xs-camst" id="xs-camst"></div></div>
      <div class="xs-occ-sec"><div class="xs-occ-sh"><b>${T('Merging the two cameras','รวมผลจากกล้อง 2 ตัว')}</b><small>${T('same place + same movement = one person','ตำแหน่งเดียวกัน + เคลื่อนไหวพร้อมกัน = คนเดียว')}</small></div>
        <div class="xs-fuse" id="xs-fuse"></div>
        <div class="xs-occ-trow"><span class="xs-muted" style="font-size:11px">${T('People in the transition (demo)','คนในทางเชื่อม (จำลอง)')}</span><div class="xs-occ-n sm">${live?'':`<button type="button" class="xs-ib" data-td="-1">−</button>`}<strong data-tn></strong><span>${T('people','คน')}</span>${live?'':`<button type="button" class="xs-ib" data-td="1">+</button>`}</div></div></div>
      </div>
      <div class="xs-pane" data-pane="book">
      <div class="xs-occ-sec" id="xs-book"></div>
      </div>
      <div class="xs-pane" data-pane="chart">
      <div id="xs-pph-box">${peopleChart()}</div>
      </div>
      <div class="xs-mf"><small class="xs-muted">${T('Real system: Cogniser cameras count people, the Edge runs these rules. Plug the count in with VillageDataSource.occupancy(room) → {n}.','ระบบจริง: กล้อง Cogniser นับคน และ Edge รันกฎเหล่านี้ · เสียบค่าจริงที่ VillageDataSource.occupancy(room) → {n}')}</small><a class="xs-btn" href="signage.html" target="_blank" rel="noopener">${T('Open signage','เปิดหน้าป้าย Signage')}</a><button class="xs-btn primary" data-close>${T('Done','เสร็จ')}</button></div>`;
    $$('[data-close]',box).forEach(b=>b.onclick=()=>Modal.close());
    $('#xs-occ-zones').onchange=e=>{S.occZones=e.target.checked;save()};
    $$('[data-ot]',box).forEach(b=>b.onclick=()=>this.showTab(b.dataset.ot));this.showTab(this.tab);
    $('#xs-occ-dots').onchange=e=>{S.occDots=e.target.checked;save();autoTick()};
    $$('[data-td]',box).forEach(b=>b.onclick=()=>{Occ.n.TRANSITION=Math.max(0,Math.min(30,(Occ.n.TRANSITION||0)+(+b.dataset.td)));autoTick()});
    $('#xs-auto-on').onchange=e=>{S.auto.on=e.target.checked;save();this.update();renderAutoChip()};
    $('#xs-auto-fast').onchange=e=>{const t=Date.now(),m={};OCC_GROUPS.forEach(r=>m[r]=emptyMin(r));S.auto.fast=e.target.checked;OCC_GROUPS.forEach(r=>{if(Occ.empty[r]!=null)Occ.empty[r]=t-m[r]*60000/autoK()});save();this.update();renderAutoChip()};
    $$('.xs-occ',box).forEach(cd=>{const r=cd.dataset.r;
      $('[data-byp]',cd).onchange=e=>{S.auto.bypass[r]=e.target.checked;save();toast(e.target.checked?T(`${roomName(r)}: bypass on · used by hand`,`${roomName(r)}: เปิด bypass · ใช้งานเอง`):T(`${roomName(r)}: back to automatic`,`${roomName(r)}: กลับเป็นอัตโนมัติ`));this.update();renderAutoChip()};
      $$('[data-d]',cd).forEach(b=>b.onclick=()=>{let k=r;if(r==='HOUSE'){const a=Occ.n.A3||0,c=Occ.n.A4||0;k=+b.dataset.d>0?(a<=c?'A3':'A4'):(a>=c?'A3':'A4')}Occ.n[k]=Math.max(0,Math.min(30,(Occ.n[k]||0)+(+b.dataset.d)));autoTick()})});
    this.update()},
  update(){const box=$('#xs-auto-m');if(!box)return;
    if(!this.pt||Date.now()-this.pt>30000){this.pt=Date.now();const pb=$('#xs-pph-box',box);if(pb)pb.innerHTML=peopleChart()}
    const live='occupancy' in (window.VillageDataSource||{}),agoS2=x=>x==null?T('never','ยังไม่เคย'):x<60?T(`${x}s ago`,`${x} วินาทีที่แล้ว`):T(`${Math.floor(x/60)} min ago`,`${Math.floor(x/60)} นาทีที่แล้ว`);
    const cs=$('#xs-camst',box);if(cs)cs.innerHTML=cams().map(c=>{const d=CAM_DEF.find(x=>x.id===c.id)||{};return`<div class="xs-cam ${c.online?'ok':'off'}"><i style="background:${d.c||'#888'}"></i><div><b>${esc(d.id?camName(d):'#'+c.id)}</b><small>${c.online?[c.quiet?'':T('online','ออนไลน์'),camInfo(c),agoS2(c.seen)].filter(Boolean).join(' · '):(camsOnline()?T(`offline · last seen ${agoS2(c.seen)} · the other camera keeps counting`,`ขาดการติดต่อ · เห็นล่าสุด ${agoS2(c.seen)} · อีกตัวนับแทน`):T(`offline · last seen ${agoS2(c.seen)}`,`ขาดการติดต่อ · เห็นล่าสุด ${agoS2(c.seen)}`))}</small></div><span class="xs-pill ${c.online?'ok':'bad'}">${c.online?T('Online','ออนไลน์'):T('Offline','หลุด')}</span></div>`}).join('');
    {const off=cams().some(c=>!c.online),bt=occTotal()>OCC_CAP||(bookingNow()&&occTotal()===0)||(!bookingNow()&&occTotal()>0&&MM.wi!=null);
      const tc=$('[data-ot="cam"]',box),tb=$('[data-ot="book"]',box);if(tc)tc.classList.toggle('dot',off);if(tb)tb.classList.toggle('dot',!!bt)}
    const fz=$('#xs-fuse',box),dt=detCache;if(fz){const c1=dt?dt.cams[1].length:0,c2=dt?dt.cams[2].length:0,both=dt?dt.people.filter(p=>p.cams.length===2).length:0,n=dt?dt.people.length:occTotal(),on=camsOnline();
      fz.innerHTML=`<div><small>${T('Camera 1 sees','กล้อง 1 เห็น')}</small><b>${c1}</b></div><div><small>${T('Camera 2 sees','กล้อง 2 เห็น')}</small><b>${c2}</b></div><div><small>${T('Raw total','รวมดิบ')}</small><b>${c1+c2}</b></div><div><small>${T('Seen by both → merged','เห็นทั้งคู่ → ตัดซ้ำ')}</small><b>${both?'−'+both:0}</b></div><div class="res"><small>${T('People (merged)','คนจริง (หลังรวม)')}</small><b>${n}</b></div>
        <p class="xs-note">${on===2?T('Each camera covers about 80–90% of the house; together about 99%. People dots (switch on above, top view): green = seen by both, blue = camera 1 only, orange = camera 2 only.','กล้องแต่ละตัวเห็นราว 80–90% ของอาคาร รวมกันราว 99% · จุดตำแหน่งคน (เปิดได้ด้านบน, มุมบน): เขียว = เห็นทั้งคู่, ฟ้า = กล้อง 1, ส้ม = กล้อง 2'):on===1?T('One camera offline: the other keeps counting, coverage drops to about 85% (its blind spots are missed).','กล้องหลุด 1 ตัว: อีกตัวนับต่อ ความครอบคลุมลดเหลือราว 85% (คนในมุมอับของตัวที่เหลือจะไม่ถูกนับ)'):T('Both cameras offline: counts are frozen and auto-off is paused.','กล้องหลุดทั้ง 2 ตัว: ค่าคนค้างไว้ และหยุดปิดเองทั้งหมด')}</p>`}
    const tn=$('[data-tn]',box);if(tn)tn.textContent=live?occBase('TRANSITION'):(Occ.n.TRANSITION||0);
    const bk=$('#xs-book',box);if(bk){const b=bookingNow(),nx=bookingNext(),tot=occTotal(),ns=mmMin(MM.ns),wi=mmMin(MM.wi);
      const st=!camsOnline()?['bad',T('Cameras offline','กล้องหลุดทั้งหมด')]:tot>OCC_CAP?['bad',T(`Over capacity ${tot}/${OCC_CAP}`,`เกินความจุ ${tot}/${OCC_CAP}`)]:b&&tot===0?['warn',T(`Nobody yet · ${mmss(ns)}`,`ยังไม่มีคนมา · ${mmss(ns)}`)]:!b&&tot>0?['warn',T(`No booking · ${mmss(wi)}`,`ไม่มีการจอง · ${mmss(wi)}`)]:b&&b.seats&&tot>b.seats?['warn',T(`More than booked (${tot}/${b.seats})`,`มากกว่าที่จอง (${tot}/${b.seats})`)]:b?['ok',T('Matches the booking','ตรงกับการจอง')]:['ok',T('Free · nobody inside','ว่าง · ไม่มีคน')];
      bk.innerHTML=`<div class="xs-occ-sh"><b>${T('Booking vs people inside','การจอง เทียบกับคนจริง')}</b><span class="xs-pill ${st[0]}">${st[1]}</span></div>
        <div class="xs-book"><div><small>${T('Now','ตอนนี้')}</small><b>${b?esc(b.title):T('No booking','ไม่มีการจอง')}</b><em>${b?`${b.start}–${b.end} · ${T(`booked ${b.seats} seats`,`จอง ${b.seats} ที่นั่ง`)}`:nx?T(`next ${nx.start} · ${nx.title}`,`ถัดไป ${nx.start} · ${esc(nx.title)}`):T('no more bookings today','ไม่มีการจองต่อวันนี้')}</em></div>
        <div><small>${T('Inside now','คนในห้องตอนนี้')}</small><b>${tot} / ${OCC_CAP}</b><em>${HOUSE_MODE?T(`camera 1 sees ${detCache?detCache.cams[1].length:'—'} · camera 2 sees ${detCache?detCache.cams[2].length:'—'} · the larger counts`,`กล้อง 1 เห็น ${detCache?detCache.cams[1].length:'—'} · กล้อง 2 เห็น ${detCache?detCache.cams[2].length:'—'} · ใช้ค่ามากกว่า`):`A3 ${occBase('A3')} · ${T('transition','ทางเชื่อม')} ${occBase('TRANSITION')} · A4 ${occBase('A4')}`}</em></div></div>
        <p class="xs-note">${T('Alerts: over capacity · booked but nobody inside for 15 min (release the room?) · people inside with no booking for 10 min (walk-in) · camera offline. Bookings come from the booking portal: bookingsToday().','แจ้งเตือน: เกินความจุ · จองแล้วไม่มีคนมา 15 นาที (ปล่อยห้อง?) · มีคนแต่ไม่มีการจอง 10 นาที (walk-in) · กล้องหลุด · ข้อมูลการจองมาจากระบบจองห้อง: bookingsToday()')}</p>`}
    $$('.xs-occ',box).forEach(cd=>{const r=cd.dataset.r,s=autoState(r);cd.classList.toggle('is-empty',!s.n);cd.classList.toggle('byp',s.byp);cd.classList.toggle('camoff',s.cam);
      $('[data-n]',cd).textContent=!camOk(r)?occLast[r]:live||r==='HOUSE'?occBase(r):(Occ.n[r]||0);
      const ef=$('[data-eff]',cd);if(ef){const raw=r==='HOUSE'?(Occ.n.A3||0)+(Occ.n.A4||0)+(Occ.n.TRANSITION||0):Occ.n[r]||0;ef.textContent=!live&&camsOnline()&&raw!==s.n?(r==='HOUSE'?T(`${raw} inside · the cameras see ${s.n} (blind spots)`,`มีจริง ${raw} · กล้องเห็น ${s.n} (มุมอับ)`):T(`${raw} in the room · ${s.n} counted (blind spot or merging)`,`มีจริง ${raw} · นับได้ ${s.n} (มุมอับหรือกำลังรวม)`)):''}
      $('[data-st]',cd).innerHTML=!linked('ha')?T('Lights and AC are not connected yet · nothing is switched','ไฟและแอร์ยังไม่ได้เชื่อมต่อ · ระบบไม่สั่งอะไร'):s.cam?T(`Both cameras offline · auto-off paused · last count ${occLast[r]}`,`กล้องหลุดทั้ง 2 ตัว · หยุดสั่งปิดชั่วคราว · ค่าล่าสุด ${occLast[r]} คน`):s.off?T('Automation is off','ปิดโหมดอัตโนมัติอยู่'):s.byp?T('Bypass · used by hand, nothing is switched','Bypass · ใช้งานเอง ระบบไม่สั่งอะไร'):s.n?(r==='HOUSE'?T('People in the house · lights and AC stay as they are','มีคนในบ้าน · ไฟและแอร์ทำงานตามปกติ'):T('People in the room · lights and AC stay as they are','มีคนในห้อง · ไฟและแอร์ทำงานตามปกติ')):T(`No one for ${mmss(s.m)}`,`ไม่มีคนมาแล้ว ${mmss(s.m)}`);
      const row=(x,bi,ti)=>{const idle=s.n||s.byp||s.off||s.cam;$(bi,cd).style.width=(idle?0:x.p*100).toFixed(1)+'%';$(bi,cd).parentElement.className='xs-bar'+(x.done?' b':x.p>.6&&!idle?' w':'');
        $(ti,cd).textContent=idle?(x.on?T('on','เปิด'):T('off','ปิด')):x.done?(x.on?T('on (manual)','เปิด (สั่งเอง)'):T('switched off','ปิดแล้ว')):x.on?T(`off in ${mmss(x.left)}`,`ปิดใน ${mmss(x.left)}`):T('already off','ปิดอยู่แล้ว')};
      row(s.l,'[data-bl]','[data-tl]');row(s.a,'[data-ba]','[data-ta]')});
    const lg=$('[data-log]',box);if(lg)lg.innerHTML=Occ.log.length?Occ.log.map(x=>`<div><code>${x.t}</code> ${esc(x.msg)}</div>`).join(''):`<div class="xs-muted">${(HOUSE_MODE?T('Nothing yet. Try: set the house to 0 people with "Fast demo time" on.','ยังไม่มี · ลอง: ปรับทั้งบ้านเป็น 0 คน แล้วเปิด "เร่งเวลาเดโม"'):T('Nothing yet. Try: set a room to 0 people with "Fast demo time" on.','ยังไม่มี · ลอง: ปรับห้องเป็น 0 คน แล้วเปิด "เร่งเวลาเดโม"'))}</div>`}
};


/* ====================== DATA SOURCE (one place to plug in real data) ======================
   Every reading the extras UI shows goes through DataSource. By default it is the demo model above.
   To use real data, define window.VillageDataSource BEFORE this file loads (see
   app/village_data_source.example.js) and override only the functions you have real data for.
   Shapes are documented in docs/DASHBOARD_EXTRAS.md → "Data source". */
const DEMO_SOURCE={meter:demo_meter,acStatus:demo_acStatus,roomReading:demo_roomReading,weatherNow:demo_weatherNow,
  dayEnergy:demo_dayEnergy,simAt:demo_simAt,health:demo_health,zigbeeDevices:demo_zigbeeDevices,occupancy:demo_occupancy,roomHistory:demo_roomHistory,occupancyHistory:demo_occupancyHistory,edge:demo_edge,cameras:demo_cameras,bookingsToday:demo_bookingsToday,detections:demo_detections,lightStatus:demo_lightStatus,activity:demo_activity,acRunHours:demo_acRunHours};
/* a real data source overrides any of these; each override is guarded: if it throws, that call uses the demo value (warned once) instead of breaking the page */
window.VillageExtras=Object.assign(window.VillageExtras||{},{house:HOUSE.id,DEMO_SOURCE}); // data sources may ask for demo values while the page starts
const DS_WARNED={};
const DataSource=Object.assign({},DEMO_SOURCE);
Object.entries((typeof window!=='undefined'&&window.VillageDataSource)||{}).forEach(([k,f])=>{
  if(typeof f!=='function'||!(k in DEMO_SOURCE)){DataSource[k]=f;return}
  DataSource[k]=function(){try{const v=f.apply(DataSource,arguments);return v===undefined?DEMO_SOURCE[k].apply(DataSource,arguments):v}
    catch(e){if(!DS_WARNED[k]){DS_WARNED[k]=1;console.warn(`VillageDataSource.${k} failed, using demo value:`,e)}return DEMO_SOURCE[k].apply(DataSource,arguments)}}});
DataSource.house=HOUSE.id; /* overrides written as methods can read this.house; or read window.IV_HOUSE.id */
const LIVE_KEYS=Object.keys(window.VillageDataSource||{}).filter(k=>k in DEMO_SOURCE);
/* --- live connection (step 4, production): a data source may expose status() → {ok, lastOk (ms), error}.
   Down → red chip + banner over the 3D view + a 'System' alert; values stay the last known ones, never demo. --- */
const hhmmOf=t=>{const d=new Date(t);return`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
/* A data source may expose connected() → {ha, edge, people, bookings, detections}. false = that feed is not installed yet:
   panels say "not connected yet" and stay quiet. No connected() (demo, or a custom source) → everything counts as connected. */
function linked(g){const f=window.VillageDataSource&&window.VillageDataSource.connected;if(typeof f!=='function')return true;try{const c=f();return!c||c[g]!==false}catch(e){return true}}
const FEED_OF={meter:'ha',acStatus:'ha',roomReading:'ha',roomHistory:'ha',weatherNow:'ha',health:'ha',edge:'edge',occupancy:'people',occupancyHistory:'people',cameras:'people',bookingsToday:'bookings',detections:'detections'};
const liveKeys=()=>LIVE_KEYS.filter(k=>!FEED_OF[k]||linked(FEED_OF[k]));
const FEED_LBL=()=>[['people',T('people count','จำนวนคน')],['ha',T('devices and sensors','อุปกรณ์และเซนเซอร์')],['edge','Edge'],['bookings',T('bookings','การจอง')]];
function linkStatus(){const f=window.VillageDataSource&&window.VillageDataSource.status;if(typeof f!=='function')return null;try{return f()||null}catch(e){return{ok:false,error:'status() failed'}}}
const cmdFails={};
window.addEventListener('village:command-failed',e=>{const d=e.detail||{};if(d.house&&d.house!==HOUSE.id)return;if(!d.key)return;
  cmdFails[d.key]={at:Date.now(),on:!!d.on,error:d.error||''};toast(T(`⚠ Not delivered: ${d.on?'turn on':'turn off'} ${devName(d.key)}`,`⚠ สั่งไม่สำเร็จ: ${d.on?'เปิด':'ปิด'} ${devName(d.key)}`));try{renderAlerts()}catch(_){}});
window.addEventListener('village:command-ok',e=>{const d=e.detail||{};if(d.key&&cmdFails[d.key]){delete cmdFails[d.key];try{renderAlerts()}catch(_){}}});
function renderLink(){const wn=$('#xs-w-note');if(wn)wn.textContent=welcomeNote();
  {const nf=!linked('ha');if(document.body.classList.contains('xs-nofeed')!==nf){document.body.classList.toggle('xs-nofeed',nf);try{refresh();renderQuickbar();renderSysChip()}catch(e){}}}
  const L=linkStatus();if(!L)return;const d=$('.topbar-demo'),down=!L.ok;
  if(d){d.classList.toggle('xs-link-down',down);d.innerHTML=down?`<i></i> ${T('NO CONNECTION','ขาดการติดต่อ')} · ${L.lastOk?hhmmOf(L.lastOk):'—'}`:typeof window.VillageDataSource.connected==='function'?`<i></i> LIVE · ${FEED_LBL().filter(x=>linked(x[0])).map(x=>x[1]).join(', ')||'—'}`:`<i></i> LIVE · ${LIVE_KEYS.join(', ')}`;
    if(typeof window.VillageDataSource.connected==='function'){const off=FEED_LBL().filter(x=>!linked(x[0])).map(x=>x[1]);d.title=off.length?T('Not connected yet: ','ยังไม่ได้เชื่อมต่อ: ')+off.join(', '):T('All data feeds connected','เชื่อมต่อข้อมูลครบแล้ว')}}
  let b=$('#xs-linkbar');if(down&&!b&&stage){b=document.createElement('div');b.id='xs-linkbar';b.setAttribute('role','alert');stage.appendChild(b)}
  if(b){b.hidden=!down;if(down)b.innerHTML=`<b>${T('No connection to the server','ขาดการติดต่อกับ Server')}</b><span>${T(`Showing the last values from ${L.lastOk?hhmmOf(L.lastOk):'—'} · commands may not work`,`แสดงค่าล่าสุดเมื่อ ${L.lastOk?hhmmOf(L.lastOk):'—'} · สั่งงานอาจไม่สำเร็จ`)}</span>`}
  /* device rows and the quick bar show the last known state: dim them and say so */
  document.body.classList.toggle('xs-link-stale',down);
  const ins=$('#quick-controls');if(ins){let n=$('#xs-stalenote');if(down&&!n){n=document.createElement('div');n.id='xs-stalenote';ins.parentNode.insertBefore(n,ins)}
    if(n){n.hidden=!down;if(down)n.textContent=L.lastOk?T(`Last known state (${hhmmOf(L.lastOk)}) · the server is not answering`,`สถานะล่าสุดที่ทราบ (${hhmmOf(L.lastOk)}) · Server ไม่ตอบ`):T('Real state not received yet · the server is not answering','ยังไม่ได้รับสถานะจริง · Server ไม่ตอบ')}}
  if(renderLink.was!==down){renderLink.was=down;try{renderAlerts()}catch(_){}}}
/* per-panel badge: which of this panel's readings are real (from VillageDataSource) and which are still demo */
function srcBadge(keys){const lk=liveKeys(),nc=keys.filter(k=>LIVE_KEYS.includes(k)&&!lk.includes(k)),live=keys.filter(k=>lk.includes(k));if(nc.length&&!live.length)return`<span class="xs-src demo" title="${esc(nc.join(', '))}"><i></i>${T('Not connected yet','ยังไม่ได้เชื่อมต่อ')}</span>`;const cls=!live.length?'demo':live.length===keys.length?'live':'mix';
  const tip=keys.map(k=>`${k}: ${lk.includes(k)?T('real','จริง'):nc.includes(k)?T('not connected yet','ยังไม่ได้เชื่อมต่อ'):T('demo','จำลอง')}`).join(' · ');
  return`<span class="xs-src ${cls}" title="${esc(tip)}"><i></i>${cls==='live'?T('Real data','ข้อมูลจริง'):cls==='mix'?T(`Partly real (${live.length}/${keys.length})`,`จริงบางส่วน (${live.length}/${keys.length})`):T('Demo data','ข้อมูลจำลอง')}</span>`}
function meter(r){return DataSource.meter(r)}
/* real data: right after "on" the clamp still reads ~0 W, so wait 3 min before saying the AC does not respond */
const AC_WAIT_MS=3*60e3;
function acStatus(k){const s=DataSource.acStatus(k);return s&&s.st==='fail'&&'acStatus' in (window.VillageDataSource||{})&&acOnAt[k]&&Date.now()-acOnAt[k]<AC_WAIT_MS?Object.assign({},s,{st:'wait'}):s}
function roomReading(r){return DataSource.roomReading(r)}
function roomHistory(r){try{return DataSource.roomHistory(r)||[]}catch(e){return[]}}
function weatherNow(){return DataSource.weatherNow()}
function dayEnergy(d,u){return DataSource.dayEnergy(d,u)}
function simAt(d,m){return DataSource.simAt(d,m)}
function health(){return DataSource.health()}
function zigbeeDevices(){return DataSource.zigbeeDevices()}

/* --- commands out: every device change made from the dashboard is announced as an event ---
   window.addEventListener('village:command', e => { const {key, on, source} = e.detail; ...call HA... })
   key: lightA3 | lightMiddle | lightA4 | acA3 | acA4 | tv | cctv | plug… | mainA3 | lightA3 (breaker) …
   source: 'device' | 'breaker' | 'quick' | 'schedule' | 'alert' | 'leave' */
function emitCommand(key,on,source,extra){try{window.dispatchEvent(new CustomEvent('village:command',{detail:Object.assign({house:HOUSE.id,key,on,source,at:new Date().toISOString()},extra||{})}))}catch(e){}}
const snapAll=()=>JSON.parse(JSON.stringify({d:state.devices,b:state.breakers,m:state.mains,ac:state.ac}));
function diffEmit(b,source){
  powerDeviceKeys.forEach(k=>{const acChg=ACS.includes(k)&&state.devices[k]&&(b.ac[k].set!==state.ac[k].set||b.ac[k].mode!==state.ac[k].mode||b.ac[k].fan!==state.ac[k].fan);
    if(b.d[k]!==state.devices[k]||acChg)emitCommand(k,state.devices[k],source,ACS.includes(k)?{setpoint:state.ac[k].set,mode:state.ac[k].mode,fan:state.ac[k].fan}:null)});
  Object.keys(state.breakers).forEach(k=>{if(b.b[k]!==state.breakers[k])emitCommand(k,state.breakers[k],source,{kind:'breaker',simulated:true})});
  Object.keys(state.mains).forEach(r=>{if(b.m[r]!==state.mains[r])emitCommand('main'+r,state.mains[r],source,{kind:'main',simulated:true})});
}
let cmdDepth=0;
/* no device feed yet: put real lights / AC / TV back as they were and say so, instead of pretending the command worked */
function undoUnlinked(b){if(linked('ha'))return;let ch=0;
  [...LIGHTS,...ACS,'tv'].forEach(k=>{if(b.d[k]!==state.devices[k]){state.devices[k]=b.d[k];ch=1}
    if(b.ac[k]&&JSON.stringify(b.ac[k])!==JSON.stringify(state.ac[k])){Object.assign(state.ac[k],b.ac[k]);ch=1}});
  if(ch){try{refresh()}catch(e){}setTimeout(()=>toast(T('Not connected yet: lights, AC and TV cannot be switched from here','ยังไม่ได้เชื่อมต่อ: สั่งไฟ แอร์ และทีวีจากหน้านี้ยังไม่ได้')),0)}}
function act(source,fn){if(Replay.on||cmdDepth)return fn();cmdDepth++;const b=snapAll();let r;try{r=fn()}finally{cmdDepth--}undoUnlinked(b);diffEmit(b,source);return r}
function wrapCmd(name,source){const f=window[name];if(typeof f!=='function')return;window[name]=function(){if(Replay.on||cmdDepth)return f.apply(this,arguments);cmdDepth++;const b=snapAll();let r;try{r=f.apply(this,arguments)}finally{cmdDepth--}undoUnlinked(b);diffEmit(b,source);return r}}

/* --- state in: push real states into the dashboard ---
   VillageExtras.pushState({devices:{lightA3:true,acA4:false}, ac:{acA3:{set:25,mode:'cool',room:26.8}}, mains:{A3:true}})
   Only the keys you pass change. The UI refreshes once. */
function pushState(p){if(!p)return;if(p.house&&p.house!==HOUSE.id){console.warn(`VillageExtras.pushState: state for house "${p.house}" ignored (this page is "${HOUSE.id}")`);return}const before={};powerDeviceKeys.forEach(k=>before[k]=active(k));if(p.devices)Object.keys(p.devices).forEach(k=>{if(k in state.devices)state.devices[k]=!!p.devices[k]});
  if(p.ac)Object.keys(p.ac).forEach(k=>{if(state.ac[k])Object.assign(state.ac[k],p.ac[k])});
  if(p.mains)Object.assign(state.mains,p.mains);if(p.breakers)Object.assign(state.breakers,p.breakers);
  if(p.occupancy)Object.keys(p.occupancy).forEach(r=>{if(r in Occ.n)Occ.n[r]=Math.max(0,p.occupancy[r]|0)});
  trackAc();refresh();
  /* the first state from a data source only syncs the page; a switch going back after a failed command is not a wall-switch press either */
  const firstSync=!pushState.synced;pushState.synced=true;
  powerDeviceKeys.forEach(k=>{if(firstSync||before[k]===active(k))return;const f=typeof cmdFails!=='undefined'&&cmdFails[k];if(f&&Date.now()-f.at<60000&&active(k)!==f.on)return;logAct({at:Date.now(),key:k,on:active(k),src:p.source||'wall'})});}

/* ---------- wrap existing functions ---------- */
/* base deviceDefinitions has Thai-only detail lines; give English ones in EN mode so the browser's auto-translate has nothing to rewrite (that rewrite + our 2 s re-render made the rows flicker) */
const DETAIL_EN=Object.fromEntries(HOUSE.devices.map(d=>[d.key,d.detail.en]));
function syncDetailLang(){try{const D=deviceDefinitions,en=currentLang!=='TH';Object.values(D).forEach(list=>list.forEach(r=>{if(r._th==null)r._th=r[2];r[2]=en&&DETAIL_EN[r[0]]?DETAIL_EN[r[0]]:r._th}))}catch(e){}}
function prewrap(name,before){const f=window[name];if(typeof f!=='function')return;window[name]=function(){try{before()}catch(e){}return f.apply(this,arguments)}}
function wrap(name,after){const f=window[name];if(typeof f!=='function')return;window[name]=function(){const r=f.apply(this,arguments);try{after.apply(this,arguments)}catch(e){console.warn('extras',name,e)}return r}}
function hooks(){
  ['toggleDevice','toggleBreaker','setAC','applyPreset','commitDim','stepTemp','adjustSelectedAC','setSelectedAC'].forEach(n=>wrapCmd(n,'device'));
  prewrap('renderControls',syncDetailLang);syncDetailLang();
  wrap('toggleLanguage',()=>{syncDetailLang();renderControls()});
  document.documentElement.setAttribute('translate','no');
  wrap('renderControls',()=>{renderQuickbar();const k=$('#xs-sum-kwh');if(k)k.textContent=noKwh()?'—':dayEnergy(dayAt(0),nowMin()).total.toFixed(1)+' kWh';trackAc();applyMeterToRail();renderMeters();decorateRows();renderAlerts()});
  wrap('renderSelectedDashboard',k=>decorateSelected(k));
  wrap('applyPreset',()=>{LIGHTS.forEach(k=>state.dim[k]=100);refresh()});
  wrap('renderOperationalStatus',()=>{const b=$('#notif-badge');if(b){b.dataset.base=parseInt(b.textContent)||0;renderAlerts()}});
  wrap('renderEquipmentPins',applyPinClasses);
  wrap('setHeatmap',on=>{S.heat=!!on;save()});
  wrap('setNight',on=>{if(!Replay.on){S.night=!!on;save()}renderWx()});
  wrap('applyLanguage',()=>{i18n();try{renderSysChip()}catch(e){}renderQuickbar();renderWx();renderRoomTags();Ask.ph&&Ask.ph();if(Replay.on)Replay.render()});
  // the moon button: a manual choice switches auto off
  const nb=$('#night-toggle');if(nb)nb.addEventListener('click',()=>{if(S.dayMode==='auto'){S.dayMode='manual';save();renderWx()}},true);
}

/* ---------- visible viewport height (iOS Safari toolbars change it; 100vh/100dvh can include them) ---------- */
function setVVH(){const vv=window.visualViewport;const h=Math.round(vv?vv.height:window.innerHeight);document.documentElement.style.setProperty('--xs-vvh',h+'px');
  const m=$('#xs-modal');if(m&&vv){m.style.top=Math.round(vv.offsetTop)+'px'}}
if(window.visualViewport){visualViewport.addEventListener('resize',setVVH);visualViewport.addEventListener('scroll',setVVH)}
window.addEventListener('resize',setVVH);window.addEventListener('orientationchange',()=>setTimeout(setVVH,300));

/* ---------- boot ---------- */
function boot(){
  if(!buildUI())return;setVVH();
  i18n();hooks();Keys.init();Ask.init();setupFloorPick();
  applyPinClasses();renderQuickbar();renderWx();renderRoomTags();
  setInterval(()=>{renderWx();Day.auto()},20000);
  LIGHTS.forEach(k=>state.dim[k]=100);setInterval(meterTick,2000);
  if(LIVE_KEYS.length){const d=$('.topbar-demo');if(d){d.classList.add('xs-live');d.innerHTML=`<i></i> LIVE · ${LIVE_KEYS.join(', ')}`;d.title=T('Real data for: ','ใช้ข้อมูลจริง: ')+LIVE_KEYS.join(', ')+T(' · everything else is demo',' · ส่วนอื่นยังเป็นข้อมูลจำลอง')}setInterval(renderLink,3000);setTimeout(renderLink,1500)}setInterval(schedTick,20000);setTimeout(schedTick,1500);setInterval(autoTick,1000);
  $$('small').filter(n=>/dimmed lights/.test(n.textContent)).forEach(n=>n.textContent=n.textContent.replace('dimmed lights','lights unchanged (on/off only)'));
  requestAnimationFrame(overlayLoop);
  const ready=()=>{
    /* demo: start room temperatures from the day model, so the 24 h chart and the live value agree */
    if(!('roomReading' in (window.VillageDataSource||{})))try{const sm=simAt(dayAt(0),nowMin());ACS.forEach(k=>{if(sm.temp[k]!=null)state.ac[k].room=Math.max(state.ac[k].set,Math.min(29,sm.temp[k]))});refresh()}catch(e){}
    if(S.dayMode==='auto')Day.auto(true);else if(S.night)try{setNight(true)}catch(e){}
    if(S.heat)try{setHeatmap(true)}catch(e){}
    renderQuickbar();applyPinClasses();try{Zones.build()}catch(e){console.warn('zones',e)}
    if(!S.welcomed&&!/[?&]nowelcome\b/.test(location.search))setTimeout(()=>Welcome.open(),350);
  };
  if(document.body.classList.contains('model-ready'))ready();
  else{const mo=new MutationObserver(()=>{if(document.body.classList.contains('model-ready')){mo.disconnect();ready()}});mo.observe(document.body,{attributes:true,attributeFilter:['class']})}
  window.VillageExtras=Object.assign(window.VillageExtras||{},{house:HOUSE.id,heatTemps,pushState,emitCommand,DataSource,DEMO_SOURCE,liveKeys:LIVE_KEYS,Health,Sched,schedTick,nextRule,downloadCSV,meter,acStatus,Sim,computeAlerts,S,Room,Replay,Energy,Ask,Welcome,Quick,Leave,Settings,Day,dayEnergy,simAt,Auto,Occ,autoTick,autoState,Climate,roomHistory,Zones,occupancyHistory,peopleDay,edge,cams,occBase,occTotal,bookingNow,MM,simPeople,detTick,People3D:()=>People3D,Log,logAct,activity,maintItems,lightStatus});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
