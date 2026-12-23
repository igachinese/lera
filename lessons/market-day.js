(()=>{
const $=s=>document.querySelector(s),root=$('main'),menu=$('dialog'),key='lera.market25.v1'
const stops=['Первая покупка','Заказ Сяоюй','Зимний рынок','В автобусе','Успеем ли мы?','У кинотеатра','Афиша','Пока чай горячий','Снова у лавки','Другой заказ','Мои фразы']
const sounds='你想买什么？ 苹果一个三块钱。 茶一杯五块钱。 香蕉一根四块钱。 一共十一块钱。 我想买两根香蕉。 我给你十块钱。 还要吗？ 一共九块钱。 我要两个苹果和一杯茶。 一共多少钱？ 给您二十块钱。 我在电影院门口。你到了吗？ 我还在车上。你先进去吧！ 我还在车上。再等我五分钟，好吗？ 好，我在里面等你。给你买了杯热茶！ 好，五分钟！快来，茶要凉了！'.split(' ')
let state={i:0},audio=new Audio(),bank={}
try{
 const old=JSON.parse(localStorage.getItem(key))
 if(Number.isInteger(old?.i)&&old.i>=0&&old.i<stops.length)state.i=old.i+(!old.route&&old.i>=7?1:0)
}catch{}
state.route=2
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#station').title='Сохранение недоступно'}}
window.asset ||= p=>p
const url=p=>bank[p]||asset(p),mp=i=>'media/stall/'+i+'.mp3',day=i=>'media/day/'+i
root.addEventListener('play',()=>audio.pause(),true)
window.speak=t=>{root.querySelector('video')?.pause();audio.pause();audio.src=url(mp(sounds.indexOf(t)));audio.play().catch(e=>{if(e.name!=='AbortError')$('#station').textContent='Звук недоступен · нажми ещё раз'})}
const btn=(t,action='next',c='go')=>'<button class="'+c+'" data-act="'+action+'">'+t+'</button>'
const story=(body)=>'<article class="story"><img alt="Лавка на зимней улице" src="'+url('market.webp')+'"><section>'+body+'</section></article>'
const notes=[
['Nǐ xiǎng mǎi shénme?','Что хочешь купить?','想买 — хочу купить. Замени 什么 на свой заказ.'],
['Píngguǒ yí ge sān kuài qián.','Одно яблоко стоит три юаня.'],
['Chá yì bēi wǔ kuài qián.','Стакан чая стоит пять юаней.'],
['Xiāngjiāo yì gēn sì kuài qián.','Один банан стоит четыре юаня.'],
['Yígòng shíyī kuài qián.','Всего одиннадцать юаней.','十 — десять, 十一 — одиннадцать.'],
['Wǒ xiǎng mǎi liǎng gēn xiāngjiāo.','Я хочу купить два банана.'],
['Wǒ gěi nǐ shí kuài qián.','Даю тебе десять юаней.'],
['Hái yào ma?','Ещё что-нибудь?','不要了，谢谢！ Bú yào le, xièxie! — Больше ничего, спасибо!'],
['Yígòng jiǔ kuài qián.','Всего девять юаней.'],
['Wǒ yào liǎng ge píngguǒ hé yì bēi chá.','Мне два яблока и стакан чая.','两个 — две штуки. Для чая вместо 个 возьми 杯 — стакан. 和 соединяет покупки.'],
['Yígòng duōshao qián?','Сколько всего стоит?','多少钱 — сколько стоит? Добавь 一共 в начало, чтобы спросить про весь заказ.'],
['Gěi nín èrshí kuài qián.','Вот вам двадцать юаней.','您 — вежливое «вы». 块 — так в разговоре называют юань.'],
['Wǒ zài diànyǐngyuàn ménkǒu. Nǐ dào le ma?','Я у входа в кинотеатр. Ты уже здесь?','门口 — вход. 到了 — уже на месте.'],
['Wǒ hái zài chē shang. Nǐ xiān jìnqu ba!','Я ещё в автобусе. Заходи пока!','还 — ещё. 先 — сначала. 吧 делает предложение мягче.'],
['Wǒ hái zài chē shang. Zài děng wǒ wǔ fēnzhōng, hǎo ma?','Я ещё в автобусе. Подождёшь меня ещё пять минут?','再等 — подожди ещё. Замени 五 на 两, если осталось две минуты.'],
['Hǎo, wǒ zài lǐmiàn děng nǐ. Gěi nǐ mǎi le bēi rè chá!','Ладно, жду тебя внутри. Я купила тебе горячий чай!','给你 — для тебя. Здесь 杯 значит одну чашку.'],
['Hǎo, wǔ fēnzhōng! Kuài lái, chá yào liáng le!','Ладно, пять минут! Скорее, чай сейчас остынет!','要…了 — скоро что-то произойдёт. 凉 — остывать.']
]
window.lineMeaning=i=>notes[i][1]
function line(i){const [py,ru,why]=notes[i];return '<div class="line">'+btn('▷ '+sounds[i],'s'+i,'zh')+'<div>'+py+'</div><b>'+ru+'</b><div>'+(why||'')+'</div></div>'}
function help(title,...ids){return '<details><summary>'+title+'</summary>'+ids.map(line).join('')+'</details>'}
function challenge(n){
 root.innerHTML=story('<small>Лера 莉拉　 /　 '+(n?'Снова у лавки':'Зимний рынок')+'</small><h1>У тебя 20 юаней</h1><p>Купи два яблока и стакан чая. Спроси, сколько стоит весь заказ. Повтори сумму и скажи, сколько денег даёшь.</p><div class="stack">'+btn('▷　Продавец встречает тебя','s0','')+btn('▷　Послушать сумму','s4','')+'</div>'+help('Вспомнить, как сделать заказ',0,9,10)+help('Разобрать цену и оплату',4,11)+btn(n?'А если яблок нет? →':'Посмотреть, как покупает Сяоюй →'))
}
function drama(choice){
 const reply=choice===13?15:16
 audio.pause();root.querySelector('video')?.pause()
 const id=choice===13?'tea1':choice===14?'tea2':'tea0'
 root.innerHTML='<article class="film episode"><small>特别篇　 ·　 Пока чай горячий</small><p>'+(choice?'Сяоюй отвечает из автобуса. Что говорит Ниннин в ответ?':'Автобус задержался. Где Ниннин ждёт Сяоюй?')+'</p><div class="picture"></div><div class="flex">'+btn('↻　Ещё раз','play','')+btn('0,8×','slow','')+(choice?btn('Другой финал','again','')+btn('Снова на рынок →'):'')+'</div>'+(choice?help('Разобрать диалог',12,choice,reply)+'<p>А теперь озвучь свою версию. Ты будешь через две минуты. Что скажешь?</p>':help('Субтитры и разбор',12)+'<p>Выбери реплику и озвучь её за Сяоюй.</p><div class="stack">'+btn(sounds[13],'inside','zh')+btn(sounds[14],'wait','zh')+'</div>'+help('Пиньинь и перевод ответов',13,14))+'</article>'
 screenFilm($('.picture'),id,url('media/stall/'+id+'.mp4'),url('drama.webp'))
 scrollTo(0,0)
}
function film(k){
 let j=journey[k]
 root.innerHTML='<article class="film"><small>'+j.name+'</small><p>'+j.mission+'</p><div class="picture"></div><div class="flex">'+btn('↻　Ещё раз','play','')+btn('0,8×','slow','')+btn(['К прилавку →','Сверить часы →','Выбрать фильм →'][k-2])+'</div><details><summary>Разобрать реплики после просмотра</summary>'+j.lines.map(([a,b,c])=>'<details><summary class="zh">'+a+'</summary>'+b+'<br>'+c+'</details>').join('')+'</details></article>'
 screenFilm($('.picture'),k,url(day(k)+'.mp4'),url(day(k)+'.webp'))
}
function transfer(){
 root.innerHTML=story('<small>Последний поворот</small><h2>Яблоки закончились</h2><p>Закажи один банан и стакан чая. Ответь продавцу, узнай сумму и расплатись двадцаткой.</p><div class="stack">'+btn('▷　Вопрос продавца','s7','')+btn('▷　Послушать сумму','s8','')+'</div><details><summary>Как поменять заказ?</summary><b>我要一根香蕉和一杯茶。</b><br>Wǒ yào yì gēn xiāngjiāo hé yì bēi chá.<p>Мне один банан и стакан чая. Для длинных предметов, например бананов, подходит 根 (gēn).</p></details>'+help('Разобрать разговор',7,10,8,11)+btn('Мои фразы →'))
}
function finale(){
 root.innerHTML='<article class="sheet"><img class="receipt" src="'+url('drama.webp')+'" alt=""><h2>Что возьмём с собой?</h2><p>Вспомни первую покупку. А теперь выбери угощение для Ниннин и разыграй разговор с продавцом своими словами.</p>'+help('Заказать угощение',9)+help('Узнать цену и заплатить',10,11)+help('Сказать подруге, где ты',13,14)+'<div class="flex">'+btn('Ещё раз на рынок','2','')+btn('Вернуться к дораме','7')+'</div></article>'
}
function go(i){
 audio.pause();root.querySelector('video')?.pause();state.i=i;save();root.innerHTML='';root.onclick=null
 $('#station').textContent=(i+1)+' / 11　'+stops[i];$('#bar').style.width=(i+1)*100/stops.length+'%'
 const done=()=>go(i+1)
 ;[()=>challenge(0),()=>film(2),()=>market(root,()=>lesson()),()=>film(3),()=>trip(root,done),()=>film(4),()=>movies(root,done),()=>drama(),()=>challenge(1),transfer,finale][i]()
 scrollTo(0,0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)root.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320})
}
function lesson(){
 audio.pause();scrollTo(0,0)
 root.innerHTML='<article class="sheet"><small>Перед поездкой</small><h2>Разговор у кассы</h2><p>Послушай и повтори. Затем замени два яблока на два банана — 两根香蕉 (liǎng gēn xiāngjiāo).</p>'+line(9)+line(10)+line(11)+btn('К автобусу →')+'</article>'
}
root.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return
 if(/^s[0-9]+$/.test(a))speak(sounds[+a.slice(1)])
 else if(a==='inside'||a==='wait'||a==='again')drama({inside:13,wait:14}[a])
 else if(a==='slow'){let v=$('video');v.playbackRate=v.playbackRate===1?.8:1;e.target.textContent=v.playbackRate===1?'0,8×':'1×';if(v.paused)v.play().catch(()=>{})}
 else if(a==='play'){$('video').currentTime=0;$('video').play()}

 else go(a==='next'?state.i+1:+a)
})
$('#nav').onclick=()=>{$('video')?.pause();audio.pause();menu.showModal()}
$('dialog section').innerHTML=stops.map((s,i)=>btn((i+1)+'　'+s,i,'')).join('')
$('dialog section').onclick=e=>{if(e.target.tagName==='BUTTON'){menu.close();go(+e.target.dataset.act)}}
$('#reset').onclick=()=>{menu.close();go(0)}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
if(!document.documentElement.requestFullscreen)$('#full').hidden=true
go(state.i)
const files=[2,3,4].map(i=>day(i)+'.mp4').concat([0,1,2].map(n=>'media/stall/tea'+n+'.mp4')).concat(sounds.map((_,i)=>mp(i)))
let ready=0
Promise.allSettled(files.map(async p=>{if(!asset(p).startsWith('data:')){let r=await fetch(p);if(!r.ok)throw Error();bank[p]=URL.createObjectURL(await r.blob())}$('#cache').textContent='Загружено '+(++ready)+' из '+files.length})).then(()=>$('#cache').textContent=ready===files.length?'Все видео и реплики загружены':'Часть записей загрузится при открытии сцены')
})()

