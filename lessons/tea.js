(()=>{
// Word start times are relative to the rendered audio, in seconds.
const cues={
2:[[2.24,4.14,'我 想 买 两个 苹果。','wǒ xiǎng mǎi liǎngge píngguǒ',[0,.21,.45,.69,1.04]],
[5.25,6.85,'一个 三 块 钱。','yíge sān kuài qián',[0,.36,.61,.89]],
[8.35,10.15,'我 给 你 十 块 钱。','wǒ gěi nǐ shí kuài qián',[0,.19,.38,.57,.84,1.07]]],
3:[[2.24,4.48,'现在 是 下午 三点半。','xiànzài shì xiàwǔ sāndiǎnbàn',[0,.52,.73,1.18]],
[5.25,7.77,'我 坐 公共汽车 去 电影院。','wǒ zuò gōnggòngqìchē qù diànyǐngyuàn',[0,.19,.42,1.22,1.43]],
[8.35,10.02,'要 二十 分钟。','yào èrshí fēnzhōng',[0,.29,.74]]],
4:[[2.24,4.36,'我 在 电影院 门口 等 你。','wǒ zài diànyǐngyuàn ménkǒu děng nǐ',[0,.17,.34,.86,1.26,1.5]],
[5.25,7.18,'电影 四点 开始。','diànyǐng sìdiǎn kāishǐ',[0,.45,.88]],
[8.35,9.37,'看完 电影，','kànwán diànyǐng',[0,.39]],
[9.37,11.44,'我们 一起 去 吃饭 吧！','wǒmen yìqǐ qù chīfàn ba',[0,.29,.62,.77,1.11]]],
tea0:[[1,2.88,'我 在 电影院 门口。','wǒ zài diànyǐngyuàn ménkǒu',[0,.36,.48,1.04]],[2.92,4.78,'你 到 了 吗？','nǐ dào le ma',[0,.24,.44,.64]]],
tea1:[[.45,1.94,'我 还 在 车上。','wǒ hái zài chēshang',[0,.24,.44,.64]],[1.97,3.98,'你 先 进去 吧！','nǐ xiān jìnqu ba',[0,.16,.36,.72]],[4.4,6.46,'好， 我 在 里面 等 你。','hǎo wǒ zài lǐmiàn děng nǐ',[0,.64,.8,.96,1.28,1.52]],[6.48,8.58,'给 你 买 了 杯 热 茶！','gěi nǐ mǎi le bēi rè chá',[0,.16,.32,.48,.64,.88,1.04]]],
tea2:[[.45,1.94,'我 还 在 车上。','wǒ hái zài chēshang',[0,.24,.44,.64]],[1.97,4.22,'再 等 我 五 分钟， 好 吗？','zài děng wǒ wǔ fēnzhōng hǎo ma',[0,.16,.32,.48,.72,1.4,1.5]],[4.4,5.75,'好， 五 分钟！','hǎo wǔ fēnzhōng',[0,.56,.72]],[5.76,6.38,'快 来，','kuài lái',[0,.28]],[6.4,8.34,'茶 要 凉 了！','chá yào liáng le',[0,.24,.4,.64]]]}
window.screenFilm=(node,id,src,poster)=>{
 const host=document.createElement('div')
 host.className='screen'
 host.innerHTML='<video playsinline preload="auto" disablepictureinpicture></video><button class="tap" aria-label="Смотреть"></button><div class="captions"></div>'
 node.prepend(host)
 const [v,tap,sub]=host.children
 v.poster=poster;v.src=src
 let prev,frame
 function sync(){
  const time=v.currentTime,row=cues[id].find(([a,b])=>time>=a&&time<b)
  if(row!==prev){
   prev=row
   sub.innerHTML=row?row[2].split(' ').map((word,i)=>'<span><em>'+row[3].split(' ')[i]+'</em>'+word+'</span>').join(''):''
  }
  if(row){
   const idx=row[4].findLastIndex(n=>time+.025>=row[0]+n)
   Array.from(sub.children).forEach((el,i)=>el.classList.toggle('spoken',i===idx&&time-row[0]-row[4][idx]<.92))
  }
 }
 function tick(){sync();if(v.isConnected&&!v.paused)frame=requestAnimationFrame(tick)}
 function ui(){tap.textContent=v.paused?(v.ended?'↻':'▶'):'';tap.ariaLabel=v.paused?'Смотреть':'Пауза'}
 function play(){v.play().catch(ui)}
 v.onplay=()=>{ui();cancelAnimationFrame(frame);tick()}
 v.onpause=v.onended=()=>{ui();sync()}
 v.onseeked=sync
 tap.onclick=()=>v.paused?play():v.pause()
 ui();play()
}
})()
