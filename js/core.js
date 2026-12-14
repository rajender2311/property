/* EstatePro core — state, simulated API (RBAC), router, shell, components, charts */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
const clone=o=>JSON.parse(JSON.stringify(o));
const KEY='estatepro.demo.v1';
let DB;try{DB=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){DB=null}
if(!DB||DB.v!==3){DB=clone(SEED);DB.v=3;DB.favs={};DB.enquiries=[];DB.outbox=[];DB.visits=[];DB.session=null;DB.failed=0;DB.lockUntil=0}
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}},150)};
const resetDemo=()=>{try{localStorage.removeItem(KEY)}catch(e){}location.hash='login';location.reload()};

/* ---------- formatting ---------- */
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const money=n=>n>=1e7?'₹'+(n/1e7).toFixed(n>=1e8?1:2).replace(/\.?0+$/,'')+' Cr':n>=1e5?'₹'+(n/1e5).toFixed(1).replace(/\.0$/,'')+' L':inr(n);
const priceL=p=>p.listing==='Sale'?money(p.price):money(p.price)+'<small>/mo</small>';
const priceT=p=>p.listing==='Sale'?money(p.price):money(p.price)+'/mo';
const fdate=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const fday=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const ftime=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
const fdt=t=>fday(t)+', '+ftime(t);
const rel=t=>{const d=(Date.now()-t)/60000;if(d<1)return'just now';if(d<60)return Math.round(d)+' min ago';if(d<1440)return Math.round(d/60)+' h ago';if(d<2880)return'yesterday';return fday(t)};
const ymd=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const isToday=t=>t&&sod(t)===sod(Date.now());
const uid=p=>p+Math.random().toString(36).slice(2,7).toUpperCase();
const initials=n=>n.split(' ').map(x=>x[0]).slice(0,2).join('');

/* ---------- session & permissions ---------- */
const U=id=>DB.users.find(u=>u.id===id);
const uname=id=>id==='system'?'System':(U(id)?.name||(id?'—':'Unassigned'));
const me=()=>DB.session&&(U(DB.session)||DB.clients.find(c=>c.id===DB.session&&(c.role='client')));
const role=()=>me()?.role;
const can=(...p)=>{const r=role();return !!r&&p.some(x=>(DB.perms[r]||[]).includes(x))};
const roleName=r=>DB.ROLES.find(x=>x.id===r)?.name||r;
const branchName=b=>DB.branches.find(x=>x.id===b)?.name||'—';
const av=(id,c='')=>{const u=U(id)||DB.clients.find(x=>x.id===id);if(!u)return`<span class="av ${c}" style="background:#8A92A1">—</span>`;return`<span class="av ${c}" style="background:${u.color||'#3A5A8C'}" title="${esc(u.name)}">${esc(initials(u.name))}</span>`};
DB.clients.forEach((c,i)=>{c.color=c.color||['#3A5A8C','#7A5230','#2C7A7B','#6B4FA0'][i%4]});

/* Scopes: what the (simulated) server returns for this user. Real enforcement belongs in the API. */
const scope={
 leads(){const u=me();if(can('lead.all'))return DB.leads;if(can('lead.team'))return DB.leads.filter(l=>!l.assignedTo||U(l.assignedTo)?.branch===u.branch);if(can('lead.own'))return DB.leads.filter(l=>l.assignedTo===u.id);return[]},
 props(){const u=me();if(can('prop.approve'))return DB.properties;if(can('lead.team'))return DB.properties.filter(p=>p.status==='approved'||U(p.createdBy)?.branch===u.branch);if(can('prop.view'))return DB.properties.filter(p=>p.status==='approved'||p.createdBy===u.id||p.assignedTo===u.id);return DB.properties.filter(p=>p.status==='approved')},
 clients(){const u=me();if(can('lead.all'))return DB.clients;if(can('lead.team'))return DB.clients.filter(c=>U(c.assignedTo)?.branch===u.branch);if(can('client.view'))return DB.clients.filter(c=>c.assignedTo===u.id);return[]},
 users(){const u=me();if(can('emp.manage','emp.approve'))return DB.users;if(can('emp.view'))return DB.users.filter(x=>x.branch===u.branch&&x.status==='active');return[]},
 events(){const u=me();if(can('lead.all'))return DB.events;if(can('lead.team'))return DB.events.filter(e=>U(e.owner)?.branch===u.branch);return DB.events.filter(e=>e.owner===u.id)}};
class Forbidden extends Error{}
const guard=(...p)=>{if(!can(...p)){log('security','Blocked request needing '+p.join(' or ')+' (403)');toast('Not allowed for your role (403). The server rejected this request.','bad');throw new Forbidden(p.join())}};

/* ---------- activity, notifications, outbox ---------- */
const log=(type,text,link)=>{DB.audit.unshift({at:Date.now(),by:DB.session||'system',type,text,link});if(DB.audit.length>400)DB.audit.length=400;save()};
const notify=(to,type,text,link)=>{DB.notifications.unshift({id:uid('N'),at:Date.now(),type,text,to,link,read:false});save();paintBell()};
const myNotes=()=>{const u=me();if(!u)return[];return DB.notifications.filter(n=>n.to===u.id||(n.to==='admins'&&can('emp.approve','prop.approve'))||(n.to==='branch:'+u.branch&&can('lead.team')))};
const email=(to,tpl,vars={})=>{const t=DB.templates.find(x=>x.id===tpl);const fill=s=>s.replace(/{{(\w+)}}/g,(_,k)=>vars[k]??DB.company.name);DB.outbox.unshift({at:Date.now(),to,subject:fill(t.subject),body:fill(t.body),status:'Queued (mock SMTP)'});save()};

/* ---------- toasts, modals, slide-overs ---------- */
const toast=(msg,kind='ok')=>{let w=$('.toasts');if(!w){w=document.createElement('div');w.className='toasts';w.setAttribute('role','status');w.setAttribute('aria-live','polite');document.body.append(w)}
 const t=document.createElement('div');t.className='toast '+kind;t.innerHTML=I(kind==='bad'?'alert-triangle':'check-circle-2')+`<span>${esc(msg)}</span>`;w.append(t);setTimeout(()=>{t.style.transition='opacity .3s';t.style.opacity=0;setTimeout(()=>t.remove(),300)},3600)};
let lastFocus;
const closeLayer=()=>{$$('.scrim,.modal,.drawer').forEach(e=>e.remove());lastFocus?.focus?.()};
const layer=(cls,html,onMount)=>{closeLayer();lastFocus=document.activeElement;const s=document.createElement('div');s.className='scrim';s.onclick=closeLayer;const m=document.createElement('div');m.className=cls;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.innerHTML=html;document.body.append(s,m);
 $$('[data-close]',m).forEach(b=>b.onclick=closeLayer);setTimeout(()=>($('[autofocus]',m)||$('input,select,textarea,button:not([data-close])',m))?.focus(),40);onMount&&onMount(m);return m};
const modal=(title,body,foot,onMount,wide)=>layer('modal'+(wide?' wide':''),`<div class="modal-h"><h3>${title}</h3><button class="icon-btn" data-close aria-label="Close">${I('x')}</button></div><div class="modal-b">${body}</div><div class="modal-f">${foot||''}</div>`,onMount);
const over=(title,body,foot,onMount)=>layer('drawer',`<div class="over-h"><h3>${title}</h3><button class="icon-btn" data-close aria-label="Close">${I('x')}</button></div><div class="over-b">${body}</div>${foot?`<div class="over-f">${foot}</div>`:''}`,onMount);
const confirmBox=(title,text,okLabel,danger,cb,withReason)=>modal(title,`<p class="muted" style="margin-top:0">${text}</p>${withReason?`<div class="field" id="rf"><label for="reason">${withReason} <span class="req">*</span></label><textarea class="inp" id="reason" rows="3"></textarea><span class="ferr">Please give a reason — it is sent to the person and kept in history.</span></div>`:''}`,
 `<button class="btn" data-close>Cancel</button><button class="btn ${danger?'bad solid':'pri'}" id="okb">${okLabel}</button>`,m=>{$('#okb',m).onclick=()=>{let r='';if(withReason){r=$('#reason',m).value.trim();if(!r){$('#rf',m).classList.add('has-err');return}}closeLayer();cb(r)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('.modal,.drawer'))closeLayer();$$('.npanel,.pop-menu,.sresults').forEach(x=>x.remove())}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&$('#gs')){e.preventDefault();$('#gs').focus()}});

/* ---------- UI atoms ---------- */
const STATUS={approved:'b-ok',active:'b-ok',Active:'b-ok',Available:'b-ok',Converted:'b-ok',Completed:'b-ok',Paid:'b-ok',Present:'b-ok',
 pending:'b-warn',Pending:'b-warn',Prospect:'b-info',Scheduled:'b-info',Booked:'b-gold',Booking:'b-gold',Negotiation:'b-gold',Draft:'b-plain',Paused:'b-warn',
 rejected:'b-bad',Lost:'b-bad',inactive:'b-plain',Inactive:'b-plain',Sold:'b-plain',Closed:'b-plain',Dormant:'b-plain',Cancelled:'b-bad',
 High:'b-bad',Medium:'b-warn',Low:'b-info'};
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
const badge=(s,label)=>`<span class="badge ${STATUS[s]||'b-info'}">${esc(label||cap(s==='pending'?'Pending approval':s))}</span>`;
const STAGE_C=['#64748B','#1E56D6','#5B3FE0','#C77700','#0E9384','#D9480F','#7C3AED','#00874C','#D4201A'];
const stageBadge=s=>{const i=DB.STAGES.indexOf(s);return`<span class="badge" style="background:color-mix(in srgb,${STAGE_C[i]} 14%,transparent);color:${STAGE_C[i]}">${esc(s)}</span>`};
const empty=(icon,title,text,btn='')=>`<div class="empty"><div class="ill">${I(icon,'lg')}</div><h3>${title}</h3><p class="small" style="max-width:380px;margin:0 auto 14px">${text}</p>${btn}</div>`;
const meter=(used,max,lbl)=>{const p=max?Math.min(100,used/max*100):0;return`<div class="meter ${p>=90?'bad':p>=75?'warn':''}" role="meter" aria-valuenow="${used}" aria-valuemax="${max}" aria-label="${esc(lbl||'')}"><i style="width:${p}%"></i></div>`};
const field=(id,label,input,opts={})=>`<div class="field ${opts.cls||''}" id="f-${id}"><label for="${id}">${label}${opts.req?' <span class="req">*</span>':''}</label>${input}${opts.hint?`<span class="hint">${opts.hint}</span>`:''}<span class="ferr">${opts.err||'This field is required'}</span></div>`;
const inp=(id,v='',t='text',x='')=>`<input class="inp" id="${id}" name="${id}" type="${t}" value="${esc(v)}" ${x}>`;
const sel=(id,opts,v='',x='')=>`<select class="inp" id="${id}" name="${id}" ${x}>${opts.map(o=>{const [val,l]=Array.isArray(o)?o:[o,o];return`<option value="${esc(val)}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}</select>`;
const validate=(root,ids)=>{let ok=true;ids.forEach(id=>{const el=$('#'+id,root),f=$('#f-'+id,root);const bad=!el||!String(el.value).trim()||(el.type==='email'&&!/^\S+@\S+\.\S+$/.test(el.value))||(el.dataset.min&&String(el.value).length<+el.dataset.min);f&&f.classList.toggle('has-err',bad);if(bad&&ok){el?.focus();ok=false}});return ok};
const kpi=(icon,label,val,delta,link,hero)=>`<${link?'a href="#'+link+'"':'div'} class="card kpi ${hero?'hero':''}"><span class="l">${I(icon,'sm')}${label}</span><span class="v">${val}</span>${delta?`<span class="d">${delta}</span>`:''}</${link?'a':'div'}>`;
const crumbs=c=>`<nav class="crumbs" aria-label="Breadcrumb"><a href="#dashboard">Home</a>${c.map(([l,h])=>` ${I('chevron-right','sm')} ${h?`<a href="#${h}">${esc(l)}</a>`:`<span aria-current="page">${esc(l)}</span>`}`).join('')}</nav>`;
const pageHead=(title,sub,acts='',cr=[])=>`${crumbs(cr.length?cr:[[title]])}<div class="ph"><div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div><div class="acts">${acts}</div></div>`;
const copyText=(t,msg='Copied to clipboard')=>{try{navigator.clipboard.writeText(t).then(()=>toast(msg),()=>toast('Copy blocked by the browser — select and copy manually','bad'))}catch(e){toast('Copy not available here','bad')}};

/* ---------- charts (SVG at real pixel size) ---------- */
const CH=[];const chartRO=new ResizeObserver(es=>es.forEach(e=>{const c=CH.find(x=>x.el===e.target);c&&c.draw()}));
const tipEl=()=>{let t=$('.tip');if(!t){t=document.createElement('div');t.className='tip';document.body.append(t)}return t};
const showTip=(e,h)=>{const t=tipEl();t.innerHTML=h;t.style.opacity=1;t.style.left=Math.min(e.clientX+12,innerWidth-t.offsetWidth-8)+'px';t.style.top=(e.clientY-40)+'px'};
const hideTip=()=>{const t=$('.tip');t&&(t.style.opacity=0)};
const nice=m=>{const p=10**Math.floor(Math.log10(m||1)),f=m/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p};
function chart(el,cfg){if(!el)return;const c={el,draw(){
 const W=el.clientWidth,H=el.clientHeight;if(!W)return;const narrow=W<420;
 if(cfg.type==='donut'){const tot=cfg.items.reduce((a,b)=>a+b.v,0)||1,r=Math.min(W,H)/2-6,cx=W/2,cy=H/2,ir=r*.64;let a0=-Math.PI/2,o='';
  cfg.items.forEach((it,i)=>{const a1=a0+it.v/tot*Math.PI*2,lg=a1-a0>Math.PI?1:0,p=(a,rr)=>[cx+rr*Math.cos(a),cy+rr*Math.sin(a)];const [x0,y0]=p(a0,r),[x1,y1]=p(a1,r),[x2,y2]=p(a1,ir),[x3,y3]=p(a0,ir);
   o+=`<path d="M${x0} ${y0}A${r} ${r} 0 ${lg} 1 ${x1} ${y1}L${x2} ${y2}A${ir} ${ir} 0 ${lg} 0 ${x3} ${y3}Z" fill="${it.c}" stroke="var(--surface)" stroke-width="2" data-t="${esc(it.l)}: <b>${it.v}</b> (${Math.round(it.v/tot*100)}%)"/>`;a0=a1});
  el.innerHTML=`<svg>${o}<text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="24" font-weight="800" fill="var(--ink)">${cfg.center??tot}</text><text x="${cx}" y="${cy+18}" text-anchor="middle" font-size="12" fill="var(--ink-3)">${cfg.centerLabel||'total'}</text></svg>`}
 else{const L=cfg.labels,n=L.length,pl=narrow?34:48,pr=10,pt=12,pb=28,iw=W-pl-pr,ih=H-pt-pb;
  const stacked=cfg.stacked,ser=cfg.series;let max=0;
  if(stacked)L.forEach((_,i)=>max=Math.max(max,ser.reduce((a,s)=>a+s.data[i],0)));else ser.forEach(s=>s.data.forEach(v=>max=Math.max(max,v)));
  const step=nice(max/4),top=step*4||1,y=v=>pt+ih-(v/top)*ih,fmt=cfg.fmt||(v=>v>=1e7?(v/1e7).toFixed(1)+'Cr':v>=1e5?(v/1e5).toFixed(0)+'L':v>=1000?(v/1000).toFixed(0)+'k':v);
  let o='';for(let k=0;k<=4;k++){const yy=y(step*k);o+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--line)" ${k?'stroke-dasharray="3 4"':''}/><text x="${pl-8}" y="${yy+4}" text-anchor="end" font-size="11" fill="var(--ink-3)">${fmt(step*k)}</text>`}
  const bw=iw/n,every=Math.ceil(n/(narrow?6:12));
  L.forEach((l,i)=>{if(i%every===0)o+=`<text x="${pl+bw*i+bw/2}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--ink-3)">${esc(narrow&&l.length>5?l.slice(0,3):l)}</text>`});
  if(cfg.type==='bar'){const g=stacked?1:ser.length,inner=Math.min(bw*.7,stacked?34:22*g),w=inner/g;
   L.forEach((l,i)=>{let acc=0;ser.forEach((s,j)=>{const v=s.data[i],x=pl+bw*i+(bw-inner)/2+(stacked?0:j*w),y0=stacked?y(acc+v):y(v),h=stacked?y(acc)-y(acc+v):pt+ih-y(v);acc+=v;
    o+=`<rect x="${x}" y="${y0}" width="${Math.max(w-2,2)}" height="${Math.max(h,0)}" rx="3" fill="${s.c}" data-t="${esc(l)} · ${esc(s.n)}: <b>${esc(cfg.tfmt?cfg.tfmt(v):v)}</b>"/>`})})}
  else{ser.forEach(s=>{const pts=s.data.map((v,i)=>[pl+bw*i+bw/2,y(v)]);const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
    if(s.area)o+=`<path d="${d}L${pts[n-1][0]} ${pt+ih}L${pts[0][0]} ${pt+ih}Z" fill="${s.c}" opacity=".09"/>`;
    o+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" ${s.dash?'stroke-dasharray="5 5"':''}/>`;
    pts.forEach((p,i)=>o+=`<circle cx="${p[0]}" cy="${p[1]}" r="${narrow?3:4}" fill="var(--surface)" stroke="${s.c}" stroke-width="2" data-t="${esc(L[i])} · ${esc(s.n)}: <b>${esc(cfg.tfmt?cfg.tfmt(s.data[i]):s.data[i])}</b>"/>`)})}
  el.innerHTML=`<svg role="img" aria-label="${esc(cfg.aria||'chart')}">${o}</svg>`}
 $$('[data-t]',el).forEach(n=>{n.addEventListener('mousemove',e=>showTip(e,n.dataset.t));n.addEventListener('mouseleave',hideTip)})}};
 CH.push(c);chartRO.observe(el);c.draw();
 if(cfg.legend!==false){const lg=document.createElement('div');lg.className='legend';lg.innerHTML=(cfg.type==='donut'?cfg.items.map(i=>[i.l,i.c,i.v]):cfg.series.map(s=>[s.n,s.c])).map(x=>`<span><i style="background:${x[1]}"></i>${esc(x[0])}${x[2]!=null?' · '+x[2]:''}</span>`).join('');el.after(lg)}}
const clearCharts=()=>{CH.forEach(c=>chartRO.unobserve(c.el));CH.length=0};
const PAL=['#1E56D6','#00A05A','#FFB400','#5B3FE0','#E6261F','#0E9384','#F97316','#94A3B8'];
const months=(n=12)=>{const out=[],d=new Date();d.setDate(1);for(let i=n-1;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1);out.push(x)}return out};

/* ---------- router ---------- */
const R={};// name -> {title, perm, render(param)->html, mount(param)}
const route=(name,def)=>R[name]=def;
const go=h=>{if(location.hash.slice(1)===h)render();else location.hash=h};
function resolve(){const h=decodeURIComponent(location.hash.slice(1));if(R[h])return[h,null];
 for(const p of['property-edit','property','lead','client'])if(h.startsWith(p+'-'))return[p,h.slice(p.length+1)];return[null,null]}
let curRoute='';
function render(){
 hideTip();closeLayer();clearCharts();$$('.npanel,.pop-menu,.sresults').forEach(x=>x.remove());
 const [name,param]=resolve();const pub=['login','forgot','register'];
 if(!me()){if(!pub.includes(name)){location.replace('#login');return}document.body.innerHTML=R[name].render();R[name].mount?.();document.title=R[name].title+' · EstatePro';return}
 if(pub.includes(name)||!name){location.replace('#dashboard');return}
 const def=R[name];
 if(!$('.shell'))shell();
 paintNav(name);paintBell();paintLocPill();
 const pg=$('#page');
 if(def.perm&&!can(...def.perm)){pg.innerHTML=denied(def.title);document.title='Access denied · EstatePro';return}
 let html;try{html=def.render(param)}catch(e){if(e instanceof Forbidden){pg.innerHTML=denied(def.title);return}throw e}
 if(curRoute!==name){pg.innerHTML=skeleton();curRoute=name;requestAnimationFrame(()=>setTimeout(()=>{pg.innerHTML=html;def.mount?.(param);pg.focus({preventScroll:true})},140))}
 else{pg.innerHTML=html;def.mount?.(param)}
 document.title=(typeof def.title==='function'?def.title(param):def.title)+' · EstatePro';
 scrollTo(0,0);$('.side')?.classList.remove('open');
}
const skeleton=()=>`<div class="skel" style="height:14px;width:160px;margin-bottom:14px"></div><div class="skel" style="height:34px;width:280px;margin-bottom:24px"></div><div class="grid g4">${'<div class="skel" style="height:104px"></div>'.repeat(4)}</div><div class="grid g-main mt"><div class="skel" style="height:320px"></div><div class="skel" style="height:320px"></div></div>`;
const denied=t=>`<div class="denied"><div class="ill">${I('lock','lg')}</div><h2 class="display" style="font-size:28px">You don't have access to ${esc(typeof t==='function'?'this record':t)}</h2><p class="muted">Your role (${esc(roleName(role()))}) can't open this. In production the API returns 403 here and sends no data, so hiding the menu item is only a convenience.</p><a class="btn pri" href="#dashboard">Back to dashboard</a></div>`;
window.addEventListener('hashchange',render);

/* ---------- shell ---------- */
const NAV=[
 ['Overview',[['dashboard','Dashboard','layout-dashboard',['dash.view','portal']],['reports','Reports & analytics','bar-chart-3',['reports.view']],['activity','Activity','history',['dash.view']]]],
 ['For you',[['properties','Browse properties','building-2',['portal']],['favorites','Saved homes','heart',['portal']],['enquiries','My enquiries','message-circle',['enquire']]]],
 ['Inventory',[['properties','Properties','building-2',['prop.view']],['property-new','Add property','plus',['prop.create']],['property-approvals','Property approvals','check-circle-2',['prop.approve'],()=>DB.properties.filter(p=>p.status==='pending').length],['bulk-upload','Bulk upload','file-up',['prop.bulk']],['gallery','Media gallery','images',['media.view']]]],
 ['CRM',[['leads','Leads','target',['lead.own','lead.team','lead.all'],()=>scope.leads().filter(l=>l.stage==='New Lead').length],['clients','Clients','contact',['client.view']],['calendar','Calendar','calendar-days',['cal.view']]]],
 ['Team',[['employees','Employees','users',['emp.view']],['approvals','Employee approvals','user-check',['emp.approve'],()=>DB.users.filter(u=>u.status==='pending').length],['attendance','Attendance','clock',['att.self','att.all']],['location','Field location','map-pin',['loc.share','loc.team']]]],
 ['Growth',[['marketing','Digital marketing','megaphone',['mkt.view']],['plans','Membership plans','crown',['mem.view','mem.manage']],['usage','Plan usage','gauge',['mem.view','mem.manage']]]],
 ['System',[['notifications','Notifications','bell',null],['assistant','Property assistant','bot',null],['roles','Roles & permissions','shield',['roles.manage']],['settings','Admin settings','settings',['settings']]]]];
const navItems=()=>NAV.map(([g,items])=>[g,items.filter(i=>!i[3]||can(...i[3]))]).filter(g=>g[1].length);
function shell(){
 document.body.innerHTML=`<a href="#page" class="sr">Skip to content</a><div class="shell"><aside class="side" id="side" aria-label="Main navigation"><div class="brand"><div class="brand-mark">${I('landmark','lg')}</div><div><b>EstatePro</b><small>Real estate CRM</small></div></div><nav class="nav" id="nav"></nav><div class="side-foot" id="sidefoot"></div></aside>
 <div class="main"><header class="top"><button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu">${I('menu')}</button>
 <div class="gsearch" role="search"><label class="sr" for="gs">Search everything</label>${I('search')}<input id="gs" placeholder="Search properties, leads, clients, people…" autocomplete="off"><kbd>Ctrl K</kbd></div>
 <div class="top-r"><span id="locpill"></span><div style="position:relative"><button class="icon-btn" id="bell" aria-label="Notifications">${I('bell')}<span id="bellc"></span></button></div>
 <div style="position:relative"><button class="me" id="meBtn" aria-haspopup="true">${av(me().id)}<span class="who-t"><b>${esc(me().name)}</b><small>${esc(roleName(role()))}</small></span>${I('chevron-down','sm')}</button></div></div></header>
 <main class="page" id="page" tabindex="-1"></main></div></div><nav class="bnav" id="bnav" aria-label="Quick navigation"></nav>
 <button class="bot-fab" id="botFab" aria-label="Open property assistant">${I('bot','lg')}</button>`;
 $('#menuBtn').onclick=()=>$('#side').classList.toggle('open');
 $('#bell').onclick=e=>{e.stopPropagation();bellPanel()};$('#meBtn').onclick=e=>{e.stopPropagation();meMenu()};
 $('#botFab').onclick=()=>toggleBot();
 const gs=$('#gs');gs.oninput=()=>gsearch(gs.value);gs.onfocus=()=>gs.value&&gsearch(gs.value);
 gs.onkeydown=e=>{const r=$('.sresults');if(!r)return;const a=$$('a',r),i=a.findIndex(x=>x.classList.contains('f'));if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();a.forEach(x=>x.classList.remove('f'));const n=a[(i+(e.key==='ArrowDown'?1:-1)+a.length)%a.length];n?.classList.add('f')}if(e.key==='Enter'){(a[i]||a[0])?.click()}};
 document.addEventListener('click',e=>{if(!e.target.closest('.npanel,#bell,.pop-menu,#meBtn,.gsearch'))$$('.npanel,.pop-menu,.sresults').forEach(x=>x.remove())});
}
function paintNav(cur){
 const base=cur.split('-')[0];const on=k=>k===cur||(k==='properties'&&cur==='property')||(k==='leads'&&cur==='lead')||(k==='clients'&&cur==='client');
 $('#nav').innerHTML=navItems().map(([g,items])=>`<div class="nav-g">${g}</div>`+items.map(i=>{const n=i[4]?.();return`<a href="#${i[0]}" class="${on(i[0])?'on':''}" ${on(i[0])?'aria-current="page"':''}>${I(i[2])}<span>${i[1]}</span>${n?`<span class="cnt">${n}</span>`:''}</a>`}).join('')).join('');
 const sub=DB.subscription,pl=DB.plans.find(p=>p.id===sub.plan),used=DB.properties.filter(p=>p.status!=='rejected').length;
 $('#sidefoot').innerHTML=can('mem.view','mem.manage')?`<a href="#usage" class="plan-chip" style="display:block;text-decoration:none"><div class="flex between" style="margin-bottom:8px"><b>${I('crown','sm')} ${pl.name} plan</b><span>${Math.ceil((sub.expires-Date.now())/864e5)} days left</span></div>${meter(used,pl.limits.properties)}<div style="margin-top:6px">${used}/${pl.limits.properties} properties used</div></a>`:`<div class="plan-chip">${I('shield-check','sm')} Signed in as <b>${esc(roleName(role()))}</b><br>${role()==='client'?'Consultant: '+esc(uname(me().assignedTo)):esc(branchName(me().branch))}</div>`;
 const mob={client:[['dashboard','Home','home'],['properties','Browse','building-2'],['favorites','Saved','heart'],['enquiries','Enquiries','message-circle'],['notifications','Alerts','bell']],
  employee:[['dashboard','Home','home'],['leads','Leads','target'],['properties','Inventory','building-2'],['calendar','Calendar','calendar-days'],['attendance','Attendance','clock']]};
 const m=mob[role()]||[['dashboard','Home','home'],['leads','Leads','target'],['properties','Inventory','building-2'],['calendar','Calendar','calendar-days'],['notifications','Alerts','bell']];
 $('#bnav').innerHTML=m.filter(x=>x[0]==='notifications'||navItems().some(g=>g[1].some(i=>i[0]===x[0]))).map(x=>`<a href="#${x[0]}" class="${on(x[0])?'on':''}">${I(x[2])}${x[1]}</a>`).join('');
}
function paintBell(){const c=$('#bellc');if(!c)return;const n=myNotes().filter(x=>!x.read).length;c.innerHTML=n?`<span class="dot">${n>9?'9+':n}</span>`:'';$('#bell').setAttribute('aria-label',`Notifications, ${n} unread`)}
function paintLocPill(){const p=$('#locpill');if(!p)return;const u=me();p.innerHTML=u.shareLoc&&can('loc.share')?`<a href="#location" class="badge b-ok" title="Your location is being shared with your manager during work hours">${I('navigation','sm')}<span class="lt">Location on</span></a>`:''}
const NICON={lead:'target',emp:'user-plus',prop:'building-2',followup:'phone',meeting:'calendar-days',visit:'map-pin',mkt:'megaphone',mem:'crown',limit:'alert-triangle'};
function bellPanel(){if($('.npanel')){$('.npanel').remove();return}const list=myNotes().slice(0,7);const p=document.createElement('div');p.className='npanel';
 p.innerHTML=`<div class="card-h"><h3>Notifications</h3><button class="btn ghost sm" id="mall">Mark all read</button></div>${list.length?list.map(n=>`<a class="nitem ${n.read?'':'unread'}" href="#${n.link||'notifications'}" data-n="${n.id}"><span class="tl-ic ${n.read?'':'gold'}">${I(NICON[n.type]||'bell','sm')}</span><span><p>${esc(n.text)}</p><small>${rel(n.at)}</small></span></a>`).join(''):empty('bell','All caught up','New alerts will appear here.')}<a href="#notifications" class="nitem" style="justify-content:center;font-weight:700;font-size:13.5px">View all notifications</a>`;
 $('#bell').parentElement.append(p);$('#mall',p).onclick=()=>{myNotes().forEach(n=>n.read=true);save();paintBell();p.remove()};
 $$('[data-n]',p).forEach(a=>a.onclick=()=>{const n=DB.notifications.find(x=>x.id===a.dataset.n);n.read=true;save()})}
const DEMO=[['super_admin','E1001'],['admin','E1002'],['branch_manager','E1003'],['team_leader','E1007'],['employee','E1010'],['client','C-501']];
function meMenu(){if($('.pop-menu')){$('.pop-menu').remove();return}const m=document.createElement('div');m.className='pop-menu';
 m.innerHTML=`<div style="padding:8px 10px"><b>${esc(me().name)}</b><div class="xs muted">${esc(me().email)}</div></div><div class="sep"></div><div class="xs muted" style="padding:4px 10px">Switch demo role</div>${DEMO.map(([r,id])=>`<button data-sw="${id}">${I(r==='client'?'user':'shield','sm')} ${roleName(r)} ${role()===r?I('check','sm'):''}</button>`).join('')}<div class="sep"></div><button id="rst">${I('refresh-cw','sm')} Reset demo data</button><button id="lo">${I('log-out','sm')} Sign out</button>`;
 $('#meBtn').parentElement.append(m);$$('[data-sw]',m).forEach(b=>b.onclick=()=>signIn(b.dataset.sw,true));
 $('#rst',m).onclick=()=>confirmBox('Reset demo data?','All changes you made in this browser go back to the original sample data.','Reset',true,resetDemo);
 $('#lo',m).onclick=()=>{log('auth','Signed out');DB.session=null;save();document.body.innerHTML='';location.hash='login'}}
function signIn(id,sw){DB.session=id;save();const u=me();DB.logins.unshift({at:Date.now(),user:id,ip:'49.36.xx.201',device:navigator.userAgent.includes('Mobile')?'Browser · Mobile':'Browser · Desktop',ok:true});log('auth',(sw?'Switched to ':'Signed in as ')+u.name+' ('+roleName(u.role)+')');document.body.innerHTML='';curRoute='';if(location.hash==='#dashboard')render();else location.hash='dashboard';toast('Welcome, '+u.name.split(' ')[0])}
function gsearch(q){$$('.sresults').forEach(x=>x.remove());q=q.trim().toLowerCase();if(q.length<2)return;
 const res=[];const m=s=>String(s).toLowerCase().includes(q);
 scope.props().filter(p=>m(p.title)||m(p.id)||m(p.locality)||m(p.city)).slice(0,5).forEach(p=>res.push([`property-${p.id}`,'building-2',p.title+' · '+p.locality,'Property']));
 scope.leads().filter(l=>m(l.name)||m(l.id)||m(l.phone)).slice(0,4).forEach(l=>res.push([`lead-${l.id}`,'target',l.name+' · '+l.stage,'Lead']));
 scope.clients().filter(c=>m(c.name)||m(c.id)).slice(0,4).forEach(c=>res.push([`client-${c.id}`,'contact',c.name,'Client']));
 if(can('emp.view'))scope.users().filter(u=>m(u.name)).slice(0,3).forEach(u=>res.push(['employees','user',u.name+' · '+u.designation,'Employee']));
 navItems().flatMap(g=>g[1]).filter(i=>m(i[1])).slice(0,3).forEach(i=>res.push([i[0],i[2],i[1],'Page']));
 const box=document.createElement('div');box.className='sresults';box.innerHTML=res.length?res.map(r=>`<a href="#${r[0]}">${I(r[1],'sm')}<span>${esc(r[2])}</span><span class="k">${r[3]}</span></a>`).join(''):`<div class="small muted" style="padding:14px">No matches for "${esc(q)}" in records you can access.</div>`;
 $('.gsearch').append(box);$$('a',box).forEach(a=>a.onclick=()=>{$('#gs').value='';box.remove()})}
