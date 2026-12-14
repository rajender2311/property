/* EstatePro — seed data. One shared database for every module (sample data, not real people). */
(function(){
let s=20261208;const R=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};
const pick=a=>a[Math.floor(R()*a.length)], rint=(a,b)=>a+Math.floor(R()*(b-a+1));
const today=new Date();today.setHours(0,0,0,0);
const day=(n,h=10,m=0)=>{const d=new Date(today);d.setDate(d.getDate()+n);d.setHours(h,m,0,0);return d.getTime()};
const COLORS=['#1E56D6','#C2410C','#00874C','#BE185D','#D4201A','#0E9384','#5B3FE0','#B86E00','#334155','#7C3AED'];

const branches=[
 {id:'BR1',name:'Gurugram HQ',city:'Gurugram',address:'Golf Course Road, Sector 54',x:300,y:330},
 {id:'BR2',name:'Noida',city:'Noida',address:'Sector 62, Noida',x:640,y:200},
 {id:'BR3',name:'Faridabad',city:'Faridabad',address:'Sector 15A, Faridabad',x:560,y:430},
 {id:'BR4',name:'South Delhi',city:'New Delhi',address:'Saket District Centre',x:470,y:250}];

const ROLES=[
 {id:'super_admin',name:'Super Admin',desc:'Complete platform access'},
 {id:'admin',name:'Admin',desc:'Approvals, employees, inventory, memberships'},
 {id:'branch_manager',name:'Branch Manager',desc:'Team, lead assignment, branch inventory'},
 {id:'team_leader',name:'Team Leader',desc:'Guides a small team of consultants'},
 {id:'employee',name:'Property Consultant',desc:'Own leads, clients, properties'},
 {id:'client',name:'Client',desc:'Browse approved properties, enquire'}];

const PERM_GROUPS=[
 ['Dashboard',[['dash.view','View dashboard'],['reports.view','Reports & analytics']]],
 ['People',[['emp.view','View employees'],['emp.manage','Add / edit / deactivate employees'],['emp.approve','Approve registrations'],['roles.manage','Roles & permissions']]],
 ['Inventory',[['prop.view','View inventory'],['prop.create','Add properties'],['prop.approve','Approve / reject listings'],['prop.delete','Delete / deactivate listings'],['prop.bulk','Bulk upload'],['prop.owner','See owner contact']]],
 ['CRM',[['lead.own','Own leads'],['lead.team','Team / branch leads'],['lead.all','All leads'],['lead.assign','Assign & transfer leads'],['client.view','Clients'],['client.manage','Edit clients']]],
 ['Operations',[['cal.view','Calendar'],['loc.share','Share own location'],['loc.team','View team locations'],['att.self','Own attendance'],['att.all','Attendance dashboard'],['media.view','Media gallery'],['media.manage','Media access control']]],
 ['Business',[['mkt.view','Marketing dashboard'],['mkt.manage','Create campaigns'],['mem.view','Membership usage'],['mem.manage','Configure plans'],['settings','Admin settings'],['audit.view','Audit & login logs']]],
 ['Client portal',[['portal','Browse & save properties'],['enquire','Send enquiries']]]];
const ALL=PERM_GROUPS.flatMap(g=>g[1].map(p=>p[0]));
const without=(...x)=>ALL.filter(p=>!x.includes(p));
const perms={
 super_admin:without('portal','enquire','lead.own','lead.team','att.self','loc.share'),
 admin:without('portal','enquire','lead.own','lead.team','roles.manage','mem.manage','att.self','loc.share'),
 branch_manager:['dash.view','reports.view','emp.view','prop.view','prop.create','prop.owner','lead.own','lead.team','lead.assign','client.view','client.manage','cal.view','loc.share','loc.team','att.self','att.all','media.view','mkt.view','mem.view'],
 team_leader:['dash.view','emp.view','prop.view','prop.create','prop.owner','lead.own','lead.team','lead.assign','client.view','client.manage','cal.view','loc.share','loc.team','att.self','media.view'],
 employee:['dash.view','prop.view','prop.create','prop.owner','lead.own','client.view','client.manage','cal.view','loc.share','att.self','media.view'],
 client:['portal','enquire']};

/* ---- people: 20 employees ---- */
const ppl=[
 ['Vikram Malhotra','super_admin','BR1','Founder & Super Admin'],
 ['Neha Kapoor','admin','BR1','Operations Admin'],
 ['Rohit Bansal','branch_manager','BR1','Branch Manager'],
 ['Anjali Verma','branch_manager','BR2','Branch Manager'],
 ['Sandeep Chauhan','branch_manager','BR3','Branch Manager'],
 ['Meera Iyer','branch_manager','BR4','Branch Manager'],
 ['Karan Sethi','team_leader','BR1','Team Leader'],
 ['Pooja Nair','team_leader','BR2','Team Leader'],
 ['Arjun Rathi','team_leader','BR3','Team Leader'],
 ['Rahul Sharma','employee','BR1','Senior Property Consultant'],
 ['Priya Singh','employee','BR1','Property Consultant'],
 ['Aman Gupta','employee','BR2','Property Consultant'],
 ['Sneha Arora','employee','BR2','Senior Property Consultant'],
 ['Deepak Yadav','employee','BR3','Property Consultant'],
 ['Kavya Reddy','employee','BR3','Property Consultant'],
 ['Nikhil Joshi','employee','BR4','Property Consultant'],
 ['Ishita Bhatia','employee','BR4','Property Consultant'],
 ['Harsh Vardhan','employee','BR1','Property Consultant'],
 ['Tanvi Mehra','employee','BR2','Property Consultant'],
 ['Mohit Saini','employee','BR3','Property Consultant']];
const users=ppl.map((p,i)=>{
 const [name,role,branch,designation]=p;const id='E'+(1001+i);
 const status=i===17||i===18?'pending':i===19?'rejected':'active';
 return {id,name,role,branch,designation,status,
  email:name.toLowerCase().replace(/ /g,'.')+'@estatepro.in',
  phone:'+91 9'+String(800000000+Math.floor(R()*199999999)).slice(0,9),
  address:pick(['Sector 45, Gurugram','DLF Phase 3, Gurugram','Sector 50, Noida','Sector 21C, Faridabad','Malviya Nagar, New Delhi','Indirapuram, Ghaziabad']),
  joined:status==='active'?day(-rint(90,1100)):day(-rint(1,4)),color:COLORS[i%COLORS.length],
  idDoc:pick(['Aadhaar card (masked)','PAN card','Passport','Driving licence']),
  shareLoc:status==='active'&&!['super_admin','admin'].includes(role)&&R()>.2,
  lastActive:Date.now()-rint(2,180)*60000,
  pos:{x:0,y:0},target:rint(4,8)};
});
const BM={BR1:'E1003',BR2:'E1004',BR3:'E1005',BR4:'E1006'};
users.forEach(u=>{u.manager=['super_admin','admin'].includes(u.role)?null:u.role==='branch_manager'?'E1002':BM[u.branch];const b=branches.find(b=>b.id===u.branch);u.pos={x:b.x+rint(-90,90),y:b.y+rint(-70,70)}});
users[19].rejectReason='Identity document could not be verified';
const consultants=users.filter(u=>u.status==='active'&&['employee','team_leader'].includes(u.role)).map(u=>u.id);

/* ---- properties: 50 ---- */
const LOCS=[['Golf Course Road','Gurugram'],['Sector 65','Gurugram'],['DLF Phase 5','Gurugram'],['Sohna Road','Gurugram'],['Dwarka Expressway','Gurugram'],['Sector 150','Noida'],['Sector 128','Noida'],['Sector 62','Noida'],['Greater Noida West','Noida'],['Sector 81','Faridabad'],['Neharpar','Faridabad'],['Sector 15','Faridabad'],['Vasant Vihar','New Delhi'],['Saket','New Delhi'],['Greater Kailash II','New Delhi'],['Kundli Industrial Area','Sonipat'],['Manesar IMT','Gurugram'],['Palwal Highway','Palwal']];
const TYPES={Apartment:'Residential','Independent House':'Residential',Villa:'Residential','Builder Floor':'Residential','Office Space':'Commercial',Shop:'Commercial',Warehouse:'Industrial','Industrial Property':'Industrial','Residential Plot':'Plots / Land','Agricultural Land':'Agricultural'};
const NAMES={Apartment:['The Aralias','Ivory Heights','Sky Courts','Magnolia Residences','Crest Towers','Palm Terraces','Emerald Bay'],'Independent House':['Corner House','Garden House','Courtyard Home'],Villa:['Lakeview Villa','The Grove Villa','Amber Estate Villa','Olive Grove Villa'],'Builder Floor':['Luxury Floor','Park-facing Floor','Signature Floor'],'Office Space':['Cyber One Office','Tech Park Suite','Horizon Business Centre'],Shop:['High-street Retail','Galleria Shop','Market Front Shop'],Warehouse:['Logistics Warehouse','Grade-A Warehouse'],'Industrial Property':['Manufacturing Unit','Factory Shed'],'Residential Plot':['Corner Plot','Gated Plot','Park-facing Plot'],'Agricultural Land':['Farm Land','Orchard Land']};
const AMEN=['Clubhouse','Swimming pool','Gym','24×7 security','Power backup','Covered parking','Lift','Park view','Kids play area','Modular kitchen','Gas pipeline','Smart home','Jogging track','Rainwater harvesting','Loading dock','Fire safety','Gated community','Metro nearby'];
const OWN=['Sunil Khanna','Ritu Aggarwal','Manoj Tiwari','Lata Menon','Gaurav Jain','Sushma Rao','Prakash Goel','Hema Kohli','Ajay Dutta','Nisha Ahuja'];
const typeList=Object.keys(TYPES);
const properties=[];
for(let i=0;i<50;i++){
 const type=i<16?pick(['Apartment','Apartment','Apartment','Villa','Builder Floor','Independent House']):pick(typeList);
 const cat=TYPES[type];
 const listing=['Office Space','Shop','Warehouse'].includes(type)?pick(['Rent','Lease','Sale']):type==='Agricultural Land'||type==='Residential Plot'?'Sale':pick(['Sale','Sale','Sale','Rent']);
 let loc=pick(LOCS);if(cat==='Industrial')loc=pick([LOCS[15],LOCS[16],LOCS[17]]);if(cat==='Agricultural')loc=pick([LOCS[17],LOCS[15]]);
 const res=cat==='Residential';
 const area=res?rint(9,48)*100:cat==='Plots / Land'?rint(15,50)*10*9:cat==='Agricultural'?rint(2,12)*43560:rint(8,120)*100;
 let price;
 if(listing==='Sale'){price=res?area*rint(9000,26000):cat==='Plots / Land'?area*rint(30000,90000)/9:cat==='Agricultural'?area*rint(40,120):area*rint(9000,18000);price=Math.round(price/100000)*100000}
 else price=Math.round(area*rint(40,140)/1000)*1000;
 const beds=res&&type!=='Residential Plot'?Math.min(5,Math.max(1,Math.round(area/650))):0;
 const status=i<38?'approved':i<45?'pending':i<48?'rejected':'inactive';
 const emp=pick(consultants),created=day(-rint(status==='pending'?0:6,status==='pending'?3:200),rint(9,18));
 const p={id:'EP-'+(2401+i),title:pick(NAMES[type])+(res&&beds?' · '+beds+' BHK':''),type,category:cat,listing,price,area,
  areaUnit:cat==='Agricultural'?'sq ft':cat==='Plots / Land'?'sq ft':'sq ft',beds,baths:beds?Math.max(1,beds-(R()>.5?0:1))+ (beds>2?1:0):(cat==='Commercial'?rint(1,3):0),
  furnishing:res?pick(['Furnished','Semi-furnished','Unfurnished']):cat==='Commercial'?pick(['Furnished','Bare shell','Warm shell']):'—',
  locality:loc[0],city:loc[1],geo:'28.'+rint(3800,6400)+'° N, 77.'+rint(500,4200)+'° E',
  desc:'',amenities:[...new Set(Array.from({length:rint(4,8)},()=>pick(AMEN)))],
  owner:{name:pick(OWN),phone:'+91 98'+rint(10000000,99999999),email:'owner'+i+'@mail.in'},
  assignedTo:emp,createdBy:emp,status,availability:status==='inactive'?'Sold':i%11===3?'Booked':'Available',
  createdAt:created,images:rint(4,12),videos:rint(0,2),docs:rint(1,4),art:i,featured:status==='approved'&&R()>.75,views:rint(40,1900),
  history:[{at:created,by:emp,action:'Submitted for approval'}]};
 p.desc=`${p.title} in ${p.locality}, ${p.city}. ${res?`A ${p.furnishing.toLowerCase()} ${type.toLowerCase()} with ${beds} bedrooms, generous light and`:`A ${type.toLowerCase()} with`} ${p.amenities.slice(0,3).join(', ').toLowerCase()}. Clear title, ready for ${listing==='Sale'?'registry':'possession'}.`;
 if(status!=='pending')p.history.push({at:created+86400000*rint(1,2),by:'E1002',action:status==='rejected'?'Rejected':'Approved',note:status==='rejected'?pick(['Photos are blurred; please re-shoot in daylight','Ownership document missing']):''});
 if(status==='inactive')p.history.push({at:created+86400000*20,by:'E1002',action:'Deactivated',note:'Marked sold'});
 properties.push(p);
}
// a deliberate near-duplicate pending listing for duplicate detection demo
Object.assign(properties[44],{title:properties[3].title,locality:properties[3].locality,city:properties[3].city,type:properties[3].type,category:properties[3].category,area:properties[3].area,beds:properties[3].beds});

/* ---- leads: 30 ---- */
const STAGES=['New Lead','Contacted','Interested','Site Visit Scheduled','Site Visit Completed','Negotiation','Booking','Converted','Lost'];
const SOURCES=['Website','Mobile App','Facebook','Instagram','WhatsApp','Referral','Direct Inquiry','Google Ads'];
const LN=['Aditya Khurana','Simran Kaur','Rakesh Mittal','Divya Pillai','Varun Chopra','Neelam Saxena','Siddharth Rao','Ananya Das','Kunal Bhatt','Fatima Sheikh','Rajiv Menon','Shalini Gupta','Abhishek Tyagi','Ritika Jain','Manish Arora','Swati Kulkarni','Yash Malhotra','Nandini Bose','Pranav Kapoor','Gurpreet Gill','Tarun Batra','Megha Sinha','Vivek Anand','Payal Shah','Rohan Dhawan','Lakshmi Narayan','Imran Qureshi','Sakshi Bedi','Ashok Pandey','Jasleen Sodhi'];
const approved=properties.filter(p=>p.status==='approved');
const leads=LN.map((name,i)=>{
 const p=pick(approved),stage=STAGES[[0,0,0,1,1,1,2,2,2,3,3,3,4,4,5,5,5,6,6,7,7,7,7,8,8,0,1,2,3,5][i]];
 const created=day(-rint(1,75),rint(9,19),rint(0,59)),emp=p.assignedTo;
 const h=[{at:created,by:'system',action:'Lead created',note:'Source: '+''}];
 const L={id:'L-'+(1001+i),name,phone:'+91 9'+rint(100000000,999999999),email:name.toLowerCase().split(' ')[0]+rint(1,99)+'@gmail.com',
  propertyId:p.id,budget:p.listing==='Sale'?Math.round(p.price*(0.85+R()*.3)/100000)*100000:Math.round(p.price*1.1/1000)*1000,location:p.locality+', '+p.city,
  source:pick(SOURCES),assignedTo:emp,priority:pick(['High','Medium','Medium','Low']),stage,createdAt:created,
  nextFollowUp:['Converted','Lost'].includes(stage)?null:day(rint(-2,6),rint(10,18)),
  notes:[],calls:[],history:h,value:p.listing==='Sale'?p.price:p.price*12};
 h[0].note='Source: '+L.source;
 const idx=STAGES.indexOf(stage);
 for(let k=1;k<=Math.min(idx,7);k++)h.push({at:created+k*86400000*rint(1,3),by:emp,action:'Stage → '+STAGES[k]});
 if(stage==='Lost')h.push({at:created+5*86400000,by:emp,action:'Stage → Lost',note:'Budget mismatch'});
 if(idx>=1){L.calls.push({at:created+3600000*rint(2,20),by:emp,dur:rint(2,14)+' min',outcome:pick(['Connected','Connected','No answer','Call back later'])})}
 if(idx>=2)L.notes.push({at:created+86400000*2,by:emp,text:pick(['Prefers east-facing units on a mid floor.','Looking to close before financial year end.','Wants a home loan pre-approval first.','Has two kids; school proximity matters.','Investor; asked for rental yield numbers.'])});
 return L;
});
leads[0].assignedTo='E1010';leads[1].assignedTo='E1010';leads[3].assignedTo='E1010';leads[9].assignedTo='E1010';leads[14].assignedTo='E1010';leads[19].assignedTo='E1010';leads[2].assignedTo=null;leads[25].assignedTo=null;

/* ---- clients: 20 ---- */
const CN=['Ashwin Raghavan','Bhavna Sood','Chetan Puri','Deepa Venkat','Eshan Grover','Farah Khan','Gautam Nanda','Harleen Walia','Inder Bajaj','Jaya Mukherjee','Kabir Anand','Leena Thomas','Mukesh Garg','Naina Oberoi','Omkar Patil','Pallavi Dixit','Qasim Ali','Radhika Bhalla','Sameer Wadhwa','Trisha Banerjee'];
const clients=CN.map((name,i)=>{
 const t=pick(['Apartment','Villa','Builder Floor','Office Space','Apartment','Residential Plot']),emp=i<5?'E1010':pick(consultants);
 const min=rint(6,40)*1000000,locs=[...new Set([pick(LOCS)[0],pick(LOCS)[0]])];
 const c={id:'C-'+(501+i),name,phone:'+91 9'+rint(100000000,999999999),email:name.toLowerCase().replace(' ','.')+'@outlook.com',
  assignedTo:emp,status:pick(['Active','Active','Prospect','Prospect','Closed','Dormant']),since:day(-rint(10,400)),
  city:pick(['Gurugram','Noida','New Delhi','Faridabad']),occupation:pick(['IT professional','Business owner','Doctor','NRI investor','Banker','Architect','Chartered accountant']),
  req:{type:t,min,max:min*rint(13,20)/10,locs,beds:['Office Space','Residential Plot'].includes(t)?0:rint(2,4),purpose:pick(['Self use','Investment','Rental income'])},
  interested:[pick(approved).id,pick(approved).id],
  comms:[{at:day(-rint(1,12),rint(10,19)),ch:'WhatsApp',by:emp,text:'Shared brochure and floor plans.'},{at:day(-rint(13,30),rint(10,19)),ch:'Call',by:emp,text:'Discussed budget and preferred sectors.'},{at:day(-rint(31,60),rint(10,19)),ch:'Email',by:emp,text:'Welcome email with consultant introduction.'}],
  meetings:[{at:day(-rint(3,20),rint(11,17)),title:'Site visit',where:pick(approved).locality,status:'Completed'}],
  docs:[{name:'PAN card.pdf',size:'210 KB'},{name:'Requirement brief.pdf',size:'88 KB'}].slice(0,rint(1,2))};
 c.interested=[...new Set(c.interested)];return c;
});
leads[19].clientId='C-501';leads[20].clientId='C-503';

/* ---- events: 10 ---- */
const ET=[['Site visit','visit'],['Client meeting','meeting'],['Lead follow-up','followup'],['Team meeting','team'],['Reminder','reminder'],['Booking date','booking']];
const events=[
 [0,11,'visit','Site visit · Ivory Heights with Aditya K.','E1010','L-1001'],
 [0,16,'followup','Follow-up call · Divya Pillai','E1010','L-1004'],
 [1,10,'team','Weekly sales review','E1003',null],
 [1,15,'meeting','Client meeting · Bhavna Sood','E1010',null],
 [2,12,'visit','Site visit · Lakeview Villa','E1011',null],
 [3,11,'booking','Booking · Rakesh Mittal (token)','E1012',null],
 [-2,17,'reminder','Submit monthly report','E1010',null],
 [4,14,'followup','Follow-up · Neelam Saxena','E1013',null],
 [6,11,'meeting','Owner meeting · Sector 65 listing','E1014',null],
 [-5,12,'visit','Site visit · Sky Courts','E1010',null]].map((e,i)=>({id:'EV'+(i+1),start:day(e[0],e[1]),dur:60,type:e[2],title:e[3],owner:e[4],leadId:e[5],status:e[0]<0?'Completed':'Scheduled',where:pick(approved).locality}));

/* ---- marketing ---- */
const campaigns=[
 ['Diwali Luxury Homes','Facebook, Instagram','Active',350000,-22,8,'HNI families 30–55, Gurugram & Delhi'],
 ['Noida Expressway Launch','Instagram','Active',220000,-10,20,'Young professionals 26–40, Noida'],
 ['Commercial Spaces Q4','Facebook','Paused',150000,-30,0,'Business owners, NCR'],
 ['NRI Investor Connect','Facebook, Instagram','Completed',400000,-75,-15,'NRIs in UAE, UK, US'],
 ['Villa Weekend Open House','Instagram','Scheduled',120000,5,19,'Families 35–60, South Delhi'],
 ['Plots under ₹1 Cr','Facebook','Draft',80000,12,40,'First-time investors, Faridabad']].map((c,i)=>{
 const spent=c[2]==='Draft'||c[2]==='Scheduled'?0:Math.round(c[3]*(c[2]==='Completed'?1:.35+R()*.4));
 const reach=Math.round(spent*rint(6,11)),imp=Math.round(reach*(1.6+R())),clicks=Math.round(imp*(.012+R()*.02)),ld=Math.round(clicks*(.05+R()*.06));
 return {id:'CMP-'+(301+i),name:c[0],platforms:c[1],status:c[2],budget:c[3],spent,start:day(c[4]),end:day(c[5]),audience:c[6],properties:[approved[i].id,approved[i+5].id],reach,impressions:imp,clicks,leads:ld,revenue:ld*rint(15000,90000)};
});

/* ---- membership ---- */
const plans=[
 {id:'basic',name:'Basic',price:{monthly:2999,quarterly:8499,yearly:29999},limits:{properties:25,employees:5,leads:100,images:2,videos:1,campaigns:0},features:{dashboard:'Basic',leads:'Basic',marketing:false,whatsapp:false,analytics:false,reports:false,support:'Email'}},
 {id:'pro',name:'Professional',price:{monthly:7999,quarterly:22499,yearly:79999},limits:{properties:100,employees:25,leads:1000,images:25,videos:10,campaigns:10},features:{dashboard:'Advanced',leads:'Advanced',marketing:true,whatsapp:true,analytics:true,reports:false,support:'Chat & email'},popular:true},
 {id:'ent',name:'Enterprise',price:{monthly:19999,quarterly:56999,yearly:199999},limits:{properties:1000,employees:200,leads:10000,images:250,videos:100,campaigns:50},features:{dashboard:'Advanced',leads:'Advanced',marketing:true,whatsapp:true,analytics:true,reports:true,support:'Priority, dedicated manager'}}];
const subscription={plan:'pro',cycle:'yearly',start:day(-342),expires:day(23),payment:'Paid',autoRenew:true,usedImagesGB:17.6,usedVideosGB:7.4,
 history:[{at:day(-342),action:'Upgraded Basic → Professional (yearly)',amount:79999,status:'Paid',inv:'INV-24091'},{at:day(-707),action:'Basic (yearly) renewed',amount:29999,status:'Paid',inv:'INV-23077'},{at:day(-1072),action:'Basic (yearly) started',amount:29999,status:'Paid',inv:'INV-22013'}]};

/* ---- notifications ---- */
const N=(min,type,text,to,link)=>({id:'N'+Math.floor(R()*1e9),at:Date.now()-min*60000,type,text,to,link,read:min>600});
const notifications=[
 N(4,'lead','New lead assigned: Aditya Khurana (Website)','E1010','lead-L-1001'),
 N(12,'emp','New employee registration: Harsh Vardhan','admins','approvals'),
 N(35,'emp','New employee registration: Tanvi Mehra','admins','approvals'),
 N(48,'prop','Property submitted for approval: '+properties[38].title,'admins','property-approvals'),
 N(75,'followup','Follow-up due today: Divya Pillai','E1010','lead-L-1004'),
 N(95,'meeting','Upcoming site visit at 11:00 · Ivory Heights','E1010','calendar'),
 N(130,'mkt','Campaign "Diwali Luxury Homes" crossed 50 leads','admins','marketing'),
 N(200,'mem','Membership renews in 23 days','admins','usage'),
 N(260,'limit','Media storage at 70% of plan limit','admins','usage'),
 N(700,'prop','Approved: '+properties[2].title,'E1010','property-'+properties[2].id),
 N(900,'emp','Employee approved: Mohit Saini → rejected','admins','employees'),
 N(1500,'lead','Lead transferred to you: Varun Chopra','E1010','lead-L-1005'),
 N(2000,'visit','Site visit reminder sent to Simran Kaur','E1010','lead-L-1002'),
 N(3000,'mem','Inventory limit reached 50/100 properties','admins','usage')];

/* ---- attendance (this month, to today) ---- */
const attendance={};
users.filter(u=>u.status==='active').forEach(u=>{
 attendance[u.id]={};const d=new Date(today.getFullYear(),today.getMonth(),1);
 while(d<=today){const k=d.toISOString().slice(0,10);const wd=d.getDay();
  if(wd===0)attendance[u.id][k]={s:'W'};
  else if(d.getTime()===today.getTime())attendance[u.id][k]=R()>.25?{s:'P',in:'09:'+String(rint(5,55)).padStart(2,'0'),out:null}:{s:'-'};
  else{const r=R();attendance[u.id][k]=r<.82?{s:'P',in:'09:'+String(rint(2,58)).padStart(2,'0'),out:(18+rint(0,1))+':'+String(rint(0,59)).padStart(2,'0')}:r<.88?{s:'H',in:'10:'+rint(10,40),out:'14:'+rint(10,50)}:r<.95?{s:'L'}:{s:'A'}}
  d.setDate(d.getDate()+1)}
});

const audit=[];const logins=[
 {at:Date.now()-3600000*2,user:'E1002',ip:'103.21.xx.14',device:'Chrome · Windows',ok:true},
 {at:Date.now()-3600000*3,user:'E1010',ip:'49.36.xx.201',device:'EstatePro app · Android',ok:true},
 {at:Date.now()-3600000*5,user:'E1020',ip:'157.32.xx.9',device:'Chrome · Android',ok:false,reason:'Account rejected'},
 {at:Date.now()-3600000*9,user:'E1003',ip:'103.21.xx.14',device:'Safari · macOS',ok:true},
 {at:Date.now()-3600000*26,user:'unknown',ip:'185.220.xx.3',device:'curl',ok:false,reason:'Rate limited after 5 failed attempts'}];

const templates=[
 {id:'welcome',name:'Welcome email',subject:'Welcome to {{company}}, {{name}}',body:'Hi {{name}},\n\nYour EstatePro account is ready. Your consultant {{consultant}} will be in touch shortly.\n\nRegards,\n{{company}}'},
 {id:'emp_ok',name:'Employee approved',subject:'Your EstatePro access is approved',body:'Hi {{name}},\n\nYour registration for {{branch}} has been approved. You can now sign in.\n\n— {{company}} Admin'},
 {id:'emp_no',name:'Employee rejected',subject:'About your EstatePro registration',body:'Hi {{name}},\n\nWe could not approve your registration: {{reason}}.\n\n— {{company}} Admin'},
 {id:'prop_ok',name:'Property approved',subject:'Listing {{property_id}} is live',body:'Hi {{name}},\n\n{{property}} has been approved and is now visible to clients.'},
 {id:'lead_new',name:'Lead notification',subject:'New lead assigned: {{lead}}',body:'Hi {{name}},\n\nA new lead {{lead}} ({{source}}) has been assigned to you. First call within 30 minutes.'},
 {id:'meet',name:'Meeting reminder',subject:'Reminder: {{event}} at {{time}}',body:'Hi {{name}},\n\nThis is a reminder for {{event}} at {{time}}, {{place}}.'},
 {id:'mem_exp',name:'Membership expiry',subject:'Your plan renews in {{days}} days',body:'Your {{plan}} plan renews on {{date}}. Review usage and billing in Settings.'}];

window.SEED={branches,ROLES,PERM_GROUPS,perms,users,properties,leads,clients,events,campaigns,plans,subscription,notifications,attendance,audit,logins,templates,
 STAGES,SOURCES,TYPES,AMEN,ET,
 company:{name:'EstatePro Realty',legal:'EstatePro Realty Pvt. Ltd.',rera:'RERA-HR-GGM-2024-0117 (sample)',gst:'06ABCDE1234F1Z5 (sample)',phone:'+91 124 400 1100',email:'hello@estatepro.in',address:'Tower B, Golf Course Road, Sector 54, Gurugram'},
 settings:{watermark:true,watermarkText:'EstatePro · Confidential',twoFA:true,sessionMins:30,maxAttempts:5,ipAllow:false,locHours:'09:00–19:00',locOnlyWork:true,dupThreshold:85,idPrefix:'EP-',
  whatsapp:{number:'+91 98100 22334',connected:false,template:'Hi {{name}}, here are the details of {{property}}: {{link}}'},
  notify:{lead:{app:true,email:true,wa:true},emp:{app:true,email:true,wa:false},prop:{app:true,email:true,wa:false},followup:{app:true,email:false,wa:true},meeting:{app:true,email:true,wa:true},mem:{app:true,email:true,wa:false},mkt:{app:true,email:false,wa:false}},
  mkt:{metaConnected:false,pixel:'',defaultCpl:1200}}};
})();

/* ---- Property art (no remote images): restrained architectural elevations in neutral tones ---- */
window.propArt=function(type,seed,cls='art'){
 let s=seed*9301+49297;const R=()=>{s=(s*9301+49297)%233280;return s/233280};
 const tones=[['#EEF1F5','#E2E7EE'],['#F3F0EA','#E8E2D7'],['#EDF1EE','#E0E7E2'],['#ECEFF4','#DDE3EC']];
 const [a,b]=tones[seed%4];const id='pa'+seed+type.replace(/\W/g,'');
 const LN='#9AA5B4',ST='#FFFFFF',SH='#DCE1E8',GL='#C7D2DF',GL2='#B4C1D1';
 let g=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GL}"/><stop offset=".55" stop-color="#E4EAF1"/><stop offset="1" stop-color="${GL2}"/></linearGradient></defs><rect width="400" height="250" fill="url(#${id})"/>`;
 for(let x=-4;x<400;x+=24+R()*14){const h=22+R()*40;g+=`<rect x="${x.toFixed(1)}" y="${(200-h).toFixed(1)}" width="${(18+R()*12).toFixed(1)}" height="${h.toFixed(1)}" fill="#D3DAE3" opacity=".55"/>`}
 const glass=(x,y,w,h)=>`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#${id}g)" stroke="${LN}" stroke-width=".6"/>`;
 const win=(x,y,w,h,c,r)=>{let o='';const cw=w/c,rh=h/r;for(let i=0;i<c;i++)for(let j=0;j<r;j++)o+=glass(x+i*cw+cw*.2,y+j*rh+rh*.2,cw*.6,rh*.56);return o};
 const tree=(x,y,k=1)=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-9*k}" stroke="#8E9A8C" stroke-width="${1.4*k}"/><circle cx="${x}" cy="${y-16*k}" r="${9*k}" fill="#C9D5C5" stroke="#A9B8A5" stroke-width=".7"/>`;
 const ground=`<rect y="200" width="400" height="50" fill="#E9ECF0"/><line x1="0" y1="200" x2="400" y2="200" stroke="${LN}" stroke-width=".9"/><line x1="0" y1="226" x2="400" y2="226" stroke="#D5DAE1" stroke-width="1" stroke-dasharray="10 8"/>`;
 const box=(x,y,w,h,f=ST)=>`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${f}" stroke="${LN}" stroke-width=".9"/>`;
 const shade=(x,y,w,h)=>`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${SH}"/>`;
 let m='';
 if(type==='Apartment'||type==='Office Space'){const off=type==='Office Space',n=off?2:3;
  for(let k=0;k<n;k++){const w=off?104:68,x=(off?70:54)+k*(w+(off?48:26))+R()*6,h=off?118+R()*50:100+R()*66,y=200-h;
   m+=box(x,y,w,h)+shade(x+w*.8,y+.5,w*.2-.5,h-1);
   if(off){for(let i=0;i<6;i++)for(let j=0;j<Math.floor(h/14);j++)m+=glass(x+4+i*(w-8)/6,y+6+j*14,(w-8)/6-2,10)}
   else{m+=win(x+4,y+8,w*.76,h-22,3,Math.floor(h/18));for(let j=1;j<Math.floor(h/18);j++)m+=`<line x1="${x}" y1="${(y+8+j*(h-22)/Math.floor(h/18)).toFixed(1)}" x2="${x+w*.8}" y2="${(y+8+j*(h-22)/Math.floor(h/18)).toFixed(1)}" stroke="${LN}" stroke-width=".4"/>`}
   m+=`<rect x="${x-2}" y="${y-3}" width="${w+4}" height="3" fill="#C6CDD7" stroke="${LN}" stroke-width=".6"/>`}
  m+=tree(36,200)+tree(372,200,1.1);
 }else if(['Villa','Independent House','Builder Floor'].includes(type)){
  const f=type==='Builder Floor'?3:2,fh=36,x=92,w=216,y=200-f*fh;
  m+=box(x,y,w*.58,f*fh)+box(x+w*.58,y-16,w*.42,f*fh+16)+shade(x+w*.58,y-15.5,10,f*fh+15);
  m+=`<rect x="${x-10}" y="${y-5}" width="${w*.58+12}" height="5" fill="#C6CDD7" stroke="${LN}" stroke-width=".6"/><rect x="${x+w*.58-4}" y="${y-21}" width="${w*.42+14}" height="5" fill="#C6CDD7" stroke="${LN}" stroke-width=".6"/>`;
  for(let k=0;k<f;k++){const yy=y+k*fh;m+=win(x+6,yy+4,w*.5,fh-6,3,1)+glass(x+w*.64,yy+(k?6:-6),w*.3,fh-12)+`<line x1="${x}" y1="${yy+fh}" x2="${x+w}" y2="${yy+fh}" stroke="${LN}" stroke-width=".6"/>`;if(k>0)m+=`<line x1="${x+w*.6}" y1="${yy+fh*.62}" x2="${x+w*.98}" y2="${yy+fh*.62}" stroke="${LN}" stroke-width="1.2"/>`}
  m+=`<rect x="${x+w*.42}" y="${200-28}" width="18" height="28" fill="#D9CFC0" stroke="${LN}" stroke-width=".8"/>`+tree(58,200,1.2)+tree(344,200,1.3)+tree(372,200,.9);
 }else if(type==='Shop'){
  for(let k=0;k<4;k++){const x=28+k*88;m+=box(x,112,84,88)+`<rect x="${x}" y="112" width="84" height="14" fill="${k===1?'#C9D3E3':'#E4E8EE'}" stroke="${LN}" stroke-width=".7"/><path d="M${x} 126 h84 l-5 9 h-74z" fill="#D9DEE6" stroke="${LN}" stroke-width=".6"/>`+glass(x+7,145,70,55)+`<line x1="${x+42}" y1="145" x2="${x+42}" y2="200" stroke="${LN}" stroke-width=".8"/>`}
 }else if(['Warehouse','Industrial Property'].includes(type)){
  m+=`<path d="M44 200 V122 Q200 84 356 122 V200 Z" fill="${ST}" stroke="${LN}" stroke-width=".9"/><path d="M44 122 Q200 84 356 122" fill="none" stroke="#B7C0CC" stroke-width="3"/>`;
  for(let k=0;k<3;k++){const x=86+k*84;m+=`<rect x="${x}" y="148" width="58" height="52" fill="#E6EAF0" stroke="${LN}" stroke-width=".8"/>`+Array.from({length:7},(_,j)=>`<line x1="${x}" y1="${154+j*7}" x2="${x+58}" y2="${154+j*7}" stroke="#C3CAD4" stroke-width=".8"/>`).join('')}
  if(type==='Industrial Property')m+=box(304,62,14,62,'#EEF1F5');
 }else{const ag=type==='Agricultural Land';
  g=`<defs></defs><rect width="400" height="250" fill="${ag?'#EEF1EA':'#F2EFE9'}"/>`;
  for(let i=0;i<9;i++)m+=`<line x1="${i*50}" y1="0" x2="${i*50}" y2="250" stroke="${ag?'#DCE3D6':'#E3DDD2'}"/>`;
  for(let j=0;j<6;j++)m+=`<line x1="0" y1="${j*50}" x2="400" y2="${j*50}" stroke="${ag?'#DCE3D6':'#E3DDD2'}"/>`;
  if(ag){for(let k=0;k<6;k++)m+=`<rect x="${30+k*58}" y="40" width="50" height="170" fill="${k%2?'#DCE5D3':'#E5ECDD'}" stroke="#B6C3AB" stroke-width=".8"/>`+Array.from({length:8},(_,j)=>`<line x1="${30+k*58}" y1="${52+j*20}" x2="${80+k*58}" y2="${52+j*20}" stroke="#C7D3BC" stroke-width=".8"/>`).join('')}
  else{for(let i=0;i<4;i++)for(let j=0;j<2;j++){const hl=i===1&&j===0;m+=`<rect x="${40+i*82}" y="${50+j*82}" width="74" height="74" fill="${hl?'#E6ECF7':'#F7F5F0'}" stroke="${hl?'#5B7FC0':'#B9B2A5'}" stroke-width="${hl?1.6:.8}" stroke-dasharray="${hl?'':'5 4'}"/>`}
   m+=`<rect x="0" y="216" width="400" height="20" fill="#E3E6EB" stroke="#B9B2A5" stroke-width=".6"/>`+tree(26,36,.8)+tree(374,200,.9)}
  return `<svg class="${cls}" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}${m}</svg>`}
 return `<svg class="${cls}" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}${ground}${m}</svg>`;
};
