"use strict";
window.openBooth=function(){
 const id=lesson.id,ele=id==='puppet',market=id==='market',shop=id==='counter',base=lesson.assets+'/',r=Math.min(state.round,2),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mount=document.createElement('div');mount.className='booth';panel.append(mount);
 const root=mount.attachShadow({mode:'open'}),q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
 root.innerHTML=`<style>*{box-sizing:border-box}section{font:500 16px/1.36 system-ui,sans-serif;isolation:isolate;border-radius:23px;background:#281634;color:#fff4d8;overflow:hidden;box-shadow:0 10px 24px #29160223;--gold:#ffdf91;--ink:#522213}
.market{background:#572517}.counter{background:#143f3c;--ink:#153935}
button{color:inherit;font:inherit;cursor:pointer;border:none;background:#fff2;font-weight:650;min-height:44px;border-radius:16px;padding:10px 15px;transition:background .16s,translate .16s}
button:hover{background:#fff3;translate:0 -2px}button:active{translate:0 2px}button:focus-visible,summary:focus-visible{outline:3px solid #6befff;outline-offset:-3px}
button:disabled{opacity:.55;cursor:default}button.active,.cta,.cta:hover{background:linear-gradient(#fff0bd,#ffcb70);color:var(--ink);box-shadow:inset 0 2px 0 #fff8,0 3px 0 #975222}
header,footer,.row,.tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header{padding:10px 18px;font-size:17px}header b{margin-right:auto}header span{font-variant-numeric:tabular-nums;color:var(--gold)}
.film{aspect-ratio:16/9;position:relative;background:#402219;overflow:hidden;container-type:inline-size}
video,.back,.glass{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.glass{pointer-events:none;background:linear-gradient(#19062750,transparent 23%,transparent 77%,#21090675)}
.hud{position:absolute;left:2%;top:3%;display:flex;flex-direction:column;gap:5px;max-width:36%}
.hud button,.chip,.ledger{background:#200d1fd9;backdrop-filter:blur(14px);border:1px solid #ffe3b878;box-shadow:inset 0 1px 3px #fff3,0 4px 16px #21101d44}
.hud button{font-size:clamp(13px,1.9cqw,20px)}
.chip{position:absolute;right:2%;top:3%;padding:10px 15px;border-radius:17px;color:var(--gold);font-size:clamp(16px,2.4cqw,26px);font-weight:750}
.target{position:absolute;padding:0;border-radius:50%;background:transparent;min-height:0;display:grid;place-items:center;touch-action:manipulation}
.target:hover{background:#ffd87833}
.target i{width:clamp(23px,3.8cqw,46px);aspect-ratio:1;border:3px solid white;box-shadow:0 0 0 5px #f49b3580,0 4px 8px #170f1b33;background:radial-gradient(circle,#fff 19%,#ffb631 24%,#df701e);border-radius:50%;animation:pulse 1.65s ease infinite}
.target.found i{background:#26aa87}.target.found i:after{content:'✓';font-size:15px}
.ears{left:25%;top:26%;width:17%;height:42%}.ears.alt{left:60%;top:26%}.nose{left:43%;top:48%;width:14%;height:44%}.hands{left:29%;top:71%;width:14%;height:26%}.hands.alt{left:57%}
.moving .target{visibility:hidden}
.product{top:48%;height:51%;width:32%;display:flex;align-items:flex-end;justify-content:center;position:absolute;padding:6px;background:transparent}
.product:hover{background:linear-gradient(transparent,#ffdb782c)}
.product b,.book b,.return b{display:block;color:#482718;background:#fff5da;padding:6px 12px;border:2px solid #ffe4a0;border-radius:12px;box-shadow:0 4px 0 #aa5922,0 4px 14px #431e1366;font-size:clamp(14px,2.3cqw,23px)}
.product small,.book small{display:block;font-weight:600;font-size:.73em}
.product em{font-style:normal;position:absolute;top:24%;background:#c33219;color:white;border:2px solid #fff4d5;border-radius:40px;padding:4px 12px}
footer{padding:13px 18px 17px;justify-content:space-between}
#feedback{font-size:clamp(16px,2cqw,20px);flex:1 1 270px}#feedback b{display:block;color:var(--gold);font-size:1.24em}#feedback span{display:block;font-size:.9em;margin-top:3px}
.tools{flex:1 0 100%;gap:8px}.tools:empty{display:none}
.ledger{position:absolute;right:2%;top:3%;background:#fff4db;color:#35291d;border-radius:5px 5px 10px 10px;padding:2%;width:26%;font-size:clamp(13px,1.8cqw,20px);transform:rotate(2deg);border-bottom:4px dotted #b68b53;pointer-events:none}
.ledger b{display:block;border-top:1px dashed #775944;margin-top:5px;padding-top:5px}
.book,.return{background:transparent;position:absolute;bottom:3%;width:25%;height:45%;padding:0;display:flex;align-items:center;justify-content:end;flex-direction:column}
.book:hover,.return:hover{background:transparent}
.coverBook{position:relative;width:52%;height:75%;border-radius:3px 7px 7px 2px;background:linear-gradient(100deg,#0004,transparent 10%,#ffffff18),var(--cloth);box-shadow:inset 0 0 0 3px #0002,inset 0 -4px 0 #f4deb2,4px 6px 6px #260b0c6b;transform:rotate(-8deg) skewY(4deg);display:grid;place-items:center;color:#ffdf91;font-size:clamp(13px,3cqw,34px);border-left:6px double #f1ce8b}
.coverBook:before{content:'✧';border:1px solid #fae7ad;border-radius:50%;padding:0 7px}
.book:hover .coverBook{transform:translateY(-8px) rotate(4deg)}.return .coverBook{transform:rotate(12deg)}.return:disabled{visibility:hidden}
.book b,.return b{z-index:1}.stamp{position:absolute;inset:26% auto auto 50%;background:#fff6dd;color:#bc3723;border:5px double currentColor;border-radius:18px;padding:10px 19px;font-weight:800;font-size:clamp(27px,6cqw,55px);rotate:-10deg;translate:-50% 0;animation:thump .4s both;pointer-events:none}
.spark{position:absolute;background:#fff19b;border-radius:50%;width:5px;height:5px;box-shadow:0 0 8px #fff2aa;animation:dust 5s infinite;pointer-events:none}
.fly{position:absolute;pointer-events:none;z-index:9;font-size:40px;line-height:1}
aside{padding:0 18px 15px}aside:empty{display:none}aside[hidden],[hidden]{display:none!important}.sub{color:#ffdc95;font-size:17px}.zh{font-size:23px}.hint{font-size:14px}
@keyframes pulse{50%{box-shadow:0 0 0 9px #f6a22544,0 0 20px #ffda7c}}
@keyframes dust{from{transform:translateY(15px);opacity:0}50%{opacity:1}to{transform:translate(24px,-80px);opacity:0}}
@keyframes thump{from{transform:scale(2);opacity:0}}
@media(max-width:600px){header,footer{padding:10px;gap:7px}header{font-size:14px}header button,footer button{font-size:14px;padding:8px 11px}.film{aspect-ratio:1.6}.back,video{object-fit:fill}.hud button,.chip{font-size:13px;padding:6px 9px;min-height:38px;border-radius:13px}.ledger{width:29%;font-size:12px}.book b,.return b,.product b{padding:4px 5px;font-size:13px}.product{padding:5px 1px}.target i{border-width:2px}.book,.return{width:29%}.coverBook{height:64%}.tools{gap:6px}.return b{font-size:11px}.product em{top:3%;padding:2px 8px}.zh{font-size:19px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
:host{display:block;min-width:0}:host(:fullscreen),:host(.expand){background:#140e16;display:grid;align-content:safe center;justify-items:center;overflow:auto}:host(.expand){position:fixed;inset:0;z-index:9999}:host(:fullscreen) section,:host(.expand) section{width:min(100%,max(640px,calc((100dvh - 200px)*1.77)));max-width:100vw}#fx{padding:9px 13px}#wide{font-size:14px}.counter .hud button{background:#0d302ceb}.target:disabled{opacity:0}.film #objects button:disabled{cursor:default}@media(max-width:500px){#wide{font-size:12px;padding:6px}header b{font-size:13px}header{gap:4px}#level{font-size:13px}.counter .hud{max-width:33%}.market .product b{font-size:14px}.tools button{padding:7px 10px}.counter .tools button{font-size:13px}}
</style><section class="${id}">
 <header><b>${ele?'大象 · Слонёнок':market?'早市 · Утренний рынок':'本子 · Мастерская'}</b><span id="level"></span><button id="fx" aria-label="Звуки сцены" aria-pressed="true">♫</button><button id="wide">На весь экран</button></header>
 <div class="film">${shop?'<img class="back" src="'+base+'workshop.png" alt="Мастер за прилавком переплётной мастерской">':'<video muted playsinline preload="auto" poster="'+base+'cover.jpg" src="'+base+'stage.mp4"></video>'}
 <div class="glass"></div><div id="objects"></div><div class="hud"><button id="hear">▶ Слушать</button><button id="text">拼 Подсказка</button></div><div id="meter"></div></div>
 <footer><div id="feedback" aria-live="polite"></div><div id="action" class="row"></div><div class="tools"></div></footer><aside hidden></aside></section>`
 const film=q('.film'),vid=q('video'),msg=q('#feedback'),tools=q('.tools'),action=q('#action'),items=q('#objects'),meter=q('#meter'),hint=q('aside')
 let fx=state.stageFx!==false,locked=false,phase='start',spoken='',caption='',token=0,tm,fxTrack=new Audio(base+'fx.mp3'),ctx
 const make=(parent,txt,fn,cl='')=>{let b=document.createElement('button');b.type='button';b.innerHTML=txt;b.className=cl;b.onclick=fn;parent.append(b);return b}
 const say=(file,line,after)=>{
   const own=++token;stop();spoken=file;caption=line;hint.hidden=true;hint.innerHTML=line
   currentClip=file;player.playbackRate=1;player.src=base+file+'.mp3'
   const finish=()=>{player.removeEventListener('ended',finish);if(own===token&&mount.isConnected&&after)after()}
   player.addEventListener('ended',finish,{once:true})
   player.play().catch(()=>{if(own===token&&mount.isConnected){hint.hidden=false;finish()}})
 }
 const words=(zh,py,ru='')=>'<div class="zh" lang="zh">'+zh+'</div><div class="sub">'+py+'</div>'+ru
 const info=(title,text='')=>{msg.innerHTML='<b>'+title+'</b><span>'+text+'</span>'}
 const ping=(ok=true)=>{
   if(!fx)return
   try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()
   ;(ok?[523,659,784]:[349,293]).forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.085;o.frequency.value=hz;o.type='sine';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.34)})}catch{}
 }
 const atmosphere=()=>{if(fx){fxTrack.volume=.19;fxTrack.currentTime=0;fxTrack.play().catch(()=>{})}}
 const movie=(t=0,ms=1750)=>{
  if(!vid||quiet)return
  clearTimeout(tm);vid.muted=true;vid.currentTime=t;vid.play().catch(()=>{})
  if(ele)film.classList.add('moving')
  tm=setTimeout(()=>{vid.pause();if(ele)vid.currentTime=0;film.classList.remove('moving')},ms)
 }
 const leave=()=>{clearTimeout(tm);token++;vid?.pause();fxTrack.pause();ctx?.close().catch(()=>{})}
 const watch=new MutationObserver(()=>{if(!mount.isConnected){leave();watch.disconnect()}});watch.observe(panel,{childList:true})
 q('#fx').textContent=fx?'♫':'♫ ×';q('#fx').setAttribute('aria-pressed',fx);q('#fx').onclick=e=>{fx=!fx;state.stageFx=fx;persist();e.target.setAttribute('aria-pressed',fx);e.target.textContent=fx?'♫':'♫ ×';if(fx)atmosphere();else fxTrack.pause()}
 q('#wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await panel.requestFullscreen()}catch{mount.classList.toggle('expand');q('#wide').textContent=mount.classList.contains('expand')?'Свернуть':'На весь экран'}}
 q('#wide').textContent=document.fullscreenElement?'Свернуть':'На весь экран';panel.onfullscreenchange=()=>q('#wide').textContent=document.fullscreenElement?'Свернуть':'На весь экран'
 function fly(b,txt){if(quiet)return;const x=b.getBoundingClientRect(),y=film.getBoundingClientRect(),z=document.createElement('div');z.className='fly';z.textContent=txt;z.style.left=x.left-y.left+x.width/2-20+'px';z.style.top=x.top-y.top+x.height/2+'px';film.append(z);z.animate([{transform:'scale(1)'},{transform:'translate('+(y.right-x.left-x.width/2-52)+'px,'+(y.top-x.top-x.height/2+20)+'px) rotate(25deg) scale(.5)',opacity:0}],{duration:540,easing:'ease-in'}).onfinish=()=>z.remove()}
 const cuePy={puppet:['Mōmo ěrduo!','Pāipai shǒu!','Mōmo bízi!'],market:['Wǒ yào liǎng ge píngguǒ hé liǎng píng niúnǎi.','Xiǎoyǔ yào yì píng niúnǎi hé yí ge miànbāo.','Qǐng gěi wǒ yí ge píngguǒ, liǎng ge miànbāo.'],counter:['Zuótiān fù le bā kuài, jīntiān yào huàn liǎng běn hóng běnzi. Hái yào fù duōshao qián?','Wǒ yào liǎng běn hóng běnzi, yígòng duōshao qián?','Wǒ xiǎng bǎ liù kuài de hóng běnzi huàn chéng bā kuài de lán běnzi, hái yào fù duōshao qián?']}[id]
 function listen(){say('cue'+r,words(lesson.cues[r],cuePy[r],ele?['Потрогай уши','Хлопни в ладоши','Потрогай нос'][r]:market?game.clues[r]:game.requests[r].split('~')[0]))}
 q('#hear').onclick=()=>{if(phase==='play')listen();else if(spoken)say(spoken,caption);else start()}
 q('#text').onclick=()=>{if(!caption){start();return}hint.hidden=!hint.hidden;if(!hint.hidden&&phase==='play'){state.usedText['cue'+r]=true;persist()}}
 const level=q('#level')
 level.textContent=(r+1)+' / 3'
 const empty=()=>{tools.replaceChildren();action.replaceChildren();hint.hidden=true}
 function finish(){
 phase='result';locked=true;empty();ping();score('game'+r,true);state.round=r+1;persist()
 all('#objects button').forEach(b=>b.disabled=true)
 const forward=make(action,r===2?'Финал →':'Дальше →',()=>{render()},'cta')
 forward.focus({preventScroll:true})
 }
 function retry(text){score('game'+r,false);ping(false);info('Ещё попытка',text)}
 function stamp(txt){const v=document.createElement('div');v.className='stamp';v.textContent=txt;film.append(v)}
 function start(){
 empty();atmosphere()
 if(ele){explore();movie(0,1050);say('s0',words(lesson.lines[0],lesson.roman.scene[0],'Кто я? У меня длинный нос и большие уши.'));return}
 if(market){movie(0,4800);say('talk3',words('你好！今天想买点儿什么？','Nǐ hǎo! Jīntiān xiǎng mǎi diǎnr shénme?','Что хотите купить?'));info('Поздоровайся с продавщицей','У тебя 20 юаней. Спроси, сколько стоят продукты.');make(tools,'Узнать цены',()=>{movie(3,3500);say('s1',words(lesson.lines[1],'Píngguǒ yí ge sān kuài, niúnǎi yì píng wǔ kuài, miànbāo yí ge sì kuài. Nǐmen yào shénme?'))})}
 else{say('talk7',words('您想换哪一本？','Nín xiǎng huàn nǎ yì běn?','На какую тетрадь хотите обменять?'));info('Мастер принимает заказы','Послушай посетителя. Сначала определи, что он возвращает.')}
 make(action,market?'Послушать заказ →':'Первый клиент →',play,'cta')
 }
 function play(){
 phase='play';empty();items.replaceChildren();listen()
 if(ele){info('Покажи, что услышал','Коснись слонёнка. Потом сам дай ему команду.');targets()}
 else if(market){movie(2,2700);shopper()}
 else exchange()
 }
 const parts=['耳朵','鼻子','手'],syll=['ěrduo','bízi','shǒu'],names=['уши','нос','руки']
 const found=new Set()
 function explore(){
 phase='explore';items.replaceChildren();info('Найди уши, хобот и руки','Нажми на огоньки. Повторяй за слонёнком.');targets();level.textContent='0 / 3'
 make(action,'К командам →',play,'cta')
 }
 function targets(){
 ;[0,0,1,2,2].forEach((n,j)=>{
 const b=make(items,'<i></i>',()=>{
 if(locked)return
 if(phase==='play'&&n!==[0,2,1][r]){retry('Послушай ещё раз и покажи на себе.');listen();return}
 const phrase='这是我的'+parts[n]+'！',py='Zhè shì wǒ de '+syll[n]+'!'
 all('[data-body="'+n+'"]').forEach(x=>x.classList.add('found'))
 if(phase==='explore'){found.add(n);level.textContent=found.size+' / 3';if(found.size===3)action.firstChild.textContent='Все нашли! Играть →';ping()}
 else finish()
 info(phrase,py+' · '+['Это мои уши','Это мой нос','Это мои руки'][n])
 movie([.18,2.1,1.15][n],[1750,2300,1400][n])
 say('talk'+n,words(phrase,py))
 },'target '+['ears','ears alt','nose','hands','hands alt'][j])
 b.dataset.body=n;b.setAttribute('aria-label',names[n])
 })
 }

 function shopper(){
 const count=[0,0,0],history=[],order=game.orders[r]
 const labels=['苹果','牛奶','面包'],py=['píngguǒ','niúnǎi','miànbāo'],icons=['🍎','🥛','🥖']
 let sum=0
 function total(){
 sum=count.reduce((t,v,i)=>t+v*game.prices[i],0)
 meter.innerHTML='<div class="chip">¥ '+sum+' / 20</div>'
 all('.product').forEach((b,i)=>{b.querySelector('em').textContent=count[i];b.querySelector('em').hidden=!count[i]})
 info(history.length?'В корзине · '+count.map((z,i)=>z?icons[i]+' × '+z:'').filter(Boolean).join('   '):'Собери заказ','Нажимай на продукты в кадре. Назови заказ и спроси итоговую цену.')
 }
 labels.forEach((v,i)=>{
 const b=make(items,'<em></em><b>'+v+' · ¥'+game.prices[i]+'<small>'+py[i]+'</small></b>',()=>{
 if(locked)return
 if(sum+game.prices[i]>20){info('Не хватит денег','Убери последний товар и проверь заказ.');return}
 history.push(i);count[i]++;fly(b,icons[i]);total();ping()
 },'product')
 b.style.left=[1,34,67][i]+'%';b.setAttribute('aria-label',v+' '+py[i])
 })
 total()
 make(tools,'↶ Убрать',()=>{if(history.length)count[history.pop()]--;total()})
 make(tools,'Сначала',()=>{count.fill(0);history.length=0;total()})
 make(action,'К кассе →',()=>{
 const i=count.findIndex((v,i)=>v!==order[i])
 if(i>=0){retry('Проверь '+['яблоки','бутылки молока','булочки'][i]+'. '+(count[i]>order[i]?'Убери лишнее.':'Чего-то не хватает.'));return}
 empty();locked=true;phase='change';all('.product').forEach(b=>b.disabled=true);movie(4,3600)
 info('Платишь 20 юаней','Продавщица называет сдачу. Выбери нужную сумму.')
 const zh=['十六','九','十一'][r],change=['四','十一','九'][r]
 say('talk'+(4+r),words('一共'+zh+'块，找你'+change+'块。','Yígòng '+['shíliù','jiǔ','shíyī'][r]+' kuài, zhǎo nǐ '+['sì','shíyī','jiǔ'][r]+' kuài.'))
 for(const n of [9,4,11])make(tools,'¥ '+n,()=>{
 if(n!==20-sum){retry('Из 20 вычти '+sum+'. Слушай сумму после 找你.');return}
 finish();stamp('谢谢');info('Сдача · '+n+' ¥','Скажи спасибо и проверь покупку вслух.');atmosphere()
 })
 },'cta')
 }
 function exchange(){
 const target=[[2,0],[2,0],[0,1]][r],credit=[8,0,6][r],count=[0,0]
 let returned=!credit,paid=0
 const book=(i,label)=>'<i class="coverBook" style="--cloth:'+(i?'#133e70':'#b42d24')+'"></i><b>'+label+'</b>'
 function bill(){
 meter.innerHTML='<div class="ledger">收据 · Чек<br>红 × '+count[0]+'　蓝 × '+count[1]+'<br>Зачёт '+(returned?credit:0)+' ¥<b>Оплата '+paid+' ¥</b></div>'
 }
 const desk=()=>{
 bill()
 info(returned?'Выбери тетради':'Верни старую тетрадь',returned?'Назови цвет и количество по-китайски. Затем выбери сумму оплаты.':'Нажми «Возврат». Стоимость старой тетради пойдёт в зачёт.')
 }
 if(credit){
 const b=make(items,book(r===0?1:0,'↩ Возврат'),()=>{returned=true;fly(b,'↩');b.disabled=true;desk();ping()},'return');b.style.left='1%'
 }
 ;['红 · ¥6','蓝 · ¥8'].forEach((x,i)=>{
 const b=make(items,book(i,x),()=>{if(!returned){info('Сначала оформи возврат','Коснись старой тетради слева.');return}
 if(count[i]>=3){info('Проверь количество','При необходимости очисти чек.');return}
 count[i]++;fly(b,i?'📘':'📕');ping();desk()
 },'book');b.style.left=(i?69:36)+'%'
 })
 desk()
 make(tools,'Сбросить чек',()=>{count.fill(0);paid=0;all('.cash').forEach(b=>b.classList.remove('active'));returned=!credit;if(q('.return'))q('.return').disabled=false;desk()})
 for(const n of [2,4,6,8,12])make(tools,'¥ '+n,e=>{paid=n;bill();all('.cash').forEach(b=>b.classList.toggle('active',b===e.currentTarget));info('Оплата · '+n+' ¥','Скажи, как ты посчитала. Подтверди расчёт.')},'cash')
 make(action,'Пробить чек',()=>{
 if(!returned||count.some((z,i)=>z!==target[i])){retry('Сверь цвет и количество. Учитывай только новые тетради.');return}
 if(paid!==count[0]*6+count[1]*8-credit){retry(credit?'Из цены новых тетрадей вычти зачёт за старую.':'Сложи цены двух тетрадей.');return}
 finish();stamp('已付');atmosphere()
 info('已付 · Оплачено '+paid+' ¥',r===2?'А если вернуть синюю и взять одну красную? Кто получит 2 юаня?':'Поменяйтесь ролями. Объясни клиенту расчёт.')
 if(r===0)say('s2',words(lesson.lines[2],lesson.roman.scene[2]||''))
 else if(r===1)say('talk8',words('一共十二块。','Yígòng shí’èr kuài.'))
 else say('w5',words('不错！','Búcuò!','Неплохо!'))
 },'cta')
 }
 if(shop&&!quiet)for(let i=0;i<20;i++){const f=document.createElement('i');f.className='spark';f.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*85+'%;animation-delay:-'+Math.random()*5+'s';film.prepend(f)}
 if(state.round>=3){
 level.textContent='3 / 3';phase='done';q('.hud').hidden=true
 info(ele?'Браво! Теперь ты ведущий':market?'Все покупки собраны':'Три чека готовы',game.role)
 make(action,'Ещё раз',()=>{state.round=0;persist();render()})
 make(tools,'К следующему этапу →',()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});jump(state.page+1)},'cta')
 if(ele){movie(3.2,4700);say('talk10',words('对了！谢谢你！','Duì le! Xièxie nǐ!'))}
 else stamp(market?'谢谢':'已付')
 }else if(!r){
 info(ele?'Подними занавес':market?'Рынок открыт · 20 ¥':'За прилавком',ele?'Помоги слонёнку выучить три команды.':market?'Поздоровайся и собери три заказа. Каждый раз у тебя 20 юаней.':'Сегодня ты принимаешь возвраты и проверяешь чеки.')
 make(action,ele?'Позвать слонёнка':market?'Подойти к прилавку':'Открыть мастерскую',start,'cta')
 }else play()
}
