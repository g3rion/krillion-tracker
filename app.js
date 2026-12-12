const KEY='krillion-tracker-blank-v1';
const CATS=["Geography","Brands & tech","Entertainment","Sports","Food & drink","Nature & science","Everyday & general"];
const BASE_DAY=90, BASE_DATE=Date.UTC(2026,9,13);
const RULES=JSON.parse(document.getElementById('rules').textContent).map(([c,r])=>[c,new RegExp(r,'i')]);
const LETTER=/letter|starts? with|starting with|ends? (?:in|with)|ending in|syllable|containing "|wordle|spell|in its name|one-word/i;
const SUBS=[["Movies & TV",/movie|film|\btv\b|show\b|series|netflix|imdb|comedy|horror|rom-com|sci-fi|anime|cartoon|acted|directed/i],
 ["Video games",/video game|\bgames?\b|pok[eé]mon|minecraft|fortnite|nintendo|smash bros|valorant|playable|\bwii\b/i],
 ["Music",/song|album|artist|rapper|music|spotify|boy band|instrument/i],
 ["Books & characters",/\bbooks?\b|author|novel|character|villain|superhero|protagonist|fictional/i],
 ["Countries",/countr/i],["Cities & places",/\bcity|cities|\btowns?\b|island|landmark|river|mountain|national park|capital/i],
 ["Languages",/language|thank you/i],
 ["Animals",/animal|\bbirds?\b|\bfish\b|insect|arachnid|mammal|reptile|dinosaur|whale|penguin|\bdogs?\b|\bcat\b/i],
 ["Human body & health",/\bbody\b|human|\bhead\b|bone|skin|blood|bodily|injury|medical|surgery/i],
 ["People (athletes, celebs, leaders)",/player|athlete|teammate|\bmvp\b|someone|billionaire|actor|director|author|person|campaigned/i],
 ["Brands & companies",/brand|\bchains?\b|compan(y|ies)|retailer|supermarket|\bbank\b/i],
 ["Apps & tech",/\bapps?\b|website|\bphone\b|device|setting|tiktok|program/i],
 ["Food & drink",/food|fruit|vegetable|\bdish|drink|coffee|\btea\b|dessert|sauce|bread|pasta|chocolate|ice cream|cookie|biscuit/i],
 ["Sports & fitness",/sport|\bteams?\b|league|\bgym\b|exercise|cardio|stadium|yoga|gymnastics/i]];
const TIER={0:'Miss',10:'Plankton',30:'Schooler',60:'Rare',85:'Deep cut',100:'One in a krillion'};
const TC={0:'#7b8494',10:'#8fa6bd',30:'#27c3e6',60:'#ef4f5a',85:'#9877ff',100:'#f4bf26'};
const BEAR=[{lo:0,hi:150,n:'Plankton',t:10,txt:'Plenty of ocean left down there.'},{lo:151,hi:250,n:'Schooler',t:30,txt:'Swimming with the school.'},{lo:251,hi:350,n:'Rare',t:60,txt:'Below the thermocline. Nice.'},{lo:351,hi:449,n:'Deep cut',t:85,txt:'Seriously deep dive.'},{lo:450,hi:700,n:'One in a krillion',t:100,txt:'Trench dweller. Absurd.'}];
const bearing=s=>BEAR.find(b=>s>=b.lo&&s<=b.hi)||BEAR[0];
const tierDot=t=>`<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${TC[t]};margin-right:5px;vertical-align:0"></span>`;
const PL_CHARS=/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const r0=x=>Math.round(x);
const dateOf=n=>new Date(BASE_DATE+(n-BASE_DAY)*864e5);
const fmtDate=n=>dateOf(n).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const EVERYDAY=/\bsomething|\ba type of\b|\bjobs?\b|holiday|tradition|\btool|\bwords?\b|\bperson\b|\bsomeone|household|\bhome\b|container|\bwear|machine|vehicle|airline|airport|school|universit|college|government|parliament|relig|christian|islam|judaism|buddhis|\bgods?\b|mytholog|astrolog|military|soldier|empire|dynasty|colou?r|receipt|glue|\btape\b|medicine|\bpets?\b|\bhair|\bbed\b|\bdress|balloon|\bfeel|advertis|\bbill\b|offence|offense|\bpowder|\bstation|billionaire|agency|\bmajor\b|instagram|first names?|\bway to\b|\bweapons?\b|\bcar\b|driving|banknote|laundry|lens|suction|\bscoop|needle|\bmatch\b|\bgrip\b|legal|wordle|krillion|ending in/i;
const guessCatInfo=q=>{for(const [c,r] of RULES) if(r.test(q)) return {cat:c,sure:true}; return {cat:"Everyday & general",sure:EVERYDAY.test(q)}};
const guessCat=q=>guessCatInfo(q).cat;
const APP_VERSION='1.2.0';
const CHANGELOG=[['1.2.0','12 Dec 2026','Trackrill: now a website you can install as an app (GitHub Pages), works offline, updates itself; one-tap clipboard paste and instant reading when you paste; phone-friendly results reading; share card; better-than-% chart; last-week recap; personal records; backup reminders and share-sheet backup; category check “✓ OK” button; aligned paste preview with Save first; bottom tabs on phones; fuller fun stats'],
 ['1.1.0','7 Dec 2026','Calendar behind the calendar icon, with a full day view (also from Latest dive and History); month-vs-month card; history filters; category check after pasting; “not logged yet” reminder; phone layout; theme switch; game colours and day bearing; depth landmarks; richer latest dive card; more fun stats; version and changelog'],
 ['1.0.1','6 Dec 2026','Latest dive card; first-run guide; stats unlock as you add days; rotating fun stats; copy and restore backup'],
 ['1.0.0','6 Dec 2026','First version: paste the day’s results (or just the score), dashboard with score trend, skill web, tiers, categories and fun stats, history with search, backup and CSV export']];
function normDay(d){if(!d||typeof d.day!=='number'||!isFinite(d.day)||typeof d.total!=='number'||!isFinite(d.total))return null;
  const rounds=Array.isArray(d.rounds)?d.rounds.filter(r=>r&&typeof r==='object').map(r=>({q:String(r.q??''),a:String(r.a??''),p:[0,10,30,60,85,100].includes(+r.p)?+r.p:0,picks:Number.isFinite(r.picks)?r.picks:null,un:!!r.un,cat:CATS.includes(r.cat)?r.cat:guessCat(String(r.q??'')),pl:!!r.pl,...(r.chk?{chk:true}:{})})):[];
  return {day:Math.round(d.day),total:Math.max(0,Math.round(d.total)),pct:Number.isFinite(d.pct)?d.pct:null,rounds:rounds.length===7?rounds:[]}}

let store=load();
function seed(){return JSON.parse(document.getElementById('seed').textContent)}
function load(){try{const s=localStorage.getItem(KEY);if(s){const d=JSON.parse(s);if(Array.isArray(d.days)){d.days=d.days.map(normDay).filter(Boolean);const have=new Set(d.days.map(x=>x.day));seed().forEach(x=>{if(!have.has(x.day))d.days.push(x)});return d}}}catch(e){}return {v:1,days:seed()}}
let saveWarned=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){if(!saveWarned){saveWarned=true;alertMsg('dataMsg','Could not save in this browser. Use Export backup to keep your data.',true)}}}
function sorted(){return [...store.days].sort((a,b)=>a.day-b.day)}
function alertMsg(id,t,bad){const el=$(id);el.textContent=t;el.className='msg '+(bad?'err':'ok')}

/* ---------- parsing ---------- */
function parseText(t){
  t=t.replace(/\r/g,'');
  const blocks=t.split(/(?=KRILLION\s*(?:⟲\s*)?(?:Day|Dive)\s*#\d+)/).filter(b=>/^(KRILLION)/.test(b.trim()));
  const out=[],problems=[];
  for(const blk of blocks){
    const m=blk.match(/(?:Day|Dive)\s*#(\d+)/); if(!m) continue;
    const day=+m[1];
    const tm=blk.match(/\n\s*(\d+)(?:\/700)?\s*-[\d,]+m/);
    const pm=blk.match(/better than (\d+)%/);
    const parts=blk.split('tap a round for every answer');
    const rounds=[];
    if(parts[1]){
      const L=parts[1].split('\n').map(s=>s.trim().replace(/^[*\-•]\s+/,'')).filter(s=>s&&s!=='+'); // phone copies add a '+' line after each round
      let i=0;
      while(i<L.length && rounds.length<7 && /^[1-7]$/.test(L[i])){
        const q=L[i+1], a=L[i+2]; let j=i+3, picks=null;
        const pk=(L[j]||'').match(/^([\d\s  ]+) other players? chose this$/);
        if(pk){picks=+pk[1].replace(/\D/g,'');j++}
        const pts=parseInt((L[j]||'').replace(/\D/g,''),10);
        if(q===undefined||a===undefined||isNaN(pts)) break;
        const un=/^".*"$/.test(a)||a==='—'||a==='-';
        const ans=a.replace(/^"(.*)"$/,'$1');
        const gi=guessCatInfo(q);rounds.push({q,a:ans,p:[0,10,30,60,85,100].includes(pts)?pts:0,picks,un,cat:gi.cat,pl:PL_CHARS.test(ans),...(gi.sure?{}:{chk:true})});
        i=j+1;
      }
    }
    const sum=rounds.reduce((x,r)=>x+r.p,0);
    const total=tm?+tm[1]:sum;
    if(rounds.length!==7){
      if(!tm){problems.push(`Day #${day}: no score or answers found, skipped`);continue}
      problems.push(`Day #${day}: found ${rounds.length} of 7 rounds, so it will be saved as score only (${total})`);
      out.push({day,total,pct:pm?+pm[1]:null,rounds:[]});continue}
    if(sum!==total) problems.push(`Day #${day}: rounds add up to ${sum}, page says ${total}`);
    out.push({day,total,pct:pm?+pm[1]:null,rounds});
  }
  return {days:out,problems};
}

/* ---------- stats ---------- */
function allRounds(days){const o=[];for(const d of days)(d.rounds||[]).forEach((r,i)=>o.push({...r,day:d.day,rnd:i+1}));return o}
function streak(days){if(!days.length)return 0;let s=1;for(let i=days.length-1;i>0;i--){if(days[i].day-days[i-1].day===1)s++;else break}return s}

const charts={};
function chart(id,cfg){if(charts[id])charts[id].destroy();if(!window.Chart)return;Chart.defaults.animation=false;charts[id]=new Chart($(id),cfg)}
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}

const GATE={trend:3,avg7:7,dist:1,radar:5,cat:5,sw:10,sub:10,halves:14,week:21,pct:3};
function lockHtml(have,need,what){const left=need-have;return `<div class="lock"><b>Unlocks at ${need} days</b><br>${esc(what)} needs ${left} more day${left>1?'s':''} of answers.<div class="bar"><i style="width:${Math.min(100,r0(have/need*100))}%"></i></div></div>`}
function gate(id,have,need,what){const el=$(id),ok=have>=need;el.querySelector('.gbody').classList.toggle('hidden',!ok);const l=el.querySelector('.glock');l.innerHTML=ok?'':lockHtml(have,need,what);return ok}
let rotateSeed=0;
const P3=Math.floor(Date.now()/864e5/3)+1;
const LANDMARKS=[{n:'the Statue of Liberty',m:93},{n:'the Eiffel Tower',m:330},{n:'the Burj Khalifa',m:828},{n:'Lake Baikal’s depth',m:1642},{n:'Mount Everest',m:8849},{n:'the Mariana Trench',m:10994},{n:'a marathon',m:42195},{n:'the edge of space (Kármán line)',m:100000},{n:'the ISS orbit',m:408000},{n:'the English Channel, end to end',m:560000},{n:'the length of Italy',m:1185000},{n:'the length of the Danube',m:2850000},{n:'the Mediterranean, west to east',m:3860000},{n:'the way to Earth’s core',m:6371000},{n:'a trip straight through the Earth',m:12742000},{n:'the Great Wall of China',m:21196000},{n:'the Equator',m:40075000},{n:'the distance to the Moon',m:384400000}];
function seededShuffle(a,seed){a=[...a];let s=seed>>>0||1;for(let i=a.length-1;i>0;i--){s=(s*1103515245+12345)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

function todayNum(){try{const s=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const ms=Date.parse(s+'T00:00:00Z');return Number.isFinite(ms)?BASE_DAY+Math.round((ms-BASE_DATE)/864e5):null}catch(_){return null}}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
let calYM=null;
function ymOf(n){const d=dateOf(n);return d.getUTCFullYear()*12+d.getUTCMonth()}
function renderReminder(days){const tn=todayNum(),el=$('reminder');
  if(tn==null||!days.length||days.some(d=>d.day===tn)||days.at(-1).day>tn){el.innerHTML='';return}
  el.innerHTML=`<div class="banner"><span>Today's dive <b>#${tn}</b> (${fmtDate(tn)}) isn't logged yet.</span><button class="o" id="goAdd" style="padding:4px 10px">Add it</button></div>`;
  $('goAdd').onclick=()=>document.querySelector('#nav button[data-v=add]').click()}
function renderCal(days){
  const map=new Map(days.map(d=>[d.day,d])); const first=ymOf(days[0].day), last=ymOf(days.at(-1).day);
  if(calYM==null||calYM<first||calYM>last) calYM=last;
  const y=Math.floor(calYM/12), m=calYM%12;
  $('calTitle').textContent=`${MONTHS[m]} ${y}`; $('calPrev').disabled=calYM<=first; $('calNext').disabled=calYM>=last;
  const start=Date.UTC(y,m,1), dim=new Date(Date.UTC(y,m+1,0)).getUTCDate(), lead=new Date(start).getUTCDay();
  const tn=todayNum();
  let h=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=>`<div class="h">${w}</div>`).join('')+'<div class="c blank"></div>'.repeat(lead);
  for(let i=1;i<=dim;i++){const n=BASE_DAY+Math.round((Date.UTC(y,m,i)-BASE_DATE)/864e5), d=map.get(n);
    if(d){const b=bearing(d.total);h+=`<div class="c has" tabindex="0" role="button" data-open="${n}" aria-label="Day #${n}, ${d.total} points" style="border-color:${TC[b.t]};background:${TC[b.t]}1f" title="Day #${n} · ${d.total} · ${b.n}"><div>${i} <span class="muted dn">#${n}</span></div><b style="color:${TC[b.t]}">${d.total}</b></div>`}
    else h+=`<div class="c off"><div>${i}${n>=1?` <span class="muted dn">#${n}</span>`:''}</div>${tn!=null&&n>tn?'':'<span class="muted">–</span>'}</div>`}
  $('calGrid').innerHTML=`<div class="cal">${h}</div><p class="muted" style="margin:8px 0 0;font-size:12px">${BEAR.map(b=>`${tierDot(b.t)}${b.n} ${b.lo}${b.hi<700?'–'+b.hi:'+'}`).join(' &nbsp; ')}</p>`}
function renderMonth(days){
  const MIN=5, by=new Map(); days.forEach(d=>{const k=ymOf(d.day);if(!by.has(k))by.set(k,[]);by.get(k).push(d)});
  const ks=[...by.keys()].sort((a,b)=>b-a).filter(k=>by.get(k).length>=MIN);
  let A=null,B=null; for(const k of ks){if(by.has(k-1)&&by.get(k-1).length>=MIN){A=k;B=k-1;break}}
  const el=$('gMonth'); const name=k=>MONTHS[k%12];
  if(A==null){$('monthTitle').textContent='Month vs month';el.querySelector('.gbody').classList.add('hidden');
    const cur=by.get(ymOf(days.at(-1).day))||[];el.querySelector('.glock').innerHTML=`<div class="lock"><b>Needs two months in a row with ${MIN}+ days each</b><br>This month has ${cur.length} so far.<div class="bar"><i style="width:${Math.min(100,r0(cur.length/MIN*100))}%"></i></div></div>`;return}
  el.querySelector('.gbody').classList.remove('hidden');el.querySelector('.glock').innerHTML='';
  $('monthTitle').textContent=`${name(A)} vs ${name(B)}`+(A!==ymOf(days.at(-1).day)?' (latest months with 5+ days)':'');
  const S=list=>{const tt=list.map(d=>d.total),R=allRounds(list.filter(d=>d.rounds&&d.rounds.length===7));
    const cats=CATS.map(c=>{const a=R.filter(r=>r.cat===c);return {c,n:a.length,avg:mean(a.map(r=>r.p))}}).filter(x=>x.n>=4).sort((a,b)=>b.avg-a.avg);
    return {n:list.length,avg:mean(tt),best:Math.max(...tt),dc:R.length?R.filter(r=>r.p>=85).length/R.length*100:null,miss:R.length?R.filter(r=>r.p===0).length/R.length*100:null,top:cats[0],low:cats.length>1?cats.at(-1):null}};
  const a=S(by.get(A)),b=S(by.get(B));
  const d=(x,y,inv)=>x==null||y==null?'':(()=>{const v=r0(x-y);return v===0?'<span class="muted">same</span>':`<b style="color:${(v>0)!==!!inv?'var(--good)':'var(--bad)'}">${v>0?'+':''}${v}</b>`})();
  const pct=x=>x==null?'–':r0(x)+'%';
  const rows=[['Days logged',b.n,a.n,''],['Average',r0(b.avg),r0(a.avg),d(a.avg,b.avg)],['Best day',b.best,a.best,d(a.best,b.best)],
    ['Deep cuts or better',pct(b.dc),pct(a.dc),d(a.dc,b.dc)],['Misses',pct(b.miss),pct(a.miss),d(a.miss,b.miss,true)],
    ['Best category',b.top?esc(b.top.c):'–',a.top?esc(a.top.c):'–',''],['Weakest category',b.low?esc(b.low.c):'–',a.low?esc(a.low.c):'–','']];
  $('monthBody').innerHTML=`<table class="mt"><tr><th></th><th class="n">${name(B)}</th><th class="n">${name(A)}</th><th class="n">Change</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td></tr>`).join('')}</table>`}
function renderDash(){
  const days=sorted(); const full=days.filter(d=>d.rounds&&d.rounds.length===7); const R=allRounds(full); const tot=days.map(d=>d.total);
  const empty=!days.length;
  $('emptyMsg').classList.toggle('hidden',!empty); $('dashBody').classList.toggle('hidden',empty);
  if(empty){$('hdr').textContent='';Object.keys(charts).forEach(k=>{charts[k].destroy();delete charts[k]});return}
  const N=days.length, F=full.length;
  $('hdr').textContent=`${N} day${N>1?'s':''} · #${days[0].day}–#${days.at(-1).day}`;
  renderReminder(days); renderBkReminder(days); renderMonth(days);
  const grid=css('--line'), sub=css('--sub'), acc=css('--acc'), acc2=css('--acc2');
  const avgAll=mean(R.map(r=>r.p));
  const stat=(name,arr)=>({c:name,n:arr.length,avg:mean(arr.map(r=>r.p)),hi:arr.filter(r=>r.p>=85).length,lo:arr.filter(r=>r.p<=10).length,z:arr.filter(r=>r.p===0).length});
  const kill=id=>{if(charts[id]){charts[id].destroy();delete charts[id]}};

  // KPIs
  const best=Math.max(...tot), bestDays=days.filter(d=>d.total===best).map(d=>'#'+d.day);
  const pcts=days.filter(d=>d.pct!=null).map(d=>d.pct), half=Math.floor(N/2);
  const lk=(need,have)=>['–',`unlocks at ${need} days`];
  const k=[['Days played',N,`streak ${streak(days)}`],['Average',r0(mean(tot)),N>=3?`median ${median(tot)}`:'per day'],['Best',best,bestDays.slice(-3).join(', ')],
    N>=GATE.avg7+1?['Last 7 days',r0(mean(tot.slice(-7))),deltaTxt(mean(tot.slice(-7))-mean(tot))+' vs overall']:['Last 7 days',...lk(GATE.avg7+1,N)],
    N>=GATE.halves?['First half → second half',`${r0(mean(tot.slice(0,half)))} → ${r0(mean(tot.slice(half)))}`,'average per day']:['First half → second half',...lk(GATE.halves,N)],
    pcts.length>=GATE.pct?['Better than (avg)',r0(mean(pcts))+'%',`of players, ${pcts.length} days with data`]:['Better than (avg)',pcts.length?pcts.at(-1)+'%':'–',pcts.length?'latest day; average after 3 days':'shown on results pages']];
  $('kpis').innerHTML=k.map(([l,v,s])=>`<div class="card kpi"><div class="l">${esc(l)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`).join('');

  const MINC=4;
  // latest dive
  if(gate('gLatest',F,1,'The latest dive card')){
    const d=full.at(-1), rs=d.rounds, idx=days.findIndex(x=>x.day===d.day), prevD=days[idx-1];
    const others=days.filter(x=>x.day!==d.day).map(x=>x.total);
    const top=Math.max(...rs.map(r=>r.p)), stars=rs.filter(r=>r.p===top&&top>0);
    const chips=[];
    const sign=x=>`<b style="color:${x>0?'var(--good)':x<0?'var(--bad)':'var(--ink)'}">${deltaTxt(x)}</b>`;
    if(prevD&&prevD.day===d.day-1) chips.push(d.total===prevD.total?'same as yesterday':`${sign(d.total-prevD.total)} vs yesterday`);
    if(others.length>=2) chips.push(`${sign(d.total-mean(others))} vs your average`);
    if(others.length){const rank=1+others.filter(x=>x>d.total).length, ties=others.some(x=>x===d.total);
      if(rank===1) chips.push(`<span class="pill">${ties?'Ties your best':'New personal best'}</span>`);
      else if(N>=5) chips.push(`${ordinal(rank)} best of ${N}`);}
    const pcts2=days.filter(x=>x.pct!=null&&x.day!==d.day).map(x=>x.pct);
    const pctTxt=d.pct!=null?` · better than ${d.pct}%${pcts2.length>=3?` (usually ${r0(mean(pcts2))}%)`:''}`:'';
    let catLine='';
    const before=days.filter(x=>x.day<d.day).reduce((a,x)=>a+x.total,0)*10, after=before+d.total*10;
    const passed=LANDMARKS.filter(l=>l.m>before&&l.m<=after);
    if(passed.length&&d.day===days.at(-1).day) chips.push(`<span class="pill">Passed ${esc(passed.at(-1).n)}</span>`);
    if(F>=GATE.cat){const ca={};CATS.forEach(c=>{const a=R.filter(r=>r.cat===c&&r.day!==d.day);if(a.length>=MINC)ca[c]=mean(a.map(r=>r.p))});
      const ds=rs.filter(r=>ca[r.cat]!=null).map(r=>({r,x:r.p-ca[r.cat]})).sort((a,b)=>b.x-a.x);
      const up=ds.length&&ds[0].x>=15?ds[0]:null, dn=ds.length&&ds.at(-1).x<=-15?ds.at(-1):null;
      const f=o=>`${esc(o.r.cat)} (${deltaTxt(o.x)}, “${esc(o.r.a)}”)`;
      if(up&&dn&&up.r.cat===dn.r.cat) catLine=`<p class="muted" style="margin:6px 0 0">${esc(up.r.cat)} went both ways: “${esc(up.r.a)}” (${deltaTxt(up.x)} vs your usual) and “${esc(dn.r.a)}” (${deltaTxt(dn.x)}).</p>`;
      else if(up||dn) catLine=`<p class="muted" style="margin:6px 0 0">${up?`Above your usual: ${f(up)}`:''}${up&&dn?'. ':''}${dn?`Below your usual: ${f(dn)}`:''}.</p>`;}
    $('latest').innerHTML=`<p style="margin:0 0 6px"><b style="font-size:26px">${d.total}</b> <span style="font-weight:600;color:${TC[bearing(d.total).t]}">${bearing(d.total).n}</span> <span class="muted">· day #${d.day} · ${fmtDate(d.day)}${pctTxt}</span></p>
      ${chips.length?`<p style="margin:0 0 8px;font-size:14px">${chips.join(' <span class="muted">·</span> ')}</p>`:''}
      <p style="margin:0 0 6px">${[100,85,60,30,10,0].filter(tt=>rs.some(r=>r.p===tt)).map(tt=>`${tierDot(tt)}${rs.filter(r=>r.p===tt).length}× ${TIER[tt]}`).join(' &nbsp;')}</p>
      ${stars.length?`<p style="margin:0" class="muted">${stars.length>2?`Best catches (${TIER[top]}): ${stars.map(r=>`<b style="color:var(--ink)">${esc(r.a)}</b>`).join(', ')}`:`Best catch: ${stars.map(r=>`<b style="color:var(--ink)">${esc(r.a)}</b> for “${esc(r.q)}”`).join('; ')}`}</p>`:''}${catLine}`;
  }

  // catch chart
  const tiers=[0,10,30,60,85,100];
  if(gate('gDist',F,GATE.dist,'Your catch')) chart('cDist',{type:'bar',data:{labels:tiers.map(t=>t===100?['One in a','krillion','100 pts']:[TIER[t],t+' pts']),datasets:[{data:tiers.map(t=>R.filter(r=>r.p===t).length),backgroundColor:tiers.map(t=>TC[t]),borderRadius:4,maxBarThickness:40}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.raw} answers (${r0(c.raw/R.length*100)}%)`}}},scales:{x:{ticks:{color:sub,maxRotation:0,autoSkip:false,callback:function(v,i){return this.chart.width<480?String(tiers[i]):this.chart.data.labels[i]}},grid:{display:false}},y:{ticks:{color:sub,precision:0},grid:{color:grid}}}}}); else kill('cDist');

  // trend
  $('trendSub').textContent=N>=GATE.avg7?' and 7-day average':'';
  if(gate('gTrend',N,GATE.trend,'The score trend')){
    const roll=tot.map((_,i)=>r0(mean(tot.slice(Math.max(0,i-6),i+1))));
    const ds=[{label:'Daily score',data:tot,borderColor:acc,backgroundColor:acc,borderWidth:1.5,pointRadius:N>60?1.5:2.5,tension:0}];
    if(N>=GATE.avg7) ds.push({label:'7-day average',data:roll,borderColor:acc2,borderWidth:2.5,pointRadius:0,borderDash:[6,4],tension:.3});
    const bands={id:'bands',beforeDatasetsDraw(c){const {ctx,chartArea:a,scales:{y}}=c;ctx.save();BEAR.forEach(b=>{const y1=y.getPixelForValue(Math.min(b.hi+1,700)),y0=y.getPixelForValue(b.lo);ctx.fillStyle=TC[b.t]+'14';ctx.fillRect(a.left,y1,a.right-a.left,y0-y1);ctx.fillStyle=TC[b.t];ctx.font='11px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(b.n==='One in a krillion'?'1 in a krillion':b.n,a.right+6,(y0+Math.max(y1,a.top))/2);ctx.globalAlpha=1});ctx.restore()}};
    chart('cTrend',{type:'line',plugins:[bands],data:{labels:days.map(d=>'#'+d.day),datasets:ds},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
      layout:{padding:{right:92}},plugins:{legend:{display:ds.length>1,labels:{color:sub}},tooltip:{callbacks:{title:it=>{const d=days[it[0].dataIndex];return `Day #${d.day} · ${fmtDate(d.day)}`},afterTitle:it=>bearing(it[0].chart.data.datasets[0].data[it[0].dataIndex]).n}}},
      scales:{x:{ticks:{color:sub,maxTicksLimit:14},grid:{display:false}},y:{min:0,max:700,ticks:{color:sub,stepSize:100},grid:{color:grid}}}}});
  } else kill('cTrend');

  // percentile per dive
  const pd=days.filter(d=>d.pct!=null);
  if(gate('gPct',pd.length,GATE.pct,'The percentile chart')){
    const pv=pd.map(d=>d.pct);
    const ds=[{label:'Better than',data:pv,borderColor:acc,backgroundColor:acc,borderWidth:1.5,pointRadius:pd.length>60?1.5:2.5,tension:0}];
    if(pd.length>=7) ds.push({label:'7-dive average',data:pv.map((_,i)=>r0(mean(pv.slice(Math.max(0,i-6),i+1)))),borderColor:acc2,borderWidth:2.5,pointRadius:0,borderDash:[6,4],tension:.3});
    chart('cPct',{type:'line',data:{labels:pd.map(d=>'#'+d.day),datasets:ds},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
      plugins:{legend:{display:ds.length>1,labels:{color:sub}},tooltip:{callbacks:{title:it=>{const d=pd[it[0].dataIndex];return `Day #${d.day} · ${fmtDate(d.day)}`},label:c=>`${c.dataset.label}: ${c.raw}% of players`}}},
      scales:{x:{ticks:{color:sub,maxTicksLimit:10},grid:{display:false}},y:{min:0,max:100,ticks:{color:sub,stepSize:20,callback:v=>v+'%'},grid:{color:grid}}}}});
  } else kill('cPct');
  renderRecap(days); renderRecords(days,full,best,bestDays,pcts);

  // categories
  const byCat=CATS.map(c=>stat(c,R.filter(r=>r.cat===c)));
  if(gate('gRadar',F,GATE.radar,'The skill web')){
    chart('cRadar',{type:'radar',data:{labels:byCat.map(x=>[x.c,x.n>=MINC?`${r0(x.avg)} avg`:'too few yet']),datasets:[{label:'Avg points',data:byCat.map(x=>x.n>=MINC?r0(x.avg):null),spanGaps:true,borderColor:acc,backgroundColor:acc+'26',borderWidth:2,pointBackgroundColor:acc,pointRadius:3}]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>byCat[it[0].dataIndex].c,label:c=>`${c.raw} avg points · ${byCat[c.dataIndex].n} answers`}}},
        scales:{r:{min:0,max:70,ticks:{display:false,stepSize:10},grid:{color:grid},angleLines:{color:grid},pointLabels:{color:sub,font:{size:12}}}}}});
  } else kill('cRadar');
  if(gate('gCat',F,GATE.cat,'The category table'))
    $('catTable').innerHTML=`<table><tr><th>Category</th><th class="n">Answers</th><th class="n">Avg</th><th class="n">85+</th><th class="n">10 or less</th><th class="n">Misses</th></tr>`+
      [...byCat].sort((a,b)=>(b.n>=MINC)-(a.n>=MINC)||b.avg-a.avg).map(x=>x.n>=MINC?`<tr><td>${esc(x.c)}</td><td class="n">${x.n}</td><td class="n">${r0(x.avg)}</td><td class="n">${pc(x.hi,x.n)}</td><td class="n">${pc(x.lo,x.n)}</td><td class="n">${x.z}</td></tr>`
        :`<tr class="muted"><td>${esc(x.c)}</td><td class="n">${x.n}</td><td class="n" colspan="4">needs ${MINC-x.n} more question${MINC-x.n>1?'s':''}</td></tr>`).join('')+`</table>`;

  // question types
  const minSub=Math.max(5,Math.ceil(R.length*0.03));
  const subStats=SUBS.map(([n,re])=>stat(n,R.filter(r=>re.test(r.q))));
  if(gate('gSw',F,GATE.sw,'Strong and weak question types')){
    const pool=subStats.filter(x=>x.n>=minSub).sort((a,b)=>b.avg-a.avg);
    const pl=R.filter(r=>r.pl), npl=R.filter(r=>!r.pl);
    const fmt=[["Questions with an example (“like X”)",R.filter(r=>/\(like |like the |like an? /i.test(r.q))],
      ["Letter and word rules (starts with, ends in…)",R.filter(r=>LETTER.test(r.q))],
      ["Questions with a number threshold (1M people, 1,000+ votes…)",R.filter(r=>/\d/.test(r.q))]].map(([n,a])=>stat(n,a)).filter(x=>x.n>=8);
    const li=x=>`<li><b>${esc(x.c)}</b>: ${r0(x.avg)} avg, ${pc(x.hi,x.n)} at 85+ <span class="muted">(${x.n} questions)</span></li>`;
    const k2=Math.min(3,Math.floor(pool.length/2));
    $('sw').innerHTML=(k2>=1?`<div class="sw"><div><h3>Question types where you score</h3><ul class="tight">${pool.slice(0,k2).map(li).join('')}
        ${pl.length>=8&&npl.length>=8?`<li><b>When a Polish answer fits</b>: ${r0(mean(pl.map(r=>r.p)))} avg vs ${r0(mean(npl.map(r=>r.p)))} otherwise <span class="muted">(${pl.length} answers)</span></li>`:''}</ul></div>
      <div><h3>Question types where you struggle to go deep</h3><ul class="tight">${pool.slice(-k2).reverse().map(li).join('')}</ul></div></div>`
      :`<p class="muted" style="margin:0">Not enough questions per topic yet; each topic needs at least ${minSub}.</p>`)+
      (fmt.length?`<h3 style="font-size:13px;color:var(--sub);font-weight:500;margin:14px 0 6px">By question format (overall average ${r0(avgAll)})</h3><ul class="tight">${fmt.map(x=>`<li>${esc(x.c)}: ${r0(x.avg)} avg <span class="muted">(${x.n} questions)</span></li>`).join('')}</ul>`:'');
  }
  if(gate('gSub',F,GATE.sub,'The sub-topic table'))
    $('subTable').innerHTML=`<table><tr><th>Sub-topic</th><th class="n">Questions</th><th class="n">Avg</th><th class="n">85+</th><th class="n">10 or less</th></tr>`+
      subStats.filter(x=>x.n>=minSub).sort((a,b)=>b.avg-a.avg).map(x=>`<tr><td>${esc(x.c)}</td><td class="n">${x.n}</td><td class="n">${r0(x.avg)}</td><td class="n">${pc(x.hi,x.n)}</td><td class="n">${pc(x.lo,x.n)}</td></tr>`).join('')+
      `</table><p class="muted" style="margin:8px 0 0">Topics with fewer than ${minSub} questions are hidden. A question can count in more than one sub-topic.</p>`;

  // questions that got away
  const missed=R.filter(r=>r.un);
  if(gate('gAway',F,1,'This list')){
    const blank=missed.filter(r=>r.a==='—'||r.a==='-'||!r.a.trim()).reverse(), typed=missed.filter(r=>!(r.a==='—'||r.a==='-'||!r.a.trim())).reverse();
    const awayCats=CATS.map(c=>[c,missed.filter(r=>r.cat===c).length,R.filter(r=>r.cat===c).length]).filter(x=>x[1]).sort((a,b)=>b[1]/b[2]-a[1]/a[2]);
    $('away').innerHTML=!missed.length?`<p class="muted" style="margin:0">No misses yet. Every question so far got some points.</p>`:
      `<p class="muted" style="margin-top:0">${missed.length} of ${R.length} questions (${pc(missed.length,R.length)}), including times the 25-second window ran out mid-answer.</p>
      ${F>=GATE.sw?`<p style="margin:0 0 6px">Most often in: ${awayCats.slice(0,4).map(([c,a,n])=>`${esc(c)} ${a}/${n}`).join(', ')}</p>`:''}
      ${blank.length?'':'<!--'}<details open><summary><b>Nothing typed (${blank.length})</b></summary><ul class="tight" style="margin:6px 0">${blank.map(r=>`<li>${esc(r.q)} <span class="muted">· #${r.day} · ${esc(r.cat)}</span></li>`).join('')}</ul></details>${blank.length?'':'-->'}
      ${typed.length?'':'<!--'}<details${missed.length<=6?' open':''}><summary><b>Typed but not accepted (${typed.length})</b></summary><ul class="tight" style="margin:6px 0">${typed.map(r=>`<li>${esc(r.q)} <span class="muted">· typed “${esc(r.a)}” · #${r.day}</span></li>`).join('')}</ul></details>${typed.length?'':'-->'}`;
  }

  // weekday
  const wd=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  if(gate('gWeek',N,GATE.week,'The weekday chart')){
    const wv=wd.map((_,i)=>{const a=days.filter(d=>((dateOf(d.day).getUTCDay()+6)%7)===i).map(d=>d.total);return {v:r0(mean(a)),n:a.length}});
    chart('cWeek',{type:'bar',data:{labels:wd.map((w,i)=>`${w} (${wv[i].n})`),datasets:[{data:wv.map(x=>x.v),backgroundColor:acc,borderRadius:4,maxBarThickness:32}]},options:barOpts(sub,grid,'avg score')});
  } else kill('cWeek');

  // fun stats: a pool, each with its own requirement; a rotating subset is shown
  const fun=[], locked=[];
  const add=(ok,need,fn)=>{if(ok){const t=fn();if(t)fun.push(t)}else if(need&&need>F)locked.push(need)};
  const worst=Math.min(...tot), worstDays=days.filter(d=>d.total===worst).map(d=>'#'+d.day);
  add(N>=2,2,()=>best>worst?`Best day: ${best} (${bestDays.slice(-4).join(', ')}). Worst day: ${worst} (${worstDays.slice(-4).join(', ')}).`:'');
  add(F>=1,1,()=>`Your catch so far: ${[100,85,60,30,10,0].filter(t=>R.some(r=>r.p===t)).map(t=>`${R.filter(r=>r.p===t).length}× ${TIER[t]}`).join(', ')}.`);
  add(F>=2,2,()=>{const t=full.map(d=>({d,c:d.rounds.filter(r=>r.p>=85).length})).sort((a,b)=>b.c-a.c)[0];return t.c?`Most deep cuts or better in one day: ${t.c}, on #${t.d.day} (${fmtDate(t.d.day)}).`:''});
  add(F>=5,5,()=>{const c=full.filter(d=>d.rounds.every(r=>r.p>=60)).map(d=>'#'+d.day);return c.length?`Clean sheets (every round 60+): ${c.length} (${c.slice(-6).join(', ')}).`:''});
  add(F>=5,5,()=>{const c=full.filter(d=>d.rounds.every(r=>r.p>10)).length;return c?`Days with no round at 10 or below: ${c} of ${F}.`:''});
  add(F>=3,3,()=>{const l=longest(R.map(r=>r.p),x=>x>=60);return l>=2?`Longest streak of rounds at 60+ in a row: ${l} (across days).`:''});
  add(F>=3,3,()=>{const l=longest(R.map(r=>r.p),x=>x>0);return l>=2?`Longest run of rounds without a miss: ${l}.`:''});
  add(N>=7,7,()=>`Your days by bearing: ${[...BEAR].reverse().map(b=>[tot.filter(x=>x>=b.lo&&x<=b.hi).length,b.n]).filter(([n])=>n>0).map(([n,b])=>`${n} ${b}`).join(', ')}.`);
  add(N>=7,7,()=>{const l=longest(tot,x=>x>=251);return l>=2?`Longest run of Rare-or-deeper days (251+): ${l}.`:''});
  add(F>=3,3,()=>{const c={};R.forEach(r=>c[r.p]=(c[r.p]||0)+1);const t=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return `Your most common catch: ${TIER[t]} (${t} pts), ${pc(c[t],R.length)} of your answers.`});
  const az=[];R.forEach((r,i)=>{if(r.p===0&&R[i+1]&&R[i+1].rnd!==1)az.push(R[i+1].p)});
  add(F>=14&&az.length>=8,14,()=>`Tilt check: the round right after a miss averages ${r0(mean(az))}, against ${r0(avgAll)} overall (${az.length} cases).`);
  add(F>=1,1,()=>{const h=R.filter(r=>r.p>=100);return h.length?`One in a krillion answers: ${h.map(r=>`${esc(r.a)} (#${r.day})`).join(', ')}.`:''});
  add(F>=3,3,()=>{const rep={};R.filter(r=>!r.un).forEach(r=>{const k3=r.a.toLowerCase();(rep[k3]=rep[k3]||[]).push(r)});const a=Object.values(rep).filter(x=>x.length>1).sort((x,y)=>y.length-x.length);
    if(!a.length)return '';const pick=a.length>4?seededShuffle(a,P3).slice(0,4).sort((x,y)=>y.length-x.length):a;return `Answers you've reused: ${a.length} different ones. For example ${pick.map(x=>`${esc(x[0].a)} ×${x.length} (${x.map(r=>r.p).join('/')})`).join(', ')}.`});
  add(F>=14,14,()=>{const h=Math.floor(F/2),a=allRounds(full.slice(0,h)),b=allRounds(full.slice(h));const ra=x=>pc(x.filter(r=>r.p>=85).length,x.length);return `Deep-cut rate (85+): ${ra(a)} of answers in your first ${h} days, ${ra(b)} in the last ${F-h}.`});
  add(F>=20,20,()=>{const h=Math.floor(F/2),a=allRounds(full.slice(0,h)),b=allRounds(full.slice(h));
    const ch=CATS.map(c=>{const x=a.filter(r=>r.cat===c),y=b.filter(r=>r.cat===c);return {c,ok:x.length>=6&&y.length>=6,d:mean(y.map(r=>r.p))-mean(x.map(r=>r.p))}}).filter(x=>x.ok).sort((p,q)=>q.d-p.d);
    return ch.length>=2&&ch[0].d>0?`Most improved category: ${esc(ch[0].c)} (${deltaTxt(ch[0].d)} pts per answer, first half to second)${ch.at(-1).d<0?`. Biggest drop: ${esc(ch.at(-1).c)} (${deltaTxt(ch.at(-1).d)})`:''}.`:''});
  add(F>=21,21,()=>{const rr=allRounds(full.slice(-14));const by=CATS.map(c=>stat(c,rr.filter(r=>r.cat===c)));return `Last 14 days: best category ${esc(bestOf(by).c)} (${r0(bestOf(by).avg)}), weakest ${esc(worstOf(by).c)} (${r0(worstOf(by).avg)}).`});
  add(R.filter(r=>r.pl).length>=8&&R.filter(r=>!r.pl).length>=8,null,()=>`Polish answers average ${r0(mean(R.filter(r=>r.pl).map(r=>r.p)))}, against ${r0(mean(R.filter(r=>!r.pl).map(r=>r.p)))} for the rest.`);

  // more unique stats
  add(N>=1,1,()=>{const m=tot.reduce((a,b)=>a+b,0)*10, per=mean(tot)*10;if(!m)return '';
    const fk=x=>x>=1000?`${(x/1000).toLocaleString('en',{maximumFractionDigits:x>=1e5?0:1})} km`:`${r0(x)} m`;
    const ref=[...LANDMARKS].reverse().find(l=>m>=l.m)||LANDMARKS[0], next=LANDMARKS.find(l=>l.m>m);
    const times=m/ref.m, tt=times>=10?r0(times):times.toLocaleString('en',{maximumFractionDigits:1});
    let s=`Total depth dived: ${fk(m)}, ${m<ref.m?`${pc(m,ref.m)} of ${ref.n}`:times<1.15?`just past ${ref.n}`:`${tt}× ${ref.n}`}.`;
    if(next){const d=Math.ceil((next.m-m)/per);s+=` Next landmark: ${next.n} (${fk(next.m)}), about ${d.toLocaleString('en')} more dive${d>1?'s':''} at your average.`}
    return s});
  add(N>=10,10,()=>{let b=-1,bi=0;for(let i=6;i<N;i++){const a=mean(tot.slice(i-6,i+1));if(a>b){b=a;bi=i}}return `Record week: ${r0(b)} average over days #${days[bi-6].day}–#${days[bi].day}.`});
  add(N>=7,7,()=>{const sw=[];for(let i=1;i<N;i++)if(days[i].day-days[i-1].day===1)sw.push(Math.abs(tot[i]-tot[i-1]));return sw.length>=5?`Your score swings ${r0(mean(sw))} points from one day to the next on average; biggest jump ${Math.max(...sw)}.`:''});
  add(N>=7,7,()=>{let b=0,c=0;for(let i=1;i<N;i++){c=tot[i]>tot[i-1]?c+1:0;b=Math.max(b,c)}return b>=2?`Longest climb: ${b} days in a row each beating the one before.`:''});
  add(N>=14,14,()=>{const bad=mean(tot)-60,nx=[];for(let i=0;i<N-1;i++)if(tot[i]<bad&&days[i+1].day===days[i].day+1)nx.push(tot[i+1]);return nx.length>=4?`Bounce-back: after one of your weaker days (under ${r0(bad)}), the next day averages ${r0(mean(nx))} (${nx.length} times).`:''});
  add(F>=5,5,()=>{const c=full.filter(d=>d.rounds.some(r=>r.p>=85)).length;return c?`You landed at least one deep cut on ${c} of ${F} days (${pc(c,F)}).`:''});
  add(F>=10,10,()=>{const ok=CATS.map(c=>stat(c,R.filter(r=>r.cat===c))).filter(x=>x.n>=8&&x.z===0).sort((a,b)=>b.n-a.n);return ok.length?`Never missed: ${ok.map(x=>`${esc(x.c)} (${x.n} questions)`).join(', ')}. Every one got at least 10.`:''});
  add(F>=5,5,()=>{const d=R.filter(r=>r.p>=85);if(d.length<3)return '';const g=seededShuffle(d,P3)[0];return `From your archive: “${esc(g.a)}” for “${esc(g.q)}”, ${g.p} points on #${g.day}. One of your ${d.length} deep cuts so far.`});
  add(F>=10,10,()=>{const c={};R.filter(r=>!r.un).forEach(r=>{const l=r.a.trim()[0];if(l&&/\p{L}/u.test(l)){const k=l.toUpperCase();c[k]=(c[k]||0)+1}});const s=Object.entries(c).sort((a,b)=>b[1]-a[1]);return s.length>=2?`Your answers most often start with “${esc(s[0][0])}” (${s[0][1]} times), then “${esc(s[1][0])}”.`:''});

  const SHOW=6, seed=Math.floor(Date.now()/864e5);
  const pages=Math.max(1,Math.ceil(fun.length/SHOW)), page=rotateSeed%pages;
  const mix=seededShuffle(fun,seed), shown=fun.length>SHOW?Array.from({length:SHOW},(_,i)=>mix[(page*SHOW+i)%mix.length]):fun;
  $('btnRotate').classList.toggle('hidden',fun.length<=SHOW);
  const nextNeed=locked.filter(n=>n>F).sort((a,b)=>a-b)[0];
  const lockedCount=locked.length;
  $('curio').innerHTML=`<ul class="tight">${shown.map(x=>`<li>${x}</li>`).join('')}</ul>`+
    (lockedCount?`<p class="muted" style="margin:10px 0 0">${lockedCount} more stat${lockedCount>1?'s':''} to unlock${nextNeed?`; the next one at ${nextNeed} days of answers`:' as your history grows'}.</p>`:'')+
    (fun.length>SHOW?`<p class="muted" style="margin:6px 0 0">Set ${page+1} of ${pages} · ${fun.length} stats in total. The order changes daily.</p>`:'');
}
function barOpts(sub,grid,lab){return {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.raw} ${lab}`}}},scales:{x:{ticks:{color:sub},grid:{display:false}},y:{beginAtZero:true,ticks:{color:sub},grid:{color:grid}}}}}
function ordinal(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function median(a){if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:r0((s[m-1]+s[m])/2)}
function pc(a,b){return b?r0(a/b*100)+'%':'–'}
function deltaTxt(x){x=r0(x);return (x>=0?'+':'')+x}
function bestOf(a){return a.filter(x=>x.n>=5).sort((x,y)=>y.avg-x.avg)[0]||{c:'–',avg:0}}
function worstOf(a){return a.filter(x=>x.n>=5).sort((x,y)=>x.avg-y.avg)[0]||{c:'–',avg:0}}
function longest(a,f){let b=0,c=0;for(const x of a){c=f(x)?c+1:0;b=Math.max(b,c)}return b}
function band(a,lo,hi){return a.filter(x=>x>=lo&&x<=hi).length}

/* ---------- add day ---------- */
let pending=[];
function roundRow(r,di,ri,prefix){
  const cls='';
  return `<tr><td class="n">${ri+1}</td><td>${esc(r.q)}</td><td>${esc(r.a)}${r.un?' <span class="pill">no match</span>':''}${r.picks!=null?` <span class="muted">· ${r.picks.toLocaleString('en')} picks</span>`:''}</td><td class="n" style="color:${TC[r.p]||'inherit'};font-weight:600">${r.p}</td>
  <td><div class="catc">${r.chk?`<button type="button" class="pill chkok" data-k="${prefix}" data-d="${di}" data-r="${ri}" title="Category is right: keep it">check · ✓ OK</button>`:''}<select data-k="${prefix}" data-d="${di}" data-r="${ri}" data-f="cat">${CATS.map(c=>`<option${c===r.cat?' selected':''}>${esc(c)}</option>`).join('')}</select></div></td>
  <td><input type="checkbox" data-k="${prefix}" data-d="${di}" data-r="${ri}" data-f="pl"${r.pl?' checked':''} title="Polish answer"></td></tr>`;
}
const roundCols='<colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"><col class="c5"><col class="c6"></colgroup>';
const roundHead=roundCols+`<tr><th class="n">#</th><th>Question</th><th>Answer</th><th class="n">Pts</th><th>Category</th><th>PL</th></tr>`;
$('btnParse').onclick=()=>{
  const {days,problems}=parseText($('paste').value);
  pending=days;
  if(!days.length&&problems.length){alertMsg('parseMsg',problems.join('; ')+'.',true);$('preview').innerHTML='';return}
  if(!days.length){alertMsg('parseMsg','No Krillion results found in the pasted text. Copy the whole results page, including the "KRILLION … Day #" header.',true);$('preview').innerHTML='';return}
  const have=new Set(store.days.map(d=>d.day));
  const dup=days.filter(d=>have.has(d.day)).map(d=>'#'+d.day);
  let m=`Found ${days.length} day${days.length>1?'s':''}.`;
  if(dup.length) m+=` Already saved (will be replaced): ${dup.join(', ')}.`;
  if(problems.length) m+=' Check: '+problems.join('; ')+'.';
  const nchk=days.reduce((a,d)=>a+d.rounds.filter(r=>r.chk).length,0);
  if(nchk) m+=` ${nchk} question${nchk>1?'s':''} matched no category keyword and got “Everyday & general”; they're marked “check” below.`;
  alertMsg('parseMsg',m,problems.length>0);
  $('preview').innerHTML=`<div class="row savebar"><button class="b" id="btnSave">Save ${days.length} day${days.length>1?'s':''}</button><button class="o" id="btnDiscard">Discard</button></div>`+days.map((d,di)=>`<div style="margin-top:16px"><div class="row"><b>Day #${d.day}</b><span class="muted">${fmtDate(d.day)} · ${d.total} points${d.pct!=null?` · better than ${d.pct}%`:''}</span></div>
    <div class="tscroll">${d.rounds.length?`<table class="pv" style="margin-top:6px">${roundHead}${d.rounds.map((r,ri)=>roundRow(r,di,ri,'p')).join('')}</table>`:'<p class="muted" style="margin:6px 0 0">Score only: the answers were incomplete.</p>'}</div></div>`).join('');
  $('btnDiscard').onclick=()=>$('btnClear').click();
  $('preview').scrollIntoView({block:'start',behavior:'smooth'});
  $('btnSave').onclick=()=>{
    for(const d of pending){store.days=store.days.filter(x=>x.day!==d.day);store.days.push(d)}
    save();if(IS_SITE)askPersist();alertMsg('parseMsg',`Saved ${pending.length} day${pending.length>1?'s':''}.`,false);
    pending=[];$('preview').innerHTML='';$('paste').value='';prefillQuick();renderAll();
  };
};
$('paste').addEventListener('paste',()=>setTimeout(()=>{if($('paste').value.trim())$('btnParse').click()},0));
$('btnClear').onclick=()=>{$('paste').value='';$('preview').innerHTML='';$('parseMsg').textContent='';pending=[]};
document.addEventListener('change',e=>{
  const t=e.target;if(!t.dataset||!t.dataset.k)return;
  const list=t.dataset.k==='p'?pending:null;
  const day=list?list[+t.dataset.d]:store.days.find(d=>d.day===+t.dataset.d);
  if(!day)return; const r=day.rounds[+t.dataset.r];
  if(t.dataset.f==='cat'){r.cat=t.value;clearChk(t,day,r)} else r.pl=t.checked;
  if(!list){save();renderDash()}
});
function clearChk(el,day,r){delete r.chk;const det=el.closest('details'),b=el.closest('td').querySelector('.chkok');if(b)b.remove();
  if(det&&!day.rounds.some(x=>x.chk)){const s=[...det.querySelectorAll('summary .pill')].find(x=>x.textContent==='category check');if(s)s.remove()}}
document.addEventListener('click',e=>{
  const t=e.target.closest('.chkok');if(!t)return;
  const list=t.dataset.k==='p'?pending:null;
  const day=list?list[+t.dataset.d]:store.days.find(d=>d.day===+t.dataset.d);
  if(!day)return;clearChk(t,day,day.rounds[+t.dataset.r]);
  if(!list){save();renderDash()}
});
function prefillQuick(){const d=sorted();const n=d.length?d.at(-1).day+1:BASE_DAY;$('qDay').value=n;$('qDate').textContent=fmtDate(n)}
$('qDay').oninput=()=>{const n=+$('qDay').value;const ok=$('qDay').value!==''&&Number.isInteger(n)&&n>=1;$('qDate').textContent=ok?fmtDate(n):'';$('qDay').style.borderColor=ok||$('qDay').value===''?'':'var(--bad)'};
$('qDay').onkeydown=e=>{if(e.key==='-'||e.key==='e'||e.key==='E'||e.key==='+'||e.key==='.'||e.key===',')e.preventDefault()};
$('btnQuick').onclick=()=>{
  const n=Number($('qDay').value), s=Number($('qScore').value);
  if($('qDay').value===''||!Number.isInteger(n)||n<1){alertMsg('quickMsg','Enter a day number of 1 or higher.',true);return}
  if($('qScore').value===''||!Number.isInteger(s)||s<0||s>700||s%5){alertMsg('quickMsg','Enter a score between 0 and 700, in steps of 5.',true);return}
  const ex=store.days.find(d=>d.day===n);
  if(ex&&ex.rounds&&ex.rounds.length){alertMsg('quickMsg',`Day #${n} already has full answers saved; not overwritten.`,true);return}
  store.days=store.days.filter(d=>d.day!==n);store.days.push({day:n,total:s,pct:null,rounds:[]});
  save();alertMsg('quickMsg',`Saved day #${n}: ${s} points.`,false);$('qScore').value='';prefillQuick();renderAll();
};

/* ---------- history ---------- */
function renderHist(){
  const q=$('search').value.trim().toLowerCase(), ft=$('fTier').value, fc=$('fCat').value, fp=$('fPl').checked, fk=$('fChk').checked;
  const filt=!!(q||ft!==''||fc||fp||fk);
  const match=r=>(!q||(r.q+' '+r.a).toLowerCase().includes(q))&&(ft===''||r.p===+ft)&&(!fc||r.cat===fc)&&(!fp||r.pl)&&(!fk||r.chk);
  const days=sorted().reverse().filter(d=>!filt||(d.rounds||[]).some(match));
  const nr=filt?days.reduce((a,d)=>a+d.rounds.filter(match).length,0):0;
  $('fCount').textContent=filt?`${nr} answer${nr===1?'':'s'} on ${days.length} day${days.length===1?'':'s'}`:'';
  $('histList').innerHTML=days.length?days.map(d=>`<details${filt?' open':''}><summary><b style="min-width:60px">#${d.day}</b><span class="muted" style="min-width:110px">${fmtDate(d.day)}</span><b style="color:${TC[bearing(d.total).t]}">${d.total}</b>${d.pct!=null?`<span class="muted">better than ${d.pct}%</span>`:''}${d.rounds&&d.rounds.length?'':'<span class="pill">score only</span>'}${(d.rounds||[]).some(r=>r.chk)?'<span class="pill">category check</span>':''}</summary>
    ${d.rounds&&d.rounds.length?`<div class="tscroll"><table class="pv" style="margin:8px 0">${roundHead}${d.rounds.map((r,ri)=>(!filt||match(r))?roundRow(r,d.day,ri,'h'):'').join('')}</table></div>`:''}
    <div class="row" style="margin:4px 0 8px"><button class="o" data-open="${d.day}">Open day view</button><button class="o danger" data-del="${d.day}">Delete day #${d.day}</button></div></details>`).join(''):'<p class="muted">Nothing found.</p>';
}
$('fTier').innerHTML+= [100,85,60,30,10,0].map(x=>`<option value="${x}">${TIER[x]} (${x})</option>`).join('');
$('fCat').innerHTML+= CATS.map(c=>`<option>${esc(c)}</option>`).join('');
['fTier','fCat','fPl','fChk'].forEach(id=>$(id).onchange=renderHist);
$('fReset').onclick=()=>{$('search').value='';$('fTier').value='';$('fCat').value='';$('fPl').checked=false;$('fChk').checked=false;renderHist()};
$('search').oninput=renderHist;
$('btnRotate').onclick=()=>{rotateSeed++;renderDash()};
$('calPrev').onclick=()=>{calYM--;renderCal(sorted())};$('calNext').onclick=()=>{calYM++;renderCal(sorted())};
function openCal(){const days=sorted();$('calModal').classList.remove('hidden');
  if(!days.length){$('calTitle').textContent='';$('calPrev').disabled=$('calNext').disabled=true;$('calGrid').innerHTML='<p class="muted">No days logged yet. Add a day first.</p>'}
  else{const cur=views.find(v=>!$('v-'+v).classList.contains('hidden'));calYM=cur==='day'&&dayOpen!=null?ymOf(dayOpen):null;renderCal(days)}
  $('calClose').focus()}
function closeCal(){$('calModal').classList.add('hidden')}
$('btnCal').onclick=openCal; $('calClose').onclick=closeCal;
$('calModal').onclick=e=>{if(e.target===$('calModal'))closeCal()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('calModal').classList.contains('hidden'))closeCal()});
$('calGrid').onclick=e=>{const c=e.target.closest('[data-open]');if(c){closeCal();openDay(+c.dataset.open)}};
$('calGrid').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.open){e.preventDefault();closeCal();openDay(+e.target.dataset.open)}};
$('histList').onclick=e=>{
  const o=e.target.closest('[data-open]');if(o){openDay(+o.dataset.open);return}
  const b=e.target.closest('[data-del]');if(!b)return;
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Click again to delete';setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Delete day #'+b.dataset.del}},4000);return}
  store.days=store.days.filter(d=>d.day!==+b.dataset.del);save();renderAll();
};

/* ---------- weekly recap and records ---------- */
const weekStart=n=>n-((dateOf(n).getUTCDay()+6)%7);
const fmtShort=n=>dateOf(n).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
function renderRecap(days){
  const tn=todayNum(), ref=tn!=null?tn:days.at(-1).day, lastMon=weekStart(ref)-7;
  const inW=m=>days.filter(d=>d.day>=m&&d.day<m+7), lw=inW(lastMon), pw=inW(lastMon-7);
  $('gRecap').classList.toggle('hidden',!lw.length); if(!lw.length){$('recap').innerHTML='';return}
  $('recapTitle').textContent=`Last week · ${fmtShort(lastMon)} – ${fmtShort(lastMon+6)}`;
  const avg=mean(lw.map(d=>d.total)), top=Math.max(...lw.map(d=>d.total)), topD=lw.filter(d=>d.total===top).map(d=>'#'+d.day);
  const rr=allRounds(lw.filter(d=>d.rounds&&d.rounds.length===7));
  const li=[`Average <b>${r0(avg)}</b> per dive${pw.length?` (${deltaTxt(avg-mean(pw.map(d=>d.total)))} vs the week before)`:''}`,
    `Best dive: <b>${top}</b> <span class="muted">(${topD.join(', ')})</span>`];
  if(rr.length){const mp=Math.max(...rr.map(r=>r.p));if(mp>0){const r=rr.find(x=>x.p===mp);li.push(`Best catch: <b>${esc(r.a)}</b> for “${esc(r.q)}” <span class="muted">(${mp}, ${TIER[mp]})</span>`)}
    const by=CATS.map(c=>{const a=rr.filter(r=>r.cat===c);return {c,n:a.length,avg:mean(a.map(r=>r.p))}}).filter(x=>x.n>=2).sort((a,b)=>b.avg-a.avg);
    if(by.length>=2) li.push(`Strongest: <b>${esc(by[0].c)}</b> (${r0(by[0].avg)} avg) · Toughest: <b>${esc(by.at(-1).c)}</b> (${r0(by.at(-1).avg)} avg)`)}
  $('recap').innerHTML=`<ul class="tight" style="margin:0">${li.map(x=>`<li>${x}</li>`).join('')}</ul>`}
function renderRecords(days,full,best,bestDays,pcts){
  if(!gate('gRec',days.length,5,'Personal records'))return;
  const refs=a=>a.slice(-3).join(', ');
  const rec=[['Best dive',best,refs(bestDays)]];
  const most=t=>{const c=full.map(d=>({d,c:d.rounds.filter(r=>r.p>=t).length}));const m=c.length?Math.max(...c.map(x=>x.c)):0;return {m,ds:c.filter(x=>x.c===m).map(x=>'#'+x.d.day)}};
  const a=most(85); if(a.m>0) rec.push(['Most Deep cuts or better in one dive',a.m,refs(a.ds)]);
  const b=most(60); if(b.m>0) rec.push(['Most Rare or better in one dive',b.m,refs(b.ds)]);
  let run=0,bestRun=0,end=null; days.forEach(d=>{run=d.total>=300?run+1:0;if(run>bestRun){bestRun=run;end=d.day}});
  if(bestRun>=2) rec.push(['Longest run of 300+ scores',`${bestRun} dives`,`up to #${end}`]);
  const wk=new Map(); days.forEach(d=>{const m=weekStart(d.day);if(!wk.has(m))wk.set(m,[]);wk.get(m).push(d.total)});
  const wks=[...wk].filter(([,v])=>v.length>=3).map(([m,v])=>({m,avg:mean(v)})).sort((x,y)=>y.avg-x.avg);
  if(wks.length) rec.push(['Best week (average)',r0(wks[0].avg),`week of ${fmtShort(wks[0].m)}`]);
  if(pcts.length){const m=Math.max(...pcts);rec.push(['Best “better than”',m+'%',refs(days.filter(d=>d.pct===m).map(d=>'#'+d.day))])}
  $('records').innerHTML=`<table><tr><th>Record</th><th class="n">Value</th><th>When</th></tr>${rec.map(([l,v,w])=>`<tr><td>${esc(l)}</td><td class="n"><b>${esc(v)}</b></td><td class="muted">${esc(w)}</td></tr>`).join('')}</table>`}

/* ---------- share card ---------- */
let shareFile=null;
function drawShare(d){
  const c=$('shareCanvas'),x=c.getContext('2d'),W=1080,H=1080,b=bearing(d.total);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#103a62');g.addColorStop(1,'#04101f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const F=(w,s)=>`${w} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#8fa6bd';x.font=F(700,40);x.fillText('TRACKRILL',80,120);
  x.textAlign='right';x.font=F(600,40);x.fillText(`Day #${d.day}`,W-80,120);x.font=F(400,32);x.fillText(dateOf(d.day).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}),W-80,166);
  x.textAlign='center';x.fillStyle='#ffffff';x.font=F(800,230);x.fillText(String(d.total),W/2,450);
  x.fillStyle='#b8c7d6';x.font=F(400,38);x.fillText(`points · ${(d.total*10).toLocaleString('en')} m deep`,W/2,515);
  x.fillStyle=TC[b.t];x.font=F(700,66);x.fillText(b.n,W/2,610);
  x.fillStyle='#b8c7d6';x.font=F(400,34);x.fillText(b.txt,W/2,662);
  if(d.pct!=null){x.fillStyle='#ffffff';x.font=F(600,36);x.fillText(`Better than ${d.pct}% of players`,W/2,722)}
  if(d.rounds&&d.rounds.length===7){const s=112,gap=20,x0=(W-(7*s+6*gap))/2,y0=790;
    d.rounds.forEach((r,i)=>{const xx=x0+i*(s+gap);x.fillStyle=TC[r.p];x.beginPath();if(x.roundRect)x.roundRect(xx,y0,s,s,22);else x.rect(xx,y0,s,s);x.fill();
      x.fillStyle=r.p===0?'#ffffff':'#0b1a2b';x.font=F(800,40);x.fillText(String(r.p),xx+s/2,y0+s/2+14)})}
  else{x.fillStyle='#8fa6bd';x.font=F(400,34);x.fillText('Score only',W/2,850)}
  x.fillStyle='#8fa6bd';x.font=F(400,30);x.fillText('Krillion daily dive · tracked with Trackrill',W/2,1010);
}
function openShare(d){drawShare(d);$('shareModal').classList.remove('hidden');$('shareMsg').textContent='';shareFile=null;$('shareGo').classList.add('hidden');
  $('shareCanvas').toBlob(bl=>{if(!bl)return;shareFile=new File([bl],`trackrill-day-${d.day}.png`,{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[shareFile]}))$('shareGo').classList.remove('hidden')}catch(_){}},'image/png');
  $('shareGo').onclick=async()=>{if(!shareFile)return;try{await navigator.share({files:[shareFile],text:`Krillion Day #${d.day}: ${d.total} (${bearing(d.total).n})`})}catch(e){if(!e||e.name!=='AbortError')alertMsg('shareMsg','Sharing didn’t work here. Use Download image instead.',true)}};
  $('shareDl').onclick=()=>{if(!shareFile)return;const a=document.createElement('a');a.href=URL.createObjectURL(shareFile);a.download=shareFile.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};}
$('shareClose').onclick=()=>$('shareModal').classList.add('hidden');
$('shareModal').addEventListener('click',e=>{if(e.target.id==='shareModal')$('shareModal').classList.add('hidden')});
$('latestShare').onclick=()=>{const f=sorted().filter(x=>x.rounds&&x.rounds.length===7);if(f.length)openShare(f.at(-1))};

/* ---------- day view ---------- */
let dayOpen=null, lastView='dash';
function openDay(n){const cur=views.find(v=>!$('v-'+v).classList.contains('hidden'));if(cur&&cur!=='day')lastView=cur;dayOpen=n;showView('day')}
$('dayBack').onclick=()=>showView(lastView||'dash');
function stepDay(k){const ds=sorted(),i=ds.findIndex(x=>x.day===dayOpen);if(i<0)return;const j=i+k;if(j>=0&&j<ds.length){dayOpen=ds[j].day;renderDay();window.scrollTo(0,0)}}
$('dayPrev').onclick=()=>stepDay(-1); $('dayNext').onclick=()=>stepDay(1);
$('latestOpen').onclick=()=>{const f=sorted().filter(x=>x.rounds&&x.rounds.length===7);if(f.length)openDay(f.at(-1).day)};
function renderDay(){
  const days=sorted(), i=days.findIndex(x=>x.day===dayOpen);
  $('dayPrev').disabled=i<=0; $('dayNext').disabled=i<0||i>=days.length-1;
  if(i<0){$('dayView').innerHTML='<p class="muted">This day isn’t logged.</p>';return}
  const d=days[i], b=bearing(d.total), N=days.length, others=days.filter(x=>x.day!==d.day).map(x=>x.total), prev=days[i-1];
  const full=days.filter(x=>x.rounds&&x.rounds.length===7), R=allRounds(full), MINC=4;
  const sign=x=>`<b style="color:${x>0?'var(--good)':x<0?'var(--bad)':'var(--ink)'}">${deltaTxt(x)}</b>`;
  const chips=[];
  if(prev) chips.push(prev.day===d.day-1?(d.total===prev.total?'same as the day before':`${sign(d.total-prev.total)} vs the day before`):`${sign(d.total-prev.total)} vs your previous dive (#${prev.day})`);
  if(others.length>=2) chips.push(`${sign(d.total-mean(others))} vs your average`);
  if(others.length){const rank=1+others.filter(x=>x>d.total).length,ties=others.some(x=>x===d.total);
    chips.push(rank===1?`<span class="pill">${ties?'Ties your best':'Your best day'}</span>`:`${ordinal(rank)} best of ${N}`)}
  const pOthers=days.filter(x=>x.pct!=null&&x.day!==d.day).map(x=>x.pct);
  const before=days.slice(0,i).reduce((a,x)=>a+x.total,0)*10, after=before+d.total*10;
  const passed=LANDMARKS.filter(l=>l.m>before&&l.m<=after).map(l=>l.n);
  const fk=x=>x>=1000?`${(x/1000).toLocaleString('en',{maximumFractionDigits:1})} km`:`${r0(x)} m`;
  let h=`<div class="dv-head"><h2 style="font-size:20px;margin:0">Day #${d.day}</h2><button class="o" id="dayShare" style="padding:4px 10px;font-size:13px">Share</button><span class="muted">${dateOf(d.day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</span></div>
    <p style="margin:10px 0 4px"><b style="font-size:34px">${d.total}</b> <b style="color:${TC[b.t]};font-size:18px">${b.n}</b> <span class="muted">${esc(b.txt)}</span></p>
    ${d.pct!=null?`<p style="margin:0 0 6px">Better than <b>${d.pct}%</b> of that day’s players${pOthers.length>=3?` <span class="muted">(you usually beat ${r0(mean(pOthers))}%)</span>`:''}</p>`:''}
    ${chips.length?`<p style="margin:0 0 6px">${chips.join(' <span class="muted">·</span> ')}</p>`:''}
    <p class="muted" style="margin:0 0 12px">Total depth after this dive: ${fk(after)}${passed.length?` · passed ${passed.map(esc).join(', ')}`:''}</p>`;
  if(!d.rounds||d.rounds.length!==7){$('dayView').innerHTML=h+'<p class="muted">Only the score was logged for this day, so there are no answers to show.</p>';$('dayShare').onclick=()=>openShare(d);return}
  const rs=d.rounds, hasPicks=rs.some(r=>r.picks!=null);
  const ca={};CATS.forEach(c=>{const a=R.filter(r=>r.cat===c&&r.day!==d.day);if(a.length>=MINC)ca[c]=mean(a.map(r=>r.p))});
  h+=`<p style="margin:0 0 10px">${[100,85,60,30,10,0].filter(t=>rs.some(r=>r.p===t)).map(t=>`${tierDot(t)}${rs.filter(r=>r.p===t).length}× ${TIER[t]}`).join(' &nbsp;')}</p>
    <div class="tscroll"><table class="rounds"><tr><th class="n">#</th><th>Question</th><th>Your answer</th><th class="n">Points</th><th>Category</th><th class="n">vs your usual</th>${hasPicks?'<th class="n">Picked by</th>':''}</tr>
    ${rs.map((r,k)=>{const dv=ca[r.cat]!=null?r.p-ca[r.cat]:null;const blank=r.un&&(r.a==='—'||r.a==='-'||!r.a.trim());
      return `<tr><td class="n">${k+1}</td><td>${esc(r.q)}</td><td>${blank?'<span class="muted">nothing typed</span>':esc(r.a)+(r.un?' <span class="pill">not accepted</span>':'')}${r.pl?' <span class="pill">PL</span>':''}</td>
      <td class="n" style="white-space:nowrap"><b style="color:${TC[r.p]}">${r.p}</b> <span class="muted">${TIER[r.p]}</span></td><td>${esc(r.cat)}</td>
      <td class="n">${dv==null?'<span class="muted">–</span>':sign(r0(dv))}</td>${hasPicks?`<td class="n">${r.picks!=null?r.picks.toLocaleString('en'):'–'}</td>`:''}</tr>`}).join('')}</table></div>
    <p class="muted" style="margin:8px 0 0;font-size:13px">“vs your usual” compares each answer with your average in that category on other days${Object.keys(ca).length<CATS.length?'; – means too few questions in that category yet':''}.</p>`;
  $('dayView').innerHTML=h;$('dayShare').onclick=()=>openShare(d);
}

/* ---------- backup ---------- */
const BK_KEY=KEY+'-lastbackup';
function lastBackup(){try{const v=+localStorage.getItem(BK_KEY);return v>0?v:null}catch(_){return null}}
function agoTxt(ms){const n=Math.floor((Date.now()-ms)/864e5);return n<=0?'today':n===1?'yesterday':n+' days ago'}
function renderBackupInfo(){const t=lastBackup();$('backupInfo').textContent=t?`Last backup: ${agoTxt(t)}.`:'No backup made in this browser yet.'}
function markBackup(){try{localStorage.setItem(BK_KEY,String(Date.now()))}catch(_){}renderBackupInfo();$('bkReminder').innerHTML=''}
function renderBkReminder(days){const el=$('bkReminder'),t=lastBackup(),due=days.length>=10&&(!t||Date.now()-t>14*864e5);
  el.innerHTML=due?`<div class="banner"><span>${t?`Your last backup was ${agoTxt(t)}.`:'You haven’t made a backup yet.'} A backup keeps your dives safe if this browser’s data is cleared.</span><button class="o" id="goBackup" style="padding:4px 10px">Back up now</button></div>`:'';
  if(due)$('goBackup').onclick=()=>showView('data')}
const bkName=()=>`krillion-backup-${new Date().toISOString().slice(0,10)}.json`;
function bkFile(){for(const type of ['application/json','text/plain']){try{const f=new File([JSON.stringify(store)],bkName(),{type});if(navigator.canShare&&navigator.canShare({files:[f]}))return f}catch(_){}}return null}
if(bkFile())$('btnShareBackup').classList.remove('hidden');
$('btnShareBackup').onclick=async()=>{const f=bkFile();if(!f)return;try{await navigator.share({files:[f],title:'Trackrill backup'});markBackup();alertMsg('dataMsg','Backup shared. Keep the file somewhere safe, like Files or Drive.',false)}catch(e){if(e&&e.name==='AbortError')return;alertMsg('dataMsg','Sharing didn’t work here. Use Export backup instead.',true)}};
async function askPersist(){try{if(navigator.storage&&navigator.storage.persist&&!(await navigator.storage.persisted()))await navigator.storage.persist()}catch(_){}}

let DL=null;try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(x=>{DL=x}).catch(()=>{})}catch(_){}
function download(name,text,type){if(DL){DL.save({filename:name,data:text}).catch(()=>alertMsg('dataMsg','The download was cancelled or blocked. Use Copy backup instead.',true));return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('btnExport').onclick=()=>{download(bkName(),JSON.stringify(store),'application/json');markBackup();alertMsg('dataMsg','Backup downloaded.',false)};
$('btnCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(store));markBackup();alertMsg('dataMsg','Backup copied. Paste it into a text file to keep it, or into Restore from text.',false)}catch(_){alertMsg('dataMsg','Copying was blocked by the browser. Use Export backup instead.',true)}};
$('btnPasteRestore').onclick=()=>{try{const d=JSON.parse($('restoreText').value);if(!Array.isArray(d.days))throw 0;
  const map=new Map(store.days.map(x=>[x.day,x]));const ok=d.days.map(normDay).filter(Boolean);if(!ok.length)throw 0;ok.forEach(x=>map.set(x.day,x));
  store.days=[...map.values()];save();renderAll();$('restoreText').value='';alertMsg('dataMsg',`Restored ${ok.length} days (merged with what was here).`,false)}
  catch(_){alertMsg('dataMsg','That text is not a Krillion tracker backup.',true)}};
$('btnCsv').onclick=()=>{
  const rows=[['day','date','round','question','answer','points','category','polish','no_match','picks']];
  for(const d of sorted())(d.rounds||[]).forEach((r,i)=>rows.push([d.day,dateOf(d.day).toISOString().slice(0,10),i+1,r.q,r.a,r.p,r.cat,r.pl?1:0,r.un?1:0,r.picks??'']));
  download('krillion-answers.csv','﻿'+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv');
};
$('fileImport').onchange=e=>{
  const f=e.target.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=()=>{try{const d=JSON.parse(rd.result);if(!Array.isArray(d.days))throw 0;
      const map=new Map(store.days.map(x=>[x.day,x]));const ok=d.days.map(normDay).filter(Boolean);if(!ok.length)throw 0;ok.forEach(x=>map.set(x.day,x));
      store.days=[...map.values()];save();renderAll();alertMsg('dataMsg',`Imported ${ok.length} days (merged with what was here).`,false)}
    catch(_){alertMsg('dataMsg','That file is not a Krillion tracker backup.',true)}e.target.value=''};
  rd.readAsText(f);
};
$('btnReset').onclick=e=>{const b=e.target;if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Click again to reset';setTimeout(()=>{b.dataset.armed='';b.textContent='Delete all data'},4000);return}
  store={v:1,days:seed()};save();renderAll();b.dataset.armed='';b.textContent='Delete all data';alertMsg('dataMsg','All data deleted.',false)};

/* ---------- nav ---------- */
const views=['dash','add','hist','data','day'];
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));
  showView(b.dataset.v);};
function showView(v){views.forEach(x=>$('v-'+x).classList.toggle('hidden',x!==v));
  document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));
  if(v==='dash')renderDash(); if(v==='hist')renderHist(); if(v==='day')renderDay(); window.scrollTo(0,0)}
function renderAll(){renderDash();renderHist();if(!$('v-day').classList.contains('hidden'))renderDay()}
const THEME_KEY='krillion-theme';
function themeMode(){try{return localStorage.getItem(THEME_KEY)||'auto'}catch(_){return 'auto'}}
function applyTheme(){const m=themeMode(),root=document.documentElement,v=root.dataset.theme;
  const eff=m!=='auto'?m:(v==='dark'||v==='light'?v:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
  if(root.dataset.mode!==eff){root.dataset.mode=eff;if(document.readyState!=='loading'&&typeof renderDash==='function')renderDash()}
  $('btnTheme').textContent='Theme: '+m[0].toUpperCase()+m.slice(1)}
$('btnTheme').onclick=()=>{const order=['auto','dark','light'],n=order[(order.indexOf(themeMode())+1)%3];try{localStorage.setItem(THEME_KEY,n)}catch(_){}applyTheme()};
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(_){}
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
applyTheme();
$('verNo').textContent=APP_VERSION;$('changelog').innerHTML=CHANGELOG.map(([v,dt,txt])=>`<li><b style="color:var(--ink)">${v}</b> <span class="muted">(${dt})</span>: ${esc(txt)}</li>`).join('');
// Clipboard paste: one tap reads the copied results page and runs the normal parser.
if(navigator.clipboard&&typeof navigator.clipboard.readText==='function'&&navigator.permissions&&navigator.permissions.query){
  const bc=$('btnClip');navigator.permissions.query({name:'clipboard-read'}).then(()=>{bc.classList.remove('hidden');$('btnParse').className='o'}).catch(()=>{});
  bc.onclick=async()=>{let txt='';
    try{txt=await navigator.clipboard.readText()}catch(_){alertMsg('parseMsg','The browser blocked clipboard access. Paste into the box above instead (Ctrl+V, or long-press and Paste).',true);return}
    if(!txt.trim()){alertMsg('parseMsg','The clipboard is empty. Copy the whole results page first.',true);return}
    $('paste').value=txt;$('btnParse').click();
    if(!pending.length)$('paste').value='';};
}
// Installable app (only in the hosted build, which has a manifest).
const IS_SITE=!!document.querySelector('link[rel="manifest"]');
if(IS_SITE){
  if(window.top!==window.self){document.body.textContent='Open Trackrill in its own tab.';throw new Error('framed')}
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  let deferred=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('btnInstall').classList.remove('hidden')});
  $('btnInstall').onclick=async()=>{if(!deferred)return;$('btnInstall').classList.add('hidden');deferred.prompt();try{await deferred.userChoice}catch(_){}deferred=null};
  window.addEventListener('appinstalled',()=>{deferred=null;$('btnInstall').classList.add('hidden')});
  const IOS_KEY='trackrill-ios-card-closed';
  const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let closed=false;try{closed=localStorage.getItem(IOS_KEY)==='1'}catch(_){}
  if(isIOS&&!standalone&&!closed)$('iosCard').classList.remove('hidden');
  $('iosClose').onclick=()=>{$('iosCard').classList.add('hidden');try{localStorage.setItem(IOS_KEY,'1')}catch(_){}};
  if('serviceWorker' in navigator){
    let reloading=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)return;reloading=true;location.reload()});
    navigator.serviceWorker.register('sw.js').then(reg=>{
      const offer=w=>{$('updBar').classList.remove('hidden');$('btnUpd').onclick=()=>w.postMessage('skipWaiting')};
      if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
      reg.addEventListener('updatefound',()=>{const w=reg.installing;if(!w)return;
        w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
    }).catch(()=>{});
  }
}
renderBackupInfo();
prefillQuick();
if(!window.Chart){document.querySelector('main').insertAdjacentHTML('afterbegin','<p class="err">Charts could not load. Reload the page to try again.</p>')}
renderAll();
