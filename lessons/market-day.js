(()=>{
const $=s=>document.querySelector(s),root=$('main'),menu=$('dialog'),key='lera.market25.v1'
const stops=['Первая покупка','Заказ Сяоюй','Зимний рынок','В автобусе','Успеем ли мы?','У кинотеатра','Афиша','Вторая покупка','Другой заказ','Мой прогресс']
const sounds='你想买什么？ 苹果一个三块钱。 茶一杯五块钱。 香蕉一根四块钱。 一共十一块钱。 我想买两根香蕉。 我给你十块钱。 还要吗？ 一共九块钱。 我要两个苹果和一杯茶。 一共多少钱？ 给您二十块钱。'.split(' ')
const labels=['Не проверяли','Ещё тренируюсь','С опорой','Сама'],skills=['Назвать товары и количество','Спросить общую цену','Повторить сумму на слух','Сказать, сколько даю']
let state={i:0,a:[[],[]]},audio=new Audio(),bank={}
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#station').title='Сохранение недоступно'}}
window.asset ||= p=>p
const url=p=>bank[p]||asset(p),mp=i=>'media/stall/'+i+'.mp3',day=i=>'media/day/'+i
window.speak=t=>{audio.pause();audio.src=url(mp(sounds.indexOf(t)));audio.play().catch(e=>{if(e.name!=='AbortError')$('#station').textContent='Звук недоступен · нажми ещё раз'})}
const btn=(t,action='next',c='go')=>'<button class="'+c+'" data-act="'+action+'">'+t+'</button>'
const story=(body)=>'<article class="story"><img alt="Лавка на зимней улице" src="'+url('market.webp')+'"><section>'+body+'</section></article>'
function challenge(n){
 root.innerHTML=story('<small>Лера 莉拉　 /　 Попытка '+(n+1)+'</small><h1>У тебя 20 юаней</h1><p>Купи два яблока и стакан чая. Спроси, сколько стоит весь заказ. Повтори сумму вслух и скажи, сколько денег даёшь.</p><p>Говори по-китайски. Сначала ответь продавцу, затем послушай цену.</p><div class="stack">'+btn('▷　Продавец встречает тебя','s0','')+btn('▷　Послушать сумму','s4','')+'</div>'+btn('Как получилось?','grade'))
}
function options(v){return '<option value="">Выбери отметку</option>'+labels.map((l,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+l+'</option>').join('')}
function grade(n){
 root.innerHTML='<article class="sheet"><small>Вместе с Игорем　 /　 '+(n+1)+' из 2</small><h2>Что получилось у прилавка?</h2>Если помогли пример или повтор цены, выбери «С опорой». Сдачу здесь не оцениваем.'+skills.map((s,i)=>'<label class="row">'+s+'<select>'+options(state.a[n][i])+'</select></label>').join('')+'<div class="flex">'+btn('К разговору','back','')+btn(n?'Поменять заказ →':'К истории Сяоюй →')+'</div></article>'
 const boxes=[...root.querySelectorAll('select')]
 function sync(){state.a[n]=boxes.map(b=>b.value===''?null:+b.value);$('.go').disabled=state.a[n].includes(null);save()}
 boxes.forEach(b=>b.onchange=sync);sync()
}
function film(k){
 let j=journey[k]
 root.innerHTML='<article class="film"><small>'+j.name+'</small><p>'+j.mission+'</p><video controls playsinline preload="auto" poster="'+url(day(k)+'.webp')+'" src="'+url(day(k)+'.mp4')+'"></video><div class="flex">'+btn('↻　Ещё раз','play','')+btn(['К прилавку →','Сверить часы →','Выбрать фильм →'][k-2])+'</div><details><summary>Разобрать реплики после просмотра</summary>'+j.lines.map(([a,b,c])=>'<details><summary class="zh">'+a+'</summary>'+b+'<br>'+c+'</details>').join('')+'</details></article>'
 const v=$('video');v.play().catch(()=>{})
}
function transfer(){
 root.innerHTML=story('<small>Последний поворот</small><h2>Яблоки закончились</h2><p>Закажи один банан и стакан чая. Ответь на вопрос продавца, узнай сумму и расплатись двадцаткой.</p><div class="stack">'+btn('▷　Вопрос продавца','s7','')+btn('▷　Послушать сумму','s8','')+'</div><details id="help"><summary>Как сказать «один банан»?</summary>一根香蕉 · yì gēn xiāngjiāo</details><p>Как прошёл новый разговор?</p><select aria-label="Новый заказ">'+options(state.extra)+'</select><br>'+btn('Увидеть мой прогресс →'))
 let b=$('select'),help=$('#help')
 function sync(){if(state.help){b.options[4].disabled=true;if(b.value==='3')b.value='2'}state.extra=b.value===''?null:+b.value;$('.go').disabled=state.extra===null;save()}
 help.ontoggle=()=>{if(help.open){state.help=true;sync()}};b.onchange=sync;sync()
}
function report(){
 const [a,b]=state.a,better=i=>a[i]>0&&b[i]>a[i],wins=skills.filter((_,i)=>better(i)),own=skills.filter((_,i)=>b[i]===3),todo=skills.find((_,i)=>[1,2].includes(b[i]))
 root.innerHTML='<article class="sheet"><img class="receipt" src="'+url('market.webp')+'" alt=""><p><small>莉拉　 /　 25 декабря　 /　 Зимний рынок</small></p><h2>'+(wins.length?'Теперь мне легче':own.length?'Что я могу сама':'Две попытки у прилавка')+'</h2><p>'+(wins.length?wins:own).join(' · ')+'</p><div class="row"><b>Разговор</b><b>В начале</b><b>В конце</b></div>'+skills.map((s,i)=>'<div class="row"><span>'+s+'</span><span>'+(labels[a[i]]||'—')+'</span><strong class="'+(better(i)?'gain':'')+'">'+(better(i)?'↑ ':'')+(labels[b[i]]||'—')+'</strong></div>').join('')+'<p>Новый заказ с бананом — <b>'+(labels[state.extra]||'не проверяли')+'</b>'+(state.help?' · открывали подсказку':'')+'</p><p>В следующий раз попробуем '+(todo?todo.toLowerCase()+' без подсказки.':'сделать другой заказ и услышать новую цену.')+'</p><div class="flex">'+btn('Вернуться к рынку','2','')+btn('Печать / PDF','print')+'</div></article>'
}
function go(i){
 audio.pause();root.querySelector('video')?.pause();state.i=i;save();root.innerHTML='';root.onclick=null
 $('#station').textContent=(i+1)+' / 10　'+stops[i];$('#bar').style.width=(i+1)*10+'%'
 const done=()=>go(i+1)
 ;[()=>challenge(0),()=>film(2),()=>market(root,()=>lesson()),()=>film(3),()=>trip(root,done),()=>film(4),()=>movies(root,done),()=>challenge(1),transfer,report][i]()
 scrollTo(0,0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)root.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320})
}
function lesson(){
 audio.pause();scrollTo(0,0)
 root.innerHTML='<article class="sheet"><small>Перед поездкой</small><h2>Скажи по памяти</h2>Сначала скажи сама. Открой только ту строчку, которая нужна.'+['Закажи два яблока и чай','Спроси общую цену','Протяни двадцатку'].map((l,i)=>'<details><summary>'+l+'</summary>'+btn('▷ '+sounds[9+i],'s'+(9+i),'zh')+'<p>'+['Wǒ yào liǎng ge píngguǒ hé yì bēi chá.','Yígòng duōshao qián?','Gěi nín èrshí kuài qián.'][i]+'</p></details>').join('')+btn('К автобусу →')+'</article>'
}
root.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return
 if(a[0]==='s')speak(sounds[+a.slice(1)])
 else if(a==='grade'){audio.pause();grade(+!!state.i)}
 else if(a==='play'){$('video').currentTime=0;$('video').play()}
 else if(a==='print')print()
 else go(a==='back'?state.i:a==='next'?state.i+1:+a)
})
$('#nav').onclick=()=>{$('video')?.pause();audio.pause();menu.showModal()}
$('dialog section').innerHTML=stops.map((s,i)=>btn((i+1)+'　'+s,i,'')).join('')
$('dialog section').onclick=e=>{if(e.target.tagName==='BUTTON'){menu.close();go(+e.target.dataset.act)}}
$('#reset').onclick=()=>{if(confirm('Стереть отметки обеих попыток в этом браузере?')){state={i:0,a:[[],[]]};menu.close();go(0)}}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
if(!document.documentElement.requestFullscreen)$('#full').hidden=true
go(state.i)
const files=[2,3,4].map(i=>day(i)+'.mp4').concat(sounds.map((_,i)=>mp(i)))
let ready=0
Promise.allSettled(files.map(async p=>{if(!asset(p).startsWith('data:')){let r=await fetch(p);if(!r.ok)throw Error();bank[p]=URL.createObjectURL(await r.blob())}$('#cache').textContent='Загружено '+(++ready)+' из '+files.length})).then(()=>$('#cache').textContent=ready===files.length?'Все видео и реплики загружены':'Часть записей загрузится при открытии сцены')
})()
