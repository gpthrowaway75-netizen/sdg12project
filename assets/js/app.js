const H=36e5, D=864e5;
const T0=Date.now();

/* General neighborhood zones & realistic local coordinates for proximity & dispatch prioritization */
const ZONES={
  'Market Road':{lat:13.0358,lng:77.5651,label:'Market Road (Central)'},
  'Lake Road':{lat:13.0285,lng:77.5742,label:'Lake Road (North-East)'},
  'University Campus':{lat:13.0195,lng:77.5678,label:'University Campus (West)'},
  'Ring Road':{lat:13.0462,lng:77.5815,label:'Ring Road (Outer North)'},
  'Station Road':{lat:13.0098,lng:77.5712,label:'Station Road (South)'},
  'Garden Lane':{lat:13.0241,lng:77.5594,label:'Garden Lane (South-West)'},
  'Church Street':{lat:13.0156,lng:77.5820,label:'Church Street (East)'}
};
const ZONE_KEYS=Object.keys(ZONES);

const S={
  uid:100,
  cur:{provider:'p1',receiver:'r1',volunteer:'v1'},
  providers:[
    {id:'p1',name:'Spice Route Kitchen',type:'Restaurant',area:'Market Road',lat:13.0358,lng:77.5651,contact:'Kavitha S',phone:'98000 00101',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',fssai:'10020042001234',fssaiExpiry:T0+40*D,status:'approved',inspection:{inspector:'SafePlate Audits',date:T0-30*D,result:'pass',score:6}},
    {id:'p2',name:'Hotel Lakeview',type:'Hotel',area:'Lake Road',lat:13.0285,lng:77.5742,contact:'Imran Sheikh',phone:'98000 00102',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',fssai:'11520998004412',fssaiExpiry:T0+400*D,status:'fssai_review'},
    {id:'p3',name:"St. Anne's College Canteen",type:'College canteen',area:'University Campus',lat:13.0195,lng:77.5678,contact:'Thomas Mathew',phone:'98000 00103',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',fssai:'10021011005678',fssaiExpiry:T0+210*D,status:'inspection_pending'},
    {id:'p4',name:'Sunrise Banquet Hall',type:'Banquet hall',area:'Ring Road',lat:13.0462,lng:77.5815,contact:'Dev Malhotra',phone:'98000 00104',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',fssai:'10019022003311',fssaiExpiry:T0+120*D,status:'inspection_scheduled',inspection:{inspector:'SafePlate Audits',date:T0+2*D}},
    {id:'p5',name:'Priya Menon (household)',type:'Household',area:'Lake Road',lat:13.0285,lng:77.5742,contact:'Priya Menon',phone:'98000 00105',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',fssai:'',fssaiExpiry:null,status:'approved'}
  ],
  volunteers:[
    {id:'v1',name:'Arjun Rao',dob:'1995-04-12',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',dl:'KA05 2019 0012345',dlExpiry:T0+3*365*D,vehicle:'Two-wheeler',zone:'Market Road',lat:13.0342,lng:77.5664,radiusKm:6,status:'approved',available:true},
    {id:'v2',name:'Meera Nair',dob:'2001-09-03',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',dl:'KA03 2021 0067890',dlExpiry:T0+5*365*D,vehicle:'Car',zone:'Lake Road',lat:13.0298,lng:77.5725,radiusKm:10,status:'pending',available:false},
    {id:'v3',name:'Rohit Das',dob:'1998-01-27',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',dl:'KA01 2016 0034567',dlExpiry:T0-20*D,vehicle:'Two-wheeler',zone:'Station Road',lat:13.0105,lng:77.5701,radiusKm:5,status:'pending',available:false},
    {id:'v4',name:'Sneha Kulkarni',dob:'1997-11-18',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',dl:'KA02 2020 0088123',dlExpiry:T0+4*365*D,vehicle:'Car',zone:'University Campus',lat:13.0210,lng:77.5685,radiusKm:8,status:'approved',available:true}
  ],
  receivers:[
    {id:'r1',name:'Asha Kiran Orphanage',type:'Orphanage',address:'14 Church Street',area:'Church Street',lat:13.0156,lng:77.5820,contact:'Sr. Mary',phone:'98000 00201',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',regNo:'SW/ORP/2011/0412',headcount:60,needs:'Vegetarian, mild spice',status:'approved',visit:{date:T0-60*D,note:'Kitchen and storage checked.'}},
    {id:'r2',name:'Shanti Old Age Home',type:'Old age home',address:'7 Garden Lane',area:'Garden Lane',lat:13.0241,lng:77.5594,contact:'Raghavan K',phone:'98000 00202',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',regNo:'SW/OAH/2015/0178',headcount:35,needs:'Soft food, low salt',status:'approved',visit:{date:T0-45*D,note:'Dining hall and fridge checked.'}},
    {id:'r3',name:"Hope Children's Home",type:'Orphanage',address:'22 Station Road',area:'Station Road',lat:13.0098,lng:77.5712,contact:'Latha P',phone:'98000 00203',aadhaar:'XXXX-XXXX-XXXX [Aadhaar Redacted]',regNo:'SW/ORP/2019/0931',headcount:48,needs:'No spicy food',status:'pending_visit'}
  ],
  volunteers:[
    {id:'v1',name:'Arjun Rao',dob:'1995-04-12',dl:'KA05 2019 0012345',dlExpiry:T0+3*365*D,vehicle:'Two-wheeler',zone:'Market Road',lat:13.0342,lng:77.5664,radiusKm:6,status:'approved',available:true},
    {id:'v2',name:'Meera Nair',dob:'2001-09-03',dl:'KA03 2021 0067890',dlExpiry:T0+5*365*D,vehicle:'Car',zone:'Lake Road',lat:13.0298,lng:77.5725,radiusKm:10,status:'pending',available:false},
    {id:'v3',name:'Rohit Das',dob:'1998-01-27',dl:'KA01 2016 0034567',dlExpiry:T0-20*D,vehicle:'Two-wheeler',zone:'Station Road',lat:13.0105,lng:77.5701,radiusKm:5,status:'pending',available:false},
    {id:'v4',name:'Sneha Kulkarni',dob:'1997-11-18',dl:'KA02 2020 0088123',dlExpiry:T0+4*365*D,vehicle:'Car',zone:'University Campus',lat:13.0210,lng:77.5685,radiusKm:8,status:'approved',available:true}
  ],
  receivers:[
    {id:'r1',name:'Asha Kiran Orphanage',type:'Orphanage',address:'14 Church Street',area:'Church Street',lat:13.0156,lng:77.5820,contact:'Sr. Mary',phone:'98000 00201',regNo:'SW/ORP/2011/0412',headcount:60,needs:'Vegetarian, mild spice',status:'approved',visit:{date:T0-60*D,note:'Kitchen and storage checked.'}},
    {id:'r2',name:'Shanti Old Age Home',type:'Old age home',address:'7 Garden Lane',area:'Garden Lane',lat:13.0241,lng:77.5594,contact:'Raghavan K',phone:'98000 00202',regNo:'SW/OAH/2015/0178',headcount:35,needs:'Soft food, low salt',status:'approved',visit:{date:T0-45*D,note:'Dining hall and fridge checked.'}},
    {id:'r3',name:"Hope Children's Home",type:'Orphanage',address:'22 Station Road',area:'Station Road',lat:13.0098,lng:77.5712,contact:'Latha P',phone:'98000 00203',regNo:'SW/ORP/2019/0931',headcount:48,needs:'No spicy food',status:'pending_visit'}
  ],
  donations:[
    {id:'d1',pid:'p1',item:'Veg biryani and raita',diet:'Veg',qty:40,at:T0-30*60000,expiresAt:T0+3*H,window:'Pick up before 8:30 pm',notes:'Packed in sealed steel tubs',status:'posted',rid:null,vid:null,pickupOtp:'4821',dropOtp:'7305'},
    {id:'d2',pid:'p1',item:'Chapati and dal tadka',diet:'Veg',qty:25,at:T0-50*60000,expiresAt:T0+2*H,window:'Pick up before 7:30 pm',notes:'',status:'claimed',rid:'r2',vid:null,pickupOtp:'1593',dropOtp:'8264'},
    {id:'d3',pid:'p1',item:'Lemon rice and curd',diet:'Veg',qty:30,at:T0-2*D,expiresAt:T0-2*D+4*H,window:'',notes:'',status:'confirmed',rid:'r1',vid:'v1',pickupOtp:'0000',dropOtp:'0000'},
    {id:'d4',pid:'p1',item:'Idli and sambar',diet:'Veg',qty:20,at:T0-5*D,expiresAt:T0-5*D+4*H,window:'',notes:'',status:'confirmed',rid:'r2',vid:'v1',pickupOtp:'0000',dropOtp:'0000'},
    {id:'d5',pid:'p5',cat:'books',cond:'Good',item:"Children's storybooks and school textbooks",diet:'',qty:25,at:T0-3*H,expiresAt:T0+10*D,window:'Weekends, 10 am to 6 pm',notes:'Tied in bundles by age group',status:'posted',rid:null,vid:null,pickupOtp:'5510',dropOtp:'6621'},
    {id:'d6',pid:'p5',cat:'clothes',cond:'LikeNew',item:'Winter jackets and sweaters, adult sizes',diet:'',qty:15,at:T0-1*D,expiresAt:T0+10*D,window:'Weekends, 10 am to 6 pm',notes:'Washed and folded',status:'posted',rid:null,vid:null,pickupOtp:'1184',dropOtp:'2295'}
  ],
  byproducts:[],
  compost:[
    {id:'c1',pid:'p1',kg:18,desc:'Vegetable peelings and spoilt rice',at:T0-1*H,status:'requested',vid:null,composter:null,pickupOtp:'3377'},
    {id:'c2',pid:'p1',kg:12,desc:'Overripe fruit',at:T0-4*D,status:'composted',vid:'v1',composter:'k1',pickupOtp:'0000'}
  ],
  composters:[
    {id:'k1',name:'Earthcycle Composters',note:'Accepts up to 500 kg a day',area:'North zone'},
    {id:'k2',name:'GreenLoop Community Compost',note:'Accepts up to 200 kg a day',area:'East zone'}
  ],
  issues:[
    {id:'i1',did:'d3',text:'The curd was a little warm on arrival.',by:'Asha Kiran Orphanage',status:'open',at:T0-2*D}
  ],
  urgent:[
    {id:'u0',rid:'r1',qty:30,diet:'Veg only',note:'Evening meal fell short',at:T0-4*D,neededBy:T0-4*D+2*H,status:'open',pledges:[{id:'pl0',pid:'p1',qty:30,did:'d3'}],boost:0,declined:[]},
    {id:'u1',rid:'r2',qty:40,diet:'Veg only',note:'Soft food, low salt. Tonight\'s donation fell through.',at:T0-6*60000,neededBy:T0+3*H,status:'open',pledges:[],boost:0,declined:[]}
  ],
  dataset:[],
  forecast:{
    trained:false,
    epochs:180,
    lr:0.06,
    lambda:0.08,
    rmse:0,
    r2:0,
    weights:[],
    featureNames:[],
    predictions:[]
  },
  log:[]
};
const ui={
  role:'home',
  tab:{provider:'donations',receiver:'feed',volunteer:'tasks',admin:'overview',forecast:'predictions',cat:'browse'},
  vType:'providers',
  vSel:{providers:'p2',volunteers:'v2',receivers:'r3'},
  reg:{provider:false,volunteer:false},
  addRcv:false,
  draft:{},
  codeModal:false,
  dsFilter:{restaurant:'ALL',window:'ALL',risk:'ALL'},catFilter:'ALL',postCat:'food',cat:'food'
};

/* helpers */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const by=(a,id)=>a.find(x=>x.id===id);
const nid=p=>p+(++S.uid);
const fmtDate=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const fmtTime=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
const daysTo=t=>Math.ceil((t-Date.now())/D);
const left=t=>{const m=Math.round((t-Date.now())/60000);if(m<=0)return'Expired';const h=Math.floor(m/60);return h?h+'h '+(m%60)+'m left':m+'m left'};
const otp=()=>String(1000+Math.floor(Math.random()*9000));
const GOODS_DAYS=14;
const COND={New:'New',LikeNew:'Like new',Good:'Good',Worn:'Worn but usable'};
const isFood=d=>(d.cat||'food')==='food';
const catName=d=>({food:'Food',books:'Books',clothes:'Clothing'})[d.cat||'food'];
const qLabel=d=>isFood(d)?`${d.qty} servings · ${esc(d.diet)}`:`${d.qty} items${d.cond?' · '+esc(COND[d.cond]||d.cond):''}`;
const goodsGiven=pid=>S.donations.filter(d=>d.status==='confirmed'&&!isFood(d)&&(!pid||d.pid===pid)).reduce((a,d)=>a+d.qty,0);
const CATS={
  food:{label:'Food',color:'#e8642c',ico:'🍲',ph:'e.g. Veg pulao and raita',blurb:'Cooked meals from verified kitchens. Safe to eat, collected quickly.'},
  books:{label:'Used books',color:'#3b6fb6',ico:'📚',ph:"e.g. Children's storybooks",blurb:'Storybooks, textbooks and novels in good condition, for schools and homes.'},
  clothes:{label:'Used clothes',color:'#b8457a',ico:'👕',ph:'e.g. Winter jackets, adult sizes',blurb:'Washed, mended and wearable clothes for children, adults and the elderly.'}
};

/* Geo distance (Haversine km) with fallback to zone coordinates */
function geoKm(lat1,lng1,lat2,lng2){
  const R=6371, rad=d=>d*Math.PI/180;
  const dLat=rad(lat2-lat1), dLng=rad(lng2-lng1);
  const a=Math.sin(dLat/2)**2+Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLng/2)**2;
  return 2*R*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
const km=(a,b)=>{
  const pa=by(S.providers,a)||by(S.receivers,a)||by(S.volunteers,a);
  const pb=by(S.providers,b)||by(S.receivers,b)||by(S.volunteers,b);
  if(pa&&pb&&pa.lat!=null&&pb.lat!=null){
    const d=geoKm(pa.lat,pa.lng,pb.lat,pb.lng);
    return Math.max(0.4,d).toFixed(1);
  }
  let n=0;for(const c of a+b)n+=c.charCodeAt(0);return((n%9)+1.4).toFixed(1);
};

/* Volunteer Prioritization Engine */
function volActiveLoad(vid){
  const dLoad=S.donations.filter(d=>d.vid===vid&&['assigned','pickedup'].includes(d.status)).length;
  const cLoad=S.compost.filter(c=>c.vid===vid&&['assigned','pickedup'].includes(c.status)).length;
  return dLoad+cLoad;
}
function scoreVolunteerForPickup(v, provider, qtyOrKg, isCompost, isUrgent){
  const pLat=provider.lat??(ZONES[provider.area]?.lat||13.03);
  const pLng=provider.lng??(ZONES[provider.area]?.lng||77.57);
  const vLat=v.lat??(ZONES[v.zone]?.lat||13.03);
  const vLng=v.lng??(ZONES[v.zone]?.lng||77.57);
  const distKm=Math.max(0.3,geoKm(vLat,vLng,pLat,pLng));
  const withinRadius=distKm<=(v.radiusKm||6);
  const sameZone=v.zone===provider.area;
  const activeLoad=volActiveLoad(v.id);

  // Proximity score (0–50 pts): closer volunteers score much higher
  const proxPts=Math.max(0,50-distKm*6.5);
  // Same neighborhood zone bonus (+10 pts) & within stated service radius (+8 pts)
  const zonePts=(sameZone?10:0)+(withinRadius?8:0);
  // Availability & verification (+20 pts if approved & online, penalty if offline/unverified)
  const availPts=(v.status==='approved'&&v.available)?20:(v.status==='approved'?-15:-40);
  // Vehicle capacity match (+12 pts if Car/Van for >=35 servings or >=15kg compost, or Two-wheeler for lighter runs)
  const heavyLoad=(isCompost&&qtyOrKg>=15)||(!isCompost&&qtyOrKg>=35);
  const capPts=heavyLoad
    ?((v.vehicle==='Car'||v.vehicle==='Van')?12:3)
    :(v.vehicle==='Two-wheeler'?12:9);
  // Urgent request priority boost (+8 pts for available verified drivers)
  const urgPts=(isUrgent&&v.status==='approved'&&v.available)?8:0;
  // Active workload penalty (-12 pts per concurrent active delivery)
  const loadPenalty=activeLoad*12;

  const rawScore=proxPts+zonePts+availPts+capPts+urgPts-loadPenalty;
  const score=Math.max(0,Math.min(100,Math.round(rawScore)));
  return{
    volunteer:v,
    distKm:Number(distKm.toFixed(1)),
    withinRadius,
    sameZone,
    activeLoad,
    score,
    eligible:v.status==='approved'&&v.available,
    breakdown:{
      prox:Math.round(proxPts),
      zone:zonePts,
      avail:availPts,
      cap:capPts,
      urg:urgPts,
      load:loadPenalty
    }
  };
}
function rankVolunteersForTask(task, isCompost=false){
  const provider=by(S.providers,task.pid);
  const qtyOrKg=isCompost?task.kg:task.qty;
  const isUrgent=!isCompost&&Boolean(task.urgentId);
  return S.volunteers
    .map(v=>scoreVolunteerForPickup(v,provider,qtyOrKg,isCompost,isUrgent))
    .sort((a,b)=>{
      if(a.eligible!==b.eligible)return a.eligible?-1:1;
      return b.score-a.score;
    });
}

const stOf=d=>d.status==='posted'&&d.expiresAt<=Date.now()?'expired':d.status;
const age=s=>{const d=new Date(s+'T00:00:00'),n=new Date();let a=n.getFullYear()-d.getFullYear();const m=n.getMonth()-d.getMonth();if(m<0||(m===0&&n.getDate()<d.getDate()))a--;return a};
const DL_RE=/^[A-Z]{2}\d{2}\d{4}\d{7}$/;
const dlClean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const dlFmt=s=>{const c=dlClean(s);return c.slice(0,4)+' '+c.slice(4,8)+' '+c.slice(8)};
const aadhaarClean=s=>String(s||'').replace(/\D/g,'');
const aadhaarValid=s=>/^\d{12}$/.test(aadhaarClean(s))||String(s||'').includes('XXXX');
const maskAadhaar=s=>/^\d{12}$/.test(aadhaarClean(s))?'XXXX-XXXX-XXXX [Aadhaar Redacted]':(s||'XXXX-XXXX-XXXX [Aadhaar Redacted]');
const dateVal=v=>new Date(v+'T00:00:00').getTime();
const dr=k=>ui.draft[k];
const log=m=>{S.log.unshift({m,t:Date.now()});S.log=S.log.slice(0,8)};
let toastT;
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='show'+(bad?' err':'');clearTimeout(toastT);toastT=setTimeout(()=>t.className='',3200)}

const PILL={
  posted:['Available','info'],claimed:['Waiting for a driver','warn'],assigned:['Driver on the way','warn'],pickedup:['In transit','info'],
  delivered:['Delivered','ok'],confirmed:['Confirmed','ok'],expired:['Expired','bad'],
  requested:['Waiting for a driver','warn'],composted:['Composted','ok'],
  u_open:['Open','warn'],u_filled:['Fully covered','ok'],u_expired:['Expired','bad'],u_cancelled:['Cancelled','neutral'],
  fssai_review:['FSSAI review','warn'],inspection_pending:['Needs inspection','warn'],inspection_scheduled:['Inspection booked','info'],
  approved:['Verified','ok'],rejected:['Rejected','bad'],suspended:['Suspended','bad'],pending:['Pending review','warn'],pending_visit:['Site visit pending','warn']
};
const pill=s=>{const p=PILL[s]||[s,'neutral'];return`<span class="pill ${p[1]}">${esc(p[0])}</span>`};

/* derived */
const pendingP=()=>S.providers.filter(p=>['fssai_review','inspection_pending','inspection_scheduled'].includes(p.status));
const pendingV=()=>S.volunteers.filter(v=>v.status==='pending');
const pendingR=()=>S.receivers.filter(r=>r.status==='pending_visit');
const pendingAll=()=>pendingP().length+pendingV().length+pendingR().length;
const meals=pid=>S.donations.filter(d=>d.status==='confirmed'&&isFood(d)&&(!pid||d.pid===pid)).reduce((a,d)=>a+d.qty,0);
const compostKg=pid=>S.compost.filter(c=>c.status==='composted'&&(!pid||c.pid===pid)).reduce((a,c)=>a+c.kg,0);

/* urgent requests */
const WAVES=[3,6,10],WAVE_MIN=10,U_MAX=2;
const uFilled=u=>u.pledges.reduce((a,x)=>a+x.qty,0);
const uSt=u=>u.status==='cancelled'?'u_cancelled':uFilled(u)>=u.qty?'u_filled':u.neededBy<=Date.now()?'u_expired':'u_open';
const uWave=u=>Math.min(3,1+Math.floor((Date.now()-u.at)/(WAVE_MIN*60000))+(u.boost||0));
const uRadius=u=>WAVES[uWave(u)-1];
const uTargets=u=>S.providers.filter(p=>p.status==='approved'&&p.urgentOptIn!==false&&+km(p.id,u.rid)<=uRadius(u));
const uOpen=()=>S.urgent.filter(u=>uSt(u)==='u_open');
const uForProv=p=>uOpen().filter(u=>!(u.declined||[]).includes(p.id)&&!u.pledges.some(x=>x.pid===p.id)&&uTargets(u).some(t=>t.id===p.id));
const uQuota=rid=>S.urgent.filter(u=>u.rid===rid&&u.at>Date.now()-7*D&&u.status!=='cancelled').length;

/* =========================================================================
   60-DAY SYNTHESIZED DATASET & RIDGE-REGULARIZED GRADIENT DESCENT FORECASTING
   ========================================================================= */
const TRAINING_CODE_SOURCE = `// Supervised Ridge-Regularized Gradient Descent Forecast Model
// Features x = [1 (bias), sin(2π·dow/7), cos(2π·dow/7), isWeekend,
//               isDinnerWindow, capNorm, eventFactor, rolling7DayNorm]
function trainDemandForecast(records, { epochs = 180, lr = 0.06, lambda = 0.08 } = {}) {
  const n = records.length;
  const X = records.map(r => extractFeatures(r));
  const y = records.map(r => r.servingsRequested / 100); // scaled target
  let w = new Array(X[0].length).fill(0);

  for (let epoch = 0; epoch < epochs; epoch++) {
    const grad = new Array(w.length).fill(0);
    for (let i = 0; i < n; i++) {
      const pred = X[i].reduce((sum, xj, j) => sum + xj * w[j], 0);
      const err = pred - y[i];
      for (let j = 0; j < w.length; j++) {
        grad[j] += (2 / n) * err * X[i][j];
      }
    }
    // L2 Ridge penalty (skipping bias term w[0])
    for (let j = 0; j < w.length; j++) {
      const reg = j === 0 ? 0 : 2 * lambda * w[j];
      w[j] -= lr * (grad[j] + reg);
    }
  }
  return w;
}`;

function mulberry32(seed){
  return function(){
    let t=seed+=0x6D2B79F5;
    t=Math.imul(t^t>>>15,t|1);
    t^=t+Math.imul(t^t>>>7,t|61);
    return((t^t>>>14)>>>0)/4294967296;
  };
}

function synthesize60DayDataset(seed=20261216){
  const rng=mulberry32(seed);
  const dowNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const restConfigs=[
    {pid:'p1',name:'Spice Route Kitchen',area:'Market Road',cap:65,lunchProb:0.62,dinnerProb:0.86,dishes:['Veg biryani and raita','Chapati and dal tadka','Lemon rice and curd','Idli and sambar']},
    {pid:'p2',name:'Hotel Lakeview',area:'Lake Road',cap:90,lunchProb:0.45,dinnerProb:0.78,dishes:['Paneer pulao and dal','Jeera rice and mixed veg','Assorted breads and curry']},
    {pid:'p3',name:"St. Anne's College Canteen",area:'University Campus',cap:75,lunchProb:0.84,dinnerProb:0.35,dishes:['Sambar rice and poriyal','Curd rice and pickle','Chapati and chana masala']},
    {pid:'p4',name:'Sunrise Banquet Hall',area:'Ring Road',cap:120,lunchProb:0.38,dinnerProb:0.72,dishes:['Celebration veg thali','Biryani and mirchi salan','Pulao and boondi raita']}
  ];
  const weatherEvents=['Clear evening','Rain shower','Weekend rush','Campus fest','Banquet booking','Normal weekday'];
  const rows=[];
  const endDate=new Date(T0);

  // Track rolling 7-day average per restaurant
  const histByRest={p1:[],p2:[],p3:[],p4:[]};

  for(let offset=59;offset>=0;offset--){
    const dt=new Date(endDate.getTime()-offset*D);
    const iso=dt.toISOString().slice(0,10);
    const dow=dt.getDay();
    const isWeekend=(dow===0||dow===5||dow===6);

    restConfigs.forEach(rc=>{
      // College canteen dips on Sundays
      const sundayFactor=(rc.pid==='p3'&&dow===0)?0.25:1.0;
      // Banquet hall spikes on weekends
      const banquetFactor=(rc.pid==='p4'&&isWeekend)?1.45:1.0;

      ['Lunch (12–3 PM)','Dinner (7–10 PM)'].forEach(win=>{
        const isDinner=win.startsWith('Dinner');
        const baseProb=(isDinner?rc.dinnerProb:rc.lunchProb)*sundayFactor;
        if(rng()>baseProb)return;

        let evIdx=Math.floor(rng()*weatherEvents.length);
        if(rc.pid==='p4'&&isWeekend&&rng()<0.65)evIdx=4;
        if(rc.pid==='p3'&&!isWeekend&&rng()<0.4)evIdx=3;
        if(isWeekend&&evIdx===5)evIdx=2;
        const ev=weatherEvents[evIdx];

        const eventMult=ev==='Banquet booking'?1.35:ev==='Weekend rush'?1.22:ev==='Campus fest'?1.25:ev==='Rain shower'?1.15:1.0;
        const winMult=isDinner?1.15:0.9;
        const noise=0.82+rng()*0.38;
        const recent7=histByRest[rc.pid].slice(-7);
        const rolling7=recent7.length?recent7.reduce((a,b)=>a+b,0)/recent7.length:(rc.cap*0.45);

        const rawServings=Math.round(Math.min(rc.cap*1.2,Math.max(12,(rc.cap*0.42*winMult*eventMult*banquetFactor*noise)*0.65+rolling7*0.35)));
        histByRest[rc.pid].push(rawServings);

        const dish=rc.dishes[Math.floor(rng()*rc.dishes.length)];
        const spoilageRisk=(isDinner&&ev==='Rain shower')||rawServings>rc.cap*0.75?'High':rawServings>rc.cap*0.45?'Medium':'Low';

        rows.push({
          id:'ds'+(rows.length+1),
          date:iso,
          dow,
          dowName:dowNames[dow],
          pid:rc.pid,
          restaurant:rc.name,
          area:rc.area,
          cap:rc.cap,
          window:win,
          isDinner:isDinner?1:0,
          isWeekend:isWeekend?1:0,
          eventFactor:Number(eventMult.toFixed(2)),
          eventLabel:ev,
          rolling7:Number(rolling7.toFixed(1)),
          dish,
          servings:rawServings,
          spoilageRisk
        });
      });
    });
  }
  S.dataset=rows.reverse(); // newest first
}

function extractFeatures(r){
  const angle=(2*Math.PI*r.dow)/7;
  return[
    1,
    Math.sin(angle),
    Math.cos(angle),
    r.isWeekend,
    r.isDinner,
    r.cap/120,
    (r.eventFactor-1)*2,
    r.rolling7/80
  ];
}

function trainDemandForecast(){
  if(!S.dataset.length)synthesize60DayDataset();
  const data=[...S.dataset].reverse(); // chronological
  const n=data.length;
  const X=data.map(extractFeatures);
  const y=data.map(r=>r.servings/100);
  const numFeat=X[0].length;
  let w=new Array(numFeat).fill(0);
  const epochs=180, lr=0.06, lambda=0.08;

  for(let ep=0;ep<epochs;ep++){
    const grad=new Array(numFeat).fill(0);
    for(let i=0;i<n;i++){
      let pred=0;
      for(let j=0;j<numFeat;j++)pred+=X[i][j]*w[j];
      const err=pred-y[i];
      for(let j=0;j<numFeat;j++)grad[j]+=(2/n)*err*X[i][j];
    }
    for(let j=0;j<numFeat;j++){
      const reg=j===0?0:2*lambda*w[j];
      w[j]-=lr*(grad[j]+reg);
    }
  }

  // Evaluate RMSE and R^2 on the 60-day dataset
  const meanY=y.reduce((a,b)=>a+b,0)/n;
  let ssRes=0, ssTot=0;
  for(let i=0;i<n;i++){
    let pred=0;
    for(let j=0;j<numFeat;j++)pred+=X[i][j]*w[j];
    ssRes+=(y[i]-pred)**2;
    ssTot+=(y[i]-meanY)**2;
  }
  const rmse=Math.sqrt(ssRes/n)*100;
  const r2=Math.max(0,Math.min(0.99,1-ssRes/Math.max(1e-6,ssTot)));

  S.forecast.trained=true;
  S.forecast.epochs=epochs;
  S.forecast.lr=lr;
  S.forecast.lambda=lambda;
  S.forecast.rmse=Number(rmse.toFixed(1));
  S.forecast.r2=Number(r2.toFixed(3));
  S.forecast.weights=w.map(v=>Number(v.toFixed(3)));
  S.forecast.featureNames=[
    'Bias (Baseline)',
    'Cyclical Sin(DayOfWeek)',
    'Cyclical Cos(DayOfWeek)',
    'Weekend Indicator',
    'Dinner Window (7–10 PM)',
    'Kitchen Capacity Norm',
    'Event / Weather Boost',
    'Rolling 7-Day Demand'
  ];

  // Generate 7-day upcoming predictions across all 4 restaurants & Lunch/Dinner windows
  const dowNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const restCaps={p1:65,p2:90,p3:75,p4:120};
  const preds=[];

  for(let dayAhead=1;dayAhead<=7;dayAhead++){
    const fDate=new Date(T0+dayAhead*D);
    const iso=fDate.toISOString().slice(0,10);
    const dow=fDate.getDay();
    const isWeekend=(dow===0||dow===5||dow===6)?1:0;

    S.providers.forEach(p=>{
      const recentRows=S.dataset.filter(r=>r.pid===p.id).slice(0,7);
      const rolling7=recentRows.length?recentRows.reduce((a,b)=>a+b.servings,0)/recentRows.length:42;
      const cap=restCaps[p.id]||70;

      ['Lunch (12–3 PM)','Dinner (7–10 PM)'].forEach(win=>{
        // Skip Sunday lunch for college canteen as low-activity window
        if(p.id==='p3'&&dow===0&&win.startsWith('Lunch'))return;
        const isDinner=win.startsWith('Dinner')?1:0;
        const eventFactor=(p.id==='p4'&&isWeekend)?1.32:(isWeekend?1.15:1.04);
        const feat=extractFeatures({dow,isWeekend,isDinner,cap,eventFactor,rolling7});
        let rawPred=0;
        for(let j=0;j<numFeat;j++)rawPred+=feat[j]*w[j];
        const predictedServings=Math.max(14,Math.round(rawPred*100));

        // Find best pre-positioned verified volunteer near this restaurant's zone
        const bestVol=S.volunteers
          .map(v=>scoreVolunteerForPickup(v,p,predictedServings,false,false))
          .sort((a,b)=>b.score-a.score)[0];

        const confidence=Math.min(96,Math.max(68,Math.round(r2*100-(dayAhead*1.2)+(recentRows.length*1.5))));

        preds.push({
          date:iso,
          dowName:dowNames[dow],
          dayAhead,
          pid:p.id,
          restaurant:p.name,
          area:p.area,
          window:win,
          predictedServings,
          confidence,
          recommendedZone:p.area,
          topVolunteer:bestVol?`${bestVol.volunteer.name} (${bestVol.volunteer.zone}, ${bestVol.distKm} km)`:'Assign zone driver'
        });
      });
    });
  }

  // Sort by highest expected servings first
  S.forecast.predictions=preds.sort((a,b)=>b.predictedServings-a.predictedServings);
}

function downloadDatasetCSV(){
  const headers=['Date','DayOfWeek','Restaurant','Zone','PeakWindow','SurplusDish','ServingsRequested','EventFactor','Rolling7DayAvg','SpoilageRisk'];
  const lines=[headers.join(',')];
  S.dataset.forEach(r=>{
    lines.push([
      r.date,
      r.dowName,
      `"${r.restaurant.replace(/"/g,'""')}"`,
      `"${r.area}"`,
      `"${r.window}"`,
      `"${r.dish.replace(/"/g,'""')}"`,
      r.servings,
      r.eventFactor,
      r.rolling7,
      r.spoilageRisk
    ].join(','));
  });
  const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download='food-bridge-60day-surplus-dataset.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast(`Downloaded ${S.dataset.length} records (60-day dataset CSV).`);
}

/* shared pieces */
function stepper(p){
  const idx={fssai_review:1,inspection_pending:2,inspection_scheduled:2,approved:4,suspended:4,rejected:-1}[p.status];
  const labels=['Registered','FSSAI certificate','Independent inspection','Approved to donate'];
  return`<ol class="stepper">${labels.map((l,i)=>{
    let c='';
    if(p.status==='rejected'&&i===(p.rejectedAt||1))c='stop';
    else if(i<idx)c='done';else if(i===idx)c='cur';
    return`<li class="${c}">${esc(l)}</li>`}).join('')}</ol>`;
}
function acctSelect(role,list,label){
  return`<div class="acct"><label for="acct-${role}" style="margin:0;font-weight:500">${label}</label>
  <select id="acct-${role}" data-acct="${role}">${list.map(x=>`<option value="${x.id}" ${S.cur[role]===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}${role==='provider'||role==='volunteer'?`<option value="__new">+ Register new</option>`:''}</select></div>`;
}
function tabs(role,items){
  return`<div class="tabs" role="tablist">${items.map(([k,l,b])=>`<button role="tab" aria-selected="${ui.tab[role]===k}" data-act="tab" data-role="${role}" data-k="${k}">${esc(l)}${b?`<span class="badge">${b}</span>`:''}</button>`).join('')}</div>`;
}

/* ---------- top bar ---------- */
function renderTop(){
  const logo=`<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="var(--brand)"/><path d="M4 22 Q16 6 28 22" fill="none" stroke="var(--brand-fg)" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="11" r="3" fill="var(--mari)"/><path d="M4 25h24" stroke="var(--brand-fg)" stroke-width="3" stroke-linecap="round"/></svg>`;
  const R=[['home','Home'],['provider','Provider'],['receiver','Receiver'],['volunteer','Volunteer'],['admin','Admin'],['forecast','Forecast & Data']].filter(([k])=>canSee(k));
  $('#topbar').innerHTML=`<button class="brand" data-act="role" data-r="home">${logo}Multibridge</button><span class="sample">Prototype · sample data</span>
  <nav class="roles" aria-label="Panels">${R.map(([k,l])=>`<button data-act="role" data-r="${k}" aria-current="${ui.role===k}">${l}${k==='admin'&&pendingAll()?`<span class="badge">${pendingAll()}</span>`:''}</button>`).join('')}</nav><button class="signout" data-act="logout">Sign out</button><div class="catbar" aria-label="Donate by category"><span class="lbl">Donate:</span>${[['food','Food','🍲'],['books','Used books','📚'],['clothes','Used clothes','👕']].map(([k,l,i])=>`<button data-act="cat" data-c="${k}"><i>${i}</i>${l}</button>`).join('')}</div>`;
}

function catDonateForm(c){
  const m=CATS[c], food=c==='food';
  return `<form data-form="post" class="fields"><input type="hidden" name="cat" value="${c}">
    <div class="full"><label for="cd-item">${food?'Dish':'What are you giving?'}</label><input type="text" id="cd-item" name="item" required placeholder="${m.ph}"></div>
    <div><label for="cd-qty">${food?'Servings':'Number of items'}</label><input type="number" id="cd-qty" name="qty" min="1" max="1000" required placeholder="${food?'30':'10'}"></div>
    ${food?`<div><label for="cd-diet">Type</label><select id="cd-diet" name="diet" style="width:100%"><option>Veg</option><option>Non-veg</option></select></div>
    <div><label for="cd-safe">Safe to eat for</label><select id="cd-safe" name="hours" style="width:100%"><option value="1">1 hour</option><option value="2">2 hours</option><option value="3" selected>3 hours</option><option value="4">4 hours</option></select></div>`
    :`<input type="hidden" name="diet" value=""><input type="hidden" name="hours" value="${GOODS_DAYS*24}"><div><label for="cd-cond">Condition</label><select id="cd-cond" name="cond" style="width:100%"><option value="New">New</option><option value="LikeNew">Like new</option><option value="Good" selected>Good</option><option value="Worn">Worn but usable</option></select></div>`}
    <div><label for="cd-win">Pickup window</label><input type="text" id="cd-win" name="window" placeholder="${food?'Before 8:30 pm':'Weekends, 10 am to 6 pm'}"></div>
    <div class="full"><label for="cd-notes">Notes</label><input type="text" id="cd-notes" name="notes" placeholder="${food?'Contains nuts. Keep covered.':'Tied by age group, washed and folded'}"></div>
    ${food?`<div class="full"><label class="check"><input type="checkbox" name="hot"> This food was cooked today, is stored hot (above 60°C) or chilled, and is safe to eat until the time above.</label></div>`:''}
    <div class="full"><button class="btn cat" type="submit">Post ${food?'food':m.label.toLowerCase()}</button></div></form>`;
}

function renderCategory(){
  const c=ui.cat, m=CATS[c], t=ui.tab.cat||'browse';
  const feed=S.donations.filter(d=>stOf(d)==='posted'&&(d.cat||'food')===c&&by(S.providers,d.pid).status==='approved').sort((a,b)=>a.expiresAt-b.expiresAt);
  const p=by(S.providers,S.cur.provider), ok=p.status==='approved';
  const r=by(S.receivers,S.cur.receiver);
  const label=esc(m.label);
  const list=feed.length?`<div class="row between" style="margin-bottom:12px;gap:10px"><input type="search" data-tsearch placeholder="Search ${label} by item, donor or note" aria-label="Search ${label}" style="max-width:380px"><span class="small muted">${feed.length} listed</span></div>
    <div class="tbl"><table><thead><tr><th>Item</th><th>Donor</th><th>Quantity</th><th>Pickup window</th><th>Distance</th><th>Closes in</th><th></th></tr></thead><tbody>${feed.map(d=>{const dp=by(S.providers,d.pid);const txt=[d.item,dp.name,d.notes||'',d.window||'',qLabel(d)].join(' ').toLowerCase();return`<tr data-trow="${esc(txt)}"><td><b>${esc(d.item)}</b>${d.notes?`<br><span class="muted small">${esc(d.notes)}</span>`:''}</td><td>${esc(dp.name)}</td><td>${qLabel(d)}</td><td>${esc(d.window||'—')}</td><td>${km(dp.id,r.id)} km</td><td>${left(d.expiresAt)}</td><td>${r.status==='approved'?`<button class="btn cat sm" data-act="claim" data-id="${d.id}">Claim</button>`:'<span class="small muted">Verified homes only</span>'}</td></tr>`}).join('')}</tbody></table></div>
    <p class="muted small" id="tsearch-none" hidden style="margin-top:10px">No ${label} match your search. Try another word.</p>`
    :`<div class="empty">No ${label.toLowerCase()} available right now. Check back soon.</div>`;
  const gate=`<div class="card"><h3>Donor profile needed</h3><div class="notice warn">Posting needs a verified donor profile. Individuals can register in one step in the Provider panel.</div><div class="row" style="margin-top:12px"><button class="btn" data-act="role" data-r="provider">Open Provider panel</button></div></div>`;
  return`<div class="catpage" style="--cat:${m.color}">
    <div class="cathero"><div class="ico">${m.ico}</div><div><h2>${esc(m.label)}</h2><p>${esc(m.blurb)}</p></div></div>
    ${tabs('cat',[['browse','Available now',feed.length||''],['donate','Donate '+m.label.toLowerCase()]])}
    ${t==='donate'?(ok?`<div class="card">${catDonateForm(c)}</div>`:gate):list}
  </div>`;
}

function renderByproducts(){
  const p=by(S.providers,S.cur.provider), ok=p.status==='approved';
  return`<div class="head"><h2>By-products</h2>${acctSelect('provider',S.providers,'Signed in as')}</div>
  <div class="catpage" style="--cat:#2f7d6d">
    <div class="cathero"><div class="ico">♻️</div><div><h2>Sell by-products</h2><p>Spoiled food goes to farmers for vermicompost. Used cooking oil goes to an oil refinery. You are paid a low, fixed price per unit.</p></div></div>
    <div class="card" style="margin-bottom:16px"><h3>How it works</h3><p class="small muted">1. Choose what you are sending. 2. Enter the quantity and how you want to be paid. 3. The pickup is arranged and you are paid after collection.</p></div>
    <div class="card">${byprodSection(p,ok)}</div>
  </div>`;
}

function renderBottom(){
  const items=[['home',null,'🏠','Home','var(--brand)'],['cat','food','🍲','Food',CATS.food.color],['cat','books','📚','Books',CATS.books.color],['cat','clothes','👕','Clothes',CATS.clothes.color],['byp',null,'♻️','Sell','#2f7d6d']];
  $('#bnav').innerHTML=items.map(([act,c,ico,l,col])=>{
    const on=act==='home'?ui.role==='home':act==='byp'?ui.role==='byproducts':(ui.role==='cat'&&ui.cat===c);
    const attrs=act==='home'?'data-act="role" data-r="home"':act==='byp'?'data-act="byp"':`data-act="cat" data-c="${c}"`;
    return`<button ${attrs} aria-current="${on}" style="--c:${col}"><span class="bi">${ico}</span>${l}</button>`;
  }).join('');
}

const PAY_METHODS=['UPI','Bank transfer (NEFT/IMPS)','Cash on pickup'];
const UPI_APPS=[['gpay','Google Pay'],['phonepe','PhonePe'],['paytm','Paytm'],['any','Other UPI app']];
const UPI_SCHEMES={gpay:'tez://upi/pay',phonepe:'phonepe://pay',paytm:'paytmmp://pay',any:'upi://pay'};
const BYPROD={
  vermi:{title:'Spoiled food for vermicompost',ico:'🌱',unit:'kg',rate:2,price:'₹2 per kg',ph:'e.g. 18',desc:'Spoiled or unsold food goes to farmers who make vermicompost. Farmers buy it at a low price per kg, so it stays out of the bin.',confirm:'spoiled or unsold food only, with no plastic or metal'},
  oil:{title:'Used cooking oil',ico:'🛢️',unit:'litre',rate:12,price:'₹12 per litre',ph:'e.g. 10',desc:'Heavily used frying oil is collected from your kitchen and sold to an oil refinery at a low price per litre.',confirm:'used cooking oil only, in sealed containers'}
};
function byprodSection(p,ok){
  const hist=S.byproducts.filter(b=>b.pid===p.id).sort((a,b)=>b.at-a.at);
  const card=k=>{const b=BYPROD[k];return`<div class="card"><div class="row between"><h3 style="margin:0">${b.ico} ${esc(b.title)}</h3><span class="pill info">${esc(b.price)}</span></div>
    <p class="muted small" style="margin:8px 0 12px">${esc(b.desc)}</p>
    ${ok?`<form data-form="byprod" class="fields"><input type="hidden" name="kind" value="${k}">
      <div><label for="bp-qty-${k}">Quantity (${b.unit})</label><input type="number" id="bp-qty-${k}" name="qty" min="1" required placeholder="${b.ph}"></div>
      <div><label for="bp-pay-${k}">Payment method</label><select id="bp-pay-${k}" name="pay" style="width:100%">${PAY_METHODS.map(m=>`<option>${esc(m)}</option>`).join('')}</select></div>
      <div class="full"><label for="bp-det-${k}">UPI ID, or bank account number and IFSC</label><input type="text" id="bp-det-${k}" name="payDetail" required placeholder="name@upi or account no. / IFSC"></div>
      <div class="full"><label for="bp-win-${k}">Pickup window</label><input type="text" id="bp-win-${k}" name="window" placeholder="Weekdays, 9 am to 12 pm"></div>
      <div class="full" data-upi-only><label>Pay with your UPI app</label><div class="row" style="gap:8px">${UPI_APPS.map(([a,l])=>`<button type="button" class="btn sm" data-act="upiapp" data-k="${k}" data-app="${a}">${l}</button>`).join('')}</div><p class="muted small" style="margin-top:6px">Opens the app with the amount and UPI ID filled in. Enter the quantity and UPI ID first.</p></div>
      <div class="full"><label class="check"><input type="checkbox" name="agree" required> I confirm this is ${esc(b.confirm)}.</label></div>
      <div class="full"><button class="btn primary" type="submit">Request pickup</button></div></form>`
    :`<div class="notice warn">Verified donors can request this pickup.</div>`}</div>`};
  return`<h3 style="margin:0 0 10px">Sell by-products</h3><div class="grid g2" style="align-items:start">${card('vermi')}${card('oil')}</div>
  <div class="card" style="margin:14px 0"><h3>By-product payments</h3>${hist.length?`<div class="tbl"><table><thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Amount</th><th>Paid via</th><th>Status</th></tr></thead><tbody>${hist.map(b=>`<tr><td>${esc(BYPROD[b.kind].title)}</td><td class="num">${b.qty} ${BYPROD[b.kind].unit}</td><td class="num">₹${b.amount}</td><td>${esc(b.pay)}</td><td><span class="pill info">${esc(b.status)}</span></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">No by-product pickups yet.</div>`}</div>`;
}

/* ---------- home ---------- */
function renderHome(){
  return`<section class="hero"><h1>Give what you no longer need. Clothes, books and food reach the people who need them.</h1>
  <p>Multibridge connects households, businesses and donors with orphanages, old age homes and families in need. Clothes come first, then used books, then surplus food. Spoiled food and used cooking oil can also be sold through the Sell panel, so nothing goes to waste.</p></section>
  <div class="grid g4" style="margin:22px 0">
    <div class="stat"><b>${meals()}</b><span>meals delivered (sample)</span></div>
    <div class="stat"><b>${S.donations.filter(d=>['posted','claimed','assigned','pickedup'].includes(stOf(d))).length}</b><span>donations active now</span></div>
    <div class="stat"><b>${compostKg()} kg</b><span>sent for composting</span></div>
    <div class="stat"><b>${S.providers.filter(p=>p.status==='approved').length+S.receivers.filter(r=>r.status==='approved').length+S.volunteers.filter(v=>v.status==='approved').length}</b><span>verified partners</span></div>
  </div>
  <h3 style="margin-bottom:10px">Open a panel</h3>
  <div class="grid g4">
    <button class="rolecard" data-act="role" data-r="provider"><h3>Provider</h3><span>Restaurants, hotels and canteens post surplus food and request compost pickups.</span><em>Open panel</em></button>
    <button class="rolecard" data-act="byprod"><h3>Sell by-products</h3><span>Spoiled food to farmers for vermicompost, and used cooking oil to a refinery. Pay by UPI, bank or cash.</span><em>Open section</em></button>
    <button class="rolecard" data-act="role" data-r="receiver"><h3>Receiver</h3><span>Orphanages and old age homes see nearby food and claim what they can serve.</span><em>Open panel</em></button>
    <button class="rolecard" data-act="role" data-r="volunteer"><h3>Volunteer</h3><span>Accept a pickup prioritized by your neighborhood zone, confirm codes, and deliver.</span><em>Open panel</em></button>
    <button class="rolecard" data-act="role" data-r="admin"><h3>Admin</h3><span>Verify providers, volunteers and receivers, inspect volunteer priority, and keep donations moving.</span><em>Open panel</em></button>
  </div>
  <h3 style="margin:28px 0 10px">How one donation moves</h3>
  <ol class="flow"><li>Posted</li><li>Claimed</li><li>Driver assigned</li><li>Picked up</li><li>Delivered</li><li>Confirmed</li></ol>
  <h3 style="margin:28px 0 10px">Who gets verified, and how</h3>
  <div class="grid g3">
    <div class="card"><h3>Restaurants, hotels, canteens</h3><p class="muted">An FSSAI certificate is checked first. Then an independent quality inspection must pass before the first donation can be posted.</p></div>
    <div class="card"><h3>Volunteers</h3><p class="muted">Full name, date of birth, driving licence and general neighborhood zone are checked. Volunteers must be 18 or over with a valid licence.</p></div>
    <div class="card"><h3>Orphanages and old age homes</h3><p class="muted">Onboarded manually by the Multibridge team after registration papers and a site visit.</p></div>
  </div>
  <p class="foot">This is a clickable prototype. Everything lives in this page, so the admin panel really does control who can donate and deliver in the other panels. Try approving Hotel Lakeview as admin, then post a donation as that provider. For the urgent flow, open the Provider panel to see an alert from Shanti Old Age Home, or check <b>Forecast & Data</b> to inspect the 60-day dataset and retrain the demand model.</p>`;
}

/* ---------- provider ---------- */
function renderProvider(){
  if(ui.reg.provider)return provReg();
  const p=by(S.providers,S.cur.provider);
  const ok=p.status==='approved';
  const mine=S.donations.filter(d=>d.pid===p.id).sort((a,b)=>b.at-a.at);
  const act=mine.filter(d=>['posted','claimed','assigned','pickedup','delivered'].includes(stOf(d)));
  const t=ui.tab.provider;
  let body='';
  if(!ok)body+=provGate(p);
  if(t==='donations'){
    body+=`<div class="grid g2" style="align-items:start"><div class="card"><h3>Post a donation</h3>${ok?`
      <form data-form="post" class="fields">
        <div class="full"><label for="f-cat">What are you donating?</label><select id="f-cat" name="cat" style="width:100%"><option value="food" ${ui.postCat==='food'?'selected':''}>Cooked food</option><option value="books" ${ui.postCat==='books'?'selected':''}>Used books</option><option value="clothes" ${ui.postCat==='clothes'?'selected':''}>Used clothes</option></select></div>
        <div class="full"><label for="f-item">Item</label><input type="text" id="f-item" name="item" required placeholder="e.g. Veg pulao and raita, or Children's storybooks"></div>
        <div><label for="f-qty" id="f-qty-lbl">${ui.postCat==='food'?'Servings':'Number of items'}</label><input type="number" id="f-qty" name="qty" min="1" max="1000" required placeholder="30"></div>
        <div data-food-only ${ui.postCat!=='food'?'hidden':''}><label for="f-diet">Type</label><select id="f-diet" name="diet" style="width:100%"><option>Veg</option><option>Non-veg</option></select></div>
        <div data-goods-only ${ui.postCat==='food'?'hidden':''}><label for="f-cond">Condition</label><select id="f-cond" name="cond" style="width:100%"><option value="New">New</option><option value="LikeNew">Like new</option><option value="Good" selected>Good</option><option value="Worn">Worn but usable</option></select></div>
        <div data-food-only ${ui.postCat!=='food'?'hidden':''}><label for="f-safe">Safe to eat for</label><select id="f-safe" name="hours" style="width:100%"><option value="1">1 hour</option><option value="2">2 hours</option><option value="3" selected>3 hours</option><option value="4">4 hours</option></select></div>
        <div><label for="f-win">Pickup window</label><input type="text" id="f-win" name="window" placeholder="Before 8:30 pm"></div>
        <div class="full"><label for="f-notes">Handling and notes</label><input type="text" id="f-notes" name="notes" placeholder="Contains nuts, or Keep covered, or Tied by age group"></div>
        <div class="full" data-food-only ${ui.postCat!=='food'?'hidden':''}><label class="check"><input type="checkbox" name="hot"> This food was cooked today, is stored hot (above 60°C) or chilled, and is safe to eat until the time above.</label></div>
        <div class="full"><button class="btn primary" type="submit">Post donation</button></div>
      </form>`:`<p class="muted">Posting opens once your restaurant is verified.</p>`}</div>
      <div class="card"><h3>Active donations</h3>${act.length?`<div class="stack">${act.map(d=>provDon(d)).join('')}</div>`:`<div class="empty">Nothing active. Post surplus food and nearby homes will see it straight away.</div>`}</div></div>`;
  }else if(t==='compost'){
    const cs=S.compost.filter(c=>c.pid===p.id).sort((a,b)=>b.at-a.at);
    body+=`<div class="grid g2" style="align-items:start"><div class="card"><h3>Request a compost pickup</h3>${ok?`
      <form data-form="compost" class="fields">
        <div class="full"><label for="c-desc">What is being collected</label><input type="text" id="c-desc" name="desc" required placeholder="Vegetable peelings, spoilt rice"></div>
        <div><label for="c-kg">Approx. weight (kg)</label><input type="number" id="c-kg" name="kg" min="1" max="500" required></div>
        <div class="full"><button class="btn primary" type="submit">Request pickup</button></div>
      </form>`:`<p class="muted">Available once your restaurant is verified.</p>`}</div>
      <div class="card"><h3>Compost requests</h3>${cs.length?`<div class="stack">${cs.map(c=>`<div class="item"><div class="row between"><b>${esc(c.desc)}</b>${pill(c.status)}</div><span class="muted small">${c.kg} kg · requested ${fmtTime(c.at)}${c.composter?' · taken to '+esc(by(S.composters,c.composter).name):''}</span>${c.status==='assigned'?`<span class="small">Give the driver this code: <span class="otp">${c.pickupOtp}</span></span>`:''}${c.status==='requested'?`<span class="small muted">Your pickup code is <span class="otp">${c.pickupOtp}</span> (show it to the driver)</span>`:''}</div>`).join('')}</div>`:`<div class="empty">No compost requests yet.</div>`}</div></div>`;
  }else if(t==='history'){
    body+=mine.length?`<div class="tbl"><table><thead><tr><th>Dish</th><th class="num">Servings</th><th>Posted</th><th>Receiver</th><th>Status</th></tr></thead><tbody>${mine.map(d=>`<tr><td>${esc(d.item)}</td><td class="num">${d.qty}</td><td>${fmtDate(d.at)}</td><td>${d.rid?esc(by(S.receivers,d.rid).name):'—'}</td><td>${pill(stOf(d))}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">No donations yet.</div>`;
  }else if(t==='impact'){
    body+=`<div class="grid g4"><div class="stat"><b>${meals(p.id)}</b><span>meals donated</span></div><div class="stat"><b>${mine.filter(d=>d.status==='confirmed').length}</b><span>donations completed</span></div><div class="stat"><b>${compostKg(p.id)} kg</b><span>composted</span></div><div class="stat"><b>${new Set(mine.filter(d=>d.rid).map(d=>d.rid)).size}</b><span>homes helped</span></div><div class="stat"><b>${goodsGiven(p.id)}</b><span>books and clothes given</span></div></div>`;
  }else{
    body+=`<div class="card"><h3>Verification</h3>${stepper(p)}${provFacts(p)}</div><div class="card" style="margin-top:14px"><h3>Urgent requests</h3><label class="check"><input type="checkbox" data-act="optin" ${p.urgentOptIn!==false?'checked':''}> Alert me when a nearby home urgently needs food</label><p class="muted small" style="margin-top:6px">Alerts only come from verified homes within range. Turn this off any time.</p></div>`;
  }
  return`<div class="head"><h2>Provider panel</h2>${acctSelect('provider',S.providers,'Signed in as')}</div>
  ${urgBanner(p)}${tabs('provider',[['donations','Donations'],['compost','Compost'],['history','History'],['impact','Impact'],['profile','Profile']])}${body}`;
}
function provFacts(p){
  return`<dl class="facts"><dt>Business</dt><dd>${esc(p.name)} (${esc(p.type)})</dd><dt>Area</dt><dd>${esc(p.area)}</dd><dt>Contact</dt><dd>${esc(p.contact)}, ${esc(p.phone)}</dd><dt>Contact Aadhaar</dt><dd class="mono">${esc(p.aadhaar||'XXXX-XXXX-XXXX [Aadhaar Redacted]')}</dd>${p.fssai?`<dt>FSSAI licence</dt><dd class="mono">${esc(p.fssai)}</dd><dt>Valid until</dt><dd>${fmtDate(p.fssaiExpiry)}</dd>`:`<dt>Donor type</dt><dd>Individual or household, no FSSAI needed</dd>`}${p.inspection?`<dt>Inspection</dt><dd>${esc(p.inspection.inspector)}, ${fmtDate(p.inspection.date)}${p.inspection.result?' · '+(p.inspection.result==='pass'?'Passed':'Failed'):''}</dd>`:''}</dl>`;
}
function provGate(p){
  const msg={
    fssai_review:'Step 1 of 2: the Multibridge team is checking your FSSAI certificate.',
    inspection_pending:'Your FSSAI certificate is verified. The team is booking the independent quality inspection.',
    inspection_scheduled:'Your independent quality inspection is booked for '+(p.inspection?fmtDate(p.inspection.date):'')+' with '+(p.inspection?esc(p.inspection.inspector):'')+'.',
    rejected:'Your registration was not approved. Reason: '+esc(p.reason||'Not given')+'.',
    suspended:'This account is suspended. Contact the Multibridge team.'
  }[p.status];
  return`<div class="card" style="margin-bottom:14px"><h3>You can post food once verified</h3>${stepper(p)}<div class="notice ${p.status==='rejected'||p.status==='suspended'?'bad':'warn'}">${msg}</div></div>`;
}
function provDon(d){
  const s=stOf(d),r=d.rid?by(S.receivers,d.rid):null,v=d.vid?by(S.volunteers,d.vid):null;
  const topRank=rankVolunteersForTask(d,false)[0];
  return`<div class="item"><div class="row between"><b>${esc(d.item)}${d.urgentId?' <span class="pill bad">Urgent</span>':''}</b>${pill(s)}</div>
  <span class="muted small">${qLabel(d)}${s==='posted'?' · '+left(d.expiresAt):''}${r?' · claimed by '+esc(r.name):''}${v?' · driver '+esc(v.name)+' ('+esc(v.zone)+')':''}</span>
  ${s==='claimed'&&topRank?`<span class="small muted">Top prioritized driver nearby: <b>${esc(topRank.volunteer.name)}</b> (${esc(topRank.volunteer.zone)}, ${topRank.distKm} km · match ${topRank.score}/100)</span>`:''}
  ${s==='assigned'?`<span class="small">Give the driver this pickup code: <span class="otp">${d.pickupOtp}</span></span>`:''}
  ${s==='posted'?`<div class="act"><button class="btn sm danger" data-act="withdraw" data-id="${d.id}">Withdraw</button></div>`:''}</div>`;
}
function provReg(){
  return`<div class="head"><h2>Register as a donor</h2><button class="btn" data-act="regCancel" data-role="provider">Back</button></div>
  <div class="card"><form data-form="regProvider" class="fields">
    <div class="full notice info">Restaurants, hotels and canteens: submit your FSSAI certificate and contact person's Aadhaar details. An independent inspector then checks food quality before you can post food. Individuals and households: choose "Individual or household" and add your Aadhaar details. You can post used books and clothes straight away.</div>
    <div><label for="g-name">Business name</label><input type="text" id="g-name" name="name" required></div>
    <div><label for="g-type">Type</label><select id="g-type" name="type" style="width:100%"><option>Restaurant</option><option>Hotel</option><option>College canteen</option><option>Banquet hall</option><option>Caterer</option><option value="Household">Individual or household</option></select></div>
    <div><label for="g-area">General neighborhood / area</label><select id="g-area" name="area" style="width:100%">${ZONE_KEYS.map(z=>`<option value="${z}">${esc(ZONES[z].label)}</option>`).join('')}</select></div>
    <div><label for="g-contact">Contact person</label><input type="text" id="g-contact" name="contact" required></div>
    <div><label for="g-phone">Phone</label><input type="tel" id="g-phone" name="phone" required></div>
    <div><label for="g-aadhaar">Contact person Aadhaar (12 digits)</label><input type="text" id="g-aadhaar" name="aadhaar" inputmode="numeric" maxlength="14" placeholder="XXXX-XXXX-XXXX" required></div>
    <div><label for="g-fssai">FSSAI licence number (14 digits, restaurants only)</label><input type="text" id="g-fssai" name="fssai" inputmode="numeric" maxlength="14"></div>
    <div><label for="g-exp">Licence valid until (restaurants only)</label><input type="date" id="g-exp" name="expiry"></div>
    <div class="full"><label for="g-file">FSSAI certificate & Aadhaar proof (PDF or photo)</label><input type="file" id="g-file" name="file" accept=".pdf,image/*"></div>
    <div class="full"><button class="btn primary" type="submit">Submit for verification</button></div>
  </form></div>`;
}

/* ---------- urgent requests ---------- */
function prog(u){const f=uFilled(u),pc=Math.min(100,f/u.qty*100);return`<div class="prog"><div><i style="width:${pc}%"></i></div><span>${f} of ${u.qty} servings covered</span></div>`}
function urgBanner(p){
  if(p.status!=='approved')return'';
  return uForProv(p).map(u=>{
    const r=by(S.receivers,u.rid),rem=u.qty-uFilled(u),vegOnly=u.diet==='Veg only';
    return`<div class="card urgent" style="margin-bottom:14px"><div class="row between"><b class="urg-tag">URGENT FOOD REQUEST</b><span class="pill warn">Needed by ${fmtTime(u.neededBy)} · ${left(u.neededBy)}</span></div>
    <h3 style="margin:8px 0 4px">${esc(r.name)} needs ${u.qty} servings</h3>
    <p class="muted small" style="margin-bottom:10px">${km(p.id,r.id)} km from you · ${esc(u.diet)}${u.note?' · '+esc(u.note):''}</p>${prog(u)}
    <form data-form="pledge" class="fields" style="margin-top:12px"><input type="hidden" name="uid" value="${u.id}">
      <div class="full"><label for="pl-i-${u.id}">What can you give</label><input type="text" id="pl-i-${u.id}" name="item" required placeholder="Leftover rice and dal from lunch service"></div>
      <div><label for="pl-q-${u.id}">Servings (up to ${rem})</label><input type="number" id="pl-q-${u.id}" name="qty" min="1" max="${rem}" required></div>
      <div><label for="pl-h-${u.id}">Safe to eat for</label><select id="pl-h-${u.id}" name="hours" style="width:100%"><option value="1">1 hour</option><option value="2" selected>2 hours</option><option value="3">3 hours</option></select></div>
      ${vegOnly?`<input type="hidden" name="diet" value="Veg">`:`<div><label for="pl-d-${u.id}">Type</label><select id="pl-d-${u.id}" name="diet" style="width:100%"><option>Veg</option><option>Non-veg</option></select></div>`}
      <div class="full"><label class="check"><input type="checkbox" name="safe" required> This food was cooked today and is stored hot (above 60°C) or chilled.</label></div>
      <div class="full row"><button class="btn primary" type="submit">Pledge food</button><button class="btn" type="button" data-act="decline" data-id="${u.id}">Can't help this time</button></div>
    </form></div>`}).join('');
}
function urgCard(u,mode){
  const r=by(S.receivers,u.rid),st=uSt(u),w=uWave(u),open=st==='u_open',n=uTargets(u).length;
  const el=(Date.now()-u.at)/60000,next=Math.max(1,Math.ceil((Math.floor(el/WAVE_MIN)+1)*WAVE_MIN-el));
  return`<div class="card ${open?'urgent':''}"><div class="row between"><h3 style="margin:0">${mode==='admin'?esc(r.name)+': ':''}${u.qty} servings${open?' by '+fmtTime(u.neededBy):''}</h3>${pill(st)}</div>
  <p class="muted small" style="margin:6px 0 10px">${esc(u.diet)}${u.note?' · '+esc(u.note):''} · asked ${fmtTime(u.at)}</p>${prog(u)}
  ${open?`<p class="small" style="margin-top:10px">Sent to <b>${n}</b> verified kitchen${n===1?'':'s'} within ${uRadius(u)} km (wave ${w} of 3).${w<3?' Radius widens in about '+next+' min.':''}</p>`:''}
  ${u.pledges.length?`<div class="stack" style="margin-top:10px;gap:6px">${u.pledges.map(pl=>{const d=by(S.donations,pl.did);return`<div class="small row between"><span><b>${esc(by(S.providers,pl.pid).name)}</b> pledged ${pl.qty} servings</span>${d?pill(d.status):''}</div>`}).join('')}</div>`:(open?`<p class="muted small" style="margin-top:6px">No pledges yet.</p>`:'')}
  ${open?`<div class="act">${mode==='admin'?`<button class="btn sm" data-act="urgWiden" data-id="${u.id}" ${w>=3?'disabled':''}>Widen radius now</button>`:''}<button class="btn sm danger" data-act="urgCancel" data-id="${u.id}">${mode==='admin'?'Close request':'Cancel request'}</button></div>`:''}</div>`;
}
function rcvUrgent(r){
  const mine=S.urgent.filter(u=>u.rid===r.id).sort((a,b)=>b.at-a.at);
  const act=mine.find(u=>uSt(u)==='u_open'),used=uQuota(r.id);
  let h='';
  if(act)h+=urgCard(act,'rcv');
  else h+=`<div class="card"><h3>Ask nearby kitchens for food now</h3><p class="muted small" style="margin-bottom:12px">Verified kitchens within range get an alert and can pledge food in one tap. Use this only for a real shortfall.</p>
  <form data-form="urgent" class="fields">
    <div><label for="u-qty">Servings needed</label><input type="number" id="u-qty" name="qty" min="1" max="500" required value="${r.headcount}"></div>
    <div><label for="u-by">Needed within</label><select id="u-by" name="hours" style="width:100%"><option value="1">1 hour</option><option value="2" selected>2 hours</option><option value="3">3 hours</option><option value="4">4 hours</option></select></div>
    <div><label for="u-diet">Food type</label><select id="u-diet" name="diet" style="width:100%"><option>Veg only</option><option>Any</option></select></div>
    <div><label for="u-note">Reason (kitchens will see this)</label><input type="text" id="u-note" name="note" maxlength="80" placeholder="Tonight's donation fell through"></div>
    <div class="full row"><button class="btn primary" type="submit" ${used>=U_MAX?'disabled':''}>Send urgent request</button><span class="muted small">${used} of ${U_MAX} urgent requests used this week</span></div>
  </form></div>`;
  const past=mine.filter(u=>u!==act);
  if(past.length)h+=`<h3 style="margin:22px 0 10px">Earlier requests</h3><div class="card"><div class="stack">${past.map(u=>`<div class="item"><div class="row between"><span>${u.qty} servings · ${fmtDate(u.at)}</span>${pill(uSt(u))}</div><span class="muted small">${uFilled(u)} servings pledged</span></div>`).join('')}</div></div>`;
  return h;
}
function adminUrgent(){
  const L=[...S.urgent].sort((a,b)=>b.at-a.at);
  return`<div class="notice info" style="margin-bottom:14px">Rules: verified receivers only, ${U_MAX} requests per receiver per week, one open request at a time. Alerts go to verified, opted-in kitchens within ${WAVES[0]} km, then ${WAVES[1]} km, then ${WAVES[2]} km, widening every ${WAVE_MIN} minutes while the need is unmet.</div>`+(L.length?`<div class="grid g2">${L.map(u=>urgCard(u,'admin')).join('')}</div>`:`<div class="empty">No urgent requests yet.</div>`);
}

/* ---------- receiver ---------- */
function renderReceiver(){
  const r=by(S.receivers,S.cur.receiver);
  const t=ui.tab.receiver, ok=r.status==='approved';
  let body='';
  if(!ok)body=`<div class="card"><h3>Your registration</h3><div class="notice warn">Receivers are onboarded by the Multibridge team. We need a site visit and your registration papers before you can claim food. The team will contact ${esc(r.contact)} on ${esc(r.phone)}.</div></div>`;
  else if(t==='feed'){
    const feed=S.donations.filter(d=>stOf(d)==='posted'&&by(S.providers,d.pid).status==='approved'&&(ui.catFilter==='ALL'||(d.cat||'food')===ui.catFilter)).sort((a,b)=>a.expiresAt-b.expiresAt);
    body=`<div class="row" style="margin-bottom:12px"><label for="rc-cat" style="margin:0">Show</label><select id="rc-cat" data-catfilter style="width:auto">${[["ALL","All donations"],["food","Food"],["books","Books"],["clothes","Clothing"]].map(([k,l])=>`<option value="${k}" ${ui.catFilter===k?"selected":""}>${l}</option>`).join("")}</select></div><div class="notice info" style="margin-bottom:14px">Your home serves about <b>${r.headcount}</b> people. Needs on file: ${esc(r.needs)}. <button class="btn sm" data-act="tab" data-role="receiver" data-k="urgent" style="margin-left:8px">Need food urgently?</button></div>`+
    (feed.length?`<div class="grid g2">${feed.map(d=>{const p=by(S.providers,d.pid);return`<div class="card"><div class="row between"><h3 style="margin:0">${esc(d.item)}</h3><span class="pill warn">${left(d.expiresAt)}</span></div>
      <p class="muted small" style="margin:6px 0 10px">${esc(p.name)} · ${km(p.id,r.id)} km away</p>
      <div class="row small" style="margin-bottom:8px"><span class="pill neutral">${catName(d)}</span><span class="pill neutral">${qLabel(d)}</span>${isFood(d)&&d.qty>r.headcount?`<span class="pill warn">More than your headcount</span>`:''}</div>
      ${d.window?`<p class="small">${esc(d.window)}</p>`:''}${d.notes?`<p class="small muted">Note: ${esc(d.notes)}</p>`:''}
      <div class="act"><button class="btn primary" data-act="claim" data-id="${d.id}">Claim for ${esc(r.name)}</button></div></div>`}).join('')}</div>`:`<div class="empty">No donations available right now. New listings appear here as donors post them.</div>`);
  }else if(t==='urgent'){
    body=rcvUrgent(r);
  }else if(t==='incoming'){
    const inc=S.donations.filter(d=>d.rid===r.id&&['claimed','assigned','pickedup','delivered'].includes(d.status));
    body=inc.length?`<div class="stack">${inc.map(d=>{const p=by(S.providers,d.pid),v=d.vid?by(S.volunteers,d.vid):null;return`<div class="card"><div class="row between"><h3 style="margin:0">${esc(d.item)}</h3>${pill(d.status)}</div>
    <p class="muted small" style="margin:6px 0">${qLabel(d)} from ${esc(p.name)}${v?' · driver '+esc(v.name)+' ('+esc(v.zone)+')':''}${d.urgentId?' · urgent request':''}</p>
    ${d.status==='pickedup'?`<p class="small">Give the driver this delivery code when the food arrives: <span class="otp">${d.dropOtp}</span></p>`:''}
    ${d.status==='claimed'?`<p class="small muted">Waiting for a volunteer to accept the pickup.</p>`:''}
    ${d.status==='delivered'?`<div class="act"><button class="btn primary" data-act="receive" data-id="${d.id}">Food received, all good</button><button class="btn danger" data-act="receiveIssue" data-id="${d.id}">Received with a problem</button></div>`:''}</div>`}).join('')}</div>`:`<div class="empty">Nothing incoming. Claim food from the Available tab.</div>`;
  }else{
    body=`<div class="card"><h3>Profile</h3><dl class="facts"><dt>Name</dt><dd>${esc(r.name)} (${esc(r.type)})</dd><dt>Address</dt><dd>${esc(r.address)}</dd><dt>Contact</dt><dd>${esc(r.contact)}, ${esc(r.phone)}</dd><dt>Signatory Aadhaar</dt><dd class="mono">${esc(r.aadhaar||'XXXX-XXXX-XXXX [Aadhaar Redacted]')}</dd><dt>Registration no.</dt><dd class="mono">${esc(r.regNo)}</dd><dt>People served</dt><dd>${r.headcount}</dd><dt>Needs</dt><dd>${esc(r.needs)}</dd><dt>Verified</dt><dd>${r.visit?'Site visit on '+fmtDate(r.visit.date):'—'}</dd></dl><p class="muted small">To change these details, contact the Multibridge team.</p></div>`;
  }
  return`<div class="head"><h2>Receiver panel</h2>${acctSelect('receiver',S.receivers,'Signed in as')}</div>${ok?tabs('receiver',[['feed','Available food'],['incoming','Incoming'],['urgent','Urgent request'],['profile','Profile']]):''}${body}`;
}

/* ---------- volunteer ---------- */
function renderPriorityQueueBox(rankings, currentVid){
  return`<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
    <div class="row between" style="margin-bottom:6px">
      <span class="small" style="font-weight:700">Live Volunteer Priority Queue</span>
      <span class="muted small">Ranked by proximity, zone & load</span>
    </div>
    <div class="stack" style="gap:4px">
      ${rankings.map((rk,idx)=>{
        const isMe=rk.volunteer.id===currentVid;
        const rankNum=idx+1;
        return`<div class="row between small" style="padding:4px 8px;border-radius:6px;background:${isMe?'var(--brand-soft)':'var(--surface2)'}">
          <span><b>#${rankNum} ${esc(rk.volunteer.name)}</b>${isMe?' <span class="pill ok">You</span>':''} · <span class="muted">${esc(rk.volunteer.zone)} (${rk.distKm} km)</span></span>
          <span>${rk.eligible?`<span class="pill ${rankNum===1?'ok':'info'}">Score ${rk.score}</span>`:`<span class="pill neutral">${rk.volunteer.status!=='approved'?'Unverified':'Offline'}</span>`}</span>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function renderVolunteer(){
  if(ui.reg.volunteer)return volReg();
  const v=by(S.volunteers,S.cur.volunteer), ok=v.status==='approved', t=ui.tab.volunteer;
  let body='';
  if(!ok){
    const m={pending:'The Multibridge team is checking your name, date of birth, driving licence and neighborhood zone.',rejected:'Your registration was not approved. Reason: '+esc(v.reason||'Not given')+'.',suspended:'This account is suspended.'}[v.status];
    body=`<div class="card"><h3>You can accept deliveries once verified</h3><div class="notice ${v.status==='pending'?'warn':'bad'}">${m}</div></div>`;
  }else if(t==='tasks'){
    const mineD=S.donations.filter(d=>d.vid===v.id&&['assigned','pickedup'].includes(d.status));
    const mineC=S.compost.filter(c=>c.vid===v.id&&['assigned','pickedup'].includes(c.status));
    const openD=S.donations.filter(d=>d.status==='claimed'&&d.expiresAt>Date.now()).sort((a,b)=>(b.urgentId?1:0)-(a.urgentId?1:0));
    const openC=S.compost.filter(c=>c.status==='requested');
    body=`<div class="row between" style="margin-bottom:16px">
      <label class="check"><input type="checkbox" data-act="avail" ${v.available?'checked':''}> I am available for deliveries</label>
      <span class="pill neutral">Base zone: ${esc(v.zone)} (${v.radiusKm||6} km radius)</span>
    </div>
    <div class="notice info" style="margin-bottom:16px">Open requests rank volunteers automatically by proximity to the pickup kitchen, general zone match, vehicle capacity, and active workload. Pickup and delivery codes are shown on the provider's and receiver's screens.</div>
    <h3 style="margin-bottom:10px">My active tasks</h3>${(mineD.length+mineC.length)?`<div class="grid g2">${mineD.map(d=>volActiveD(d)).join('')}${mineC.map(c=>volActiveC(c)).join('')}</div>`:`<div class="empty">No active tasks. Accept one below.</div>`}
    <h3 style="margin:24px 0 10px">Open tasks (Geo-Prioritized)</h3>${!v.available?`<div class="empty">Turn on availability to see open tasks.</div>`:(openD.length+openC.length)?`<div class="grid g2">${openD.map(d=>{
      const p=by(S.providers,d.pid),r=by(S.receivers,d.rid);
      const ranks=rankVolunteersForTask(d,false);
      const myRankIdx=ranks.findIndex(x=>x.volunteer.id===v.id);
      const myRank=ranks[myRankIdx];
      return`<div class="card">
        <div class="row between"><h3 style="margin:0">${catName(d)} delivery${d.urgentId?' <span class="pill bad">Urgent</span>':''}</h3><span class="pill warn">${left(d.expiresAt)}</span></div>
        <div class="row" style="margin:8px 0 4px">
          <span class="pill ${myRankIdx===0?'ok':'info'}">Your Priority: #${myRankIdx+1} of ${ranks.length} (Score ${myRank.score}/100)</span>
          <span class="pill neutral">${myRank.distKm} km to pickup</span>
        </div>
        <p class="small" style="margin:6px 0"><b>${esc(d.item)}</b> · ${qLabel(d)}</p>
        <p class="small muted">Pick up: ${esc(p.name)}, ${esc(p.area)}<br>Drop: ${esc(r.name)}, ${esc(r.address)}<br>Route: ${km(p.id,r.id)} km</p>
        ${renderPriorityQueueBox(ranks,v.id)}
        <div class="act"><button class="btn primary" data-act="accept" data-id="${d.id}">Accept</button></div>
      </div>`;
    }).join('')}
    ${openC.map(c=>{
      const p=by(S.providers,c.pid);
      const ranks=rankVolunteersForTask(c,true);
      const myRankIdx=ranks.findIndex(x=>x.volunteer.id===v.id);
      const myRank=ranks[myRankIdx];
      return`<div class="card">
        <div class="row between"><h3 style="margin:0">Compost run</h3><span class="pill neutral">${c.kg} kg</span></div>
        <div class="row" style="margin:8px 0 4px">
          <span class="pill ${myRankIdx===0?'ok':'info'}">Your Priority: #${myRankIdx+1} of ${ranks.length} (Score ${myRank.score}/100)</span>
          <span class="pill neutral">${myRank.distKm} km to pickup</span>
        </div>
        <p class="small" style="margin:6px 0"><b>${esc(c.desc)}</b></p>
        <p class="small muted">Pick up: ${esc(p.name)}, ${esc(p.area)}<br>Drop: a composting partner</p>
        ${renderPriorityQueueBox(ranks,v.id)}
        <div class="act"><button class="btn primary" data-act="acceptC" data-id="${c.id}">Accept</button></div>
      </div>`;
    }).join('')}</div>`:`<div class="empty">No open tasks nearby. New ones appear when a home claims food.</div>`}`;
  }else if(t==='stats'){
    const done=S.donations.filter(d=>d.vid===v.id&&['delivered','confirmed'].includes(d.status));
    const cr=S.compost.filter(c=>c.vid===v.id&&c.status==='composted');
    body=`<div class="grid g4"><div class="stat"><b>${done.length}</b><span>food deliveries</span></div><div class="stat"><b>${done.reduce((a,d)=>a+d.qty,0)}</b><span>meals carried</span></div><div class="stat"><b>${cr.length}</b><span>compost runs</span></div><div class="stat"><b>${cr.reduce((a,c)=>a+c.kg,0)} kg</b><span>waste composted</span></div></div>`;
  }else{
    body=`<div class="grid g2" style="align-items:start">
      <div class="card"><h3>Profile</h3><dl class="facts">
        <dt>Name</dt><dd>${esc(v.name)}</dd>
        <dt>Date of birth</dt><dd>${fmtDate(dateVal(v.dob))} (age ${age(v.dob)})</dd>
        <dt>Aadhaar ID</dt><dd class="mono">${esc(v.aadhaar||'XXXX-XXXX-XXXX [Aadhaar Redacted]')}</dd>
        <dt>Driving licence</dt><dd class="mono">${esc(v.dl)}</dd>
        <dt>Licence valid until</dt><dd>${fmtDate(v.dlExpiry)}</dd>
        <dt>Vehicle</dt><dd>${esc(v.vehicle)}</dd>
        <dt>General location</dt><dd>${esc(v.zone)} (${v.lat.toFixed(4)}, ${v.lng.toFixed(4)})</dd>
        <dt>Service radius</dt><dd>${v.radiusKm||6} km</dd>
        <dt>Status</dt><dd>${pill(v.status)}</dd>
      </dl></div>
      <div class="card"><h3>Update General Location & Radius</h3>
        <p class="muted small" style="margin-bottom:12px">Your general neighborhood zone and service radius determine your proximity priority when nearby kitchens request pickups.</p>
        <form data-form="volLocation" class="fields">
          <div class="full"><label for="vl-zone">General neighborhood / zone</label>
            <select id="vl-zone" name="zone" style="width:100%">
              ${ZONE_KEYS.map(z=>`<option value="${z}" ${v.zone===z?'selected':''}>${esc(ZONES[z].label)}</option>`).join('')}
            </select>
          </div>
          <div><label for="vl-rad">Preferred service radius (km)</label>
            <input type="number" id="vl-rad" name="radiusKm" min="1" max="25" value="${v.radiusKm||6}" required>
          </div>
          <div class="full"><button class="btn primary" type="submit">Save general location</button></div>
        </form>
      </div>
    </div>`;
  }
  return`<div class="head"><h2>Volunteer panel</h2>${acctSelect('volunteer',S.volunteers,'Signed in as')}</div>${ok?tabs('volunteer',[['tasks','Tasks'],['stats','My stats'],['profile','Profile']]):''}${body}`;
}
function volActiveD(d){
  const p=by(S.providers,d.pid),r=by(S.receivers,d.rid),pick=d.status==='assigned';
  return`<div class="card"><div class="row between"><h3 style="margin:0">${esc(d.item)}</h3>${pill(d.status)}</div>
  <p class="small muted" style="margin:8px 0">${pick?'Go to '+esc(p.name)+', '+esc(p.area):'Deliver to '+esc(r.name)+', '+esc(r.address)}</p>
  <label for="otp-${d.id}">${pick?'Pickup code from the provider':'Delivery code from the receiver'}</label>
  <div class="row"><input type="text" id="otp-${d.id}" inputmode="numeric" maxlength="4" style="width:110px" placeholder="4 digits"><button class="btn primary" data-act="${pick?'pickup':'drop'}" data-id="${d.id}">${pick?'Confirm pickup':'Confirm delivery'}</button></div></div>`;
}
function volActiveC(c){
  const p=by(S.providers,c.pid),pick=c.status==='assigned';
  return`<div class="card"><div class="row between"><h3 style="margin:0">Compost run</h3>${pill(c.status)}</div>
  <p class="small muted" style="margin:8px 0">${pick?'Go to '+esc(p.name)+', '+esc(p.area)+' · '+c.kg+' kg':'Take it to a composting partner'}</p>
  ${pick?`<label for="otp-${c.id}">Pickup code from the provider</label><div class="row"><input type="text" id="otp-${c.id}" inputmode="numeric" maxlength="4" style="width:110px" placeholder="4 digits"><button class="btn primary" data-act="pickupC" data-id="${c.id}">Confirm pickup</button></div>`:
  `<label for="cp-${c.id}">Composting partner</label><div class="row"><select id="cp-${c.id}">${S.composters.map(k=>`<option value="${k.id}">${esc(k.name)}</option>`).join('')}</select><button class="btn primary" data-act="dropC" data-id="${c.id}">Confirm drop-off</button></div>`}</div>`;
}
function volReg(){
  return`<div class="head"><h2>Become a volunteer</h2><button class="btn" data-act="regCancel" data-role="volunteer">Back</button></div>
  <div class="card"><form data-form="regVolunteer" class="fields">
    <div class="full notice info">We check your name, date of birth, Aadhaar ID, driving licence and general location zone. Volunteers must be 18 or over and hold a valid licence.</div>
    <div><label for="v-name">Full name (as on Aadhaar & licence)</label><input type="text" id="v-name" name="name" required></div>
    <div><label for="v-dob">Date of birth</label><input type="date" id="v-dob" name="dob" required></div>
    <div><label for="v-aadhaar">Aadhaar number (12 digits)</label><input type="text" id="v-aadhaar" name="aadhaar" inputmode="numeric" maxlength="14" placeholder="XXXX-XXXX-XXXX" required></div>
    <div><label for="v-dl">Driving licence number</label><input type="text" id="v-dl" name="dl" required placeholder="KA05 2019 0012345"></div>
    <div><label for="v-exp">Licence valid until</label><input type="date" id="v-exp" name="expiry" required></div>
    <div><label for="v-veh">Vehicle</label><select id="v-veh" name="vehicle" style="width:100%"><option>Two-wheeler</option><option>Car</option><option>Van</option></select></div>
    <div><label for="v-zone">General neighborhood / zone</label><select id="v-zone" name="zone" style="width:100%">${ZONE_KEYS.map(z=>`<option value="${z}">${esc(ZONES[z].label)}</option>`).join('')}</select></div>
    <div><label for="v-rad">Service radius (km)</label><input type="number" id="v-rad" name="radiusKm" min="1" max="25" value="6" required></div>
    <div><label for="v-file">Photo of Aadhaar & driving licence</label><input type="file" id="v-file" name="file" accept="image/*,.pdf"></div>
    <div class="full"><button class="btn primary" type="submit">Submit for verification</button></div>
  </form></div>`;
}

/* ---------- admin ---------- */
function renderAdmin(){
  const t=ui.tab.admin;
  const openIssues=S.issues.filter(i=>i.status==='open').length;
  let body='';
  if(t==='overview')body=adminOverview();
  else if(t==='verify')body=adminVerify();
  else if(t==='donations')body=adminDonations();
  else if(t==='urgent')body=adminUrgent();
  else if(t==='compost')body=adminCompost();
  else if(t==='users')body=adminUsers();
  else body=adminIssues();
  return`<div class="head"><h2>Admin panel</h2><span class="muted small">Multibridge operations</span></div>
  ${tabs('admin',[['overview','Overview'],['verify','Verification',pendingAll()||''],['donations','Donations'],['urgent','Urgent',uOpen().length||''],['compost','Compost'],['users','Users'],['issues','Issues',openIssues||'']])}${body}`;
}
function adminOverview(){
  const alerts=[];
  const pc=pendingAll();
  if(pc)alerts.push(['warn',`${pc} verification${pc>1?'s':''} waiting for review`,'verify']);
  S.providers.filter(p=>p.status==='approved'&&p.fssaiExpiry&&daysTo(p.fssaiExpiry)<=60).forEach(p=>alerts.push(['warn',`${p.name}: FSSAI licence expires in ${daysTo(p.fssaiExpiry)} days. Ask for the renewed certificate.`,'users']));
  S.volunteers.filter(v=>v.status==='approved'&&daysTo(v.dlExpiry)<=60).forEach(v=>alerts.push(['warn',`${v.name}: driving licence expires in ${daysTo(v.dlExpiry)} days.`,'users']));
  S.donations.filter(d=>stOf(d)==='posted'&&d.expiresAt-Date.now()<H).forEach(d=>alerts.push(['bad',`"${d.item}" will expire in under an hour and nobody has claimed it.`,'donations']));
  S.donations.filter(d=>d.status==='claimed'&&d.expiresAt-Date.now()<1.5*H).forEach(d=>alerts.push(['bad',`"${d.item}" is claimed but has no driver and expires soon.`,'donations']));
  const oi=S.issues.filter(i=>i.status==='open').length;
  if(oi)alerts.push(['info',`${oi} open food quality issue${oi>1?'s':''}.`,'issues']);
  uOpen().forEach(u=>alerts.push([u.pledges.length?'warn':'bad','Urgent request: '+by(S.receivers,u.rid).name+' needs '+u.qty+' servings, '+uFilled(u)+' covered.','urgent']));
  const stages=[['Available','posted'],['Needs driver','claimed'],['Driver assigned','assigned'],['In transit','pickedup'],['Delivered','delivered'],['Confirmed','confirmed']];
  const cnt=k=>S.donations.filter(d=>d.status===k&&stOf(d)!=='expired').length;
  const mx=Math.max(1,...stages.map(s=>cnt(s[1])));
  return`<div class="grid g4" style="margin-bottom:16px">
    <div class="stat"><b>${pendingAll()}</b><span>pending verifications</span></div>
    <div class="stat"><b>${S.donations.filter(d=>['posted','claimed','assigned','pickedup'].includes(stOf(d))).length}</b><span>active donations</span></div>
    <div class="stat"><b>${meals()}</b><span>meals delivered</span></div>
    <div class="stat"><b>${compostKg()} kg</b><span>composted</span></div></div>
  <div class="grid g2" style="align-items:start">
    <div class="card"><h3>Needs attention</h3>${alerts.length?`<div class="stack">${alerts.map(a=>`<div class="notice ${a[0]} row between"><span>${esc(a[1])}</span><button class="btn sm" data-act="tab" data-role="admin" data-k="${a[2]}">Open</button></div>`).join('')}</div>`:`<div class="empty">All clear.</div>`}</div>
    <div class="stack"><div class="card"><h3>Donation pipeline</h3><div class="bars">${stages.map(s=>`<div class="bar"><span>${s[0]}</span><div><i style="width:${cnt(s[1])/mx*100}%"></i></div><b class="num">${cnt(s[1])}</b></div>`).join('')}</div></div>
    <div class="card"><h3>Recent admin activity</h3>${S.log.length?`<div class="stack">${S.log.map(l=>`<div class="small"><span class="muted">${fmtTime(l.t)}</span> · ${esc(l.m)}</div>`).join('')}</div>`:`<p class="muted small">Approvals and rejections you make appear here.</p>`}</div></div></div>`;
}
function adminVerify(){
  const t=ui.vType;
  const types=[['providers','Restaurants and hotels',pendingP().length],['volunteers','Volunteers',pendingV().length],['receivers','Receivers',pendingR().length]];
  const pend={providers:x=>['fssai_review','inspection_pending','inspection_scheduled'].includes(x.status),volunteers:x=>x.status==='pending',receivers:x=>x.status==='pending_visit'}[t];
  const list=[...S[t]].sort((a,b)=>(pend(b)?1:0)-(pend(a)?1:0));
  let sel=by(S[t],ui.vSel[t])||list[0];
  const sub=x=>t==='providers'?x.type+' · '+x.area:t==='volunteers'?x.vehicle+' · '+x.zone+' · age '+age(x.dob):x.type+' · '+x.headcount+' people';
  let detail='';
  if(t==='receivers'&&ui.addRcv)detail=rcvForm();
  else if(sel)detail=t==='providers'?dProv(sel):t==='volunteers'?dVol(sel):dRcv(sel);
  else detail=`<div class="empty">Nothing here yet.</div>`;
  return`<div class="row" style="margin-bottom:14px">${types.map(([k,l,n])=>`<button class="btn ${t===k?'primary':''}" data-act="vtype" data-k="${k}">${l}${n?` <span class="pill warn" style="margin-left:4px">${n}</span>`:''}</button>`).join('')}</div>
  <div class="md"><div class="list">${t==='receivers'?`<button class="btn" style="align-items:center" data-act="addRcv">+ Add receiver manually</button>`:''}${list.map(x=>`<button data-act="vsel" data-id="${x.id}" aria-pressed="${sel&&x.id===sel.id&&!ui.addRcv}"><div class="row between"><b>${esc(x.name)}</b></div><span class="muted small">${esc(sub(x))}</span>${pill(x.status)}</button>`).join('')}</div>
  <div class="card">${detail}</div></div>`;
}
function head(x,sub){return`<div class="row between" style="align-items:flex-start;margin-bottom:12px"><div><h3 style="margin:0 0 4px">${esc(x.name)}</h3><p class="muted small">${esc(sub)}</p></div>${pill(x.status)}</div>`}
function rejectBox(id,act){
  return`<div class="stage"><label for="rs-${id}">Reason for rejecting</label><textarea id="rs-${id}" data-bind="reason-${id}" placeholder="Tell the applicant what was wrong">${esc(dr('reason-'+id))}</textarea><div class="act"><button class="btn danger" data-act="${act}" data-id="${id}">Reject</button></div></div>`;
}
function dProv(p){
  const fmt=/^\d{14}$/.test(p.fssai),valid=p.fssaiExpiry>Date.now(),d=daysTo(p.fssaiExpiry),okAadhaar=aadhaarValid(p.aadhaar);
  let h=head(p,`${p.type} · ${p.area} · ${p.contact}, ${p.phone}`)+stepper(p);
  const s1=p.status==='fssai_review';
  h+=`<div class="stage" style="border-top:0;margin-top:0"><h4>Stage 1: FSSAI certificate & Contact Aadhaar</h4>
  <dl class="facts"><dt>Contact Aadhaar</dt><dd class="mono">${esc(p.aadhaar||'XXXX-XXXX-XXXX [Aadhaar Redacted]')}</dd><dt>Licence number</dt><dd class="mono">${esc(p.fssai)}</dd><dt>Valid until</dt><dd>${fmtDate(p.fssaiExpiry)} (${valid?d+' days left':'expired'})</dd><dt>Documents</dt><dd>fssai_certificate.pdf, aadhaar_masked.pdf (uploaded)</dd></dl>
  <ul class="checks"><li class="${okAadhaar?'':'no'}">Contact person 12-digit Aadhaar verified (redacted)</li><li class="${fmt?'':'no'}">Licence number has 14 digits</li><li class="${valid?'':'no'}">Certificate has not expired</li></ul>`;
  if(s1){
    h+=`<label class="check"><input type="checkbox" data-bind="fssai-${p.id}" data-rerender ${dr('fssai-'+p.id)?'checked':''}> I checked the FSSAI licence number and contact person's Aadhaar details and they match the uploaded records.</label>
    <div class="act"><button class="btn primary" data-act="pvFssai" data-id="${p.id}" ${okAadhaar&&fmt&&valid&&dr('fssai-'+p.id)?'':'disabled'}>Verify certificate & identity</button></div>${rejectBox(p.id,'pvReject')}`;
  }else if(['inspection_pending','inspection_scheduled','approved','suspended'].includes(p.status)){
    h+=`<p class="small"><span class="pill ok">Verified</span> FSSAI certificate and contact Aadhaar confirmed by admin.</p>`;
  }
  h+=`</div>`;
  if(['inspection_pending','inspection_scheduled','approved','suspended'].includes(p.status)){
    h+=`<div class="stage"><h4>Stage 2: Independent quality inspection</h4>`;
    if(p.status==='inspection_pending'){
      h+=`<p class="muted small" style="margin-bottom:10px">Book an independent inspector. The business cannot donate until the inspection is passed.</p>
      <div class="fields"><div><label for="in-${p.id}">Inspector or agency</label><input type="text" id="in-${p.id}" data-bind="insp-${p.id}" value="${esc(dr('insp-'+p.id))}" placeholder="e.g. SafePlate Audits"></div>
      <div><label for="id-${p.id}">Inspection date</label><input type="date" id="id-${p.id}" data-bind="idate-${p.id}" value="${esc(dr('idate-'+p.id))}"></div></div>
      <div class="act"><button class="btn primary" data-act="pvSchedule" data-id="${p.id}">Book inspection</button></div>`;
    }else if(p.status==='inspection_scheduled'){
      const items=['Kitchen and prep areas are clean and pest-free','Food handlers use gloves, hairnets and handwashing stations','Hot food held above 60°C or chilled below 5°C','Raw and cooked food stored separately','Clean, food-grade containers used for donations','Cooked time and safe-until time are recorded on every batch'];
      const all=items.every((_,i)=>dr(`ins-${p.id}-${i}`));
      h+=`<p class="small" style="margin-bottom:10px">Booked: <b>${esc(p.inspection.inspector)}</b> on ${fmtDate(p.inspection.date)}. Record the inspector's findings below.</p>
      <div class="stack" style="gap:8px;margin-bottom:12px">${items.map((it,i)=>`<label class="check"><input type="checkbox" data-bind="ins-${p.id}-${i}" data-rerender ${dr(`ins-${p.id}-${i}`)?'checked':''}> ${esc(it)}</label>`).join('')}</div>
      <label for="inn-${p.id}">Inspector's notes</label><textarea id="inn-${p.id}" data-bind="inote-${p.id}">${esc(dr('inote-'+p.id))}</textarea>
      <div class="act"><button class="btn primary" data-act="pvPass" data-id="${p.id}" ${all?'':'disabled'}>Record pass and approve</button><button class="btn danger" data-act="pvFail" data-id="${p.id}">Record fail</button></div>
      <p class="muted small" style="margin-top:6px">A pass needs all six checks ticked.</p>`;
    }else{
      h+=`<p class="small"><span class="pill ok">Passed</span> ${esc(p.inspection.inspector)}, ${fmtDate(p.inspection.date)}, score ${p.inspection.score}/6. ${p.status==='approved'?'This business can post donations.':''}</p>`;
    }
    h+=`</div>`;
  }
  if(p.status==='inspection_pending'||p.status==='inspection_scheduled')h+=rejectBox(p.id,'pvReject');
  if(p.status==='rejected')h+=`<div class="stage"><div class="notice bad">Rejected: ${esc(p.reason||'')}</div><div class="act"><button class="btn" data-act="pvReopen" data-id="${p.id}">Reopen for review</button></div></div>`;
  return h;
}
function dVol(v){
  const a=age(v.dob),okA=a>=18,okL=DL_RE.test(dlClean(v.dl)),okE=v.dlExpiry>Date.now(),okAadhaar=aadhaarValid(v.aadhaar);
  let h=head(v,`${v.vehicle} · ${v.zone}`)+`<dl class="facts"><dt>Full name</dt><dd>${esc(v.name)}</dd><dt>Date of birth</dt><dd>${fmtDate(dateVal(v.dob))} (age ${a})</dd><dt>Aadhaar ID</dt><dd class="mono">${esc(v.aadhaar||'XXXX-XXXX-XXXX [Aadhaar Redacted]')}</dd><dt>Driving licence</dt><dd class="mono">${esc(v.dl)}</dd><dt>Licence valid until</dt><dd>${fmtDate(v.dlExpiry)} (${okE?daysTo(v.dlExpiry)+' days left':'expired'})</dd><dt>Vehicle</dt><dd>${esc(v.vehicle)}</dd><dt>General location</dt><dd>${esc(v.zone)} (${v.radiusKm||6} km radius)</dd><dt>Documents</dt><dd>aadhaar_masked.jpg, licence_photo.jpg (uploaded)</dd></dl>
  <ul class="checks"><li class="${okA?'':'no'}">Aged 18 or over</li><li class="${okAadhaar?'':'no'}">12-digit Aadhaar ID validated (stored redacted)</li><li class="${okL?'':'no'}">Licence number format is valid</li><li class="${okE?'':'no'}">Licence has not expired</li></ul>`;
  if(v.status==='pending'){
    h+=`<label class="check"><input type="checkbox" data-bind="vdoc-${v.id}" data-rerender ${dr('vdoc-'+v.id)?'checked':''}> The name, date of birth, Aadhaar ID and licence number match what was entered, and I verified them on the official portals.</label>
    <div class="act"><button class="btn primary" data-act="vApprove" data-id="${v.id}" ${okA&&okAadhaar&&okL&&okE&&dr('vdoc-'+v.id)?'':'disabled'}>Approve volunteer</button></div>${rejectBox(v.id,'vReject')}`;
  }else if(v.status==='rejected')h+=`<div class="notice bad">Rejected: ${esc(v.reason||'')}</div><div class="act"><button class="btn" data-act="vReopen" data-id="${v.id}">Reopen for review</button></div>`;
  else h+=`<div class="notice ok">Verified. This volunteer can accept deliveries in ${esc(v.zone)} and nearby zones.</div>`;
  return h;
}
function dRcv(r){
  const okAadhaar=aadhaarValid(r.aadhaar);
  let h=head(r,`${r.type} · ${r.address}`)+`<dl class="facts"><dt>Contact</dt><dd>${esc(r.contact)}, ${esc(r.phone)}</dd><dt>Signatory Aadhaar</dt><dd class="mono">${esc(r.aadhaar||'XXXX-XXXX-XXXX [Aadhaar Redacted]')}</dd><dt>Registration no.</dt><dd class="mono">${esc(r.regNo)}</dd><dt>People served</dt><dd>${r.headcount}</dd><dt>Needs</dt><dd>${esc(r.needs)}</dd></dl>
  <ul class="checks"><li class="${okAadhaar?'':'no'}">Authorized signatory 12-digit Aadhaar recorded (redacted)</li></ul>`;
  if(r.status==='pending_visit'){
    h+=`<div class="stage"><h4>Manual onboarding</h4><div class="fields"><div><label for="rv-d-${r.id}">Site visit date</label><input type="date" id="rv-d-${r.id}" data-bind="rvd-${r.id}" value="${esc(dr('rvd-'+r.id))}"></div>
    <div class="full"><label for="rv-n-${r.id}">Visit notes</label><textarea id="rv-n-${r.id}" data-bind="rvn-${r.id}" placeholder="Storage, serving area, headcount confirmed">${esc(dr('rvn-'+r.id))}</textarea></div></div>
    <label class="check" style="margin-top:10px"><input type="checkbox" data-bind="rdoc-${r.id}" data-rerender ${dr('rdoc-'+r.id)?'checked':''}> Registration papers and signatory Aadhaar checked and match the name and address.</label>
    <div class="act"><button class="btn primary" data-act="rApprove" data-id="${r.id}" ${okAadhaar&&dr('rdoc-'+r.id)?'':'disabled'}>Verify and activate</button></div></div>`;
  }else h+=`<div class="notice ok">Verified${r.visit?' after a site visit on '+fmtDate(r.visit.date)+'. '+esc(r.visit.note):''}</div>`;
  return h;
}
function rcvForm(){
  return`<h3 style="margin-bottom:12px">Add a receiver</h3><form data-form="addRcv" class="fields">
  <div><label for="a-name">Name</label><input type="text" id="a-name" name="name" required></div>
  <div><label for="a-type">Type</label><select id="a-type" name="type" style="width:100%"><option>Orphanage</option><option>Old age home</option><option>Shelter</option><option>Community kitchen</option></select></div>
  <div class="full"><label for="a-addr">Address</label><input type="text" id="a-addr" name="address" required></div>
  <div><label for="a-con">Contact person</label><input type="text" id="a-con" name="contact" required></div>
  <div><label for="a-ph">Phone</label><input type="tel" id="a-ph" name="phone" required></div>
  <div><label for="a-aadhaar">Signatory Aadhaar (12 digits)</label><input type="text" id="a-aadhaar" name="aadhaar" inputmode="numeric" maxlength="14" placeholder="XXXX-XXXX-XXXX" required></div>
  <div><label for="a-reg">Registration number</label><input type="text" id="a-reg" name="regNo" required></div>
  <div><label for="a-head">People served</label><input type="number" id="a-head" name="headcount" min="1" required></div>
  <div class="full"><label for="a-needs">Dietary needs</label><input type="text" id="a-needs" name="needs" placeholder="Vegetarian, soft food"></div>
  <div class="full"><label class="check"><input type="checkbox" name="visited"> Site visit already done. Activate now.</label></div>
  <div class="full row"><button class="btn primary" type="submit">Add receiver</button><button class="btn" type="button" data-act="addRcv" data-off="1">Cancel</button></div></form>`;
}
function adminDonations(){
  const L=[...S.donations].sort((a,b)=>b.at-a.at);
  const openTasks=[
    ...S.donations.filter(d=>['posted','claimed'].includes(stOf(d))).map(d=>({task:d,isCompost:false,title:d.item,provider:by(S.providers,d.pid),qtyLabel:d.qty+' servings'})),
    ...S.compost.filter(c=>c.status==='requested').map(c=>({task:c,isCompost:true,title:'Compost: '+c.desc,provider:by(S.providers,c.pid),qtyLabel:c.kg+' kg'}))
  ];

  return`<div class="tbl"><table><thead><tr><th>Dish</th><th>Provider</th><th class="num">Qty</th><th>Receiver</th><th>Driver</th><th>Status</th><th></th></tr></thead><tbody>${L.map(d=>{const s=stOf(d);return`<tr><td><b>${esc(d.item)}</b><br><span class="muted small">${s==='posted'?left(d.expiresAt):fmtDate(d.at)}</span></td><td>${esc(by(S.providers,d.pid).name)}</td><td class="num">${d.qty}</td><td>${d.rid?esc(by(S.receivers,d.rid).name):'—'}</td><td>${d.vid?esc(by(S.volunteers,d.vid).name)+' ('+esc(by(S.volunteers,d.vid).zone)+')':'—'}</td><td>${pill(s)}</td><td>${['claimed','assigned'].includes(s)?`<button class="btn sm" data-act="release" data-id="${d.id}">Release claim</button>`:''}</td></tr>`}).join('')}</tbody></table></div>
  <p class="muted small" style="margin-top:8px">Release a claim when a match stalls. The food goes back to the available list for other homes.</p>

  <h3 style="margin:26px 0 10px">Volunteer Dispatch & Priority Queue (Active Requests)</h3>
  <p class="muted small" style="margin-bottom:12px">Live priority ranking for open requests based on volunteer general location, distance to pickup kitchen, availability, vehicle match, and active workload.</p>
  ${openTasks.length?`<div class="grid g2">${openTasks.map(item=>{
    const ranks=rankVolunteersForTask(item.task,item.isCompost);
    return`<div class="card">
      <div class="row between"><h3 style="margin:0">${esc(item.title)}</h3><span class="pill info">${esc(item.provider.area)}</span></div>
      <p class="muted small" style="margin:4px 0 10px">${esc(item.provider.name)} · ${esc(item.qtyLabel)}</p>
      <div class="stack" style="gap:6px">
        ${ranks.map((rk,idx)=>`<div class="row between small" style="padding:6px 8px;border-radius:8px;background:var(--surface2)">
          <div>
            <b>#${idx+1} ${esc(rk.volunteer.name)}</b> <span class="muted">(${esc(rk.volunteer.zone)} · ${rk.distKm} km)</span><br>
            <span class="muted" style="font-size:12px">Prox ${rk.breakdown.proximity} + Zone ${rk.breakdown.zone} + Avail ${rk.breakdown.avail} + Cap ${rk.breakdown.cap}${rk.breakdown.load?` − Load ${rk.breakdown.load}`:''}</span>
          </div>
          <div class="row">
            ${rk.eligible?`<span class="pill ${idx===0?'ok':'info'}">${rk.score}/100</span>`:`<span class="pill neutral">${rk.volunteer.status!=='approved'?'Unverified':'Offline'}</span>`}
            ${!item.isCompost&&item.task.status==='claimed'&&rk.eligible?`<button class="btn sm primary" data-act="adminAssign" data-id="${item.task.id}" data-vid="${rk.volunteer.id}">Dispatch</button>`:''}
          </div>
        </div>`).join('')}
      </div>
    </div>`;
  }).join('')}</div>`:`<div class="empty">No open pickup requests awaiting dispatch right now.</div>`}`;
}
function adminCompost(){
  return`<div class="grid g2" style="align-items:start"><div><h3 style="margin-bottom:10px">Pickup requests</h3><div class="tbl"><table><thead><tr><th>From</th><th>What</th><th class="num">Kg</th><th>Status</th></tr></thead><tbody>${S.compost.map(c=>`<tr><td>${esc(by(S.providers,c.pid).name)}</td><td>${esc(c.desc)}${c.composter?`<br><span class="muted small">To ${esc(by(S.composters,c.composter).name)}</span>`:''}</td><td class="num">${c.kg}</td><td>${pill(c.status)}</td></tr>`).join('')}</tbody></table></div></div>
  <div><h3 style="margin-bottom:10px">Composting partners</h3><div class="stack">${S.composters.map(k=>`<div class="card"><b>${esc(k.name)}</b><p class="muted small">${esc(k.area)} · ${esc(k.note)}</p><p class="small" style="margin-top:6px">${S.compost.filter(c=>c.composter===k.id).reduce((a,c)=>a+c.kg,0)} kg received through Multibridge</p></div>`).join('')}</div></div></div>`;
}
function adminUsers(){
  const rows=[
    ...S.providers.map(x=>['Provider',x,x.type+' · '+x.area+(x.fssaiExpiry?', FSSAI until '+fmtDate(x.fssaiExpiry):', no FSSAI needed'),x.status==='approved'&&daysTo(x.fssaiExpiry)<=60]),
    ...S.volunteers.map(x=>['Volunteer',x,x.vehicle+' · Zone: '+x.zone+' ('+(x.radiusKm||6)+' km), licence until '+fmtDate(x.dlExpiry),x.status==='approved'&&daysTo(x.dlExpiry)<=60]),
    ...S.receivers.map(x=>['Receiver',x,x.type+' · '+x.area+', '+x.headcount+' people',false])
  ];
  return`<div class="tbl"><table><thead><tr><th>Name</th><th>Role</th><th>Details & Location</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(([role,x,det,soon])=>`<tr><td><b>${esc(x.name)}</b></td><td>${role}</td><td>${esc(det)}${soon?` <span class="pill warn">Expiring soon</span>`:''}</td><td>${pill(x.status)}</td><td>${x.status==='approved'?`<button class="btn sm danger" data-act="suspend" data-id="${x.id}">Suspend</button>`:x.status==='suspended'?`<button class="btn sm" data-act="reinstate" data-id="${x.id}">Reinstate</button>`:''}</td></tr>`).join('')}</tbody></table></div>`;
}
function adminIssues(){
  return S.issues.length?`<div class="stack">${[...S.issues].sort((a,b)=>b.at-a.at).map(i=>{const d=by(S.donations,i.did);return`<div class="card"><div class="row between"><b>${d?esc(d.item):'Donation'} from ${d?esc(by(S.providers,d.pid).name):''}</b>${i.status==='open'?'<span class="pill warn">Open</span>':'<span class="pill ok">Resolved</span>'}</div><p style="margin:6px 0">${esc(i.text)}</p><p class="muted small">Reported by ${esc(i.by)} on ${fmtDate(i.at)}</p>${i.status==='open'?`<div class="act"><button class="btn sm primary" data-act="resolve" data-id="${i.id}">Mark resolved</button></div>`:''}</div>`}).join('')}</div>`:`<div class="empty">No issues reported.</div>`;
}

/* ---------- forecast & 60-day dataset ---------- */
function renderForecast(){
  const f=S.forecast;
  const t=ui.tab.forecast;
  const totalServings=S.dataset.reduce((a,r)=>a+r.servings,0);

  let body='';
  if(t==='predictions'){
    const top12=f.predictions.slice(0,12);
    const maxPred=Math.max(1,...top12.map(p=>p.predictedServings));
    body=`<div class="grid g2" style="align-items:start;margin-bottom:16px">
      <div class="card">
        <h3>7-Day Predicted Surplus Windows (Top 12)</h3>
        <p class="muted small" style="margin-bottom:12px">Expected meal requests generated by the Ridge-regularized gradient descent model.</p>
        <div class="bars">
          ${top12.map(p=>`<div class="bar wide">
            <span><b>${esc(p.dowName)}</b> ${p.window.startsWith('Lunch')?'Lunch':'Dinner'} · ${esc(p.restaurant.split(' ')[0])}</span>
            <div><i style="width:${(p.predictedServings/maxPred)*100}%"></i></div>
            <b class="num">${p.predictedServings} srv</b>
          </div>`).join('')}
        </div>
      </div>
      <div class="card">
        <h3>Learned Model Feature Weights</h3>
        <p class="muted small" style="margin-bottom:12px">Trained over ${f.epochs} epochs (lr = ${f.lr}, Ridge λ = ${f.lambda}) on ${S.dataset.length} historical records.</p>
        <div class="tbl"><table><thead><tr><th>Feature</th><th class="num">Weight (w)</th></tr></thead><tbody>
          ${f.featureNames.map((fn,i)=>`<tr><td>${esc(fn)}</td><td class="num mono">${f.weights[i]>=0?'+':''}${f.weights[i]}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
    </div>

    <h3 style="margin:20px 0 10px">Upcoming 7-Day Order Forecast & Volunteer Pre-Positioning</h3>
    <div class="tbl"><table><thead><tr><th>Date</th><th>Restaurant</th><th>Zone</th><th>Peak Window</th><th class="num">Predicted Servings</th><th>Confidence</th><th>Recommended Volunteer Dispatch</th></tr></thead><tbody>
      ${f.predictions.slice(0,20).map(p=>`<tr>
        <td><b>${p.date}</b> (${esc(p.dowName)})</td>
        <td>${esc(p.restaurant)}</td>
        <td>${esc(p.area)}</td>
        <td>${esc(p.window)}</td>
        <td class="num"><b>${p.predictedServings}</b></td>
        <td><span class="pill ${p.confidence>=85?'ok':'info'}">${p.confidence}%</span></td>
        <td class="small">${esc(p.topVolunteer)}</td>
      </tr>`).join('')}
    </tbody></table></div>`;
  }else{
    const filtered=S.dataset.filter(r=>{
      if(ui.dsFilter.restaurant!=='ALL'&&r.pid!==ui.dsFilter.restaurant)return false;
      if(ui.dsFilter.window!=='ALL'&&r.window!==ui.dsFilter.window)return false;
      if(ui.dsFilter.risk!=='ALL'&&r.spoilageRisk!==ui.dsFilter.risk)return false;
      return true;
    });
    body=`<div class="card" style="margin-bottom:16px">
      <div class="row between">
        <div class="row">
          <div><label for="df-rest">Restaurant</label><select id="df-rest" data-dsfilter="restaurant">
            <option value="ALL">All restaurants</option>
            ${S.providers.map(p=>`<option value="${p.id}" ${ui.dsFilter.restaurant===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}
          </select></div>
          <div><label for="df-win">Peak window</label><select id="df-win" data-dsfilter="window">
            <option value="ALL">All windows</option>
            <option value="Lunch (12–3 PM)" ${ui.dsFilter.window==='Lunch (12–3 PM)'?'selected':''}>Lunch (12–3 PM)</option>
            <option value="Dinner (7–10 PM)" ${ui.dsFilter.window==='Dinner (7–10 PM)'?'selected':''}>Dinner (7–10 PM)</option>
          </select></div>
          <div><label for="df-risk">Spoilage risk</label><select id="df-risk" data-dsfilter="risk">
            <option value="ALL">All risk levels</option>
            <option value="High" ${ui.dsFilter.risk==='High'?'selected':''}>High</option>
            <option value="Medium" ${ui.dsFilter.risk==='Medium'?'selected':''}>Medium</option>
            <option value="Low" ${ui.dsFilter.risk==='Low'?'selected':''}>Low</option>
          </select></div>
        </div>
        <span class="muted small">Showing ${Math.min(40,filtered.length)} of ${filtered.length} matching records (${S.dataset.length} total over 60 days)</span>
      </div>
    </div>
    <div class="tbl"><table><thead><tr><th>Date</th><th>Day</th><th>Restaurant</th><th>Zone</th><th>Window</th><th>Dish Category</th><th class="num">Servings</th><th>Event / Weather</th><th>Spoilage Risk</th></tr></thead><tbody>
      ${filtered.slice(0,40).map(r=>`<tr>
        <td class="mono">${r.date}</td>
        <td>${esc(r.dowName)}</td>
        <td><b>${esc(r.restaurant)}</b></td>
        <td>${esc(r.area)}</td>
        <td>${esc(r.window)}</td>
        <td>${esc(r.dish)}</td>
        <td class="num"><b>${r.servings}</b></td>
        <td class="small muted">${esc(r.eventLabel)} (${r.eventFactor}×)</td>
        <td><span class="pill ${r.spoilageRisk==='High'?'bad':r.spoilageRisk==='Medium'?'warn':'ok'}">${r.spoilageRisk}</span></td>
      </tr>`).join('')}
    </tbody></table></div>`;
  }

  return`<div class="head">
    <h2>Demand Forecast & 60-Day Dataset</h2>
    <div class="row">
      <button class="btn" data-act="openCode">Inspect Training Algorithm</button>
      <button class="btn" data-act="retrainModel">Train / Retrain Model</button>
      <button class="btn primary" data-act="downloadCsv">Download 60-Day Dataset (.csv)</button>
    </div>
  </div>
  <div class="grid g4" style="margin-bottom:18px">
    <div class="stat"><b>${S.dataset.length}</b><span>60-day historical requests</span></div>
    <div class="stat"><b>${totalServings.toLocaleString('en-IN')}</b><span>historical servings logged</span></div>
    <div class="stat"><b>${f.r2}</b><span>model fit (R² score)</span></div>
    <div class="stat"><b>±${f.rmse}</b><span>prediction RMSE (servings)</span></div>
  </div>
  ${tabs('forecast',[['predictions','7-Day Order Forecasts'],['dataset','60-Day Dataset Explorer']])}${body}`;
}

function renderModal(){
  const host=$('#modalHost');
  if(!ui.codeModal){host.innerHTML='';return}
  host.innerHTML=`<div class="modal-back" data-act="closeCode">
    <div class="modal" onclick="event.stopPropagation()">
      <div class="row between" style="margin-bottom:12px">
        <h3 style="margin:0">Forecast Training Algorithm (Ridge Regression via Gradient Descent)</h3>
        <button class="btn sm" data-act="closeCode">Close</button>
      </div>
      <p class="muted small" style="margin-bottom:12px">This algorithm runs directly in your browser on the 60-day synthesized restaurant dataset. It extracts cyclical day-of-week harmonics, meal window indicators, kitchen capacity, weather/event multipliers, and rolling 7-day demand to minimize L2-penalized squared error.</p>
      <pre class="codebox">${esc(TRAINING_CODE_SOURCE)}</pre>
      <div class="act" style="margin-top:14px">
        <button class="btn primary" data-act="retrainModel">Run Training Now (${S.forecast.epochs} Epochs)</button>
        <button class="btn" data-act="downloadCsv">Download Dataset (.csv)</button>
      </div>
    </div>
  </div>`;
}

/* ---------- render ---------- */
function render(){
  const s=getSession();
  $('#login').hidden=!!s;
  if(!s){document.body.removeAttribute('data-role');return}
  document.body.dataset.role=s.role;
  if(!ROLE_PAGES[s.role].includes(ui.role)) ui.role=s.role;
  const y=window.scrollY;
  renderTop();
  $('#app').innerHTML={
    home:renderHome,
    provider:renderProvider,
    receiver:renderReceiver,
    volunteer:renderVolunteer,
    admin:renderAdmin,
    forecast:renderForecast,
    cat:renderCategory,
    byproducts:renderByproducts
  }[ui.role]();
  renderBottom();
  renderModal();
  window.scrollTo(0,y);
}

/* ---------- actions ---------- */
const A={
  upiapp:e=>{const k=e.k,b=BYPROD[k];const q=+(document.getElementById('bp-qty-'+k)||{}).value;const pa=((document.getElementById('bp-det-'+k)||{}).value||'').trim();
    if(!(q>0)){toast('Enter the quantity first.',1);return false}
    if(!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(pa)){toast('Enter a valid UPI ID, for example name@upi.',1);return false}
    const amt=(q*b.rate).toFixed(2), payee=by(S.providers,S.cur.provider).name, app=(UPI_APPS.find(x=>x[0]===e.app)||[])[1]||'UPI app';
    const link=(UPI_SCHEMES[e.app]||'upi://pay')+'?pa='+encodeURIComponent(pa)+'&pn='+encodeURIComponent(payee)+'&am='+amt+'&cu=INR&tn='+encodeURIComponent('Multibridge '+b.title);
    toast('Opening '+app+' for ₹'+amt+'…');
    window.location.href=link;return false},  byp:()=>{ui.role='byproducts'},
  byprod:()=>{ui.role='byproducts'},
  cat:e=>{ui.cat=e.c;ui.role='cat';ui.tab.cat='browse'},
  postcat:e=>{ui.postCat=e.c;ui.role='provider';ui.tab.provider='donations';ui.reg.provider=false},
  role:e=>{ui.role=e.r;window.scrollTo(0,0)},
  tab:e=>{if(e.role==='admin'||ui.role===e.role){ui.role=e.role;ui.tab[e.role]=e.k}},
  vtype:e=>{ui.vType=e.k;ui.addRcv=false},
  vsel:e=>{ui.vSel[ui.vType]=e.id;ui.addRcv=false},
  addRcv:e=>{ui.addRcv=e.off?false:true},
  regCancel:e=>{ui.reg[e.role]=false},
  /* forecast & dataset */
  openCode:()=>{ui.codeModal=true},
  closeCode:()=>{ui.codeModal=false},
  retrainModel:()=>{
    synthesize60DayDataset(Math.floor(100000+Math.random()*900000));
    trainDemandForecast();
    log('Retrained 60-day demand forecast model (R² = '+S.forecast.r2+')');
    toast(`Model trained on ${S.dataset.length} records (R² = ${S.forecast.r2}, RMSE = ±${S.forecast.rmse} servings).`);
  },
  downloadCsv:()=>{downloadDatasetCSV();return false},
  /* provider verification */
  pvFssai:e=>{const p=by(S.providers,e.id);p.status='inspection_pending';log('Verified FSSAI certificate for '+p.name);toast('FSSAI certificate verified. Next: book the inspection.')},
  pvSchedule:e=>{const p=by(S.providers,e.id),n=(dr('insp-'+e.id)||'').trim(),d=dr('idate-'+e.id);
    if(!n||!d){toast('Enter the inspector and the inspection date.',1);return false}
    p.inspection={inspector:n,date:dateVal(d)};p.status='inspection_scheduled';log('Booked inspection for '+p.name+' with '+n);toast('Inspection booked.')},
  pvPass:e=>{const p=by(S.providers,e.id);p.inspection.result='pass';p.inspection.score=6;p.inspection.notes=dr('inote-'+e.id)||'';p.status='approved';log('Approved '+p.name+' to donate after a passed inspection');toast(p.name+' is now verified and can post food.')},
  pvFail:e=>{const p=by(S.providers,e.id),n=(dr('inote-'+e.id)||'').trim();
    if(!n){toast('Add the inspector\'s notes to record a fail.',1);return false}
    p.inspection.result='fail';p.status='rejected';p.rejectedAt=2;p.reason='Failed quality inspection: '+n;log(p.name+' failed the quality inspection');toast('Inspection failed. Provider notified.')},
  pvReject:e=>{const p=by(S.providers,e.id),n=(dr('reason-'+e.id)||'').trim();
    if(!n){toast('Write a reason first.',1);return false}
    p.rejectedAt=p.status==='fssai_review'?1:2;p.status='rejected';p.reason=n;log('Rejected '+p.name);toast('Registration rejected.')},
  pvReopen:e=>{const p=by(S.providers,e.id);p.status='fssai_review';p.reason='';p.inspection=null;toast('Reopened for review.')},
  /* volunteers */
  vApprove:e=>{const v=by(S.volunteers,e.id);v.status='approved';log('Approved volunteer '+v.name+' ('+v.zone+')');toast(v.name+' can now accept deliveries.')},
  vReject:e=>{const v=by(S.volunteers,e.id),n=(dr('reason-'+e.id)||'').trim();
    if(!n){toast('Write a reason first.',1);return false}
    v.status='rejected';v.reason=n;log('Rejected volunteer '+v.name);toast('Volunteer rejected.')},
  vReopen:e=>{by(S.volunteers,e.id).status='pending'},
  adminAssign:e=>{
    const d=by(S.donations,e.id),v=by(S.volunteers,e.vid);
    if(!d||!v)return false;
    d.status='assigned';d.vid=v.id;
    log('Dispatched '+v.name+' ('+v.zone+') to '+d.item);
    toast(`Dispatched ${v.name} (${v.zone}) to pick up ${d.item}.`);
  },
  /* receivers */
  rApprove:e=>{const r=by(S.receivers,e.id),d=dr('rvd-'+e.id),n=(dr('rvn-'+e.id)||'').trim();
    if(!d||!n){toast('Add the site visit date and notes.',1);return false}
    r.status='approved';r.visit={date:dateVal(d),note:n};log('Activated receiver '+r.name);toast(r.name+' is verified and can claim food.')},
  suspend:e=>{const x=findUser(e.id);x.status='suspended';log('Suspended '+x.name);toast(x.name+' suspended.')},
  reinstate:e=>{const x=findUser(e.id);x.status='approved';log('Reinstated '+x.name);toast(x.name+' reinstated.')},
  release:e=>{const d=by(S.donations,e.id);d.status='posted';d.rid=null;d.vid=null;log('Released the claim on '+d.item);toast('Back on the available list.')},
  resolve:e=>{by(S.issues,e.id).status='resolved';toast('Issue resolved.')},
  urgCancel:e=>{const u=by(S.urgent,e.id);u.status='cancelled';log('Urgent request from '+by(S.receivers,u.rid).name+' closed');toast('Urgent request closed.')},
  urgWiden:e=>{const u=by(S.urgent,e.id);if(uWave(u)>=3){toast('Already at the widest radius.',1);return false}u.boost=(u.boost||0)+1;log('Widened urgent request for '+by(S.receivers,u.rid).name+' to '+uRadius(u)+' km');toast('Radius widened to '+uRadius(u)+' km.')},
  decline:e=>{const u=by(S.urgent,e.id);(u.declined=u.declined||[]).push(S.cur.provider)},
  /* provider */
  withdraw:e=>{S.donations=S.donations.filter(d=>d.id!==e.id);toast('Donation withdrawn.')},
  /* receiver */
  claim:e=>{const d=by(S.donations,e.id);if(stOf(d)!=='posted'){toast('This listing is no longer available.',1);return}d.status='claimed';d.rid=S.cur.receiver;ui.tab.receiver='incoming';toast('Claimed. Nearby volunteers have been prioritized for pickup.')},
  receive:e=>{by(S.donations,e.id).status='confirmed';toast('Thanks for confirming.')},
  receiveIssue:e=>{const d=by(S.donations,e.id);d.status='confirmed';S.issues.unshift({id:nid('i'),did:d.id,text:'Reported a problem on receipt.',by:by(S.receivers,S.cur.receiver).name,status:'open',at:Date.now()});toast('Confirmed. The admin team has been told about the problem.')},
  /* volunteer */
  avail:e=>{const v=by(S.volunteers,S.cur.volunteer);v.available=!v.available},
  accept:e=>{const d=by(S.donations,e.id);if(d.status!=='claimed'){toast('Someone else already took this.',1);return}d.status='assigned';d.vid=S.cur.volunteer;toast('Accepted. Go to the provider for pickup.')},
  acceptC:e=>{const c=by(S.compost,e.id);c.status='assigned';c.vid=S.cur.volunteer;toast('Accepted.')},
  pickup:e=>{const d=by(S.donations,e.id),v=($('#otp-'+e.id).value||'').trim();if(v!==d.pickupOtp){toast('That code does not match. Ask the provider again.',1);return false}d.status='pickedup';toast('Pickup confirmed. Now deliver it.')},
  drop:e=>{const d=by(S.donations,e.id),v=($('#otp-'+e.id).value||'').trim();if(v!==d.dropOtp){toast('That code does not match. Ask the receiver.',1);return false}d.status='delivered';toast('Delivered. Thank you.')},
  pickupC:e=>{const c=by(S.compost,e.id),v=($('#otp-'+e.id).value||'').trim();if(v!==c.pickupOtp){toast('That code does not match.',1);return false}c.status='pickedup';toast('Pickup confirmed.')},
  dropC:e=>{const c=by(S.compost,e.id);c.composter=$('#cp-'+e.id).value;c.status='composted';toast('Drop-off recorded.')}
};
function findUser(id){return by(S.providers,id)||by(S.volunteers,id)||by(S.receivers,id)}

const F={
  byprod:f=>{const p=by(S.providers,S.cur.provider);if(p.status!=='approved'){toast('Only verified donors can sell by-products.',1);return false}
    const b=BYPROD[f.kind];if(!b){return false}
    const q=+f.qty;if(!(q>0)){toast('Enter a quantity.',1);return false}
    if(!f.payDetail||!f.payDetail.trim()){toast('Enter a UPI ID or bank details for payment.',1);return false}
    const amt=Math.round(q*b.rate);
    S.byproducts.unshift({id:nid('b'),pid:p.id,kind:f.kind,qty:q,amount:amt,pay:f.pay,payDetail:f.payDetail.trim(),window:(f.window||'').trim(),status:'Pickup requested',at:Date.now()});
    log(p.name+' requested a pickup: '+b.title);
    toast('Pickup requested. You will receive ₹'+amt+' by '+f.pay+' after pickup.')},  post:f=>{const p=by(S.providers,S.cur.provider);if(p.status!=='approved'){toast('Your restaurant is not verified yet.',1);return false}
    const goods=!!f.cat&&f.cat!=='food';
    if(!goods&&!f.hot){toast('Confirm the food is safe to eat before posting.',1);return false}
    const hrs=goods?GOODS_DAYS*24:+f.hours;
    S.donations.unshift({id:nid('d'),pid:p.id,cat:goods?f.cat:'food',cond:goods?f.cond:'',item:f.item.trim(),diet:goods?'':f.diet,qty:+f.qty,at:Date.now(),expiresAt:Date.now()+hrs*H,window:f.window.trim(),notes:f.notes.trim(),status:'posted',rid:null,vid:null,pickupOtp:otp(),dropOtp:otp()});
    toast('Posted. Nearby homes can see it now.')},
  urgent:f=>{const r=by(S.receivers,S.cur.receiver);
    if(r.status!=='approved'){toast('Only verified receivers can send urgent requests.',1);return false}
    if(S.urgent.some(u=>u.rid===r.id&&uSt(u)==='u_open')){toast('You already have an open urgent request.',1);return false}
    if(uQuota(r.id)>=U_MAX){toast('You have used all '+U_MAX+' urgent requests this week. Contact the admin team if it is critical.',1);return false}
    const u={id:nid('u'),rid:r.id,qty:+f.qty,diet:f.diet,note:f.note.trim(),at:Date.now(),neededBy:Date.now()+(+f.hours)*H,status:'open',pledges:[],boost:0,declined:[]};
    S.urgent.unshift(u);const n=uTargets(u).length;log(r.name+' sent an urgent request for '+u.qty+' servings');
    toast(n?'Sent to '+n+' nearby kitchen'+(n>1?'s':'')+'.':'No verified kitchens in range yet. The radius widens every '+WAVE_MIN+' minutes.')},
  pledge:f=>{const u=by(S.urgent,f.uid),p=by(S.providers,S.cur.provider);
    if(!u||uSt(u)!=='u_open'){toast('This request was just filled or closed.',1);return false}
    if(p.status!=='approved'){toast('Only verified kitchens can pledge.',1);return false}
    const rem=u.qty-uFilled(u),q=+f.qty;
    if(!(q>=1&&q<=rem)){toast('You can pledge between 1 and '+rem+' servings.',1);return false}
    const did=nid('d');
    S.donations.unshift({id:did,pid:p.id,item:f.item.trim(),diet:f.diet||'Veg',qty:q,at:Date.now(),expiresAt:Date.now()+(+f.hours)*H,window:'Urgent pickup',notes:'Pledged for an urgent request',status:'claimed',rid:u.rid,vid:null,pickupOtp:otp(),dropOtp:otp(),urgentId:u.id});
    u.pledges.push({id:nid('pl'),pid:p.id,qty:q,did});
    log(p.name+' pledged '+q+' servings to '+by(S.receivers,u.rid).name);
    toast(uFilled(u)>=u.qty?'Thank you. The request is fully covered.':'Pledged. Nearby volunteers have been prioritized for pickup.')},
  compost:f=>{const p=by(S.providers,S.cur.provider);S.compost.unshift({id:nid('c'),pid:p.id,kg:+f.kg,desc:f.desc.trim(),at:Date.now(),status:'requested',vid:null,composter:null,pickupOtp:otp()});toast('Compost pickup requested. Nearby volunteers prioritized.')},
  volLocation:f=>{
    const v=by(S.volunteers,S.cur.volunteer);
    const z=ZONES[f.zone]||ZONES['Market Road'];
    v.zone=f.zone;
    v.lat=z.lat;
    v.lng=z.lng;
    v.radiusKm=Math.max(1,Math.min(25,+f.radiusKm||6));
    toast(`General location updated to ${v.zone} (${v.radiusKm} km radius). Priority scores recalculated.`);
  },
  regProvider:f=>{
    const hh=f.type==='Household';
    if(!/^\d{12}$/.test(aadhaarClean(f.aadhaar))){toast('Enter a valid 12-digit Aadhaar number for the contact person.',1);return false}
    if(!hh){
      if(!/^\d{14}$/.test(f.fssai.trim())){toast('An FSSAI licence number has exactly 14 digits.',1);return false}
      if(dateVal(f.expiry)<=Date.now()){toast('That licence has already expired. Upload a current certificate.',1);return false}
    }
    const z=ZONES[f.area]||ZONES['Market Road'];
    const id=nid('p');S.providers.push({id,name:f.name.trim(),type:f.type,area:f.area,lat:z.lat,lng:z.lng,contact:f.contact.trim(),phone:f.phone.trim(),aadhaar:maskAadhaar(f.aadhaar),fssai:hh?'':f.fssai.trim(),fssaiExpiry:hh?null:dateVal(f.expiry),status:hh?'approved':'fssai_review'});
    S.cur.provider=id;ui.reg.provider=false;ui.tab.provider='donations';log(f.name.trim()+(hh?' joined as a household donor':' registered and is waiting for FSSAI & Aadhaar review'));toast(hh?'Welcome. You can post used books and clothes now.':'Submitted. Aadhaar redacted on record; team will review your FSSAI certificate first.')},
  regVolunteer:f=>{
    if(age(f.dob)<18){toast('Volunteers must be 18 or over.',1);return false}
    if(!/^\d{12}$/.test(aadhaarClean(f.aadhaar))){toast('Enter a valid 12-digit Aadhaar number.',1);return false}
    if(!DL_RE.test(dlClean(f.dl))){toast('Check the licence number. It looks like KA05 2019 0012345.',1);return false}
    if(dateVal(f.expiry)<=Date.now()){toast('That licence has expired.',1);return false}
    const z=ZONES[f.zone]||ZONES['Market Road'];
    const id=nid('v');S.volunteers.push({id,name:f.name.trim(),dob:f.dob,aadhaar:maskAadhaar(f.aadhaar),dl:dlFmt(f.dl),dlExpiry:dateVal(f.expiry),vehicle:f.vehicle,zone:f.zone,lat:z.lat,lng:z.lng,radiusKm:Math.max(1,Math.min(25,+f.radiusKm||6)),status:'pending',available:false});
    S.cur.volunteer=id;ui.reg.volunteer=false;log(f.name.trim()+' applied as a volunteer ('+f.zone+')');toast('Submitted. Aadhaar stored redacted; we will check your details and general location.')},
  addRcv:f=>{
    if(!/^\d{12}$/.test(aadhaarClean(f.aadhaar))){toast('Enter a valid 12-digit Aadhaar number for the authorized signatory.',1);return false}
    const id=nid('r'),ok=!!f.visited;S.receivers.push({id,name:f.name.trim(),type:f.type,address:f.address.trim(),area:'Station Road',lat:13.0098,lng:77.5712,contact:f.contact.trim(),phone:f.phone.trim(),aadhaar:maskAadhaar(f.aadhaar),regNo:f.regNo.trim(),headcount:+f.headcount,needs:f.needs.trim()||'None given',status:ok?'approved':'pending_visit',visit:ok?{date:Date.now(),note:'Verified at onboarding.'}:null});
    ui.vSel.receivers=id;ui.addRcv=false;log('Added receiver '+f.name.trim());toast(ok?'Receiver added (Aadhaar redacted) and active.':'Receiver added (Aadhaar redacted). Record the site visit to activate.')}
};

document.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-act]');if(!el||el.tagName==='INPUT'&&el.type==='checkbox'&&el.dataset.act!=='avail')return;
  if(el.tagName==='INPUT')return;
  const r=A[el.dataset.act]&&A[el.dataset.act](el.dataset);
  if(r!==false)render();
});
document.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.name==='pay'&&el.form){el.form.querySelectorAll('[data-upi-only]').forEach(n=>n.hidden=el.value!=='UPI');return}
  if(el.name==='cat'){const g=el.value!=='food';document.querySelectorAll('[data-food-only]').forEach(n=>n.hidden=g);document.querySelectorAll('[data-goods-only]').forEach(n=>n.hidden=!g);const q=document.getElementById('f-qty-lbl');if(q)q.textContent=g?'Number of items':'Servings';return}
  if(el.dataset.catfilter!==undefined){ui.catFilter=el.value;render();return}
  if(el.dataset.act==='avail'){A.avail();render();return}
  if(el.dataset.act==='optin'){const p=by(S.providers,S.cur.provider);p.urgentOptIn=p.urgentOptIn===false;render();return}
  if(el.dataset.dsfilter){ui.dsFilter[el.dataset.dsfilter]=el.value;render();return}
  if(el.dataset.acct){const role=el.dataset.acct;
    if(el.value==='__new'){ui.reg[role]=true}else{S.cur[role]=el.value;ui.reg[role]=false}
    render();return}
  if(el.dataset.bind&&el.type==='checkbox'){ui.draft[el.dataset.bind]=el.checked;if('rerender' in el.dataset)render()}
});
document.addEventListener('input',ev=>{const el=ev.target;if(el.dataset&&el.dataset.tsearch!==undefined){const q=el.value.toLowerCase().trim();let n=0;document.querySelectorAll('[data-trow]').forEach(r=>{const show=!q||r.dataset.trow.includes(q);r.hidden=!show;if(show)n++});const e=document.getElementById('tsearch-none');if(e)e.hidden=n>0;return}if(el.dataset&&el.dataset.bind&&el.type!=='checkbox')ui.draft[el.dataset.bind]=el.value});
document.addEventListener('submit',ev=>{
  const f=ev.target.closest('form[data-form]');if(!f)return;ev.preventDefault();
  const data=Object.fromEntries(new FormData(f).entries());
  const r=F[f.dataset.form](data);if(r!==false)render();
});

/* ---- Session: set by assets/js/auth.js after Firebase sign-in ---- */
const ROLE_PAGES={provider:['provider','cat','byproducts'],receiver:['receiver']};
window.mbSession=null;
function getSession(){return window.mbSession}
function canSee(k){const s=getSession();return !!s&&ROLE_PAGES[s.role].includes(k)}
function linkAccount(role,name){
  const n=(name||'').toLowerCase();
  if(role==='provider'){
    const p=S.providers.find(x=>x.name.toLowerCase()===n);
    if(p){S.cur.provider=p.id;ui.reg.provider=false}else{ui.reg.provider=true}
  }else{
    const r=S.receivers.find(x=>x.name.toLowerCase()===n);
    if(r)S.cur.receiver=r.id;
  }
}
window.mbSignedIn=sess=>{window.mbSession=sess;linkAccount(sess.role,sess.name);ui.role=sess.role;render()};
window.mbSignedOut=()=>{window.mbSession=null;ui.role='home';ui.reg.provider=false;render()};
A.logout=()=>{if(window.mbSignOut)window.mbSignOut()};

synthesize60DayDataset();
trainDemandForecast();
render();
;
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
