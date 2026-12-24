'use strict';
{
const $=i=>document.getElementById(i),KEY='ingles-isaac-v1';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let S={lang:'es',days:{},best:{},rev:{},know:{}};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const t=(es,en)=>S.lang==='en'?en:es;
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const GOAL=20;
const ACTS=[['w','Palabras','Words','Escucha y reconoce','Listen and recognise'],['o','Arma la frase','Build it','Pon las palabras en orden','Put the words in order'],['f','Completa','Fill the gap','Elige la palabra correcta','Choose the right word'],['s','Habla','Speak','Di la frase en voz alta','Say it out loud'],['d','Conversación','Conversation','Haz tu papel en el diálogo','Play your part in the dialogue']];
const EXTRA_ACT=['x','Palabras extra','Extra words','8 palabras más de este tema','8 more words on this topic'],MIX_ACT=['m','Reto mezclado','Mixed challenge'];
const START=8;
let view='home',unit=null,run=null,deferred=null,rec=null;

/* Voz */
const canTTS='speechSynthesis'in window;
let voices=[];const loadV=()=>{voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang))};
if(canTTS){loadV();speechSynthesis.addEventListener?.('voiceschanged',loadV)}
function speak(x,rate=.95){if(!canTTS)return Promise.resolve();speechSynthesis.cancel();return new Promise(r=>{const u=new SpeechSynthesisUtterance(x);u.lang='en-US';u.rate=rate;const v=voices.find(v=>/en.US/i.test(v.lang))||voices[0];if(v)u.voice=v;const k=setTimeout(r,9000);u.onend=u.onerror=()=>{clearTimeout(k);r()};speechSynthesis.speak(u)})}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const NUM={1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',10:'ten'};
const EXP={"i'm":'i am',"it's":'it is',"he's":'he is',"she's":'she is',"that's":'that is',"we're":'we are',"they're":'they are',"you're":'you are',"i'd":'i would',"i'll":'i will',"we'll":'we will',"don't":'do not',"doesn't":'does not',"didn't":'did not',"isn't":'is not',"aren't":'are not',"let's":'let us',"what's":'what is',"where's":'where is',"favourite":'favorite',"mum":'mom',"ok":'okay',"o'clock":'oclock'};
const words=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/(\d+):00/g,'$1').replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean).map(w=>EXP[w]||NUM[w]||w).join(' ').split(' ').filter(Boolean);
/* Marca qué palabras del objetivo aparecen, en orden, en lo que se oyó */
function match(target,heard){const a=words(target),b=words(heard),m=a.map(()=>Array(b.length+1).fill(0));m.push(Array(b.length+1).fill(0));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)m[i][j]=a[i]===b[j]?1+m[i+1][j+1]:Math.max(m[i+1][j],m[i][j+1]);
 const ok=a.map(()=>false);let i=0,j=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){ok[i]=true;i++;j++}else if(m[i+1][j]>=m[i][j+1])i++;else j++}
 return{pct:a.length?ok.filter(Boolean).length/a.length:0,ok,heard}}
function paint(target,r){let k=0;return target.split(' ').map(w=>{const n=words(w).length;if(!n)return E(w);const good=r.ok.slice(k,k+n).every(Boolean);k+=n;return`<span class="${good?'y':'n'}">${E(w)}</span>`}).join(' ')}
function listen(target){return new Promise((res,rej)=>{if(!SR)return rej('no');canTTS&&speechSynthesis.cancel();const r=new SR();rec=r;r.lang='en-US';r.maxAlternatives=4;r.interimResults=false;let got=null;
 r.onresult=e=>{for(const a of e.results[0]){const m=match(target,a.transcript);if(!got||m.pct>got.pct)got=m}};
 r.onerror=e=>{rec=null;rej(e.error)};r.onend=()=>{rec=null;got?res(got):rej('no-speech')};try{r.start()}catch{rec=null;rej('no')}})}
const micMsg=e=>e==='not-allowed'||e==='service-not-allowed'?t('El micrófono está bloqueado. Dale permiso en el navegador o practica escuchando y repitiendo.','The microphone is blocked. Allow it in the browser, or practise by listening and repeating.'):e==='network'?t('Para calificar tu voz se necesita internet.','Checking your voice needs internet.'):e==='no'?t('Este navegador no reconoce la voz. Ábrela en Chrome, o practica repitiendo.','This browser cannot recognise speech. Open it in Chrome, or practise by repeating.'):t('No te oí. Acércate al micrófono e intenta otra vez.','I did not hear you. Move closer and try again.');

/* Progreso */
const point=()=>{S.days[day()]=(S.days[day()]||0)+1;save()};
function toRev(front,back,why){const k=back+'|'+front;S.rev[k]={front,back,why:why||'',box:0,due:day(1)};save()}
const due=()=>Object.keys(S.rev).filter(k=>S.rev[k].due<=day());
const streak=()=>{let i=S.days[day()]?0:-1,n=0;while(S.days[day(i)]){n++;i--}return n};
const pct=u=>Math.round(ACTS.reduce((a,x)=>a+(S.best[u.id+x[0]]||0),0)/ACTS.length);
/* Crecimiento: hablar y conversar cuentan al practicarlas; lo demás pide 70 % */
const passed=(u,k)=>{const b=S.best[u.id+k];return k==='s'||k==='d'?b!=null:(b||0)>=70};
const learned=u=>ACTS.every(a=>passed(u,a[0]));
const nLearned=()=>UNITS.filter(learned).length;
const open_=()=>UNITS.slice(0,Math.min(UNITS.length,START+nLearned()));
const actsOf=u=>learned(u)?[...ACTS,EXTRA_ACT]:ACTS;
const next=()=>{for(const u of open_())for(const a of actsOf(u))if(!passed(u,a[0]))return[u,a];return null};
/* Da por sabidas las palabras de quien ya tenía una lección perfecta antes de esta versión */
for(const u of UNITS)if(S.best[u.id+'w']===100)for(const w of u.w)S.know[w[0]]=1;
const avail=()=>open_().reduce((n,u)=>n+u.w.length+(learned(u)?EXTRA[u.id].length:0),0);

function render(){document.documentElement.lang=S.lang;$('lang').textContent=S.lang==='en'?'Español':'English';const n=due().length;
 $('nav').innerHTML=[['home',t('Lecciones','Lessons')],['rev',t('Repaso','Review')+(n?` (${n})`:'')],['prog',t('Mi avance','My progress')]].map(([v,l])=>`<button data-a="go" data-v="${v}" aria-current="${v===view||(v==='home'&&['unit','run'].includes(view))}">${l}</button>`).join('');
 $('main').innerHTML=({home,unit:unitV,run:runV,rev,prog})[view]()}
const lis=(x,l)=>canTTS?`<button data-a="say" data-x="${E(x)}">${l||t('Escuchar','Listen')}</button>`:'';
const slow=x=>canTTS?`<button data-a="slow" data-x="${E(x)}">${t('Más lento','Slower')}</button>`:'';

function home(){const vis=open_(),L=nLearned(),nw=Object.keys(S.know).length,all=vis.flatMap(u=>u.p),p=all[Math.floor(Date.now()/864e5)%all.length],n=S.days[day()]||0,x=next();
 return `<section class="hero"><div class="w g"><p>${t('Frase de hoy','Phrase of the day')}</p><h1 lang="en">${E(p[0])}</h1><p class="mute">${E(p[1])}</p><div class="row">${lis(p[0])}${slow(p[0])}</div>
 <div class="g" style="gap:6px"><div class="row sp"><span>${t('Meta de hoy','Today\'s goal')}</span><b>${n} / ${GOAL}</b></div><div class="bar"><i style="width:${Math.min(100,n/GOAL*100)}%"></i></div></div></div></section>
 <div class="w g pad">${x?`<button class="go act" data-a="open" data-u="${x[0].id}" data-v="${x[1][0]}"><span>${t('Seguir con','Continue with')}<br><b>${t(x[0].es,x[0].en)}: ${t(x[1][1],x[1][2])}</b></span></button>`:`<div class="tip"><h3>${t('Completaste todas las lecciones','You finished every lesson')}</h3><p>${t('Sigue con el reto mezclado para no olvidar nada.','Keep going with the mixed challenge so you forget nothing.')}</p></div>`}
 <div class="grow"><div><b>${nw}</b>${t('palabras que ya sabes','words you know')}</div><div><b>${vis.length}</b>${t('lecciones abiertas','open lessons')}</div></div>
 ${L?`<button class="lime act" data-a="mix"><span><b>${t('Reto mezclado','Mixed challenge')}</b><br>${t('12 preguntas de todo lo que has aprendido','12 questions from everything you have learned')}</span></button>`:''}
 ${[1,2,3].map(n=>{const g=vis.filter(u=>u.n===n);return g.length?`<h2>${t('Nivel','Level')} ${n}</h2><div class="units">${g.map(card).join('')}</div>`:''}).join('')}
 ${vis.length<UNITS.length?`<div class="soon"><h3>${t('Próxima lección','Next lesson')}: ${t(UNITS[vis.length].es,UNITS[vis.length].en)}</h3><p>${t('Se abre cuando aprendas una lección más. También te llegarán 8 palabras extra.','It opens when you learn one more lesson. You will also get 8 extra words.')}</p></div>`:''}${install()}</div>`}
function card(u){const c=pct(u),ok=learned(u);return `<button data-a="unit" data-u="${u.id}" class="${ok?'full':''}"><h3>${t(u.es,u.en)}</h3><span><span class="row sp"><span>${ok?t('Aprendida','Learned'):c?t('Avance','Progress'):t('Nueva','New')}</span><b>${c} %</b></span><span class="bar" style="display:block"><i style="width:${c}%"></i></span></span></button>`}
function install(){if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return'';
 if(deferred)return `<button class="lime" data-a="inst">${t('Instalar en el celular','Install on this phone')}</button>`;
 return /iphone|ipad/i.test(navigator.userAgent)?`<p class="mute">${t('Para instalarla: en Safari toca Compartir y luego Agregar a inicio.','To install: in Safari tap Share, then Add to Home Screen.')}</p>`:`<p class="mute">${t('Para instalarla: abre el menú de Chrome (tres puntos) y toca Agregar a pantalla principal.','To install: open the Chrome menu (three dots) and tap Add to Home screen.')}</p>`}
function unitV(){const u=unit;return `<div class="w g pad"><div><button data-a="go" data-v="home">${t('Volver','Back')}</button></div><h1>${t(u.es,u.en)}</h1><div class="tip"><h3>${t('La clave','The key')}</h3><p style="margin-top:6px">${E(t(...u.tip))}</p></div>
 ${actsOf(u).map(a=>{const b=S.best[u.id+a[0]];return `<button class="act" data-a="open" data-u="${u.id}" data-v="${a[0]}"><span><b>${t(a[1],a[2])}</b><br>${t(a[3],a[4])}</span><b>${b==null?t('Empezar','Start'):b+' %'}</b></button>`}).join('')}
 <h2>${t('Palabras de esta lección','Words in this lesson')}</h2><div>${[...u.w,...(learned(u)?EXTRA[u.id]:[])].map(w=>`<div class="item"><p><b lang="en">${E(w[0])}</b><br><span class="mute">${E(w[1])}</span></p>${lis(w[0])}</div>`).join('')}</div></div>`}

/* Actividades */
const qW=(w,l)=>({k:'w',en:w[0],es:w[1],o:mix([w[1],...mix(l.filter(x=>x!==w)).slice(0,3).map(x=>x[1])])}),qO=p=>({k:'o',en:p[0],es:p[1],tk:scram(p[0]),pick:[]}),qF=f=>({k:'f',s:f[0],ans:f[1][0],o:mix(f[1]),why:[f[2],f[3]]});
function begin(a,q){run={a,q,i:0,right:0,total:q.length,fb:null,done:false};view='run';render();scrollTo(0,0);intro()}
function mixed(){hush();unit=null;const us=UNITS.filter(learned);if(!us.length)return A.go({dataset:{v:'home'}});
 const W=us.flatMap(u=>[u.w,EXTRA[u.id]].flatMap(l=>l.map(w=>[w,l])));
 /* primero las palabras que aún no domina */
 const w=mix(W).sort((x,y)=>(S.know[x[0][0]]?1:0)-(S.know[y[0][0]]?1:0)).slice(0,5).map(([x,l])=>qW(x,l));
 begin('m',mix([...w,...mix(us.flatMap(u=>u.f)).slice(0,4).map(qF),...mix(us.flatMap(u=>u.p)).slice(0,3).map(qO)]))}
function open(u,a){hush();unit=u;const q=a==='w'||a==='x'?mix(a==='x'?EXTRA[u.id]:u.w).map((w,_,l)=>qW(w,l)):a==='o'?mix(u.p).map(qO):a==='f'?mix(u.f).map(qF):a==='s'?mix(u.p).map(p=>({k:'s',en:p[0],es:p[1]})):u.d.filter(l=>l[0]==='B').map(l=>({k:'d',en:l[1],es:l[2],li:u.d.indexOf(l)}));
 begin(a,q)}
function scram(s){const a=s.split(' ');let b;do b=mix(a);while(b.join(' ')===s);return b}
function intro(){const q=run&&run.q[run.i];if(!q||run.done)return;if(q.k==='w')speak(q.en);if(q.k==='d'&&!q.said){q.said=1;speak(unit.d[q.li-1][1])}}
function runV(){const r=run,name=[...ACTS,EXTRA_ACT,MIX_ACT].find(a=>a[0]===r.a),back=unit?`data-a="unit" data-u="${unit.id}"`:'data-a="go" data-v="home"';
 if(r.done){const p=Math.round(r.right/r.total*100);return `<div class="w g pad"><h1>${p>=90?t('¡Excelente!','Excellent!'):p>=70?t('¡Bien hecho!','Well done!'):t('Vas aprendiendo','You are learning')}</h1><p class="say">${p} %</p><p>${t(`${r.right} de ${r.total} al primer intento.`,`${r.right} of ${r.total} on the first try.`)} ${p<100&&r.a!=='s'&&r.a!=='d'?t('Lo que fallaste llega mañana a Repaso.','What you missed will be in Review tomorrow.'):''}</p>${r.news?`<div class="tip news"><h3>${t('¡Aprendiste esta lección!','You learned this lesson!')}</h3><p>${r.news.u?t('Se abrió una lección nueva: ','A new lesson is open: ')+`<b>${t(r.news.u.es,r.news.u.en)}</b>. `:''}${t('También tienes 8 palabras extra de este tema.','You also have 8 extra words on this topic.')}</p></div>`:''}<div class="row"><button class="go" data-a="${unit?'nextact':'mix'}">${unit?t('Siguiente','Next'):t('Otro reto','Another challenge')}</button>${unit?`<button data-a="open" data-u="${unit.id}" data-v="${r.a}">${t('Repetir','Repeat')}</button>`:''}<button ${back}>${unit?t('Ver la lección','See the lesson'):t('Volver','Back')}</button></div></div>`}
 const q=r.q[r.i],f=r.fb;let h='';
 if(q.k==='w')h=`<p>${t('¿Qué significa?','What does it mean?')}</p><p class="say" lang="en">${E(q.en)}</p><div class="row">${lis(q.en)}${slow(q.en)}</div>${opts(q.o,q.es)}`;
 if(q.k==='f')h=`<p class="say" lang="en">${E(q.s).replace('___',f?`<u>${E(q.ans)}</u>`:'_____')}</p>${opts(q.o,q.ans)}`;
 if(q.k==='o')h=`<p>${t('Dilo en inglés:','Say it in English:')}</p><p class="say">${E(q.es)}</p><div class="slot">${q.pick.map(i=>`<button data-a="unpick" data-i="${i}" ${f?'disabled':''} lang="en">${E(q.tk[i])}</button>`).join('')}</div><div class="row">${q.tk.map((w,i)=>q.pick.includes(i)?'':`<button data-a="pick" data-i="${i}" lang="en">${E(w)}</button>`).join('')}</div>${f?'':`<div><button class="go" data-a="check" ${q.pick.length<q.tk.length?'disabled':''}>${t('Comprobar','Check')}</button></div>`}`;
 if(q.k==='s'||q.k==='d')h=(q.k==='d'?unit.d.slice(0,q.li).map(l=>`<div class="b ${l[0]==='B'?'me':''}"><span lang="en">${E(l[1])}</span><small>${E(l[2])}</small></div>`).join('')+`<p>${t('Te toca responder:','Your turn to answer:')}</p>`:`<p>${t('Lee en voz alta:','Read out loud:')}</p>`)+`<p class="say" lang="en">${f&&f.m?paint(q.en,f.m):E(q.en)}</p><p class="mute">${E(q.es)}</p><div class="row">${lis(q.en)}${slow(q.en)}</div>${f&&f.ok?'':`<div class="row"><button class="go mic" id="mic" data-a="mic">${f?t('Intentar otra vez','Try again'):t('Tocar y hablar','Tap and speak')}</button></div>`}`;
 return `<div class="w g pad"><div class="row sp"><button ${back}>${t('Salir','Exit')}</button><b>${t(name[1],name[2])}</b><span>${r.i+1} / ${r.q.length}</span></div><div class="bar"><i style="width:${r.i/r.q.length*100}%"></i></div>${h}<div aria-live="polite">${f?fbV(q,f):''}</div></div>`}
function opts(o,a){const f=run.fb;return `<div class="opts">${o.map((x,i)=>`<button data-a="opt" data-i="${i}" ${f?'disabled style="opacity:1"':''} class="${f?x===a?'ok':x===f.pick?'no':'':''}">${E(x)}</button>`).join('')}</div>`}
function fbV(q,f){let m;if(f.msg)m=`<p>${E(f.msg)}</p>`;else if(f.m)m=`<h3>${f.ok?t('Se te entendió','I understood you'):t('Casi. Repite lo marcado','Almost. Repeat what is marked')}: ${Math.round(f.m.pct*100)} %</h3><p>${t('El celular escuchó','The phone heard')}: <b lang="en">${E(f.m.heard)}</b></p>`;
 else m=`<h3>${f.ok?t('¡Correcto!','Correct!'):t('No es esa','Not that one')}</h3>${q.k==='o'?`<p lang="en">${E(q.en)}</p>`:''}${q.k==='w'&&!f.ok?`<p><b lang="en">${E(q.en)}</b>: ${E(q.es)}</p>`:''}${q.why?`<p>${E(t(...q.why))}</p>`:''}`;
 const sp=q.k==='s'||q.k==='d';return `<div class="fb">${m}<div class="row"><button class="${sp&&!f.ok?'':'go'}" data-a="next">${sp&&!f.ok?(f.msg?t('Ya la repetí, seguir','I repeated it, go on'):t('Seguir así','Move on')):t('Continuar','Continue')}</button>${q.k==='o'?lis(q.en):''}</div></div>`}
function answer(ok,pick){const q=run.q[run.i];run.fb={ok,pick};point();if(ok){if(!q.again){run.right++;if(q.k==='w'){S.know[q.en]=1;save()}}}else{if(!q.again)q.k==='f'?toRev(q.s,q.s.replace('___',q.ans).replace(" 'll","'ll"),q.why[0]):toRev(q.es,q.en);run.q.push({...q,again:1,pick:[],o:q.o&&mix(q.o)})}
 render();if(q.k==='o'&&ok)speak(q.en)}
function step(){hush();const q=run.q[run.i];if((q.k==='s'||q.k==='d')&&run.fb?.ok)run.right++;run.fb=null;run.i++;if(run.i>=run.q.length){run.done=true;if(unit){const was=learned(unit),n0=open_().length,k=unit.id+run.a;S.best[k]=Math.max(S.best[k]||0,Math.round(run.right/run.total*100));save();if(!was&&learned(unit)){const v=open_();run.news={u:v.length>n0?v[v.length-1]:null}}}}render();scrollTo(0,0);intro()}
function hush(){try{rec?.abort()}catch{}canTTS&&speechSynthesis.cancel()}

/* Repaso */
let rk=null,rs=false;
function rev(){const q=due();if(!rk||!S.rev[rk]||!q.includes(rk)){rk=q[0]||null;rs=false}const x=rk&&S.rev[rk],n=Object.keys(S.rev).length;
 return `<div class="w g pad"><h1>${t('Repaso','Review')}</h1>${x?`<p>${x.front.includes('___')?t('Completa la frase en tu mente y dila en voz alta:','Complete it in your mind and say it out loud:'):t('¿Cómo se dice en inglés? Dilo en voz alta:','How do you say it in English? Say it out loud:')}</p><p class="say">${E(x.front)}</p>${rs?`<div class="fb"><p class="say" lang="en">${E(x.back)}</p>${x.why&&S.lang==='es'?`<p>${E(x.why)}</p>`:''}<div class="row">${lis(x.back)}</div></div><div class="row"><button class="go" data-a="mark" data-v="1">${t('La supe','I knew it')}</button><button data-a="mark" data-v="0">${t('No la supe','I did not')}</button></div>`:`<div><button class="go" data-a="show">${t('Ver respuesta','Show answer')}</button></div>`}<p class="mute">${t('Pendientes hoy','Left today')}: ${q.length}</p>`
 :`<div class="tip"><h3>${n?t('Estás al día','You are up to date'):t('Todavía no tienes repasos','No reviews yet')}</h3><p>${n?t('Tienes '+n+' frases guardadas. Vuelven en su fecha.','You have '+n+' saved items. They return on their date.'):t('Lo que falles en las lecciones llega aquí al día siguiente.','What you miss in lessons lands here the next day.')}</p></div><div><button class="go" data-a="go" data-v="home">${t('Ir a lecciones','Go to lessons')}</button></div>`}</div>`}
function prog(){const D=Array.from({length:14},(_,i)=>day(i-13)),mx=Math.max(1,...D.map(d=>S.days[d]||0));
 return `<div class="w g pad"><h1>${t('Mi avance','My progress')}</h1><div class="kpi">${[[streak(),t('días seguidos','days in a row')],[Object.values(S.days).reduce((a,b)=>a+b,0),t('respuestas','answers')],[nLearned(),t('lecciones aprendidas','lessons learned')]].map(([n,l])=>`<div><b>${n}</b>${l}</div>`).join('')}</div>
 <h3>${t('Respuestas por día','Answers per day')}</h3><div class="days">${D.map(d=>{const n=S.days[d]||0;return `<div>${n||''}<i style="height:${n/mx*72}%"></i>${+d.slice(8)}</div>`}).join('')}</div>
 <div><div class="row sp"><h3>${t('Palabras que ya sabes','Words you know')}</h3><b>${Object.keys(S.know).length} / ${avail()}</b></div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,Object.keys(S.know).length/avail()*100)}%"></i></div><p class="mute">${t('El total sube cada vez que se abre una lección.','The total goes up each time a lesson opens.')}</p></div>
 <h2>${t('Por lección','By lesson')}</h2>${open_().map(u=>`<div><div class="row sp"><span>${t(u.es,u.en)}</span><b>${pct(u)} %</b></div><div class="bar"><i style="width:${pct(u)}%"></i></div></div>`).join('')}
 <p class="mute">${t('Tu avance se guarda solo en este celular. Si borras los datos del navegador, se pierde. Al usar el micrófono, el navegador puede enviar el audio a su servicio de voz para convertirlo en texto; esta app no lo guarda.','Your progress is saved only on this phone. Clearing browser data erases it. When you use the microphone, the browser may send audio to its speech service to turn it into text; this app does not store it.')}</p></div>`}

const U=i=>UNITS.find(u=>u.id===i);
const A={go(b){hush();view=b.dataset.v;run=null;render();scrollTo(0,0)},unit(b){hush();unit=U(b.dataset.u);view='unit';run=null;render();scrollTo(0,0)},open(b){open(U(b.dataset.u),b.dataset.v)},
 say(b){speak(b.dataset.x)},slow(b){speak(b.dataset.x,.6)},
 opt(b){const q=run.q[run.i],x=q.o[b.dataset.i];answer(x===(q.k==='w'?q.es:q.ans),x)},
 pick(b){if(run.fb)return;run.q[run.i].pick.push(+b.dataset.i);render()},unpick(b){const q=run.q[run.i];q.pick=q.pick.filter(i=>i!==+b.dataset.i);render()},
 check(){const q=run.q[run.i];answer(q.pick.map(i=>q.tk[i]).join(' ')===q.en)},
 async mic(b){if(rec){rec.stop();return}const r=run,q=r.q[r.i],i=r.i;b.classList.add('on');b.textContent=t('Te escucho…','Listening…');let f;try{const m=await listen(q.en);f={m,ok:m.pct>=.8};point()}catch(e){if(e==='aborted')return;f={ok:false,msg:micMsg(e)}}if(run!==r||r.i!==i)return;r.fb=f;render()},
 next(){step()},mix(){mixed()},nextact(){const l=actsOf(unit),k=l.findIndex(a=>a[0]===run.a);if(k<l.length-1)return open(unit,l[k+1][0]);const n=open_()[UNITS.indexOf(unit)+1];view=n?'unit':'prog';if(n)unit=n;run=null;render();scrollTo(0,0)},
 show(){rs=true;render();speak(S.rev[rk].back)},mark(b){const x=S.rev[rk];x.box=b.dataset.v==='1'?Math.min(5,x.box+1):0;x.due=day([1,2,4,8,16,30][x.box]);point();rk=null;rs=false;render()},
 async inst(){const d=deferred;deferred=null;d.prompt();await d.userChoice;render()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b)});
$('lang').onclick=()=>{if(rec)return;S.lang=S.lang==='en'?'es':'en';save();render()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(view==='home')render()});
addEventListener('appinstalled',()=>{deferred=null;if(view==='home')render()});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
}
