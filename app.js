const KEY='krillion-tracker-blank-v1';
const CATS=["Geography","Brands & tech","Entertainment","Sports","Food & drink","Nature & science","People & society","Everyday & general"];
const BASE_DAY=90, BASE_DATE=Date.UTC(2026,9,13);
const RULES=JSON.parse(document.getElementById('rules').textContent).map(([c,r])=>[c,new RegExp(r,'i')]);
// which sub-topics a question belongs to, remembered per question so long histories render quickly
const subMemo=new Map();
function subsOf(q){let v=subMemo.get(q);if(!v){v=SUBS.map(([,re])=>re.test(q));subMemo.set(q,v)}return v}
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
const ruleCat=q=>{for(const [c,r] of RULES) if(r.test(q)) return c; return null};
const STOPW=new Set(['name','something','type','types','that','with','from','have','your','like','count','only','word','words','what','which','they','their','this','there','than','more','most','other','also','over','under','into','used','uses','does','dont','don’t','doesn','isn','aren','named','name’s','called','known','thing','things','someone','anything','each','every','least','some']);
const qWords=q=>[...new Set((q.toLowerCase().match(/\p{L}{4,}/gu)||[]).filter(w=>!STOPW.has(w)))];
// learns from saved days: same question -> same category; words from questions whose category you changed; answers you tagged Polish
function learnIdx(){const q=new Map(),a=new Map(),w={},all={};
  for(const d of sorted())for(const r of d.rounds||[]){if(r.chk)continue;q.set(r.q.trim().toLowerCase(),r.cat);
    if(!r.un&&r.a)a.set(r.a.trim().toLowerCase(),!!r.pl);
    const ws=qWords(r.q);ws.forEach(x=>{(all[x]=all[x]||{})[r.cat]=(all[x][r.cat]||0)+1});
    const rc=ruleCat(r.q)||'Everyday & general';if(rc!==r.cat)ws.forEach(x=>{(w[x]=w[x]||{})[r.cat]=1})}
  // a learned word only counts if most saved questions containing it share that category
  for(const x in w)for(const c in w[x]){const tot=Object.values(all[x]).reduce((s,n)=>s+n,0);if(all[x][c]/tot<0.6)delete w[x][c]}
  return {q,a,w}}
const guessCatInfo=(q,L)=>{
  if(L){const k=q.trim().toLowerCase();if(L.q.has(k))return {cat:L.q.get(k),sure:true};
    const sc={};qWords(q).forEach(x=>{const m=L.w[x];if(m)for(const c in m)sc[c]=(sc[c]||0)+1});
    const s=Object.entries(sc).filter(([c])=>CATS.includes(c)).sort((a,b)=>b[1]-a[1]);
    if(s.length&&s[0][1]>=2&&(s.length<2||s[0][1]>s[1][1]))return {cat:s[0][0],sure:true};
    const rc=ruleCat(q);if(rc)return {cat:rc,sure:true};
    if(s.length&&(s.length<2||s[0][1]>s[1][1]))return {cat:s[0][0],sure:false};}
  const rc=ruleCat(q);if(rc)return {cat:rc,sure:true};
  return {cat:"Everyday & general",sure:EVERYDAY.test(q)}};
const PL_WORD=/\bpol(and|ish|ska|ski|skie|sk[ai])\b/i, PL_MAYBE=/(sz|cz|rz|dz|wicz)|(ski|cki|ska|cka|owo|ice)\b/i, NOT_PL=/czech|czar/i;
// migrate older saved data: v1 had no "People & society"
const DATA_V=2;
function migrate(d){if((+d.v||1)<2){const P=RULES.find(x=>x[0]==='People & society');if(P)d.days.forEach(x=>(x.rounds||[]).forEach(r=>{if(r.cat==='Everyday & general'&&P[1].test(r.q))r.cat='People & society'}))}d.v=DATA_V;return d}
const guessCat=q=>guessCatInfo(q).cat;
const TOUCH=(()=>{try{return matchMedia('(pointer: coarse)').matches}catch(_){return false}})(),tap=TOUCH?'tap':'click',Tap=TOUCH?'Tap':'Click';
const APP_VERSION='1.5.3';
const CHANGELOG=[['1.5.3','13 Dec 2026','Move links say when a chat app has cut them short, and how much arrived; opening a move link on a device that never had Trackrill no longer loses the “Add dives?” question'],['1.5.2','13 Dec 2026','“Open backup file” is now called “Import backup”; picking a backup file no longer asks for microphone or camera access on Android; Backup and restore is split into Save a backup, Restore and Your answers, so it’s clear which buttons save and which load'],['1.5.1','13 Dec 2026','Version history in Settings is now a short list of versions: open one to see what changed; buttons and tips say “tap” on phones and “click” on computers; new depth landmarks about a month apart for the first few years, each with a line saying what it is: from the wiring in a Tesla and the Nürburgring to the Wall in Game of Thrones, the Proclaimers’ 500 miles and the Great Barrier Reef, plus great rivers; the Statue of Liberty and the Eiffel Tower are gone; small fixes: skill web names no longer cut off on narrow phones, unusable buttons look faded, wide tables fade at the edge while there’s more to scroll to, the calendar no longer marks days you didn’t log'],['1.5.0','13 Dec 2026','Step-by-step tutorial for adding a day, with a practice dive that isn’t saved (replay it from Settings); example dashboard with made-up dives; after your first save, a tip on installing Trackrill that matches your browser; clearer update prompt, and a “What’s new” note after each update; move to a new phone with a backup file: Send backup on the old one, then share the file straight into Trackrill (Android, installed) or use Import backup, with a step-by-step “Move your dives here” guide; or send your dives with one link (all of them, or only recent ones); “Next unlock” line on the dashboard; a paste that can’t be read now shows what’s missing; total depth instead of a streak under Days played'],['1.4.0','13 Dec 2026','Share the results text straight into the installed app (Android); edit or delete a saved day (delete asks to confirm, and can be undone); notes on a day, searchable in History; long-press shortcuts on the app icon; Settings tab with the theme switch; calendar moved into History as a List / Calendar switch; clearer Add day instructions, and text pasted from the keyboard’s clipboard is read straight away; better-than-% chart removed; faster History with long logs; changelog without dates'],['1.3.2','13 Dec 2026','Fix: “Last backup” counts calendar days, so a backup from last night shows as yesterday, not today; it also shows the date'],['1.3.1','12 Dec 2026','Fixes: month and week stats follow today’s date; calendar reaches the current month; clearer “Your catch” pop-up that opens over the whole column, with decimals under 1%; gentle fade animations (off with reduced motion)'],['1.3.0','12 Dec 2026','Share card; better-than-% chart; last-week recap; personal records; backup reminders and share-sheet backup; iPhone storage note; paste preview with Save first and aligned columns; bottom tabs on phones; new fun stats with up and down wording, “since you last checked”, and fresher sets that mix themes and skip zero results; new “People & society” category (older data moves over automatically); categories and Polish tags learned from your own corrections; “Polish?” suggestion; skill web with a last-30-days line and tier rings'],['1.2.0','12 Dec 2026','Trackrill: now a website you can install as an app (GitHub Pages), works offline, updates itself; a Paste from clipboard button and instant reading when you paste; phone-friendly results reading; category check “✓ OK” button'],
 ['1.1.0','7 Dec 2026','Calendar behind the calendar icon, with a full day view (also from Latest dive and History); month-vs-month card; history filters; category check after pasting; “not logged yet” reminder; phone layout; theme switch; game colours and day bearing; depth landmarks; richer latest dive card; more fun stats; version and changelog'],
 ['1.0.1','6 Dec 2026','Latest dive card; first-run guide; stats unlock as you add days; rotating fun stats; copy and restore backup'],
 ['1.0.0','6 Dec 2026','First version: paste the day’s results (or just the score), dashboard with score trend, skill web, tiers, categories and fun stats, history with search, backup and CSV export']];
function normDay(d){if(!d||typeof d.day!=='number'||!isFinite(d.day)||typeof d.total!=='number'||!isFinite(d.total))return null;
  const rounds=Array.isArray(d.rounds)?d.rounds.filter(r=>r&&typeof r==='object').map(r=>({q:String(r.q??''),a:String(r.a??''),p:[0,10,30,60,85,100].includes(+r.p)?+r.p:0,picks:Number.isFinite(r.picks)?r.picks:null,un:!!r.un,cat:CATS.includes(r.cat)?r.cat:guessCat(String(r.q??'')),pl:!!r.pl,...(r.chk?{chk:true}:{})})):[];
  const note=typeof d.note==='string'?d.note.trim().slice(0,NOTE_MAX):'';
  return {day:Math.round(d.day),total:Math.max(0,Math.round(d.total)),pct:Number.isFinite(d.pct)?d.pct:null,rounds:rounds.length===7?rounds:[],...(note?{note}:{})}}
const NOTE_MAX=300;

let DEMO=false,realStore=null;
let store=load();
function seed(){return migrate({v:1,days:JSON.parse(document.getElementById('seed').textContent)}).days}
function load(){try{const s=localStorage.getItem(KEY);if(s){const d=JSON.parse(s);if(Array.isArray(d.days)){d.days=d.days.map(normDay).filter(Boolean);if((+d.v||1)<DATA_V){migrate(d);d._mig=1}const have=new Set(d.days.map(x=>x.day));seed().forEach(x=>{if(!have.has(x.day))d.days.push(x)});return d}}}catch(e){}return {v:DATA_V,days:seed()}}
let saveWarned=false;
if(store._mig){delete store._mig;save()}
function save(){if(DEMO)return;try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){if(!saveWarned){saveWarned=true;alertMsg('dataMsg','Could not save in this browser. Use Download backup file to keep your data.',true)}}}
function sorted(){return [...store.days].sort((a,b)=>a.day-b.day)}

const REDUCED=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// hide an element after a short fade (instant when reduced motion is on)
function fadeHide(el,cls){if(!el||el.classList.contains('hidden'))return;if(REDUCED()){el.classList.add('hidden');return}
  const k=cls||'fading';el.classList.add(k);setTimeout(()=>{el.classList.remove(k);el.classList.add('hidden')},150)}
function replay(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function alertMsg(id,t,bad){const el=$(id);el.textContent=t;el.className='msg '+(bad?'err':'ok');el.style.animation='none';void el.offsetWidth;el.style.animation=''}

/* ---------- parsing ---------- */
function parseText(t){
  t=t.replace(/\r/g,'');
  const blocks=t.split(/(?=KRILLION\s*(?:⟲\s*)?(?:Day|Dive)\s*#\d+)/).filter(b=>/^(KRILLION)/.test(b.trim()));
  const out=[],problems=[],LX=learnIdx();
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
        const gi=guessCatInfo(q,LX),ak=ans.trim().toLowerCase(),known=LX.a.get(ak),pl=!un&&(known===true||(known!==false&&(PL_CHARS.test(ans)||PL_WORD.test(ans)||PL_WORD.test(q))));
        rounds.push({q,a:ans,p:[0,10,30,60,85,100].includes(pts)?pts:0,picks,un,cat:gi.cat,pl,...(gi.sure?{}:{chk:true}),...(!pl&&!un&&known===undefined&&PL_MAYBE.test(ans)&&!NOT_PL.test(ans)?{plq:true}:{})});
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

const charts={};
function chart(id,cfg){if(charts[id])charts[id].destroy();if(!window.Chart)return;if(REDUCED())Chart.defaults.animation=false;else if(Chart.defaults.animation)Chart.defaults.animation.duration=0;if(!REDUCED())cfg.options=Object.assign({},cfg.options,{plugins:Object.assign({},cfg.options&&cfg.options.plugins,{tooltip:Object.assign({animation:{duration:160,easing:'easeOutQuad'}},cfg.options&&cfg.options.plugins&&cfg.options.plugins.tooltip)})});charts[id]=new Chart($(id),cfg)}
// bar charts: hovering or tapping an axis label below a bar shows that bar's tooltip too
const labelHover={id:'labelHover',afterEvent(c,args){const e=args.event,a=c.chartArea;if(c.config.type!=='bar'||!c.scales.x)return;
  if(e.type==='mouseout'){return}if(e.y<=a.bottom||e.x<a.left||e.x>a.right)return;
  const i=c.scales.x.getValueForPixel(e.x);if(i==null||i<0||i>=c.data.labels.length)return;
  const act=c.data.datasets.map((d,di)=>({datasetIndex:di,index:i}));c.tooltip.setActiveElements(act,{x:e.x,y:a.bottom});c.setActiveElements(act);args.changed=true}};
if(window.Chart)Chart.register(labelHover);
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}

const GATE={trend:3,avg7:7,dist:1,radar:5,cat:5,sw:10,sub:10,halves:14,week:21,pct:3};
function lockHtml(have,need,what){const left=need-have;return `<div class="lock"><b>Unlocks at ${need} days</b><br>${esc(what)} needs ${left} more day${left>1?'s':''} of answers.<div class="bar"><i style="width:${Math.min(100,r0(have/need*100))}%"></i></div></div>`}
function gate(id,have,need,what){const el=$(id),ok=have>=need;el.querySelector('.gbody').classList.toggle('hidden',!ok);const l=el.querySelector('.glock');l.innerHTML=ok?'':lockHtml(have,need,what);return ok}
let funNext=false;
const P3=Math.floor(Date.now()/864e5/3)+1;
// spaced so a regular player passes one every few weeks in the first two years (about 3 km a day);
// the Burj Khalifa stays so even a weak first dive gets a "Passed" chip; d says what each one is
const lmName=l=>l.d?`${l.n} (${l.d})`:l.n, lmChip=l=>l.d?`${l.n}, ${l.d}`:l.n;
const LANDMARKS=[{n:'the Burj Khalifa',d:'the world’s tallest building',m:828},{n:'Lake Baikal’s depth',d:'the world’s deepest lake',m:1642},{n:'the wiring in a Tesla Model S',d:'every cable laid end to end',m:3000},{n:'Mount Everest',d:'the world’s highest mountain',m:8849},{n:'the Mariana Trench',d:'the deepest point of any ocean',m:10994},{n:'the Nürburgring Nordschleife',d:'the “Green Hell” race track in Germany',m:20832},{n:'a marathon',d:'',m:42195},{n:'the edge of space',d:'the Kármán line',m:100000},{n:'the Berlin Wall',d:'all the way round West Berlin',m:155000},{n:'the Paris Métro',d:'every line laid end to end',m:245600},{n:'the Thames',d:'the longest river entirely in England',m:346000},{n:'the ISS orbit',d:'where the space station flies',m:408000},{n:'the Wall in Game of Thrones',d:'300 miles of ice, per the books',m:483000},{n:'the English Channel',d:'end to end',m:560000},{n:'Lake Baikal end to end',d:'the world’s oldest lake',m:636000},{n:'the Po',d:'Italy’s longest river',m:682000},{n:'the Proclaimers’ 500 miles',d:'“I would walk 500 miles”',m:805000},{n:'the Oder',d:'the river on the Polish–German border',m:840000},{n:'the Meuse',d:'from France through Belgium to the Netherlands',m:925000},{n:'the Loire',d:'France’s longest river',m:1012000},{n:'the Vistula',d:'Poland’s longest river',m:1047000},{n:'the Elbe',d:'the river of Dresden and Hamburg',m:1091000},{n:'the length of Italy',d:'',m:1185000},{n:'the Trans-Alaska Pipeline',d:'the oil pipeline across Alaska',m:1288000},{n:'the Fraser',d:'the longest river within British Columbia',m:1368000},{n:'the Oka',d:'the Volga’s largest right-bank tributary',m:1500000},{n:'the Proclaimers’ 500 more',d:'“…and I would walk 500 more”',m:1609000},{n:'the Platte',d:'a river across Nebraska',m:1690000},{n:'the Limpopo',d:'Kipling’s “great grey-green, greasy” river',m:1800000},{n:'the Tigris',d:'a river of ancient Mesopotamia',m:1950000},{n:'the Orinoco',d:'one of South America’s longest rivers',m:2101000},{n:'the Dnieper',d:'the river through Kyiv',m:2201000},{n:'the Great Barrier Reef',d:'the world’s largest coral reef system',m:2300000},{n:'the first Tour de France',d:'the whole 1903 race',m:2428000},{n:'the Paraguay River',d:'the river of Asunción',m:2549000},{n:'the Amu Darya',d:'the river that once fed the Aral Sea',m:2620000},{n:'the Zambezi',d:'the river of Victoria Falls',m:2740000},{n:'the Danube',d:'Europe’s second-longest river',m:2850000},{n:'Mark Watney’s drive in The Martian',d:'across Mars to Schiaparelli crater',m:3235000},{n:'the Mediterranean',d:'west to east',m:3860000},{n:'the way to Earth’s core',d:'',m:6371000},{n:'a trip straight through the Earth',d:'',m:12742000},{n:'the Great Wall of China',d:'',m:21196000},{n:'the edge of a Minecraft world',d:'counting a block as a metre',m:29999984},{n:'the Equator',d:'all the way round',m:40075000},{n:'Captain Nemo’s voyage',d:'in 20,000 Leagues Under the Seas',m:80000000},{n:'the distance to the Moon',d:'',m:384400000}];
function seededShuffle(a,seed){a=[...a];let s=seed>>>0||1;for(let i=a.length-1;i>0;i--){s=(s*1103515245+12345)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

function todayNum(){try{const s=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const ms=Date.parse(s+'T00:00:00Z');return Number.isFinite(ms)?BASE_DAY+Math.round((ms-BASE_DATE)/864e5):null}catch(_){return null}}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
let calYM=null;
function ymOf(n){const d=dateOf(n);return d.getUTCFullYear()*12+d.getUTCMonth()}
function renderReminder(days){const tn=todayNum(),el=$('reminder');
  if(DEMO||tn==null||!days.length||days.some(d=>d.day===tn)||days.at(-1).day>tn){el.innerHTML='';return}
  el.innerHTML=`<div class="banner"><span>Today's dive <b>#${tn}</b> (${fmtDate(tn)}) isn't logged yet.</span><button class="o" id="goAdd" style="padding:4px 10px">Add it</button></div>`;
  $('goAdd').onclick=()=>document.querySelector('#nav button[data-v=add]').click()}
function renderCal(days){
  const map=new Map(days.map(d=>[d.day,d])); const tn0=todayNum(), first=ymOf(days[0].day), lastLogged=ymOf(days.at(-1).day), last=Math.max(lastLogged,tn0!=null?ymOf(tn0):lastLogged);
  if(calYM==null||calYM<first||calYM>last) calYM=lastLogged;
  const y=Math.floor(calYM/12), m=calYM%12;
  $('calTitle').textContent=`${MONTHS[m]} ${y}`; $('calPrev').disabled=calYM<=first; $('calNext').disabled=calYM>=last;
  const start=Date.UTC(y,m,1), dim=new Date(Date.UTC(y,m+1,0)).getUTCDate(), lead=new Date(start).getUTCDay();
  const tn=todayNum();
  let h=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=>`<div class="h">${w}</div>`).join('')+'<div class="c blank"></div>'.repeat(lead);
  for(let i=1;i<=dim;i++){const n=BASE_DAY+Math.round((Date.UTC(y,m,i)-BASE_DATE)/864e5), d=map.get(n);
    if(d){const b=bearing(d.total);h+=`<div class="c has" tabindex="0" role="button" data-open="${n}" aria-label="Day #${n}, ${d.total} points" style="border-color:${TC[b.t]};background:${TC[b.t]}1f" title="Day #${n} · ${d.total} · ${b.n}"><div>${i} <span class="muted dn">#${n}</span></div><b style="color:${TC[b.t]}">${d.total}</b></div>`}
    else h+=`<div class="c off"><div>${i}${n>=1?` <span class="muted dn">#${n}</span>`:''}</div></div>`}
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
  $('monthBody').innerHTML=`<table class="mt"><tr><th></th><th class="n">${name(B).slice(0,3)}</th><th class="n">${name(A).slice(0,3)}</th><th class="n">Change</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td></tr>`).join('')}</table>`}
// fade the right edge of a table that scrolls sideways, until it's scrolled to the end
function tableHints(){document.querySelectorAll('.tscroll').forEach(el=>{const f=()=>el.classList.toggle('more',el.scrollWidth-el.clientWidth-el.scrollLeft>4);if(!el.dataset.hint){el.dataset.hint='1';el.addEventListener('scroll',f,{passive:true})}f()})}
addEventListener('resize',()=>tableHints());
function renderDash(){
  const days=sorted(); const full=days.filter(d=>d.rounds&&d.rounds.length===7); const R=allRounds(full); const tot=days.map(d=>d.total);
  const empty=!days.length;
  $('emptyMsg').classList.toggle('hidden',!empty); $('dashBody').classList.toggle('hidden',empty);
  if(empty){Object.keys(charts).forEach(k=>{charts[k].destroy();delete charts[k]});return}
  const N=days.length, F=full.length;
  renderReminder(days); renderBkReminder(days); renderMonth(days);
  const grid=css('--line'), sub=css('--sub'), acc=css('--acc'), acc2=css('--acc2');
  const avgAll=mean(R.map(r=>r.p));
  const stat=(name,arr)=>({c:name,n:arr.length,avg:mean(arr.map(r=>r.p)),hi:arr.filter(r=>r.p>=85).length,lo:arr.filter(r=>r.p<=10).length,z:arr.filter(r=>r.p===0).length});
  const kill=id=>{if(charts[id]){charts[id].destroy();delete charts[id]}};

  // KPIs
  const best=Math.max(...tot), bestDays=days.filter(d=>d.total===best).map(d=>'#'+d.day);
  const pcts=days.filter(d=>d.pct!=null).map(d=>d.pct), half=Math.floor(N/2);
  const lk=(need,have)=>['–',`unlocks at ${need} days`];
  const dm=tot.reduce((a,x)=>a+x,0)*10, dk=dm>=1000?`${(dm/1000).toLocaleString('en',{maximumFractionDigits:dm>=1e5?0:1})} km`:`${dm} m`;
  const k=[['Days played',N,`${dk} dived`],['Average',r0(mean(tot)),N>=3?`median ${median(tot)}`:'per day'],['Best',best,bestDays.slice(-3).join(', ')],
    N>=GATE.avg7+1?['Last 7 days',r0(mean(tot.slice(-7))),deltaTxt(mean(tot.slice(-7))-mean(tot))+' vs overall']:['Last 7 days',...lk(GATE.avg7+1,N)],
    N>=GATE.halves?['First half → second half',`${r0(mean(tot.slice(0,half)))} → ${r0(mean(tot.slice(half)))}`,'average per day']:['First half → second half',...lk(GATE.halves,N)],
    pcts.length>=GATE.pct?['Better than (avg)',r0(mean(pcts))+'%',`of players, ${pcts.length} days with data`]:['Better than (avg)',pcts.length?pcts.at(-1)+'%':'–',pcts.length?'latest day; average after 3 days':'shown on results pages']];
  renderNextUnlock(N,F);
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
    if(passed.length&&d.day===days.at(-1).day) chips.push(`<span class="pill">Passed ${esc(lmChip(passed.at(-1)))}</span>`);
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
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',axis:'x',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>`${TIER[tiers[it[0].dataIndex]]} (${tiers[it[0].dataIndex]} pts)`,label:c=>`${c.raw} answer${c.raw===1?'':'s'} · ${pctTxt(c.raw/R.length*100)} of all`}}},scales:{x:{ticks:{color:sub,maxRotation:0,autoSkip:false,callback:function(v,i){return this.chart.width<480?String(tiers[i]):this.chart.data.labels[i]}},grid:{display:false}},y:{ticks:{color:sub,precision:0},grid:{color:grid}}}}}); else kill('cDist');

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

  renderRecap(days); renderRecords(days,full,best,bestDays,pcts);

  // categories
  const byCat=CATS.map(c=>stat(c,R.filter(r=>r.cat===c)));
  if(gate('gRadar',F,GATE.radar,'The skill web')){
    const lastD=days.at(-1).day, rr30=R.filter(r=>r.day>lastD-30), by30=CATS.map(c=>stat(c,rr30.filter(r=>r.cat===c)));
    const show30=F>=10&&rr30.length<R.length&&by30.filter(x=>x.n>=3).length>=3;
    const ds=[{label:'All time',data:byCat.map(x=>x.n>=MINC?r0(x.avg):null),spanGaps:true,borderColor:acc,backgroundColor:acc+'26',borderWidth:2,pointBackgroundColor:acc,pointRadius:3,pointHitRadius:12}];
    if(show30)ds.push({label:'Last 30 days',data:by30.map(x=>x.n>=3?r0(x.avg):null),spanGaps:true,borderColor:acc2,backgroundColor:'transparent',borderDash:[5,4],borderWidth:2,pointBackgroundColor:acc2,pointRadius:3,pointHitRadius:12});
    const NARROW=innerWidth<480,lab=x=>[...(NARROW&&x.c.includes(' & ')?x.c.replace(' & ',' &\n').split('\n'):[x.c]),x.n>=MINC?`${r0(x.avg)} avg`:'too few yet'];
    const TICKS=[10,30,60,85,100], top=Math.max(60,...byCat.filter(x=>x.n>=MINC).map(x=>x.avg),...(show30?by30.filter(x=>x.n>=3).map(x=>x.avg):[]));
    const rmax=TICKS.find(v=>v>=top)||100;
    chart('cRadar',{type:'radar',data:{labels:byCat.map(lab),datasets:ds},
      options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'nearest',intersect:false},
        onClick:(e,els)=>{if(!els.length)return;const c=CATS[els[0].index];$('fCat').value=c;histMax=HIST_STEP;showView('hist');setHistMode('list')},
        onHover:(e,els)=>{e.native&&e.native.target&&(e.native.target.style.cursor=els.length?'pointer':'default')},
        plugins:{legend:{display:show30,labels:{color:sub,boxWidth:14}},tooltip:{callbacks:{title:it=>byCat[it[0].dataIndex].c,
          label:c=>{const x=(c.datasetIndex?by30:byCat)[c.dataIndex];return `${c.dataset.label}: ${c.raw} avg · ${x.n} answers`},footer:()=>`${Tap} to see these answers`}}},
        scales:{r:{min:0,max:rmax,afterBuildTicks:s=>{s.ticks=TICKS.filter(v=>v<=rmax).map(v=>({value:v}))},
          ticks:{display:true,backdropColor:'transparent',color:sub,font:{size:10},callback:v=>`${v} ${TIER[v]||''}`},grid:{color:grid},angleLines:{color:grid},pointLabels:{color:sub,font:{size:NARROW?11:12}}}}}});
  } else kill('cRadar');
  if(gate('gCat',F,GATE.cat,'The category table'))
    $('catTable').innerHTML=`<table><tr><th>Category</th><th class="n">Answers</th><th class="n">Avg</th><th class="n">85+</th><th class="n">10 or less</th><th class="n">Miss</th></tr>`+
      [...byCat].sort((a,b)=>(b.n>=MINC)-(a.n>=MINC)||b.avg-a.avg).map(x=>x.n>=MINC?`<tr><td>${esc(x.c)}</td><td class="n">${x.n}</td><td class="n">${r0(x.avg)}</td><td class="n">${pc(x.hi,x.n)}</td><td class="n">${pc(x.lo,x.n)}</td><td class="n">${x.z}</td></tr>`
        :`<tr class="muted"><td>${esc(x.c)}</td><td class="n">${x.n}</td><td class="n" colspan="4">needs ${MINC-x.n} more question${MINC-x.n>1?'s':''}</td></tr>`).join('')+`</table>`;

  // question types
  const minSub=Math.max(5,Math.ceil(R.length*0.03));
  const subStats=SUBS.map(([n],i)=>stat(n,R.filter(r=>subsOf(r.q)[i])));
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
  // each stat: id, group (sets mix groups), unlock check, days needed, text builder, fresh (about the latest dive)
  const add=(id,g,ok,need,fn,fresh)=>{if(ok){let t='';try{t=fn()}catch(e){t=''}if(t)fun.push({id,g,t,fresh:!!fresh})}else if(need&&need>F)locked.push(need)};
  const upDown=(x,unit)=>{x=r0(x);return x>0?`${x}${unit} above`:x<0?`${-x}${unit} below`:'level with'};
  const mKey=n=>{const d=dateOf(n);return d.getUTCFullYear()*12+d.getUTCMonth()};
  const mName=n=>dateOf(n).toLocaleDateString('en-GB',{month:'long',timeZone:'UTC'});
  const last=days.at(-1), TODAY=Math.max(todayNum()??last.day,last.day), curM=mKey(TODAY), mDays=days.filter(d=>mKey(d.day)===curM), mR=allRounds(mDays.filter(d=>d.rounds&&d.rounds.length===7));
  const sum=tot.reduce((a,b)=>a+b,0);
  const fk=x=>x>=1000?`${(x/1000).toLocaleString('en',{maximumFractionDigits:x>=1e5?0:1})} km`:`${r0(x)} m`;
  const lmText=m=>{const ref=[...LANDMARKS].reverse().find(l=>m>=l.m)||LANDMARKS[0];const times=m/ref.m, tt=times>=10?r0(times):times.toLocaleString('en',{maximumFractionDigits:1});
    return m<ref.m?`${pc(m,ref.m)} of ${lmName(ref)}`:times<1.15?`just past ${lmName(ref)}`:`${tt}× ${lmName(ref)}`};
  const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
  const WD=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];

  // your journey
  add('since','journey',N>=1,1,()=>`You've been diving since #${days[0].day} (${fmtDate(days[0].day)}): ${N} dive${N>1?'s':''} logged, ${sum.toLocaleString('en')} points in total.`);
  add('milestone','journey',N>=10,10,()=>{const ms=[10,25,50,75,100,150,200,250,300,365,400,500,750,1000],m=ms.filter(x=>x<=N).at(-1),nx=ms.find(x=>x>N),d=days[m-1];
    return `Your ${ordinal(m)} logged dive was #${d.day} (${fmtDate(d.day)}), and you scored ${d.total} on it.${nx?` Dive number ${nx} is ${nx-N} away.`:''}`},N===10||N===25||N===50||N%50===0);
  add('pb','journey',N>=3,3,()=>{let mx=tot[0],c=0,li=0;for(let i=1;i<N;i++)if(tot[i]>mx){mx=tot[i];c++;li=i}
    if(!c)return '';return `You've set a new personal best ${c} time${c>1?'s':''}. The latest: ${tot[li]} on #${days[li].day}, ${tot[li]>=700?'a perfect 700':`${700-tot[li]} short of the 700 maximum`}.`},(()=>{let mx=-1,li=-1;tot.forEach((t,i)=>{if(t>mx){mx=t;li=i}});return li===N-1&&N>1})());
  add('typical','journey',F>=3,3,()=>{const a=avgAll,T=[0,10,30,60,85,100];if(T.includes(r0(a)))return `Your average answer is worth exactly ${r0(a)} points: a ${TIER[r0(a)]}.`;
    const lo=[...T].reverse().find(t=>t<=a),hi=T.find(t=>t>a);return `Your average answer is worth ${r0(a)} points, between ${TIER[lo]} (${lo}) and ${TIER[hi]} (${hi}).`});
  add('bestworst','journey',N>=2,2,()=>{const worst=Math.min(...tot), worstDays=days.filter(d=>d.total===worst).map(d=>'#'+d.day);return best>worst?`Best day: ${best} (${bestDays.slice(-4).join(', ')}). Worst day: ${worst} (${worstDays.slice(-4).join(', ')}).`:''});
  add('bearing','journey',N>=7,7,()=>`Your days by bearing: ${[...BEAR].reverse().map(b=>[tot.filter(x=>x>=b.lo&&x<=b.hi).length,b.n]).filter(([n])=>n>0).map(([n,b])=>`${n} ${b}`).join(', ')}.`);

  // form and streaks
  add('form','form',N>=10,10,()=>{const a=mean(tot.slice(-5)),u=mean(tot.slice(0,-5)),d=a-u;
    return Math.abs(d)<5?`Last 5 dives: ${r0(a)} average, right in line with your usual ${r0(u)}.`:`Last 5 dives: ${r0(a)} average, ${upDown(d,'')} your usual ${r0(u)}.`},true);
  add('run251','form',N>=7,7,()=>{const l=longest(tot,x=>x>=251);let c=0;for(let i=N-1;i>=0&&tot[i]>=251;i--)c++;
    if(c>=2)return c>=l?`You're on a ${c}-dive run of Rare-or-deeper scores (251+), your longest yet.`:`You're on a ${c}-dive run of Rare-or-deeper scores (251+). Your longest is ${l}.`;
    return l>=2?`Longest run of Rare-or-deeper days (251+): ${l}.`:''},(()=>N>=2&&tot[N-1]>=251&&tot[N-2]>=251)());
  add('stretch','streak',N>=5,5,()=>{const bw=w=>{let b=-1,bi=0;for(let i=w-1;i<N;i++){const a=mean(tot.slice(i-w+1,i+1));if(a>b){b=a;bi=i}}return `${r0(b)} (#${days[bi-w+1].day}–#${days[bi].day})`};
    return `Best stretches: 3 dives in a row averaged ${bw(3)}${N>=10?`; 7 in a row averaged ${bw(7)}`:''}.`});
  add('beat','form',N>=7,7,()=>{const m=mean(tot),c=tot.filter(x=>x>m).length;return c?`You beat your own average (${r0(m)}) on ${pc(c,N)} of your dives.`:''});
  add('selfpct','form',N>=10,10,()=>{const t=last.total,o=tot.slice(0,-1),b=o.filter(x=>x<t).length;
    return b===o.length?`Your latest dive (#${last.day}, ${t}) is your best yet.`:`Your latest dive (#${last.day}, ${t}) beats ${pc(b,o.length)} of your other dives.`},true);
  add('repeat','streak',N>=10,10,()=>{const c={};tot.forEach(x=>c[x]=(c[x]||0)+1);const s=Object.entries(c).filter(([,n])=>n>=3).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0];return s?`You've scored exactly ${s[0]} ${s[1]} times.`:''});
  add('clean','streak',F>=5,5,()=>{const c=full.filter(d=>d.rounds.every(r=>r.p>=60)).map(d=>'#'+d.day);return c.length?`Clean sheets (every round 60+): ${c.length} (${c.slice(-6).join(', ')}).`:''});
  add('r60','streak',F>=3,3,()=>{const l=longest(R.map(r=>r.p),x=>x>=60);return l>=2?`Longest run of rounds at 60+: ${l} in a row (across days).`:''});
  add('nomiss','streak',F>=3,3,()=>{const l=longest(R.map(r=>r.p),x=>x>0);return l>=2?`Longest run of rounds without a miss: ${l}.`:''});
  const az=[];R.forEach((r,i)=>{if(r.p===0&&R[i+1]&&R[i+1].rnd!==1)az.push(R[i+1].p)});
  add('tilt','streak',F>=14&&az.length>=8,14,()=>`Tilt check: the round right after a miss averages ${r0(mean(az))}, against ${r0(avgAll)} overall (${az.length} cases).`);
  add('swing','streak',N>=7,7,()=>{const sw=[];for(let i=1;i<N;i++)if(days[i].day-days[i-1].day===1)sw.push(Math.abs(tot[i]-tot[i-1]));return sw.length>=5?`Your score swings ${r0(mean(sw))} points from one day to the next on average; biggest jump ${Math.max(...sw)}.`:''});
  add('climb','streak',N>=7,7,()=>{let b=0,c=0;for(let i=1;i<N;i++){c=tot[i]>tot[i-1]?c+1:0;b=Math.max(b,c)}return b>=2?`Longest climb: ${b} days in a row each beating the one before.`:''});
  add('bounce','streak',N>=14,14,()=>{const bad=mean(tot)-60,nx=[];for(let i=0;i<N-1;i++)if(tot[i]<bad&&days[i+1].day===days[i].day+1)nx.push(tot[i+1]);return nx.length>=4?`Bounce-back: after one of your weaker days (under ${r0(bad)}), the next day averages ${r0(mean(nx))} (${nx.length} times).`:''});
  // since you last checked: compares with what the app saw before your latest dives (kept in this browser)
  add('lastcheck','form',N>=5,5,()=>{const SK=KEY+'-snap',today=todayNum();let st={};try{st=JSON.parse(localStorage.getItem(SK))||{}}catch(e){}
    const cats={};CATS.forEach(c=>{const a=R.filter(r=>r.cat===c);if(a.length>=5)cats[c]=mean(a.map(r=>r.p))});
    const now={s:today,n:N,avg:mean(tot),cats};
    if(!st.cur)st.cur=now;else if(st.cur.n!==N){if(st.cur.s!==today||!st.prev)st.prev=st.cur;st.cur=now}
    try{localStorage.setItem(SK,JSON.stringify(st))}catch(e){}
    const p=st.prev;if(!p||p.n>=N||!Number.isFinite(p.avg))return '';
    const d=now.avg-p.avg;let s=`Since you last checked (${fmtDate(p.s)}): your average is ${Math.abs(d)<0.5?`unchanged at ${r0(now.avg)}`:`${d>0?'up':'down'} ${r0(Math.abs(d))} to ${r0(now.avg)}`}.`;
    const ch=Object.keys(cats).filter(c=>p.cats&&p.cats[c]!=null).map(c=>({c,d:cats[c]-p.cats[c]})).sort((a,b)=>b.d-a.d);
    if(ch.length&&r0(ch[0].d)>=1)s+=` Biggest gain: ${esc(ch[0].c)} (${deltaTxt(ch[0].d)} per answer).`;
    if(ch.length>1&&r0(ch.at(-1).d)<=-1)s+=` Biggest drop: ${esc(ch.at(-1).c)} (${deltaTxt(ch.at(-1).d)}).`;
    return s},true);

  // calendar
  const wdOf=d=>dateOf(d.day).getUTCDay();
  add('weekend','cal',N>=10,10,()=>{const we=days.filter(d=>[0,6].includes(wdOf(d))).map(d=>d.total),wk=days.filter(d=>![0,6].includes(wdOf(d))).map(d=>d.total);
    return we.length>=3&&wk.length>=3?`Weekends average ${r0(mean(we))}, weekdays ${r0(mean(wk))}.`:''});
  add('weekday','cal',N>=14,14,()=>{const v=[0,1,2,3,4,5,6].map(i=>{const a=days.filter(d=>wdOf(d)===i).map(d=>d.total);return {i,n:a.length,v:mean(a)}}).filter(x=>x.n>=2).sort((a,b)=>b.v-a.v);
    return v.length>=4&&r0(v[0].v)>r0(v.at(-1).v)?`${WD[v[0].i]} are your best day (${r0(v[0].v)} average), ${WD[v.at(-1).i]} your toughest (${r0(v.at(-1).v)}).`:''});
  add('month','cal',N>=10,10,()=>{const g={};days.forEach(d=>(g[mKey(d.day)]=g[mKey(d.day)]||[]).push(d));
    const ms=Object.entries(g).filter(([,a])=>a.length>=5).map(([k,a])=>({k:+k,n:mName(a[0].day),v:mean(a.map(d=>d.total))}));if(ms.length<2)return '';
    const s=[...ms].sort((a,b)=>b.v-a.v),b=s[0],w=s.at(-1),c=ms.find(m=>m.k===curM);
    if(c&&c===b)return `${c.n} is your best month yet: ${r0(c.v)} average (next best: ${s[1].n}, ${r0(s[1].v)}).`;
    if(c&&c===w)return `${c.n} is your toughest month so far: ${r0(c.v)} average. Your best is ${b.n} (${r0(b.v)}).`;
    return `Your best month so far: ${b.n}, ${r0(b.v)} average${c?`. This month: ${r0(c.v)}`:''}.`});
  add('thisweek','cal',N>=3,3,()=>{const ws=TODAY-((dateOf(TODAY).getUTCDay()+6)%7);const a=days.filter(d=>d.day>=ws).map(d=>d.total),b=days.filter(d=>d.day>=ws-7&&d.day<ws).map(d=>d.total);
    if(!a.length||b.length<2)return '';const d=mean(a)-mean(b);return `This week so far: ${r0(mean(a))} average, ${Math.abs(d)<1?'level with':upDown(d,'')} last week (${r0(mean(b))}).`},true);
  add('monthago','cal',N>=10,10,()=>{const dt=dateOf(last.day),pv=Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()-1,dt.getUTCDate()),n=last.day-Math.round((dt-pv)/864e5),o=days.find(d=>d.day===n);
    if(!o)return '';const d=last.total-o.total;return `A month ago, on #${o.day}, you scored ${o.total}. Latest: ${last.total} (${d===0?'the same':d>0?`${d} higher`:`${-d} lower`}).`},true);

  // tiers
  add('catch','tier',F>=1,1,()=>`Your catch so far: ${[100,85,60,30,10,0].filter(t=>R.some(r=>r.p===t)).map(t=>`${R.filter(r=>r.p===t).length}× ${TIER[t]}`).join(', ')}.`);
  add('deepday','tier',F>=2,2,()=>{const t=full.map(d=>({d,c:d.rounds.filter(r=>r.p>=85).length})).sort((a,b)=>b.c-a.c)[0];return t.c?`Most deep cuts or better in one day: ${t.c}, on #${t.d.day} (${fmtDate(t.d.day)}).`:''});
  add('no10','tier',F>=5,5,()=>{const c=full.filter(d=>d.rounds.every(r=>r.p>10)).length;return c?`Days with no round at 10 or below: ${c} of ${F}.`:''});
  add('common','tier',F>=3,3,()=>{const c={};R.forEach(r=>c[r.p]=(c[r.p]||0)+1);const t=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return `Your most common catch: ${TIER[t]} (${t} pts), ${pc(c[t],R.length)} of your answers.`});
  add('krillion','tier',F>=1,1,()=>{const h=R.filter(r=>r.p>=100);if(!h.length)return '';
    if(h.length===1)return `Your first one in a krillion: “${esc(h[0].a)}” on #${h[0].day}.`;
    if(h.length<=4)return `One in a krillion answers: ${h.map(r=>`${esc(r.a)} (#${r.day})`).join(', ')}.`;
    return `${h.length} one in a krillion answers so far. The first: “${esc(h[0].a)}” (#${h[0].day}); the latest: “${esc(h.at(-1).a)}” (#${h.at(-1).day}).`});
  add('trend','tier',F>=14,14,()=>{const g={};R.forEach(r=>(g[mKey(r.day)]=g[mKey(r.day)]||[]).push(r));
    let ks=Object.keys(g).map(Number).filter(k=>g[k].length>=21).sort((a,b)=>a-b),A,B,la,lb;
    if(ks.length>=2){A=g[ks[0]];B=g[ks.at(-1)];la='in '+mName(A[0].day);lb='in '+mName(B[0].day)}
    else{const h=Math.floor(F/2);A=allRounds(full.slice(0,h));B=allRounds(full.slice(h));la=`in your first ${h} days`;lb=`in the last ${F-h}`}
    const ra=(x,t)=>x.filter(r=>r.p>=t).length/x.length*100, mv=(a,b)=>r0(b)>r0(a)?'went up':r0(b)<r0(a)?'went down':'held';
    const a6=ra(A,60),b6=ra(B,60),a8=ra(A,85),b8=ra(B,85);
    return `Rare-or-better answers (60+) ${mv(a6,b6)}: ${r0(a6)}% ${la}, ${r0(b6)}% ${lb}. Deep cuts (85+) ${mv(a8,b8)}: ${r0(a8)}% to ${r0(b8)}%.`});
  add('deepshare','tier',F>=5,5,()=>{const c=full.filter(d=>d.rounds.some(r=>r.p>=85)).length;return c?`You landed at least one deep cut on ${c} of ${F} days (${pc(c,F)}).`:''});
  add('deepfrom','tier',F>=5,5,()=>{const d=R.filter(r=>r.p>=85);if(d.length<5)return '';const c={};d.forEach(r=>c[r.cat]=(c[r.cat]||0)+1);const s=Object.entries(c).sort((a,b)=>b[1]-a[1]);
    if(s.length>1&&s[0][1]===s[1][1])return '';return `Your deep cuts come most often from ${esc(s[0][0])} (${s[0][1]} of ${d.length}).`});

  // categories
  add('catmonth','cat',mR.length>=21,null,()=>{const by=CATS.map(c=>stat(c,mR.filter(r=>r.cat===c))).filter(x=>x.n>=3).sort((a,b)=>b.avg-a.avg);
    if(by.length<2||r0(by[0].avg)===r0(by.at(-1).avg))return '';return `${mName(TODAY)}'s best category so far: ${esc(by[0].c)} (${r0(by[0].avg)} avg). Toughest: ${esc(by.at(-1).c)} (${r0(by.at(-1).avg)}).`});
  add('steady','cat',F>=10,10,()=>{const by=CATS.map(c=>{const a=R.filter(r=>r.cat===c).map(r=>r.p);return {c,n:a.length,s:sd(a),avg:mean(a),lo:Math.min(...a),hi:Math.max(...a)}}).filter(x=>x.n>=8).sort((a,b)=>a.s-b.s);
    if(by.length<2)return '';const a=by[0],b=by.at(-1);return `Steadiest category: ${esc(a.c)}, where answers stay closest to the ${r0(a.avg)} average. Boom or bust: ${esc(b.c)}, anywhere from ${b.lo} to ${b.hi}.`});
  add('asks','cat',F>=5,5,()=>{const s=CATS.map(c=>[c,R.filter(r=>r.cat===c).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
    return s.length>=2&&s[0][1]>s.at(-1)[1]?`Krillion has asked you ${s[0][1]} ${esc(s[0][0])} questions so far, the most of any category. Fewest: ${esc(s.at(-1)[0])} (${s.at(-1)[1]}).`:''});
  add('no100','cat',F>=10,10,()=>{const c=CATS.map(c=>{const a=R.filter(r=>r.cat===c);return {c,n:a.length,mx:a.length?Math.max(...a.map(r=>r.p)):0}}).filter(x=>x.n>=8&&x.mx<100&&x.mx>0);
    if(!c.length)return '';const x=seededShuffle(c,P3)[0];return `No one in a krillion in ${esc(x.c)} yet. Your best there is ${x.mx} (${TIER[x.mx]}).`});
  add('improved','cat',F>=20,20,()=>{const h=Math.floor(F/2),a=allRounds(full.slice(0,h)),b=allRounds(full.slice(h));
    const ch=CATS.map(c=>{const x=a.filter(r=>r.cat===c),y=b.filter(r=>r.cat===c);return {c,ok:x.length>=6&&y.length>=6,d:mean(y.map(r=>r.p))-mean(x.map(r=>r.p))}}).filter(x=>x.ok).sort((p,q)=>q.d-p.d);
    if(ch.length<2)return '';const up=r0(ch[0].d)>0?ch[0]:null,dn=r0(ch.at(-1).d)<0?ch.at(-1):null;
    if(up)return `Most improved category: ${esc(up.c)} (${deltaTxt(up.d)} pts per answer, first half to second)${dn?`. Biggest drop: ${esc(dn.c)} (${deltaTxt(dn.d)})`:''}.`;
    return dn?`Biggest drop from your first half to your second: ${esc(dn.c)} (${deltaTxt(dn.d)} pts per answer).`:''});
  add('nevermiss','cat',F>=10,10,()=>{const ok=CATS.map(c=>stat(c,R.filter(r=>r.cat===c))).filter(x=>x.n>=8&&x.z===0).sort((a,b)=>b.n-a.n);return ok.length?`Never missed: ${ok.map(x=>`${esc(x.c)} (${x.n} questions)`).join(', ')}. Every one got at least 10.`:''});

  // questions and answers
  add('rematch','q',F>=3,3,()=>{const g={};R.forEach(r=>{const k=r.q.trim().toLowerCase();(g[k]=g[k]||[]).push(r)});const a=Object.values(g).filter(x=>x.length>1);if(!a.length)return '';
    const x=seededShuffle(a,P3)[0],f=x[0].p,l=x.at(-1).p;return `Rematch: you've had “${esc(x[0].q)}” ${x.length} times. ${f} the first time, ${l} the latest${l>f?', an upgrade':l<f?', a step down':''}.`});
  add('fmtmonth','q',mR.length>=21,null,()=>{const fm=[['questions with an example (“like X”)',r=>/\(like |like the |like an? /i.test(r.q)],['letter and word rules',r=>LETTER.test(r.q)],['questions with a number threshold',r=>/\d/.test(r.q)]]
      .map(([n,f])=>({n,a:mR.filter(f)})).filter(x=>x.a.length>=4).map(x=>({n:x.n,v:mean(x.a.map(r=>r.p))})).sort((a,b)=>b.v-a.v);
    return fm.length>=2&&r0(fm[0].v)>r0(fm.at(-1).v)?`This month you score best on ${fm[0].n} (${r0(fm[0].v)} avg) and lowest on ${fm.at(-1).n} (${r0(fm.at(-1).v)}).`:''});
  add('reused','ans',F>=3,3,()=>{const rep={};R.filter(r=>!r.un).forEach(r=>{const k3=r.a.toLowerCase();(rep[k3]=rep[k3]||[]).push(r)});const a=Object.values(rep).filter(x=>x.length>1).sort((x,y)=>y.length-x.length);
    if(!a.length)return '';const pick=a.length>4?seededShuffle(a,P3).slice(0,4).sort((x,y)=>y.length-x.length):a;return `Answers you've reused: ${a.length} different ones. For example ${pick.map(x=>`${esc(x[0].a)} ×${x.length} (${x.map(r=>r.p).join('/')})`).join(', ')}.`});
  add('archive','ans',F>=5,5,()=>{const d=R.filter(r=>r.p>=85);if(d.length<3)return '';const g=seededShuffle(d,P3)[0];return `From your archive: “${esc(g.a)}” for “${esc(g.q)}”, ${g.p} points on #${g.day}. One of your ${d.length} deep cuts so far.`});
  add('letters','ans',F>=10,10,()=>{const c={};R.filter(r=>!r.un).forEach(r=>{const l=r.a.trim()[0];if(l&&/\p{L}/u.test(l)){const k=l.toUpperCase();c[k]=(c[k]||0)+1}});const s=Object.entries(c).sort((a,b)=>b[1]-a[1]);return s.length>=2?`Your answers most often start with “${esc(s[0][0])}” (${s[0][1]} times), then “${esc(s[1][0])}”.`:''});

  // Polish
  add('plavg','pl',R.filter(r=>r.pl).length>=8&&R.filter(r=>!r.pl).length>=8,null,()=>`Polish answers average ${r0(mean(R.filter(r=>r.pl).map(r=>r.p)))}, against ${r0(mean(R.filter(r=>!r.pl).map(r=>r.p)))} for the rest.`);
  add('pldeep','pl',R.filter(r=>r.pl).length>=5&&R.filter(r=>r.p>=85).length>=5,null,()=>{const d=R.filter(r=>r.p>=85),a=R.filter(r=>r.pl).length/R.length*100,b=d.filter(r=>r.pl).length/d.length*100;
    return `Polish answers are ${r0(a)}% of your answers ${r0(b)>r0(a)?'but':'and'} ${r0(b)}% of your deep cuts.`});

  // depth
  add('depth','depth',N>=1,1,()=>{const m=sum*10, per=mean(tot)*10;if(!m)return '';const next=LANDMARKS.find(l=>l.m>m);
    let s=`Total depth dived: ${fk(m)}, ${lmText(m)}.`;
    if(next&&per>0){const d=Math.ceil((next.m-m)/per);s+=` Next landmark: ${lmChip(next)} (${fk(next.m)}), about ${d.toLocaleString('en')} more dive${d>1?'s':''} at your average.`}
    return s});
  add('depthmonth','depth',mDays.length>=3,null,()=>{const m=mDays.reduce((a,d)=>a+d.total,0)*10;return m?`This month you've dived ${fk(m)}, ${lmText(m)}.`:''});
  add('deepest','depth',N>=3,3,()=>best?`Your deepest single dive (${bestDays.at(-1)}) went ${fk(best*10)}, ${lmText(best*10)}.`:'');

  // pick a set: new each day or after a new dive; prefer stats not seen lately, mix groups, favour latest-dive stats on dive day
  const SHOW=6, seed=Math.floor(Date.now()/864e5), SEEN=KEY+'-funseen', SETK=KEY+'-funset';
  const lsJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}, lsW=(k,v)=>{if(DEMO)return;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const ids=fun.map(f=>f.id);
  let seen=lsJ(SEEN,[]).filter(x=>x&&ids.includes(x.id)), set=lsJ(SETK,null);
  const want=Math.min(SHOW,fun.length);
  const valid=!funNext&&set&&set.date===seed&&set.n===N&&Array.isArray(set.ids)&&set.ids.length===want&&set.ids.every(i=>ids.includes(i));
  if(!valid){
    const prev=set&&Array.isArray(set.ids)?set.ids:[];
    seen=[...seen.filter(x=>!prev.includes(x.id)),...prev.filter(i=>ids.includes(i)).map(i=>({id:i,n:set.n}))].slice(-Math.floor(fun.length/2));
    const diveDay=last.day===todayNum(), sh=seededShuffle(fun,seed+(funNext?Date.now()%1e6:0));
    const rank=f=>{const si=seen.findIndex(x=>x.id===f.id),s=seen[si];if(diveDay&&f.fresh&&!(s&&s.n===N))return 0;return si<0?1:2+si/1000};
    let pool=sh.map((f,i)=>({f,r:rank(f),i})).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.f);
    if(funNext&&fun.length-prev.length>=SHOW)pool=pool.filter(f=>!prev.includes(f.id)).concat(pool.filter(f=>prev.includes(f.id)));
    const out=[];for(const [lim,cap] of [[2,1],[2,2],[99,1],[99,2],[99,99]]){const gc={};out.forEach(f=>gc[f.g]=(gc[f.g]||0)+1);for(const f of pool){if(rank(f)>=lim)continue;if(out.length>=want)break;if(out.includes(f)||(gc[f.g]||0)>=cap)continue;out.push(f);gc[f.g]=(gc[f.g]||0)+1}}
    set={date:seed,n:N,ids:out.map(f=>f.id)};lsW(SETK,set);lsW(SEEN,seen);
  }
  const setChanged=!valid;funNext=false;
  const shown=set.ids.map(i=>fun.find(f=>f.id===i));
  $('btnRotate').classList.toggle('hidden',fun.length<=SHOW);
  const nextNeed=locked.filter(n=>n>F).sort((a,b)=>a-b)[0];
  const lockedCount=locked.length;
  $('curio').innerHTML=`<ul class="tight${setChanged?' swap':''}">${shown.map(x=>`<li>${x.t}</li>`).join('')}</ul>`+
    (lockedCount?`<p class="muted" style="margin:10px 0 0">${lockedCount} more stat${lockedCount>1?'s':''} to unlock${nextNeed?`; the next one at ${nextNeed} days of answers`:' as your history grows'}.</p>`:'')+
    (fun.length>SHOW?`<p class="muted" style="margin:6px 0 0">${fun.length} stats in the pool. A new set comes each day and after each dive you add, starting with ones you haven't seen lately.</p>`:'');
;requestAnimationFrame(tableHints)}
function barOpts(sub,grid,lab){return {responsive:true,maintainAspectRatio:false,interaction:{mode:'index',axis:'x',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.raw} ${lab}`}}},scales:{x:{ticks:{color:sub},grid:{display:false}},y:{beginAtZero:true,ticks:{color:sub},grid:{color:grid}}}}}
function ordinal(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function median(a){if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:r0((s[m-1]+s[m])/2)}
// small shares get decimals so they never show as 0%: 0.25%, 3%, 41%
function pctTxt(x){if(!(x>0))return '0%';if(x>=1)return r0(x)+'%';return (x>=0.1?x.toFixed(1):x.toPrecision(1)).replace(/\.?0+$/,'')+'%'}
function pc(a,b){return b?pctTxt(a/b*100):'–'}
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
  <td><input type="checkbox" data-k="${prefix}" data-d="${di}" data-r="${ri}" data-f="pl"${r.pl?' checked':''} title="Polish answer">${r.plq?`<button type="button" class="pill plq" data-k="${prefix}" data-d="${di}" data-r="${ri}" title="Looks Polish: ${tap} to tag it">Polish?</button>`:''}</td></tr>`;
}
const roundCols='<colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"><col class="c5"><col class="c6"></colgroup>';
const roundHead=roundCols+`<tr><th class="n">#</th><th>Question</th><th>Answer</th><th class="n">Pts</th><th>Category</th><th>PL</th></tr>`;
$('btnParse').onclick=()=>{
  pasteLen=$('paste').value.length;
  const {days,problems}=parseText($('paste').value);
  pending=days;
  sampleMode=$('paste').value===SAMPLE_TXT;$('pasteHelp').innerHTML='';
  if(!days.length&&problems.length){alertMsg('parseMsg',problems.join('; ')+'.',true);$('preview').innerHTML='';$('pasteHelp').innerHTML=pasteDiag($('paste').value);return}
  if(!days.length){const v=$('paste').value.trim();alertMsg('parseMsg',/^\S*https?:\/\/\S+$/.test(v)?'That’s only a link, not the results text. On krillion.io, select the whole results text and share or copy that instead.':'No Krillion results found in the pasted text. Copy the whole results page, including the "KRILLION … Day #" header.',true);$('preview').innerHTML='';if(!/^\S*https?:\/\/\S+$/.test(v))$('pasteHelp').innerHTML=pasteDiag($('paste').value);return}
  const have=new Set(store.days.map(d=>d.day));
  const dup=days.filter(d=>have.has(d.day)).map(d=>'#'+d.day);
  let m=`Found ${days.length} day${days.length>1?'s':''}.`;
  if(dup.length) m+=` Already saved (will be replaced): ${dup.join(', ')}.`;
  if(problems.length) m+=' Check: '+problems.join('; ')+'.';
  const nchk=days.reduce((a,d)=>a+d.rounds.filter(r=>r.chk).length,0);
  if(nchk) m+=` ${nchk} question${nchk>1?'s':''} matched no category keyword and got “Everyday & general”; they're marked “check” below.`;
  if(sampleMode)m='Found the practice dive. '+m.replace(/^Found 1 day\. /,'');
  alertMsg('parseMsg',m,problems.length>0);
  if(days.some(d=>!d.rounds.length))$('pasteHelp').innerHTML=pasteDiag($('paste').value);
  if(tourStep==='copy'||tourStep==='paste')setTour('check');
  $('preview').innerHTML=`<div class="row savebar"><button class="b" id="btnSave">Save ${days.length} day${days.length>1?'s':''}</button><button class="o" id="btnDiscard">Discard</button></div>`+days.map((d,di)=>`<div style="margin-top:16px"><div class="row"><b>Day #${d.day}</b><span class="muted">${fmtDate(d.day)} · ${d.total} points${d.pct!=null?` · better than ${d.pct}%`:''}</span></div>
    <div class="tscroll">${d.rounds.length?`<table class="pv" style="margin-top:6px">${roundHead}${d.rounds.map((r,ri)=>roundRow(r,di,ri,'p')).join('')}</table>`:'<p class="muted" style="margin:6px 0 0">Score only: the answers were incomplete.</p>'}</div></div>`).join('');
  $('btnDiscard').onclick=()=>$('btnClear').click();
  $('preview').scrollIntoView({block:'start',behavior:'smooth'});
  $('btnSave').onclick=()=>{
    if(sampleMode){pending=[];$('preview').innerHTML='';$('paste').value='';pasteLen=0;sampleMode=false;alertMsg('parseMsg','That was the practice dive, so it wasn’t saved. Your log is unchanged.',false);if(tourStep)setTour('done',{sample:true});return}
    const n=pending.length,list=pending,first=!store.days.length;
    commit(`Saved ${n} day${n>1?'s':''}.`,()=>{for(const d of list){d.rounds.forEach(r=>delete r.plq);const old=store.days.find(x=>x.day===d.day);if(old&&old.note&&!d.note)d.note=old.note;store.days=store.days.filter(x=>x.day!==d.day);store.days.push(d)}});
    if(IS_SITE)askPersist();alertMsg('parseMsg',`Saved ${n} day${n>1?'s':''}.`,false);
    pending=[];$('preview').innerHTML='';$('paste').value='';prefillQuick();
    afterFirstSave(first);
  };
};
$('paste').addEventListener('paste',()=>setTimeout(()=>{if($('paste').value.trim())$('btnParse').click()},0));
// keyboards like Gboard insert clipboard text without a paste event: read any big insert that looks like a results page
let pasteLen=0;$('paste').addEventListener('input',e=>{const v=$('paste').value,grew=v.length-pasteLen;pasteLen=v.length;
  if(e.inputType==='insertFromPaste')return;
  if(grew>=40&&/KRILLION/i.test(v)&&/(Day|Dive)\s*#\d+/i.test(v))setTimeout(()=>$('btnParse').click(),0)});
$('btnClear').onclick=()=>{$('paste').value='';pasteLen=0;$('preview').innerHTML='';$('parseMsg').textContent='';$('pasteHelp').innerHTML='';pending=[];sampleMode=false};
document.addEventListener('change',e=>{
  const t=e.target;if(!t.dataset||!t.dataset.k)return;
  const list=t.dataset.k==='p'?pending:null;
  const day=list?list[+t.dataset.d]:store.days.find(d=>d.day===+t.dataset.d);
  if(!day)return; const r=day.rounds[+t.dataset.r];
  if(t.dataset.f==='cat'){r.cat=t.value;clearChk(t,day,r)} else {r.pl=t.checked;delete r.plq;const q=t.parentNode.querySelector('.plq');if(q)q.remove()}
  if(!list)save();
});
function clearChk(el,day,r){delete r.chk;const det=el.closest('details'),b=el.closest('td').querySelector('.chkok');if(b)b.remove();
  if(det&&!day.rounds.some(x=>x.chk)){const s=[...det.querySelectorAll('summary .pill')].find(x=>x.textContent==='category check');if(s)s.remove()}}
document.addEventListener('click',e=>{const q=e.target.closest('.plq');if(!q)return;const day=pending[+q.dataset.d];if(!day)return;const r=day.rounds[+q.dataset.r];r.pl=true;delete r.plq;const cb=q.parentNode.querySelector('input[data-f="pl"]');if(cb)cb.checked=true;q.remove()});
document.addEventListener('click',e=>{
  const t=e.target.closest('.chkok');if(!t)return;
  const list=t.dataset.k==='p'?pending:null;
  const day=list?list[+t.dataset.d]:store.days.find(d=>d.day===+t.dataset.d);
  if(!day)return;clearChk(t,day,day.rounds[+t.dataset.r]);
  if(!list)save();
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
  const first=!store.days.length;
  commit(`Saved day #${n}.`,()=>{store.days=store.days.filter(d=>d.day!==n);store.days.push({day:n,total:s,pct:null,rounds:[],...(ex&&ex.note?{note:ex.note}:{})})});
  alertMsg('quickMsg',`Saved day #${n}: ${s} points.`,false);$('qScore').value='';prefillQuick();
  afterFirstSave(first);
};

/* ---------- history ---------- */
let histMode='list';const HIST_STEP=60;let histMax=HIST_STEP;
const dayRows=d=>d.rounds&&d.rounds.length?`<div class="tscroll"><table class="pv" style="margin:8px 0">${roundHead}${d.rounds.map((r,ri)=>roundRow(r,d.day,ri,'h')).join('')}</table></div>`:'';
const noteHtml=d=>d.note?`<div class="note" style="margin:8px 0">${esc(d.note)}</div>`:'';
const histBtns=d=>`<div class="row" style="margin:4px 0 8px"><button class="o" data-open="${d.day}">Open day view</button><button class="o danger" data-del="${d.day}">Delete day #${d.day}</button></div>`;
function renderHist(){
  if(histMode==='cal'){const ds=sorted();if(ds.length)renderCal(ds);else{$('calTitle').textContent='';$('calPrev').disabled=$('calNext').disabled=true;$('calGrid').innerHTML='<p class="muted">No days logged yet. Add a day first.</p>'}return}
  const q=$('search').value.trim().toLowerCase(), ft=$('fTier').value, fc=$('fCat').value, fp=$('fPl').checked, fk=$('fChk').checked;
  const filt=!!(q||ft!==''||fc||fp||fk), onlyQ=!(ft!==''||fc||fp||fk);
  const match=r=>(!q||(r.q+' '+r.a).toLowerCase().includes(q))&&(ft===''||r.p===+ft)&&(!fc||r.cat===fc)&&(!fp||r.pl)&&(!fk||r.chk);
  const noteHit=d=>!!(q&&onlyQ&&d.note&&d.note.toLowerCase().includes(q));
  const days=sorted().reverse().filter(d=>!filt||noteHit(d)||(d.rounds||[]).some(match));
  const shown=days.slice(0,histMax);
  const nr=filt?days.reduce((a,d)=>a+(d.rounds||[]).filter(match).length,0):0, nn=filt?days.filter(noteHit).length:0;
  $('fCount').textContent=filt?`${nr} answer${nr===1?'':'s'}${nn?` and ${nn} note${nn===1?'':'s'}`:''} on ${days.length} day${days.length===1?'':'s'}`:'';
  // unfiltered: each day's table is built only when it is opened, so long histories stay quick
  $('histList').innerHTML=days.length?shown.map(d=>`<details data-day="${d.day}"${filt?' open':''}><summary><b style="min-width:60px">#${d.day}</b><span class="muted" style="min-width:110px">${fmtDate(d.day)}</span><b style="color:${TC[bearing(d.total).t]}">${d.total}</b>${d.pct!=null?`<span class="muted">better than ${d.pct}%</span>`:''}${d.rounds&&d.rounds.length?'':'<span class="pill">score only</span>'}${d.note?'<span class="pill">note</span>':''}${(d.rounds||[]).some(r=>r.chk)?'<span class="pill">category check</span>':''}</summary>
    ${filt?`${noteHtml(d)}${(d.rounds||[]).some(match)?`<div class="tscroll"><table class="pv" style="margin:8px 0">${roundHead}${d.rounds.map((r,ri)=>match(r)?roundRow(r,d.day,ri,'h'):'').join('')}</table></div>`:''}${histBtns(d)}`:''}</details>`).join('')+(shown.length<days.length?`<button class="o" id="histMore" style="margin-top:10px">Show ${Math.min(HIST_STEP,days.length-shown.length)} more of ${days.length-shown.length} days</button>`:''):'<p class="muted">Nothing found.</p>';
  if($('histMore'))$('histMore').onclick=()=>{histMax+=HIST_STEP;renderHist()};
}
$('histList').addEventListener('toggle',e=>{const det=e.target;if(!det.open||det.dataset.filled||det.querySelector('[data-open]'))return;
  const d=store.days.find(x=>x.day===+det.dataset.day);if(!d)return;det.dataset.filled='1';det.insertAdjacentHTML('beforeend',noteHtml(d)+dayRows(d)+histBtns(d))},true);
$('fTier').innerHTML+= [100,85,60,30,10,0].map(x=>`<option value="${x}">${TIER[x]} (${x})</option>`).join('');
$('fCat').innerHTML+= CATS.map(c=>`<option>${esc(c)}</option>`).join('');
const refilter=()=>{histMax=HIST_STEP;renderHist()};
['fTier','fCat','fPl','fChk'].forEach(id=>$(id).onchange=refilter);
$('fReset').onclick=()=>{$('search').value='';$('fTier').value='';$('fCat').value='';$('fPl').checked=false;$('fChk').checked=false;refilter()};
let searchT=null;$('search').oninput=()=>{clearTimeout(searchT);searchT=setTimeout(refilter,150)};
$('btnRotate').onclick=()=>{funNext=true;renderDash()};
function setHistMode(m){histMode=m;$('histCalWrap').classList.toggle('hidden',m!=='cal');$('histListWrap').classList.toggle('hidden',m==='cal');
  $('histSeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.hm===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});renderHist()}
$('histSeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.hm!==histMode){if(b.dataset.hm==='cal')calYM=null;setHistMode(b.dataset.hm)}};
$('calPrev').onclick=()=>{calYM--;renderCal(sorted())};$('calNext').onclick=()=>{calYM++;renderCal(sorted())};
$('calGrid').onclick=e=>{const c=e.target.closest('[data-open]');if(c)openDay(+c.dataset.open)};
$('calGrid').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.open){e.preventDefault();openDay(+e.target.dataset.open)}};
$('histList').onclick=e=>{
  const o=e.target.closest('[data-open]');if(o){openDay(+o.dataset.open);return}
  const b=e.target.closest('[data-del]');if(b&&armDel(b))deleteDay(+b.dataset.del);
};

/* ---------- edit, delete, undo ---------- */
let undoSnap=null,toastT=null;
// every change to saved days goes through here, so it can be undone from the toast
function commit(msg,fn,after){if(DEMO){showToast('This is the example dashboard, so nothing can be changed here.',null);return}const snap=JSON.stringify(store.days);fn();save();renderAll();showToast(msg,snap,after)}
function showToast(msg,snap,after){undoSnap=snap?{snap,after}:null;$('toastTxt').textContent=msg;$('toastUndo').classList.toggle('hidden',!snap);const el=$('toast');el.classList.remove('hidden','fading');replay(el,'viewin');
  clearTimeout(toastT);toastT=setTimeout(hideToast,snap?10000:2500)}
function hideToast(){clearTimeout(toastT);undoSnap=null;fadeHide($('toast'))}
$('toastUndo').onclick=()=>{if(!undoSnap)return;const u=undoSnap;undoSnap=null;store.days=JSON.parse(u.snap).map(normDay).filter(Boolean);save();if(u.after)u.after();renderAll();prefillQuick();showToast('Undone.',null)};
// delete asks first: the first tap turns the button into “Tap again to delete” for 4 seconds
function armDel(b){if(b.dataset.armed==='1')return true;const was=b.textContent;b.dataset.armed='1';b.textContent=`${Tap} again to delete`;b.classList.add('b');
  setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent=was;b.classList.remove('b')}},4000);return false}
function deleteDay(n){const back=!$('v-day').classList.contains('hidden');
  commit(`Day #${n} deleted.`,()=>{store.days=store.days.filter(d=>d.day!==n)},back?()=>{dayOpen=n;showView('day')}:null);
  if(back)showView(lastView||'dash')}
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
$('shareClose').onclick=()=>fadeHide($('shareModal'),'closing');
$('shareModal').addEventListener('click',e=>{if(e.target.id==='shareModal')fadeHide($('shareModal'),'closing')});
$('latestShare').onclick=()=>{const f=sorted().filter(x=>x.rounds&&x.rounds.length===7);if(f.length)openShare(f.at(-1))};

/* ---------- day view ---------- */
let dayOpen=null, lastView='dash';
function openDay(n){const cur=views.find(v=>!$('v-'+v).classList.contains('hidden'));if(cur&&cur!=='day')lastView=cur;dayOpen=n;showView('day')}
$('dayBack').onclick=()=>{if(lastView==='hist'&&histMode==='cal'&&dayOpen!=null)calYM=ymOf(dayOpen);showView(lastView||'dash')};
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
  const passed=LANDMARKS.filter(l=>l.m>before&&l.m<=after).map(lmChip);
  const fk=x=>x>=1000?`${(x/1000).toLocaleString('en',{maximumFractionDigits:1})} km`:`${r0(x)} m`;
  let h=`<div class="dv-head"><h2 style="font-size:20px;margin:0">Day #${d.day}</h2><span class="row" style="gap:6px"><button class="o" id="dayShare" style="padding:4px 10px;font-size:13px">Share</button><button class="o" id="dayEdit" style="padding:4px 10px;font-size:13px">Edit</button><button class="o danger" id="dayDel" style="padding:4px 10px;font-size:13px">Delete</button></span><span class="muted">${dateOf(d.day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</span></div>
    <p style="margin:10px 0 4px"><b style="font-size:34px">${d.total}</b> <b style="color:${TC[b.t]};font-size:18px">${b.n}</b> <span class="muted">${esc(b.txt)}</span></p>
    ${d.pct!=null?`<p style="margin:0 0 6px">Better than <b>${d.pct}%</b> of that day’s players${pOthers.length>=3?` <span class="muted">(you usually beat ${r0(mean(pOthers))}%)</span>`:''}</p>`:''}
    ${chips.length?`<p style="margin:0 0 6px">${chips.join(' <span class="muted">·</span> ')}</p>`:''}
    <p class="muted" style="margin:0 0 12px">Total depth after this dive: ${fk(after)}${passed.length?` · passed ${passed.map(esc).join(', ')}`:''}</p>
    <div id="noteBox">${d.note?`<div class="note">${esc(d.note)}</div>`:''}<button class="o" id="noteEdit" style="padding:4px 10px;font-size:13px;margin:0 0 12px">${d.note?'Edit note':'Add a note'}</button></div>`;
  const wire=()=>{$('dayShare').onclick=()=>openShare(d);$('dayEdit').onclick=()=>renderEdit(d);$('dayDel').onclick=e=>{if(armDel(e.currentTarget))deleteDay(d.day)};$('noteEdit').onclick=()=>editNote(d)};
  if(!d.rounds||d.rounds.length!==7){$('dayView').innerHTML=h+'<p class="muted">Only the score was logged for this day, so there are no answers to show.</p>';wire();return}
  const rs=d.rounds, hasPicks=rs.some(r=>r.picks!=null);
  const ca={};CATS.forEach(c=>{const a=R.filter(r=>r.cat===c&&r.day!==d.day);if(a.length>=MINC)ca[c]=mean(a.map(r=>r.p))});
  h+=`<p style="margin:0 0 10px">${[100,85,60,30,10,0].filter(t=>rs.some(r=>r.p===t)).map(t=>`${tierDot(t)}${rs.filter(r=>r.p===t).length}× ${TIER[t]}`).join(' &nbsp;')}</p>
    <div class="tscroll"><table class="rounds"><tr><th class="n">#</th><th>Question</th><th>Your answer</th><th class="n">Points</th><th>Category</th><th class="n">vs your usual</th>${hasPicks?'<th class="n">Picked by</th>':''}</tr>
    ${rs.map((r,k)=>{const dv=ca[r.cat]!=null?r.p-ca[r.cat]:null;const blank=r.un&&(r.a==='—'||r.a==='-'||!r.a.trim());
      return `<tr><td class="n">${k+1}</td><td>${esc(r.q)}</td><td>${blank?'<span class="muted">nothing typed</span>':esc(r.a)+(r.un?' <span class="pill">not accepted</span>':'')}${r.pl?' <span class="pill">PL</span>':''}</td>
      <td class="n" style="white-space:nowrap"><b style="color:${TC[r.p]}">${r.p}</b> <span class="muted">${TIER[r.p]}</span></td><td>${esc(r.cat)}</td>
      <td class="n">${dv==null?'<span class="muted">–</span>':sign(r0(dv))}</td>${hasPicks?`<td class="n">${r.picks!=null?r.picks.toLocaleString('en'):'–'}</td>`:''}</tr>`}).join('')}</table></div>
    <p class="muted" style="margin:8px 0 0;font-size:13px">“vs your usual” compares each answer with your average in that category on other days${Object.keys(ca).length<CATS.length?'; – means too few questions in that category yet':''}.</p>`;
  $('dayView').innerHTML=h;wire();
}
function editNote(d){
  $('noteBox').innerHTML=`<textarea id="noteText" maxlength="${NOTE_MAX}" style="min-height:70px;font:inherit" placeholder="A line of your own, e.g. played on the bus, knew it but timed out…">${esc(d.note||'')}</textarea>
    <div class="row" style="margin:6px 0 12px"><button class="b" id="noteSave">Save note</button><button class="o" id="noteCancel">Cancel</button><span class="muted" id="noteLeft"></span></div>`;
  const ta=$('noteText'),left=()=>{$('noteLeft').textContent=`${NOTE_MAX-ta.value.length} characters left`};left();ta.oninput=left;ta.focus();
  $('noteCancel').onclick=renderDay;
  $('noteSave').onclick=()=>{const v=ta.value.trim().slice(0,NOTE_MAX),had=!!d.note;
    if(v===(d.note||'')){renderDay();return}
    commit(v?(had?'Note updated.':'Note saved.'):'Note removed.',()=>{const x=store.days.find(y=>y.day===d.day);if(!x)return;if(v)x.note=v;else delete x.note})}}
// edit a saved day: day number, score or rounds, better-than %
function renderEdit(d){
  const full=d.rounds&&d.rounds.length===7, P=[0,10,30,60,85,100];
  let h=`<h2 style="font-size:20px;margin:0 0 10px">Edit day #${d.day}</h2>
    <div class="row" style="margin-bottom:10px"><label>Day # <input id="eDay" type="number" min="1" step="1" value="${d.day}" style="width:90px"></label>
    ${full?`<span>Score <b id="eSum">${d.total}</b> <span class="muted">(sum of the rounds)</span></span>`:`<label>Score <input id="eTotal" type="number" min="0" max="700" step="5" value="${d.total}" style="width:90px"></label>`}
    <label>Better than <input id="ePct" type="number" min="0" max="100" step="1" value="${d.pct??''}" style="width:70px"> %</label></div>`;
  if(full)h+=`<div class="tscroll"><table class="ed"><tr><th class="n">#</th><th>Question</th><th>Answer</th><th>Points</th><th>Category</th><th>Not accepted</th><th>PL</th></tr>${d.rounds.map((r,i)=>`<tr>
    <td class="n">${i+1}</td><td><input type="text" data-e="q" data-i="${i}" value="${esc(r.q)}" aria-label="Question ${i+1}"></td><td><input type="text" data-e="a" data-i="${i}" value="${esc(r.a)}" aria-label="Answer ${i+1}"></td>
    <td><select data-e="p" data-i="${i}" aria-label="Points ${i+1}">${P.map(x=>`<option value="${x}"${x===r.p?' selected':''}>${x} ${TIER[x]}</option>`).join('')}</select></td>
    <td><select data-e="cat" data-i="${i}" aria-label="Category ${i+1}">${CATS.map(c=>`<option${c===r.cat?' selected':''}>${esc(c)}</option>`).join('')}</select></td>
    <td><label class="row" style="gap:4px;font-size:13px"><input type="checkbox" data-e="un" data-i="${i}"${r.un?' checked':''}> not accepted</label></td>
    <td><label class="row" style="gap:4px;font-size:13px"><input type="checkbox" data-e="pl" data-i="${i}"${r.pl?' checked':''}> PL</label></td></tr>`).join('')}</table></div>
    <p class="muted" style="margin:6px 0 0;font-size:13px">Leave the answer empty if nothing was typed.</p>`;
  h+=`<div class="row" style="margin-top:12px"><button class="b" id="eSave">Save changes</button><button class="o" id="eCancel">Cancel</button></div><div id="eMsg" class="msg"></div>`;
  $('dayView').innerHTML=h;window.scrollTo(0,0);
  const sel=k=>[...$('dayView').querySelectorAll(`[data-e="${k}"]`)];
  if(full)sel('p').forEach(s=>s.onchange=()=>{$('eSum').textContent=sel('p').reduce((a,x)=>a+ +x.value,0)});
  $('eCancel').onclick=renderDay;
  $('eSave').onclick=()=>{
    const n=Number($('eDay').value), pv=$('ePct').value.trim(), pct=pv===''?null:Number(pv);
    if($('eDay').value===''||!Number.isInteger(n)||n<1)return alertMsg('eMsg','Enter a day number of 1 or higher.',true);
    if(n!==d.day&&store.days.some(x=>x.day===n))return alertMsg('eMsg',`Day #${n} is already saved. Delete that day first, or pick another number.`,true);
    if(pct!=null&&(!Number.isInteger(pct)||pct<0||pct>100))return alertMsg('eMsg','“Better than” must be a whole number from 0 to 100, or empty.',true);
    let total=d.total,rounds=d.rounds;
    if(full){rounds=d.rounds.map((r,i)=>{const a=sel('a')[i].value.trim(),un=sel('un')[i].checked||!a,q=sel('q')[i].value.trim()||r.q,cat=sel('cat')[i].value;
        const o={...r,q,a:a||'—',p:un?0:+sel('p')[i].value,un,cat,pl:!un&&sel('pl')[i].checked};if(cat!==r.cat||q!==r.q)delete o.chk;return o});
      total=rounds.reduce((a,r)=>a+r.p,0)}
    else{const s=Number($('eTotal').value);if($('eTotal').value===''||!Number.isInteger(s)||s<0||s>700||s%5)return alertMsg('eMsg','Enter a score between 0 and 700, in steps of 5.',true);total=s}
    const old=d.day;dayOpen=n;
    commit(`Day #${n} updated.`,()=>{const x=store.days.find(y=>y.day===old);if(!x)return;Object.assign(x,{day:n,total,pct,rounds})},()=>{dayOpen=old});
    window.scrollTo(0,0)};
}

/* ---------- backup ---------- */
const BK_KEY=KEY+'-lastbackup';
function lastBackup(){try{const v=+localStorage.getItem(BK_KEY);return v>0?v:null}catch(_){return null}}
function agoTxt(ms){const a=new Date(ms),b=new Date(),n=Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);return n<=0?'today':n===1?'yesterday':n+' days ago'}
const bkDate=ms=>new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
function renderBackupInfo(){const t=lastBackup();$('backupInfo').textContent=t?`Last backup: ${agoTxt(t)} (${bkDate(t)}).`:'No backup made in this browser yet.'}
function markBackup(){try{localStorage.setItem(BK_KEY,String(Date.now()))}catch(_){}renderBackupInfo();$('bkReminder').innerHTML=''}
function renderBkReminder(days){const el=$('bkReminder'),t=lastBackup(),due=!DEMO&&days.length>=10&&(!t||Date.now()-t>14*864e5);
  el.innerHTML=due?`<div class="banner"><span>${t?`Your last backup was ${agoTxt(t)}.`:'You haven’t made a backup yet.'} A backup keeps your dives safe if this browser’s data is cleared.</span><button class="o" id="goBackup" style="padding:4px 10px">Back up now</button></div>`:'';
  if(due)$('goBackup').onclick=()=>showView('data')}
const bkName=()=>`krillion-backup-${new Date().toISOString().slice(0,10)}.json`;
function bkFile(){for(const type of ['application/json','text/plain']){try{const f=new File([JSON.stringify(store)],bkName(),{type});if(navigator.canShare&&navigator.canShare({files:[f]}))return f}catch(_){}}return null}
if(bkFile()){$('btnShareBackup').classList.remove('hidden');$('shareBkHint').classList.remove('hidden');$('btnExport').classList.replace('b','o')}
$('btnShareBackup').onclick=async()=>{const f=bkFile();if(!f)return;try{await navigator.share({files:[f],title:'Trackrill backup'});markBackup();alertMsg('dataMsg','Backup sent. On the other device, share the file to Trackrill or use Import backup. Or keep it somewhere safe, like Files or Drive.',false)}catch(e){if(e&&e.name==='AbortError')return;alertMsg('dataMsg','Sharing didn’t work here. Use Download backup file instead.',true)}};
async function askPersist(){try{if(navigator.storage&&navigator.storage.persist&&!(await navigator.storage.persisted()))await navigator.storage.persist()}catch(_){}}

let DL=null;try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(x=>{DL=x}).catch(()=>{})}catch(_){}
function download(name,text,type){if(DL){DL.save({filename:name,data:text}).catch(()=>alertMsg('dataMsg','The download was cancelled or blocked. Use Copy as text instead.',true));return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('btnExport').onclick=()=>{download(bkName(),JSON.stringify(store),'application/json');markBackup();alertMsg('dataMsg','Backup downloaded.',false)};
$('btnCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(store));markBackup();alertMsg('dataMsg','Backup copied. Paste it into a text file to keep it, or into Restore from text.',false)}catch(_){alertMsg('dataMsg','Copying was blocked by the browser. Use Download backup file instead.',true)}};
$('btnPasteRestore').onclick=()=>{try{const d=JSON.parse($('restoreText').value);if(!Array.isArray(d.days))throw 0;
  const ok=migrate({v:d.v,days:d.days.map(normDay).filter(Boolean)}).days;if(!ok.length)throw 0;mergeIn(ok,`Restored ${ok.length} days.`);
  $('restoreText').value='';alertMsg('dataMsg',`Restored ${ok.length} days (merged with what was here).`,false)}
  catch(_){alertMsg('dataMsg','That text is not a Krillion tracker backup.',true)}};
$('btnCsv').onclick=()=>{
  const rows=[['day','date','round','question','answer','points','category','polish','no_match','picks']];
  for(const d of sorted())(d.rounds||[]).forEach((r,i)=>rows.push([d.day,dateOf(d.day).toISOString().slice(0,10),i+1,r.q,r.a,r.p,r.cat,r.pl?1:0,r.un?1:0,r.picks??'']));
  download('krillion-answers.csv','﻿'+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv');
};
function mergeIn(list,msg){commit(msg,()=>{const map=new Map(store.days.map(x=>[x.day,x]));list.forEach(x=>map.set(x.day,x));store.days=[...map.values()]})}
$('fileImport').onchange=e=>{
  const f=e.target.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=()=>{e.target.value='';hideModal('mgModal');takeText(String(rd.result||''),'file')};
  rd.onerror=()=>{e.target.value='';alertMsg('dataMsg','That file couldn’t be read. Try saving it again.',true)};
  rd.readAsText(f);
};
// a backup (JSON), a move link, or neither, found in a file or shared text
function backupDays(t){try{const d=JSON.parse(t);if(!d||!Array.isArray(d.days))return null;const ok=migrate({v:d.v,days:d.days.map(normDay).filter(Boolean)}).days;return ok.length?ok:null}catch(_){return null}}
function findMove(t){const m=String(t).match(/#move=([A-Za-z0-9_.\-]+)/);return m?m[1]:null}
// decide what came in and ask before adding anything; returns false if it is not a backup or move link
function takeText(t,from){const days=backupDays(t.trim());if(days){askImport(days,from);return true}
  const mv=findMove(t);if(mv){openMove(mv);return true}
  if(from==='file'){badImport('That file isn’t a Trackrill backup, so nothing was added. On the other device, use <b>Send backup</b> or <b>Download backup file</b> and send the file it makes.');return true}
  return false}
function badImport(html){$('moveTitle').textContent='Nothing added';$('moveTxt').innerHTML=html;$('moveGo').classList.add('hidden');$('moveNo').textContent='OK';showModal('moveModal')}
function askImport(days,from){const s=[...days].sort((a,b)=>a.day-b.day),have=new Set(store.days.map(d=>d.day)),same=s.filter(d=>have.has(d.day)).length,fresh=s.length-same,kept=store.days.filter(d=>!s.some(x=>x.day===d.day)).length;
  const what=from==='link'?'This link carries':'This backup has',n=x=>`${x} dive${x===1?'':'s'}`;
  $('moveTitle').textContent=from==='link'?'Add dives from another device?':'Add dives from this backup?';
  let h=`${what} <b>${n(s.length)}</b> (#${s[0].day}–#${s.at(-1).day}).`;
  if(!store.days.length)h+=` They’ll be added to Trackrill on this device.`;
  else{h+=fresh?` ${fresh===s.length?'All of them are':fresh+' of them '+(fresh>1?'are':'is')} new and will be added.`:'';
    h+=same?` ${same} ${same>1?'are':'is'} already here and will be replaced by the ${from==='link'?'link':'file'}’s version.`:'';
    h+=kept?` Your other ${n(kept)} on this device stay as they are.`:''}
  h+=' You can undo it right after.';
  $('moveTxt').innerHTML=h;$('moveGo').classList.remove('hidden');$('moveGo').textContent='Add them';$('moveNo').textContent='Cancel';
  $('moveGo').onclick=()=>{if(tourStep)endTour();if(DEMO)exitDemo(true);hideModal('mgModal');mergeIn(s,`Added ${n(s.length)} from the ${from==='link'?'link':'backup'}.`);hideModal('moveModal');showView('dash')};showModal('moveModal')}
$('btnReset').onclick=e=>{const b=e.target;if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent=`${Tap} again to reset`;setTimeout(()=>{b.dataset.armed='';b.textContent='Delete all data'},4000);return}
  commit('All data deleted.',()=>{store={v:DATA_V,days:seed()}});b.dataset.armed='';b.textContent='Delete all data';alertMsg('dataMsg','All data deleted.',false)};

/* ---------- nav ---------- */
const views=['dash','add','hist','data','day'];
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(DEMO)exitDemo(true);
  document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));
  showView(b.dataset.v);};
function showView(v){if(v==='data'){renderBackupInfo();if(typeof updMoveSize==='function')updMoveSize()}views.forEach(x=>$('v-'+x).classList.toggle('hidden',x!==v));replay($('v-'+v),'viewin');
  document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));
  if(v==='dash')renderDash(); if(v==='hist')renderHist(); if(v==='day')renderDay(); window.scrollTo(0,0)}
function renderHdr(){const d=sorted(),N=d.length;$('hdr').textContent=DEMO?'Example · made-up dives':N?`${N} day${N>1?'s':''} · #${d[0].day}–#${d.at(-1).day}`:''}
// after a change, redraw only the view on screen; the others redraw when opened
function renderAll(){renderHdr();const v=views.find(x=>!$('v-'+x).classList.contains('hidden'))||'dash';if(v==='dash')renderDash();if(v==='hist')renderHist();if(v==='day')renderDay()}
const THEME_KEY='krillion-theme';
function themeMode(){try{return localStorage.getItem(THEME_KEY)||'auto'}catch(_){return 'auto'}}
function applyTheme(){const m=themeMode(),root=document.documentElement,v=root.dataset.theme;
  const eff=m!=='auto'?m:(v==='dark'||v==='light'?v:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
  if(root.dataset.mode!==eff){root.dataset.mode=eff;if(document.readyState!=='loading'&&typeof renderDash==='function')renderDash()}
  $('themeSeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.t===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
$('themeSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;try{localStorage.setItem(THEME_KEY,b.dataset.t)}catch(_){}applyTheme()};
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(_){}
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
applyTheme();
document.querySelectorAll('.tw').forEach(e=>{e.textContent=/^T/.test(e.textContent)?Tap:tap});
$('verNo').textContent=APP_VERSION;$('changelog').innerHTML=CHANGELOG.map(([v,dt,txt])=>`<details data-v="${v}"><summary><b>${v}</b>${v===APP_VERSION?'<span class="tag">this version</span>':''}</summary><ul class="tight muted">${txt.split(/;\s*/).map(t=>`<li>${esc(t.charAt(0).toUpperCase()+t.slice(1))}</li>`).join('')}</ul></details>`).join('');
// Clipboard paste: one tap reads the copied results page and runs the normal parser.
if(navigator.clipboard&&typeof navigator.clipboard.readText==='function'&&navigator.permissions&&navigator.permissions.query){
  const bc=$('btnClip');navigator.permissions.query({name:'clipboard-read'}).then(()=>{bc.classList.remove('hidden');if(typeof renderAddHelp==='function')renderAddHelp()}).catch(()=>{});
  bc.onclick=async()=>{let txt='';
    try{txt=await navigator.clipboard.readText()}catch(_){alertMsg('parseMsg','The browser blocked clipboard access. Paste into the box above instead (Ctrl+V, or long-press and Paste).',true);return}
    if(!txt.trim()){alertMsg('parseMsg','The clipboard is empty. Copy the whole results page first.',true);return}
    $('paste').value=txt;$('btnParse').click();
    if(!pending.length)$('paste').value='';};
}
// Installable app (only in the hosted build, which has a manifest).
const IS_SITE=!!document.querySelector('link[rel="manifest"]');
let deferred=null;
if(IS_SITE){
  if(window.top!==window.self){document.body.textContent='Open Trackrill in its own tab.';throw new Error('framed')}
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('btnInstall').classList.remove('hidden');instTipBtn()});
  $('btnInstall').onclick=()=>runInstall();
  window.addEventListener('appinstalled',()=>{deferred=null;$('btnInstall').classList.add('hidden');hideModal('instModal');instTipBtn()});
  const IOS_KEY='trackrill-ios-card-closed';
  const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let closed=false;try{closed=localStorage.getItem(IOS_KEY)==='1'}catch(_){}
  if(isIOS&&!standalone&&!closed)$('iosCard').classList.remove('hidden');
  $('iosClose').onclick=()=>{fadeHide($('iosCard'));try{localStorage.setItem(IOS_KEY,'1')}catch(_){}};
  if('serviceWorker' in navigator){
    let reloading=false;const hadSW=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!hadSW)return;reloading=true;location.reload()});
    navigator.serviceWorker.register('sw.js').then(reg=>{
      const offer=w=>{const el=$('updBar');el.classList.remove('hidden','fading');replay(el,'viewin');$('btnUpd').onclick=()=>{$('btnUpd').disabled=true;$('btnUpd').textContent='Reloading…';w.postMessage('skipWaiting')};$('btnUpdLater').onclick=()=>fadeHide(el)};
      if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
      reg.addEventListener('updatefound',()=>{const w=reg.installing;if(!w)return;
        w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
    }).catch(()=>{});
  }
}
function renderAddHelp(){const clip=!$('btnClip').classList.contains('hidden');
  const standalone=matchMedia('(display-mode: standalone)').matches, android=/Android/i.test(navigator.userAgent);
  $('addHelp').innerHTML=`<ol style="margin:0 0 10px;padding-left:20px">
    <li>On krillion.io, copy the whole results page. On a phone: press and hold the text, tap <b>Select all</b>, then <b>Copy</b>. On a computer: Ctrl+A, then Ctrl+C.</li>
    <li>${clip?`${Tap} <b>Paste from clipboard</b>, or paste`:'Paste it'} into the box below. It’s read straight away. If nothing shows up, ${tap} <b>Read pasted text</b>.</li>
    <li>Check the categories, fix any marked “check”, then ${tap} <b>Save</b>.</li></ol>
    ${IS_SITE&&standalone&&android?'<p style="margin:0 0 10px">Quicker: select the results text on krillion.io, tap <b>Share</b>, then <b>Trackrill</b>.</p>':''}
    <p style="margin:0 0 10px">Several days at once are fine.</p>`}
renderAddHelp();
renderBackupInfo();
prefillQuick();
// opened from the share sheet (?share_text=…) or an icon shortcut (?go=add / ?go=cal)
function handleLaunch(){let u;try{u=new URL(location.href)}catch(_){return null}const sp=u.searchParams;
  const shared=['share_title','share_text','share_url'].map(k=>sp.get(k)).filter(Boolean);
  const go=sp.get('go'),post=sp.get('shared')==='1';if(!shared.length&&!go&&!post)return null;
  try{history.replaceState(null,'',u.pathname)}catch(_){}
  if(post)return ()=>takeShared();
  if(shared.length)return ()=>{if(!takeText(shared.join('\n'),'text'))pasteShared(shared.join('\n'))};
  if(go==='add')return ()=>showView('add');
  if(go==='cal')return ()=>{showView('hist');setHistMode('cal')};
  return null}

function pasteShared(t){showView('add');$('paste').value=t;$('btnParse').click()}
// the service worker keeps what was shared (a file and/or text) in a cache until the page picks it up
async function takeShared(){let d=null;try{const c=await caches.open('share-in'),r=await c.match('shared');if(r){d=await r.json();await c.delete('shared')}}catch(_){}
  if(!d){showView('add');return}
  if(d.file!=null){if(d.bad)return badImport('That file was too big or couldn’t be read, so nothing was added.');
    if(!takeText(d.file,'text')){if(/KRILLION/i.test(d.file))pasteShared(d.file);else takeText(d.file,'file')}return}
  const t=[d.title,d.text,d.url].filter(Boolean).join('\n');if(!t){showView('add');return}
  if(!takeText(t,'text'))pasteShared(t)}
/* ---------- 1.5: new players ---------- */
const UA=navigator.userAgent, IS_IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), IS_ANDROID=/Android/i.test(UA);
const STANDALONE=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(_){return false}};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(_){return null}}, lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function showModal(id){const el=$(id);el.classList.remove('hidden','closing');const b=el.querySelector('.b:not(.hidden)')||el.querySelector('button');if(b)setTimeout(()=>b.focus(),30)}
function hideModal(id){fadeHide($(id),'closing')}
['wnModal','instModal','moveModal','mgModal'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target.id===id)hideModal(id)}));
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;['wnModal','instModal','moveModal','mgModal','shareModal'].forEach(id=>{if(!$(id).classList.contains('hidden'))hideModal(id)})});

// "Next unlock" line under the top figures
function renderNextUnlock(N,F){const el=$('nextUnlock');const UNLOCKS=[['the score trend',0,GATE.trend],['the skill web',1,GATE.radar],['the category table',1,GATE.cat],['personal records',0,5],['the last-7-days figure',0,GATE.avg7+1],['question types',1,GATE.sw],['the sub-topic table',1,GATE.sub],['the first-half → second-half figure',0,GATE.halves],['the weekday chart',0,GATE.week]];
  const left=UNLOCKS.map(([n,f,need])=>({n,need,have:f?F:N})).filter(x=>x.have<x.need);
  if(DEMO||!left.length){el.classList.add('hidden');return}
  const k=Math.min(...left.map(x=>x.need-x.have)),now=left.filter(x=>x.need-x.have===k),w=now[0].have!==N&&now.every(x=>x.have!==N)?' with answers':'';
  const names=now.map(x=>x.n),list=names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0];
  el.innerHTML=`<b>Next unlock:</b> ${esc(list)} in ${k} more day${k>1?'s':''}${w}.`;el.classList.remove('hidden')}

// help when a paste can't be read
const PASTE_EXAMPLE='KRILLION\nDive #150 complete\n390\n-3,900m\nbetter than 71% of today’s players\n…\ntap a round for every answer\n1\nName a country in South America\nUruguay\n60\n2\n…';
function pasteDiag(t){t=String(t||'');
  const chk=[[/KRILLION/i.test(t)&&/(Day|Dive)\s*#\d+/i.test(t),'The header with the day number (“KRILLION”, then “Dive #…” or “Day #…”)'],
    [/\n\s*\d+(?:\/700)?\s*-[\d,]+m/.test(t),'The score and depth (for example “390” and “-3,900m”)'],
    [/tap a round for every answer/i.test(t),'The rounds, which start after “tap a round for every answer”']];
  return `<div class="diag"><b>What Trackrill found in your paste</b><ul>${chk.map(([ok,txt])=>`<li>${ok?'<span style="color:var(--good)">✓</span>':'<span style="color:var(--bad)">✗</span>'} ${esc(txt)}</li>`).join('')}</ul>
    <div class="muted">Copy the whole results page, not part of it. On a phone: press and hold the text, tap <b>Select all</b>, then <b>Copy</b>. On a computer: Ctrl+A, then Ctrl+C. A good paste starts like this:</div><pre>${esc(PASTE_EXAMPLE)}</pre></div>`}

// practice dive for the tutorial: read like a real one, never saved
let sampleMode=false;
function sampleText(){const tn=todayNum()??BASE_DAY+60;let n=tn;const have=new Set(store.days.map(d=>d.day));while(have.has(n)&&n>1)n--;
  const R=[['Name a country in South America','Uruguay',60,412],['Name a brand of sneakers','Asics',30,1893],['Name a famous painter','Caravaggio',85,96],['Name an animal that lives in the ocean','Sea cucumber',85,71],['Name a fruit that is red','Strawberry',10,5210],['Name a sport played with a racket','Padel',60,388],['Name a European capital','Ljubljana',60,301]];
  return `KRILLION\nDive #${n} complete\n390\n-3,900m\nbetter than 71% of today's players\nthe catch\ntap a round for every answer\n`+R.map(([q,a,p,k],i)=>`\n${i+1}\n\n${q}\n\n${a}\n\n${k} other players chose this\n\n${p}\n+\n`).join('')+'logbook\n'}
let SAMPLE_TXT='';

// tutorial
const TOUR_KEY='trackrill-tour-done';let tourStep=null,tourOpt={};
function startTour(){if(DEMO)exitDemo();setTour('copy');showView('add')}
function endTour(){tourStep=null;lsSet(TOUR_KEY,'1');fadeHide($('tour'));if(sampleMode||$('paste').value===SAMPLE_TXT&&SAMPLE_TXT)$('btnClear').click()}
function setTour(step,opt){tourStep=step;tourOpt=opt||{};const el=$('tour'),clip=!$('btnClip').classList.contains('hidden');
  const head=(n,t)=>`<div class="st">Tutorial · step ${n} of 4</div><h3>${t}</h3>`, skip='<button class="o" data-tour="skip">Skip tutorial</button>';
  let h='';
  if(step==='copy')h=head(1,'Copy your results')+`<p>Finish today’s dive on krillion.io. When the results page shows, copy all of it:</p><ol style="padding-left:20px"><li><b>Phone:</b> press and hold the text, tap <b>Select all</b>, then <b>Copy</b>.</li><li><b>Computer:</b> click the page, press Ctrl+A, then Ctrl+C.</li></ol><div class="row"><button class="b" data-tour="next">Next</button>${skip}</div><p class="muted" style="margin:10px 0 0">Already use Trackrill on another phone? <button class="lnk" data-tour="move">Move your dives here</button></p>`;
  else if(step==='paste')h=head(2,'Paste them here')+`<p>${clip?`${Tap} <b>Paste from clipboard</b> below, or paste`:'Paste'} into the box below. Trackrill reads it straight away.</p><p class="muted">No results to hand? Try a practice dive. It’s read like a real one, but never saved.</p><div class="row"><button class="b" data-tour="sample">Try a practice dive</button><button class="o" data-tour="back">Back</button>${skip}</div>`;
  else if(step==='check')h=head(3,'Check and save')+`<p>Each round gets a category. If one is marked <b>check</b>, pick the right category or ${tap} <b>✓ OK</b>. Tick <b>PL</b> for Polish answers. Then ${tap} <b>Save</b>.</p>${sampleMode?'<p class="muted">This is the practice dive, so saving it won’t keep it.</p>':''}<div class="row">${skip}</div>`;
  else if(step==='done')h=head(4,tourOpt.sample?'That’s all it takes':'Saved!')+(tourOpt.sample?`<p>The practice dive wasn’t kept, so your log is still empty. Add your real dive after you play, and the dashboard starts filling in. More cards unlock as you add days.</p><div class="row"><button class="b" data-tour="finish">Finish</button><button class="o" data-tour="demo">See an example dashboard</button></div>`:`<p>Your first dive is in. The dashboard fills in as you add days, and more cards unlock along the way.</p><div class="row"><button class="b" data-tour="finish">Go to the dashboard</button></div>`);
  el.innerHTML=h;el.classList.remove('hidden','fading');replay(el,'viewin');
  if(step==='done'||step==='check')el.scrollIntoView({block:'nearest'})}
$('tour').onclick=e=>{const b=e.target.closest('[data-tour]');if(!b)return;const a=b.dataset.tour;
  if(a==='skip')endTour();
  else if(a==='next')setTour('paste');
  else if(a==='back')setTour('copy');
  else if(a==='sample'){SAMPLE_TXT=sampleText();showView('add');$('paste').value=SAMPLE_TXT;pasteLen=SAMPLE_TXT.length;$('btnParse').click()}
  else if(a==='demo'){endTour();enterDemo()}
  else if(a==='move')moveGuide();
  else if(a==='finish'){const real=!tourOpt.sample;endTour();showView('dash');if(real)maybeInstallTip()}};
$('tourStart').onclick=startTour;$('btnTour').onclick=startTour;
function afterFirstSave(first){if(tourStep&&tourStep!=='done'){setTour('done',{sample:false});return}if(first)maybeInstallTip()}

// example dashboard with made-up dives
function makeDemo(){let s=20261213;const rnd=()=>{s=(s*1103515245+12345)>>>0;return s/4294967296};const pick=a=>a[Math.floor(rnd()*a.length)];
  const Q={'Geography':[['Name a country in Africa',['Malawi','Eritrea','Gabon']],['Name a river in Europe',['Vistula','Loire','Douro']],['Name an island nation',['Palau','Malta','Tonga']],['Name a city with a famous bridge',['Mostar','Lisbon','Porto']]],
    'Brands & tech':[['Name a car brand',['Skoda','Lancia','Dacia']],['Name an app on your phone',['Duolingo','Shazam','Strava']],['Name a brand of chocolate',['Wedel','Milka','Lindt']],['Name a phone maker',['Nokia','Xiaomi','Fairphone']]],
    'Entertainment':[['Name a movie with a dragon',['Shrek','Mulan','Eragon']],['Name a band from the 80s',['Toto','a-ha','Europe']],['Name a TV series set in a hospital',['Scrubs','House','ER']],['Name a video game character',['Kirby','Geralt','Ezio']]],
    'Sports':[['Name a sport played on ice',['Curling','Bandy','Hockey']],['Name a football club in Spain',['Getafe','Osasuna','Sevilla']],['Name a sport at the Olympics',['Biathlon','Fencing','Judo']],['Name a tennis player',['Hurkacz','Swiatek','Nadal']]],
    'Food & drink':[['Name a type of pasta',['Orzo','Fusilli','Penne']],['Name a dessert',['Tiramisu','Pavlova','Baklava']],['Name a kind of cheese',['Oscypek','Gouda','Brie']],['Name a hot drink',['Mate','Chai','Cocoa']]],
    'Nature & science':[['Name a planet or moon',['Titan','Europa','Mars']],['Name a chemical element',['Bismuth','Neon','Iron']],['Name a type of tree',['Linden','Birch','Oak']],['Name a bird',['Hoopoe','Stork','Robin']]],
    'People & society':[['Name a famous scientist',['Curie','Copernicus','Newton']],['Name a job that needs a uniform',['Pilot','Nurse','Chef']],['Name a holiday celebrated in winter',['Hanukkah','Epiphany','Christmas']],['Name a famous queen',['Jadwiga','Cleopatra','Victoria']]],
    'Everyday & general':[['Name something in a kitchen drawer',['Zester','Ladle','Fork']],['Name a board game',['Azul','Catan','Chess']],['Name something you take to the beach',['Snorkel','Towel','Sunscreen']],['Name a colour',['Teal','Mauve','Red']]]};
  const skill={'Geography':.6,'Brands & tech':.75,'Entertainment':.55,'Sports':.35,'Food & drink':.4,'Nature & science':.45,'People & society':.55,'Everyday & general':.5};
  const tierFor=k=>{const r=rnd();if(r<.07)return 0;const x=r*0.6+k*0.55;return x>1.02?100:x>.82?85:x>.6?60:x>.38?30:10};
  const end=(todayNum()??BASE_DAY+60)-1,out=[];
  for(let i=29;i>=0;i--){const day=end-i,rounds=[];for(let j=0;j<7;j++){const c=pick(CATS),[q,as]=pick(Q[c]),p=tierFor(skill[c]+(29-i)*0.004);const a=p<=10?as[2]:p<=30?as[1]:as[0];
      rounds.push({q,a,p,picks:null,un:p===0&&rnd()<.5,cat:c,pl:/Wedel|Oscypek|Hurkacz|Swiatek|Jadwiga|Copernicus|Vistula/.test(a)})}
    const total=rounds.reduce((x,r)=>x+r.p,0);out.push({day,total,pct:Math.max(3,Math.min(99,Math.round(total/5.2+rnd()*8))),rounds})}
  return out.map(normDay).filter(Boolean)}
function enterDemo(){if(DEMO)return;realStore=store;store={v:DATA_V,days:makeDemo()};DEMO=true;$('demoBar').classList.remove('hidden');renderHdr();showView('dash')}
function exitDemo(stay){if(!DEMO)return;DEMO=false;store=realStore;realStore=null;$('demoBar').classList.add('hidden');renderHdr();if(!stay)showView('dash')}
$('demoOpen').onclick=enterDemo;$('btnDemo').onclick=enterDemo;$('demoClose').onclick=()=>exitDemo();

// install tip after the first save, matched to the browser
const INST_KEY='trackrill-install-tip';
function instSteps(){const samsung=/SamsungBrowser/i.test(UA),ff=/Firefox|FxiOS/i.test(UA);
  if(deferred)return {go:true,how:''};
  if(IS_IOS)return {go:false,how:'Tap <b>Share</b> (the square with an arrow), then <b>Add to Home Screen</b>. Keep “Open as Web App” on if you see it.'};
  if(IS_ANDROID&&samsung)return {go:false,how:'Tap the menu (☰), then <b>Add page to</b>, then <b>Home screen</b>.'};
  if(IS_ANDROID&&ff)return {go:false,how:'Tap the menu (⋮), then <b>Install</b>.'};
  if(IS_ANDROID)return {go:false,how:'Tap the menu (⋮), then <b>Add to home screen</b> or <b>Install app</b>.'};
  return null}
function instTipBtn(){const b=$('btnInstTip');if(b)b.classList.toggle('hidden',!(IS_SITE&&!STANDALONE()&&instSteps()))}
function showInstallTip(){const st=instSteps();if(!st)return false;
  const ben=['Its own icon on your home screen','Opens full screen, without the browser bar','Works offline'];
  if(IS_ANDROID)ben.push('Share results from krillion.io straight into it, and long-press the icon for shortcuts');
  if(IS_IOS)ben.push('Keeps your dives safer: Safari can clear a website’s data after 7 days without a visit');
  $('instBody').innerHTML=`<p style="margin:0 0 8px">Add Trackrill to your ${IS_IOS||IS_ANDROID?'home screen':'computer'} and it works like an app:</p><ul class="tight">${ben.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${st.how?`<p style="margin:12px 0 0"><b>How:</b> ${st.how}</p>`:''}<p class="muted" style="margin:10px 0 0;font-size:13px">Your saved dives come with it. You can find this again in Settings.</p>`;
  $('instGo').classList.toggle('hidden',!st.go);$('instLater').textContent=st.go?'Not now':'OK';showModal('instModal');return true}
function maybeInstallTip(){if(!IS_SITE||DEMO||STANDALONE()||lsGet(INST_KEY))return;if(showInstallTip())lsSet(INST_KEY,'1')}
async function runInstall(){if(!deferred)return;const d=deferred;deferred=null;$('btnInstall').classList.add('hidden');hideModal('instModal');d.prompt();try{await d.userChoice}catch(_){}instTipBtn()}
$('instGo').onclick=runInstall;$('instLater').onclick=()=>hideModal('instModal');$('instClose').onclick=()=>hideModal('instModal');$('btnInstTip').onclick=showInstallTip;

// what's new, once after an update
const SEEN_KEY='trackrill-seen-version';
function whatsNew(){const seen=lsGet(SEEN_KEY);lsSet(SEEN_KEY,APP_VERSION);if(seen===APP_VERSION||(seen===null&&!HAD_DATA))return;
  const e=CHANGELOG.find(x=>x[0]===APP_VERSION);if(!e)return;
  $('wnTitle').textContent=`What’s new in Trackrill ${APP_VERSION}`;
  $('wnList').innerHTML=e[2].split(/;\s*/).map(t=>`<li>${esc(t.charAt(0).toUpperCase()+t.slice(1))}</li>`).join('');showModal('wnModal')}
$('wnOk').onclick=()=>hideModal('wnModal');$('wnClose').onclick=()=>hideModal('wnModal');

// move dives to another device with one link (data after the #)
const b64u=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64u=t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
// compact move format: one line per day ("@" + day step, total if it differs from the rounds, %, note),
// one line per round (points, flags and category packed in one number, question, answer, picks); then deflate + base64url
const MV_P=[0,10,30,60,85,100];
const mvEsc=t=>String(t).replace(/\\/g,'\\\\').replace(/\t/g,'\\t').replace(/\n/g,'\\n').replace(/\r/g,'');
const mvUn=t=>String(t).replace(/\\(.)/g,(m,c)=>c==='t'?'\t':c==='n'?'\n':c);
function mvText(days){let prev=0;const out=['T1'];
  for(const d of [...days].sort((x,y)=>x.day-y.day)){const sum=d.rounds.reduce((x,r)=>x+r.p,0);
    out.push('@'+(d.day-prev).toString(36)+','+(d.rounds.length===7&&sum===d.total?'':d.total)+','+(d.pct??'')+(d.note?','+mvEsc(d.note):''));prev=d.day;
    for(const r of d.rounds){const c=MV_P.indexOf(r.p)+6*((r.un?1:0)|(r.pl?2:0)|(r.chk?4:0))+48*Math.max(0,CATS.indexOf(r.cat));
      out.push(c.toString(36)+'\t'+mvEsc(r.q)+'\t'+mvEsc(r.a)+(r.picks!=null?'\t'+r.picks.toString(36):''))}}
  return out.join('\n')}
function mvParse(t){const L=t.split('\n');if(L[0]!=='T1')throw new Error('bad');const days=[];let cur=null,prev=0;
  for(const l of L.slice(1)){
    if(l[0]==='@'){const [dd,tot,pct,...note]=l.slice(1).split(',');prev+=parseInt(dd,36);cur={day:prev,total:tot===''?null:+tot,pct:pct===''?null:+pct,rounds:[]};const n=note.join(',');if(n)cur.note=mvUn(n);days.push(cur)}
    else if(cur&&l){const [c,q,a,pk]=l.split('\t'),k=parseInt(c,36),f=Math.floor(k/6)%8;
      cur.rounds.push({q:mvUn(q??''),a:mvUn(a??''),p:MV_P[k%6]??0,picks:pk?parseInt(pk,36):null,un:!!(f&1),pl:!!(f&2),...(f&4?{chk:true}:{}),cat:CATS[Math.floor(k/48)]||'Everyday & general'})}}
  days.forEach(d=>{if(d.total==null)d.total=d.rounds.reduce((x,r)=>x+r.p,0)});return days}
const zip=async(u,dir)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(dir?new CompressionStream('deflate-raw'):new DecompressionStream('deflate-raw'))).arrayBuffer());
async function packMove(days){let u=new TextEncoder().encode(mvText(days)),tag='t';
  if(window.CompressionStream){try{u=await zip(u,true);tag='c'}catch(_){}}
  const body=b64u(u);return location.origin+location.pathname+'#move='+(tag==='c'?'d'+body.length.toString(36)+'.':tag)+body}
async function unpackMove(h){if(h[0]==='d'){const i=h.indexOf('.'),want=parseInt(h.slice(1,i),36),got=h.length-i-1;
    if(i<0||!(want>0))throw new Error('bad');if(got<want){const e=new Error('cut');e.pct=Math.max(1,Math.floor(got/want*100));throw e}h='c'+h.slice(i+1,i+1+want)}
  const tag=h[0],u=unb64u(h.slice(1));let days;
  if(tag==='c'||tag==='z'){if(!window.DecompressionStream)throw new Error('old');const txt=new TextDecoder().decode(await zip(u,false));days=tag==='c'?mvParse(txt):JSON.parse(txt).days}
  else if(tag==='t')days=mvParse(new TextDecoder().decode(u));
  else if(tag==='j')days=JSON.parse(new TextDecoder().decode(u)).days;else throw new Error('bad');
  if(!Array.isArray(days))throw new Error('bad');const ok=migrate({v:DATA_V,days:days.map(normDay).filter(Boolean)}).days;if(!ok.length)throw new Error('bad');return ok}
let moveMode='all';
function moveDays(){const d=sorted();if(moveMode==='all'||!d.length)return d;const n=+moveMode,last=d.at(-1).day;return d.filter(x=>x.day>last-n)}
let moveSizeT=0;
async function updMoveSize(){if(!IS_SITE)return;const t=++moveSizeT,ds=moveDays();if(!ds.length){$('moveSize').textContent='There are no dives to send yet.';return}
  const len=(await packMove(ds)).length;if(t!==moveSizeT)return;
  $('moveSize').textContent=`${ds.length} dive${ds.length>1?'s':''} (#${ds[0].day}–#${ds.at(-1).day}), a link of about ${len.toLocaleString('en')} characters.`+(len>8000?' Some chat apps cut off very long links; sending only recent dives, or a backup file, avoids that.':'')}
$('moveSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;moveMode=b.dataset.m;$('moveSeg').querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});$('moveInfo').textContent='';updMoveSize()};
$('btnMove').onclick=async()=>{if(DEMO)return;const ds=moveDays();if(!ds.length){$('moveInfo').textContent='There are no dives to send yet.';return}
  const link=await packMove(ds),n=ds.length,note=`Link for ${n} dive${n>1?'s':''} ready.`;
  if(navigator.share&&(IS_ANDROID||IS_IOS)){try{await navigator.share({title:'My Trackrill dives',url:link});$('moveInfo').textContent=note+' Open it on the other device.';return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(link);$('moveInfo').textContent=note+' Copied: paste it into a message or note to yourself, then open it on the other device.'}
  catch(_){$('moveInfo').textContent='Copying was blocked by the browser. Use Download backup file instead.'}};
async function checkMoveLink(){const h=location.hash;if(!h.startsWith('#move='))return;try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
  await openMove(h.slice(6))}
async function openMove(code){let ok;try{ok=await unpackMove(code)}catch(e){$('moveTitle').textContent='Nothing added';$('moveTxt').innerHTML=e.message==='old'?'This browser is too old to open move links. On the first device, use <b>Download backup file</b> and then <b>Import backup</b> here.':e.message==='cut'?`Only ${e.pct}% of the link arrived, so nothing was added. The chat app shortened it when it was opened. Send a backup file instead: on the other device, go to <b>Settings</b> and choose <b>Send backup</b>${IS_ANDROID?'':' or <b>Download backup file</b>'}.`:'This link is damaged, so nothing was added. Send a backup file instead: on the other device, go to <b>Settings</b> and choose <b>Send backup</b> or <b>Download backup file</b>.';$('moveGo').classList.add('hidden');$('moveNo').textContent='OK';showModal('moveModal');return}
  askImport(ok,'link')}
$('moveNo').onclick=()=>hideModal('moveModal');
if(IS_SITE)$('moveSec').classList.remove('hidden');
// "Move your dives here" guide, matched to this device
function moveGuide(){const ff=/Firefox|FxiOS/i.test(UA),samsung=/SamsungBrowser/i.test(UA),inst=STANDALONE();
  const shareIn=IS_SITE&&IS_ANDROID&&!ff;
  let h=`<p class="muted" style="margin:4px 0 0">Your dives live on each device separately, so you bring them over once with a backup file. It takes about a minute.</p>
  <h3>1. On your old phone or computer</h3><ol><li>Open Trackrill and go to <b>Settings</b>.</li><li>Choose <b>Send backup</b> and pick WhatsApp, Quick Share, Gmail or a chat with yourself, and send it so this device gets it.</li></ol>
  <p class="muted" style="margin:0">No <b>Send backup</b> there (older Trackrill or a computer)? Use <b>Download backup file</b>, then send the file it saves the same way.</p>`;
  if(shareIn)h+=`<h3>2. On this phone: the quickest way</h3><ol>${inst?'<li>Trackrill is installed here ✓</li>':`<li><b>Install Trackrill first</b>, so it shows up in the share list. <button class="lnk" id="mgInst">How to install</button></li>`}
    <li>Open the chat or email with the backup. Press and hold the file, tap <b>Share</b>, then <b>Trackrill</b>.</li><li>Trackrill opens and shows what’s in the backup. Tap <b>Add them</b>. Done.</li></ol>
    <p class="muted" style="margin:0">Trackrill isn’t in the share list? Use the way below.</p><h3>Or, on any device</h3>`;
  else h+=`<h3>2. On this ${IS_IOS||IS_ANDROID?'phone':'device'}</h3>`;
  h+=`<ol><li>${Tap} the backup file in the chat or email so it downloads${IS_IOS?' (on iPhone, tap <b>Share</b>, then <b>Save to Files</b>)':''}.</li><li>${Tap} <b>Import backup</b> below and pick it. It’s usually in <b>Downloads</b>, named “krillion-backup” and a date.${IS_ANDROID?` If your phone asks where to pick from, choose <b>Files</b> (“Pliki”${samsung?' on Samsung':''} in Polish), not Camera.`:''}</li><li>Check what’s in it and ${tap} <b>Add them</b>. Done.</li></ol>
  <p class="muted" style="margin:10px 0 0">Nothing on this device is deleted: dives from the backup are added, a day that’s on both is taken from the backup, and you can undo right after.</p>`;
  $('mgBody').innerHTML=h;const ib=$('mgInst');if(ib)ib.onclick=()=>{hideModal('mgModal');if(!showInstallTip())alertMsg('dataMsg','Use your browser’s menu to install Trackrill.',false)};
  showModal('mgModal');setTimeout(()=>{$('mgClose').focus({preventScroll:true});document.querySelector('#mgModal .modal-box').scrollTop=0},60)}
$('mgOpen').onclick=()=>$('fileImport').click();$('mgDone').onclick=()=>hideModal('mgModal');$('mgClose').onclick=()=>hideModal('mgModal');
$('moveHelpWelcome').onclick=moveGuide;$('moveHelpData').onclick=moveGuide;
const HAD_DATA=store.days.length>0, MOVE_LINK=location.hash.indexOf('#move=')===0;
const launch=handleLaunch();
if(!window.Chart){document.querySelector('main').insertAdjacentHTML('afterbegin','<p class="err">Charts could not load. Reload the page to try again.</p>')}
renderAll();
if(launch)launch();
instTipBtn();
checkMoveLink();
if(!launch&&!MOVE_LINK)whatsNew();
