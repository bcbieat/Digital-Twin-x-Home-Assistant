/* Village Twin · example data source (NOT loaded by default, NOT tested against a real Home Assistant)

   How to use
   0. Try it first without copying anything: node tools/mock_server.js, then open
      http://localhost:8787/app/room_3d_preview_v2.html?source=api  (this file, fed by the mock API)
   1. Copy this file to app/village_data_source.js and fill in ENTITY with your real entity ids.
   2. In app/room_3d_preview_v2.html, load it right BEFORE room_3d_extras.js:
        <script src="village_data_source.js"></script>
        <script src="room_3d_extras.js"></script>
   3. Override only what you have real data for. Anything you leave out keeps using the demo model.

   Security: never put a Home Assistant token or URL in this repo or in the browser.
   Read states through your own backend (here: GET /api/ha/states, a proxy that adds the token
   server-side) and send commands through it too (POST /api/ha/service).

   Many houses: every request carries the house id (?house=a3-4, from config/houses/<id>.js →
   window.IV_HOUSE.id) and every command body has "house". One backend can serve every house;
   it must answer only with that house's entities.

   Shapes (what each function must return) are listed in docs/DASHBOARD_EXTRAS.md → "Data source". */
(function(){
  'use strict';
  const HOUSE=window.IV_HOUSE||{id:'a3-4',devices:[],cameras:[]};
  const HOUSE_ID=HOUSE.id;
  // API base: same site by default; ?api=http://localhost:8787 points the page at another server (e.g. tools/mock_server.js)
  const BASE=(new URLSearchParams(location.search).get('api')||'').replace(/\/$/,'');
  const api=path=>BASE+path+(path.includes('?')?'&':'?')+'house='+encodeURIComponent(HOUSE_ID);   // every request names the house

  /* ---- 0. read key (only when the server sets READ_API_KEY) ----
     Entered once per screen: in the box that appears when the server answers 401, or by opening the page with #key=… at the end
     of the address (a kiosk without a keyboard; the part after # is never sent to a server, and it is removed from the address).
     #key= with nothing after it forgets the key. Kept in this browser only and per server, so ?api=<other server> never gets it.
     Anyone who can use this browser can read the key: it is for reading only, never put a device key or a Home Assistant token here. */
  const KEY_AT='iv-read-key@'+new URL(BASE||'/',location.href).origin,KEY_OK=/^[\x21-\x7e]{1,200}$/;
  const store=(k)=>{try{if(k)localStorage.setItem(KEY_AT,k);else localStorage.removeItem(KEY_AT)}catch(e){}};
  let KEY='';try{KEY=localStorage.getItem(KEY_AT)||''}catch(e){}
  {const m=/(?:^#|&)key=([^&]*)/.exec(location.hash);if(m){let k='';try{k=decodeURIComponent(m[1]).trim()}catch(e){}KEY=KEY_OK.test(k)?k:'';store(KEY);history.replaceState(null,'',location.pathname+location.search)}}
  let asked=false;
  function askKey(){
    if(asked||!document.body)return;asked=true;
    const th=(()=>{const q=new URLSearchParams(location.search).get('lang');if(q)return q!=='en';return typeof currentLang==='undefined'||currentLang==='TH'})(),t=(a,b)=>th?a:b;
    const f=document.createElement('form');f.id='iv-key';f.setAttribute('role','dialog');f.setAttribute('aria-label',t('รหัสอ่านข้อมูล','Read key'));
    f.style.cssText='position:fixed;z-index:9999;left:50%;top:50%;transform:translate(-50%,-50%);width:min(380px,calc(100vw - 32px));padding:20px;border:1px solid #365766;border-radius:14px;background:#0a1a22;color:#e6f6f8;font:14px/1.5 sans-serif;box-shadow:0 20px 60px #000a;cursor:auto';
    const css='box-sizing:border-box;min-height:44px;border-radius:10px;font:inherit;';
    f.innerHTML=`<b style="font-size:16px">${t('หน้านี้ต้องใช้รหัสอ่านข้อมูล','This page needs the read key')}</b>
      <p style="margin:6px 0 12px;color:#9db6bf">${KEY?t('รหัสที่จำไว้ใช้ไม่ได้ ใส่ใหม่อีกครั้ง','The saved key was refused. Enter it again.'):t('ขอรหัสจากผู้ดูแล server ใส่ครั้งเดียวต่อเครื่อง','Ask the server admin. Needed once per screen.')}</p>
      <input type="password" autocomplete="off" required aria-label="${t('รหัสอ่านข้อมูล','Read key')}" style="${css}width:100%;padding:0 12px;border:1px solid #365766;background:#07131e;color:#fff">
      <div style="display:flex;gap:8px;margin-top:12px"><button type="submit" style="${css}flex:1;border:0;background:#38c5d4;color:#03252b;font-weight:600">${t('บันทึก','Save')}</button><button type="button" style="${css}padding:0 16px;border:1px solid #365766;background:none;color:inherit">${t('ไว้ทีหลัง','Later')}</button></div>`;
    const i=f.querySelector('input');f.addEventListener('keydown',e=>e.stopPropagation());   // typing must not trigger the 3D shortcuts
    f.onsubmit=e=>{e.preventDefault();const k=i.value.trim();if(!KEY_OK.test(k)){i.value='';i.focus();return}store(k);location.reload()};
    f.querySelector('[type=button]').onclick=()=>f.remove();
    document.body.appendChild(f);
  }
  const go=(path,opt)=>{const o=Object.assign({cache:'no-store'},opt);if(KEY)o.headers=Object.assign({},o.headers,{Authorization:'Bearer '+KEY});
    return fetch(api(path),o).then(r=>{if(r.status===401)askKey();return r})};

  /* ---- 1. map dashboard fields → your entity ids (placeholders) ---- */
  const ENTITY={
    meter:{
      A3:{voltage:'sensor.meter_a3_voltage',current:'sensor.meter_a3_current',power:'sensor.meter_a3_power',
          pf:'sensor.meter_a3_power_factor',acPower:'sensor.meter_a3_clamp2_power',energy:'sensor.meter_a3_energy',
          acEnergy:'sensor.meter_a3_clamp2_energy'},
      A4:{voltage:'sensor.meter_a4_voltage',current:'sensor.meter_a4_current',power:'sensor.meter_a4_power',
          pf:'sensor.meter_a4_power_factor',acPower:'sensor.meter_a4_clamp2_power',energy:'sensor.meter_a4_energy',
          acEnergy:'sensor.meter_a4_clamp2_energy'}},
    lights:{lightA3:'switch.light_a3',lightMiddle:'switch.light_transition',lightA4:'switch.light_a4'},
    ac:{acA3:'climate.ac_a3',acA4:'climate.ac_a4'},          // e.g. SmartIR climate entities on the IR remote
    roomTemp:{A3:'sensor.room_a3_temperature',A4:'sensor.room_a4_temperature'},   // Zigbee temp/humidity sensor (16 Dec plan)
    roomHum:{A3:'sensor.room_a3_humidity',A4:'sensor.room_a4_humidity'},
    roomBattery:{A3:'sensor.room_a3_battery',A4:'sensor.room_a4_battery'},
    roomLqi:{A3:'sensor.room_a3_linkquality',A4:'sensor.room_a4_linkquality'},
    people:{A3:'sensor.camera1_a3_person_count',A4:'sensor.camera2_a4_person_count'},   // Cogniser / Frigate count per zone
    weather:'weather.home',
    piCpuTemp:'sensor.processor_temperature',piCpuLoad:'sensor.processor_use',
    piMemory:'sensor.memory_use',piMemoryFree:'sensor.memory_free',             // MiB (System Monitor)
    piDisk:'sensor.disk_use',piDiskFree:'sensor.disk_free',                      // GiB
    piLastBoot:'sensor.last_boot',backupLast:'sensor.backup_last_successful_automatic_backup',
    acLink:{acA3:null,acA4:null}   // 'ir' or 'wifi' once the backend team confirms how each AC is controlled
  };
  // entity ids filled in config/houses/<id>.js win over the placeholders above
  (HOUSE.devices||[]).forEach(d=>{if(!d.entity)return;if(d.kind==='light')ENTITY.lights[d.key]=d.entity;else if(d.kind==='ac')ENTITY.ac[d.key]=d.entity});
  (HOUSE.cameras||[]).forEach(c=>{if(c.entity)ENTITY.people[c.room]=c.entity});

  /* ---- 2. poll states through the backend proxy ---- */
  const S={};            // entity_id -> {state, attributes, last_updated}
  const HIST={};         // room -> [{m, t, hum}] from your backend (optional)
  let CAMS=null,BOOKINGS=null,DETS=null; // fill from your backend (optional)
  const HIST_PEOPLE={};  // room -> [{h, avg, max}] from your backend (optional)
  /* which feeds exist on this server. missing = never answered yet, 404 (feature not installed) or 401 (read key not entered yet): the page says "not connected yet".
     A feed that worked before, or fails any other way (500, network), counts as connected, so its loss still raises an alert. */
  const FEED={ha:{},edge:{},people:{},bookings:{}};
  const note=(k,status)=>{const f=FEED[k];if(status>=200&&status<300)f.ok=true;f.status=status};
  const connected=k=>{const f=FEED[k];return !!f.ok||(f.status!==undefined&&f.status!==404&&f.status!==401)};
  let lastHa=0;   // last good /api/ha/states (lastOk also counts the people feed)
  let lastOk=0,lastErr='',EDGE=null,edgeAt=0,camsAt=0;  // EDGE: last heartbeat from GET /api/edge/status?house=a3-4
  /* AC entity: HA modes ↔ the page's modes. unavailable / unknown = the state is not known (it is not "on") */
  const HA_MODE={cool:'cool',dry:'dry',fan:'fan_only',eco:'cool'},PAGE_MODE={fan_only:'fan'};   // eco has no HA mode of its own
  const acEntity=k=>{const e=S[ENTITY.ac[k]];return e&&e.state&&!/^(unavailable|unknown)$/.test(e.state)?e:null};
  const numAttr=(e,a)=>{const v=e&&e.attributes&&e.attributes[a];return v==null||v===''||isNaN(+v)?null:+v};
  async function poll(){
    try{
      const r=await go('/api/ha/states').catch(e=>{note('ha',0);throw e});note('ha',r.status);
      if(!r.ok)throw new Error('HTTP '+r.status);
      (await r.json()).forEach(e=>S[e.entity_id]=e);
      lastOk=lastHa=Date.now();
      // push on/off and AC states into the dashboard so the model and controls follow reality
      const devices={},ac={};
      Object.entries(ENTITY.lights).forEach(([k,id])=>{if(S[id])devices[k]=S[id].state==='on'});
      Object.entries(ENTITY.ac).forEach(([k,id])=>{const e=acEntity(k);if(!e)return;devices[k]=e.state!=='off';
        // only what the entity really reports; a missing value keeps the last one
        const v={},t=numAttr(e,'temperature'),r=numAttr(e,'current_temperature');if(t!=null)v.set=t;if(r!=null)v.room=r;if(e.state!=='off')v.mode=PAGE_MODE[e.state]||e.state;ac[k]=v});
      window.VillageExtras&&window.VillageExtras.pushState({house:HOUSE_ID,devices,ac});
      lastErr='';
    }catch(e){lastErr=String(e&&e.message||e);if(connected('ha'))console.warn('village data source: poll failed',e)}
  }
  setInterval(poll,5000);poll();
  async function pollEdge(){try{const r=await go('/api/edge/status');note('edge',r.status);if(r.ok){EDGE=await r.json();edgeAt=Date.now()}}catch(e){note('edge',0)}}
  setInterval(pollEdge,30000);pollEdge();
  // history, cameras and bookings (API v1: docs/API_V1.md); anything that fails keeps the demo values
  const getJSON=async(p,feed)=>{try{const r=await go(p);if(feed)note(feed,r.status);return r.ok?await r.json():null}catch(e){if(feed)note(feed,0);return null}};
  const ROOMS_WITH_SENSOR=(HOUSE.cameras||[]).map(c=>c.room);
  const HOUSE_LEVEL=((HOUSE.occupancy||{}).mode)==='house';
  async function pollSlow(){
    for(const r of ROOMS_WITH_SENSOR){const c=await getJSON(`/api/history?room=${r}&kind=climate`);if(Array.isArray(c))HIST[r]=c;
      const p=await getJSON(`/api/history?room=${r}&kind=people`);if(Array.isArray(p))HIST_PEOPLE[r]=p}
    if(HOUSE_LEVEL){const p=await getJSON('/api/history?room=HOUSE&kind=people');if(Array.isArray(p))HIST_PEOPLE.HOUSE=p}
    const b=await getJSON('/api/bookings/today','bookings');if(Array.isArray(b))BOOKINGS=b;
  }
  async function pollCams(){const c=await getJSON('/api/cameras');if(Array.isArray(c)){CAMS=c;camsAt=Date.now()}}
  // people per room from the IV server database (server/: V1 camera box → POST /api/v1/ingest); wins over HA entities when present
  let OCC=null,occAt=0;
  async function pollOcc(){const o=await getJSON('/api/v1/occupancy','people');if(o&&Array.isArray(o.rooms)){OCC=o;occAt=Date.now();if(o.emptyAfterS&&HOUSE.occupancy)HOUSE.occupancy.emptyAfterS=o.emptyAfterS;   // the server decides (EMPTY_AFTER_S); the note on the page follows it
      lastOk=Math.max(lastOk,occAt)}}
  setInterval(pollOcc,5000);pollOcc();
  setInterval(pollSlow,5*60000);pollSlow();setInterval(pollCams,15000);pollCams();
  const num=id=>id&&S[id]&&!isNaN(+S[id].state)?+S[id].state:null;
  const demo=()=>window.VillageExtras&&window.VillageExtras.DEMO_SOURCE;

  /* ---- 3. send dashboard commands to Home Assistant ---- */
  window.addEventListener('village:command',async e=>{
    const {house,key,on,setpoint,mode,kind}=e.detail;
    if(house&&house!==HOUSE_ID)return;                  // a command for another house
    if(kind)return;                                        // breaker/main switches are simulated events only
    let body=null;
    if(ENTITY.lights[key])body={domain:'switch',service:on?'turn_on':'turn_off',data:{entity_id:ENTITY.lights[key]}};
    else if(ENTITY.ac[key])body=on?{domain:'climate',service:'set_hvac_mode',data:{entity_id:ENTITY.ac[key],hvac_mode:HA_MODE[mode]||mode||'cool'}}
                                  :{domain:'climate',service:'turn_off',data:{entity_id:ENTITY.ac[key]}};
    if(!body)return;
    body.house=HOUSE_ID;
    const tell=(name,error)=>window.dispatchEvent(new CustomEvent(name,{detail:{house:HOUSE_ID,key,on,error}}));
    try{const r=await go('/api/ha/service',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(!r.ok){let m='HTTP '+r.status;try{m=(await r.json()).error||m}catch(_){}throw new Error(m)}
      if(ENTITY.ac[key]&&on&&setpoint)await go('/api/ha/service',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({house:HOUSE_ID,domain:'climate',service:'set_temperature',data:{entity_id:ENTITY.ac[key],temperature:setpoint}})});
      tell('village:command-ok');setTimeout(poll,800);   // read the real state back soon
    }catch(err){console.warn('village data source: command failed',err);tell('village:command-failed',String(err&&err.message||err))}
  });

  /* ---- 4. readings the dashboard asks for ---- */
  window.VillageDataSource={
    meter(room){
      const m=ENTITY.meter[room];if(Date.now()-lastHa>60000)return{offline:true};
      const V=num(m.voltage),A=num(m.current),W=num(m.power),PF=num(m.pf)??.95,acW=num(m.acPower)??0;
      if(V==null||W==null)return{offline:true};          // sensor unavailable: show it, never a demo value
      if(V<20)return{V:0,A:0,W:0,PF:0,acW:0,other:0,pct:0,outage:true};
      return{V,A:A??W/(V*PF),W,PF,acW,other:W-acW,pct:(A??W/(V*PF))/63*100};
    },
    acStatus(k){
      // IR has no feedback: trust the AC clamp. 'wait' for the first 3 min after a command is up to you.
      if(!acEntity(k))return{st:'nodata',w:0};             // AC state never received, or unavailable
      const room=(HOUSE.devices.find(d=>d.key===k)||{}).room||(k==='acA3'?'A3':'A4'),w=num(ENTITY.meter[room].acPower);
      const on=acEntity(k).state!=='off';
      if(!on)return{st:'off',w:0};if(w==null||Date.now()-lastHa>60000)return{st:'nodata',w:0};
      return w>500?{st:'comp',w}:w>40?{st:'fan',w}:{st:'fail',w};
    },
    // what the AC entity reports, for the AC card: null = not known. on/set/mode/fan are never filled in with a guess.
    acState(k){const e=acEntity(k);if(!e||Date.now()-lastHa>60000)return null;const on=e.state!=='off';
      return{on,set:numAttr(e,'temperature'),mode:on?PAGE_MODE[e.state]||e.state:null,fan:(e.attributes&&e.attributes.fan_mode)||null}},
    weatherNow(){const e=S[ENTITY.weather];if(!e)return Object.assign(demo().weatherNow(),{t:null,hum:null,label:'—'});
      const d=demo().weatherNow();return Object.assign(d,{t:+e.attributes.temperature,hum:+e.attributes.humidity})},
    health(){
      // every field the system-health panel shows; anything missing falls back to the demo value
      const d=demo().health(),mu=num(ENTITY.piMemory),mf=num(ENTITY.piMemoryFree),du=num(ENTITY.piDisk),df=num(ENTITY.piDiskFree);
      const t=id=>S[id]&&S[id].state&&!isNaN(Date.parse(S[id].state))?Date.parse(S[id].state):null;
      const at=Math.max(0,...[ENTITY.piCpuTemp,ENTITY.piCpuLoad,ENTITY.piMemory].map(id=>S[id]?Date.parse(S[id].last_updated):0));
      return Object.assign(d,{tmp:num(ENTITY.piCpuTemp)??d.tmp,cpu:num(ENTITY.piCpuLoad)??d.cpu,
        ram:mu!=null?+(mu/1024).toFixed(2):d.ram,ramTotal:mu!=null&&mf!=null?Math.round((mu+mf)/1024):d.ramTotal,
        sd:du??d.sd,sdTotal:du!=null&&df!=null?Math.round(du+df):d.sdTotal,
        boot:t(ENTITY.piLastBoot)??d.boot,backup:t(ENTITY.backupLast)??d.backup,at:at||lastOk||0});   // old 'at' → the panel marks every value as stale
    },
    // dayEnergy(date,upToMin) and simAt(date,minute): replace with HA history/statistics when ready.
    roomReading(room){
      // A3 / A4 have a sensor; the transition is estimated from both rooms (est:true)
      if(room==='TRANSITION'){const a=this.roomReading('A3'),b=this.roomReading('A4');
        if(a.offline||b.offline)return{offline:true,est:true,t:null,hum:null};return{t:+((a.t+b.t)/2+.4).toFixed(1),hum:Math.round((a.hum+b.hum)/2),est:true}}
      const e=S[ENTITY.roomTemp[room]];if(!e||num(ENTITY.roomTemp[room])==null)return{offline:true,t:null,hum:null};
      const seen=Math.round((Date.now()-Date.parse(e.last_updated))/1000);
      return{t:+num(ENTITY.roomTemp[room]),hum:Math.round(num(ENTITY.roomHum[room])??0),bat:num(ENTITY.roomBattery[room]),
             lqi:num(ENTITY.roomLqi[room]),seen,offline:e.state==='unavailable'||seen>15*60};
    },
    roomHistory(room){
      // today so far, every 10 min: [{m, t, hum}] — fill HIST from your backend, e.g. GET /api/history?house=a3-4&room=A3
      // (Home Assistant history / long-term statistics, averaged per 10 min). Until then keep the demo curve.
      return HIST[room]||[];
    },
    occupancy(room){
      // whole house (config occupancy.mode "house", A3-4): the server's estimate = the larger camera count; silence = empty
      if(room==='HOUSE'){if(OCC&&Date.now()-occAt<30000)return{n:OCC.estimate?OCC.estimate.total:(OCC.total||0)};return{n:0,offline:true}}
      if(OCC&&Date.now()-occAt<30000){const r=OCC.rooms.find(x=>x.room===room);if(r&&r.n!=null&&!r.stale)return{n:r.n};if(r&&r.stale&&r.n!=null)return{n:r.n,offline:true}}
      const n=num(ENTITY.people[room]);return n==null?{n:0,offline:true}:{n:Math.max(0,Math.round(n))}},   // offline: the camera status below freezes the count
    // lightStatus(k): compare the board's clamp-1 power before/after the switch command (+~36 W = 'ok').
    // activity(): HA logbook for the light/AC/TV entities today → [{at, key, on, src}] (src 'wall' when the
    //   context has no user and no automation, 'schedule'/'auto' for automations, 'device' for the dashboard).
    // acRunHours(k, sinceMs): long-term statistics of the clamp-2 power, hours above 500 W since the date.
    detections(){
      // optional: floor positions from both cameras and the merged people, e.g. a websocket from the Edge
      // {at, cams:{1:[{x,z}],2:[{x,z}]}, people:[{x,z,room,cams:[1,2]}]} — metres, web x and z (= −Blender y)
      return DETS||null;
    },
    cameras(){
      // status of the two counting cameras, e.g. GET /api/cameras?house=a3-4 → [{id, room, online, seen, fps, conf}]
      // no fresh answer for 60 s → report every camera offline: the dashboard then freezes counts and pauses auto-off
      const fresh=CAMS&&Date.now()-camsAt<60000;
      return (HOUSE.cameras||[]).map(c=>{const r=fresh&&CAMS.find(x=>x.id===c.id);const pe=S[ENTITY.people[c.room]];
        // online:null after it has reported before = silent: the V1 box sends only while it sees people, so silence means nobody (quiet), not a fault
        if(r&&r.online==null&&r.seen!=null&&!(pe&&pe.state==='unavailable'))return Object.assign({},r,{online:true,quiet:true});
        return r&&r.online!=null&&!(pe&&pe.state==='unavailable')?r:{id:c.id,room:c.room,online:false,seen:null,fps:0,conf:0}});
    },
    bookingsToday(){
      // from the booking portal, e.g. GET /api/bookings/today?house=a3-4 → [{title, start, end, seats}]
      return BOOKINGS||[];
    },
    occupancyHistory(room){
      // today so far, one row per hour: [{h, avg, max}] — fill HIST_PEOPLE from your backend (HA statistics mean/max per hour)
      return HIST_PEOPLE[room]||[];
    },
    edge(){
      // heartbeat of Edge A3-4 as stored by the server — see config/edge_payload.example.json
      if(!EDGE||Date.now()-edgeAt>120000)return{id:'edge-'+HOUSE_ID,house:HOUSE_ID,serverOk:false,lastSync:EDGE?Math.round((Date.now()-Date.parse(EDGE.sentAt))/1000):null,queue:0,latency:null,sw:'—',model:(HOUSE.edge&&HOUSE.edge.model)||'Edge',acLink:ENTITY.acLink};
      const age=Math.round((Date.now()-Date.parse(EDGE.sentAt))/1000);
      return{id:EDGE.edge,site:EDGE.site,serverOk:age<90,lastSync:age,queue:(EDGE.heartbeat&&EDGE.heartbeat.queue)||0,latency:null,sw:'Home Assistant · Zigbee2MQTT',model:(HOUSE.edge&&HOUSE.edge.model)||'Edge',acLink:ENTITY.acLink};
    },
    // zigbeeDevices(): read Zigbee2MQTT bridge/devices (linkquality, last_seen) through the backend.
    // false = this server does not have the feed yet → panels say "not connected yet" instead of raising alerts
    connected(){return{ha:connected('ha'),edge:connected('edge'),people:connected('people')||connected('ha'),bookings:connected('bookings'),detections:!!DETS}},
    // connection state for the red "no connection" banner: ok = a states poll succeeded in the last 30 s
    status(){return{ok:lastOk>0&&Date.now()-lastOk<30000,lastOk,error:lastErr}},   // a states poll or an occupancy poll counts
  };
})();
