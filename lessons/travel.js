(() => {
  const hint = (cn,py) => {
    const ru=cn.startsWith('不好')?'Извини, до четырёх я не успею. Давай встретимся в полпятого! 到不了 — не получится добраться.':
      cn.startsWith('我想买')?'Хочу купить два билета на '+(cn.includes('半')?'16:30':cn.includes('五点')?'17:00':'16:00')+'. Сколько всего? Для билетов используй 张 (zhāng).':
      'Хочу посмотреть этот фильм, потому что мне нравится эта история. После кино давай поедим лапши! 因为 — потому что, 看完 — досмотреть.'
    return '<details><summary>Пример с пиньинем и переводом</summary><div class="zh">'+cn+'</div>'+py+'<p>'+ru+'</p></details>'
  }
  function zh(cn,py){
    const ru=({'小猫回家':'Котёнок идёт домой','去月球':'На Луну','我的同学':'Мои одноклассники'})[cn]||'Успеем до четырёх? 以前 — до указанного времени.'
    return '<button class="tv-word" type="button" aria-expanded="false" title="Пиньинь и перевод">'+cn+'<small hidden>'+py+'<br>'+ru+'</small></button>'
  }
  function stage(root){
    root.innerHTML='<section class="tv-scene"></section>';
    const el=root.firstElementChild;
    el.addEventListener('click',e=>{
      const w=e.target.closest('.tv-word');
      if(w){
        w.firstElementChild.hidden=!w.firstElementChild.hidden;
        w.setAttribute('aria-expanded',String(!w.firstElementChild.hidden));
      }
    });
    function show(title,body,actions){
      el.innerHTML='<h2 tabindex="-1">'+title+'</h2>'+body+'<div class="tv-actions">'+actions.map(([label,,next])=>'<button type="button" class="'+(next?'tv-next':'')+'">'+label+'</button>').join('')+'</div><div class="tv-feedback" role="status"></div>';
      el.querySelectorAll('.tv-actions button').forEach((b,i)=>b.onclick=actions[i][1]);
      el.firstElementChild.focus({preventScroll:true});
      if(el.getBoundingClientRect().top<0) el.scrollIntoView({block:'start'});
    }
    const tell=msg=>el.querySelector('.tv-feedback').textContent=msg;
    return {show,tell,el};
  }
  window.trip=(root,done)=>{
    const {show,tell,el}=stage(root);
    show('Сколько ехать до кинотеатра?', '<p>Скажи число по-китайски и выбери время в пути.</p>', [12,20,40].map(n=>[n+' мин',()=> n===20 ? ride(false):tell('Вспомни, что звучало после 二. В 二十 два десятка.')]));
    function ride(late){
      const start=late?950:930;
      const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
      let val=start;
      show(late?'А если автобус задержится?':'Во сколько мы приедем?',
        '<p>'+(late?'Представь, что автобус отправился на 20 минут позже. ':'')+'Выезд в '+time(start)+' · В пути 20 минут · Фильм в 16:00</p>'+
        '<div class="tv-ride"><svg class="tv-clock" viewBox="-110 -110 220 220" aria-hidden="true"><circle r="106" fill="#fffcf2" stroke="#bf9550" stroke-width="4"/>'+
        Array.from({length:60},(_,i)=>'<path d="M0 -100v'+(i%5?4:10)+'" stroke="#785832" transform="rotate('+i*6+')" />').join('')+
        Array.from({length:12},(_,i)=>'<text x="'+Math.sin(i*Math.PI/6)*77+'" y="'+(6-Math.cos(i*Math.PI/6)*77)+'" text-anchor="middle" fill="#183931">'+(i||12)+'</text>').join('')+
        '<path class="tv-hour" d="M0 5V-54" stroke="#183931" stroke-width="7" stroke-linecap="round"/><path class="tv-min" d="M0 8V-86" stroke="#ae5627" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="#183931"/></svg>'+
        '<div><div class="tv-digits"></div><div class="tv-controls"><button type="button">−5 мин</button><button type="button">+5 мин</button></div><p>Поставь время прибытия.</p></div></div>'+
        '<div class="tv-track"><svg viewBox="0 0 52 32" width="52" aria-hidden="true"><rect x="1" y="1" width="49" height="25" rx="6" fill="#275f54"/><path d="M5 5h10v10H5z M19 5h10v10H19z M33 5h13v10H33z" fill="#f3cd81"/><circle cx="11" cy="26" r="5"/><circle cx="39" cy="26" r="5"/></svg></div>'+
        '<div class="tv-stops"><span>Рынок</span><span>Кинотеатр</span></div>',
        [['Проверить время',()=>{
          if(val!==start+20)return tell('Сколько минут прошло с выезда? Сейчас '+(val-start)+'. Нужно 20.');
          show(late?'Успеем к началу?':'Есть время на билеты?', '<p>Приезжаем в '+time(val)+'. Фильм начинается в 16:00.</p>'+zh('四点以前能到吗？','Sì diǎn yǐqián néng dào ma?'),
            [['能 · Да',()=>late?tell('Фильм начнётся в 16:00. Сравни оба времени.'):ride(true)],['不能 · Нет',()=>late?message():tell('Мы у кинотеатра в 15:50. Сколько минут ещё осталось?')]]);
        },true]]);
      function update(delta){
        val+=delta;
        el.querySelector('.tv-hour').setAttribute('transform','rotate('+(val/2)+')');
        el.querySelector('.tv-min').setAttribute('transform','rotate('+(val*6)+')');
        el.querySelector('.tv-digits').textContent=time(val);
        el.querySelector('.tv-track svg').style.left=Math.min(100,(val-start)*5)+'%';
        controls[0].disabled=val===start;
        controls[1].disabled=val===start+40;
        tell('');
      }
      const controls=el.querySelectorAll('.tv-controls button');
      controls.forEach((b,i)=>b.onclick=()=>update(i?5:-5));
      update(0);
    }
    function message(){
      show('Предупреди Ниннин','<p>В этом варианте ты приедешь в 16:10. Извинись, скажи, что к четырём не успеешь, и предложи новое время встречи.</p>'+hint('不好意思，四点以前我到不了。我们四点半见吧！','Bù hǎoyìsi, sì diǎn yǐqián wǒ dào bu liǎo. Wǒmen sì diǎn bàn jiàn ba!'),[['Вернуться к поездке без задержки →',()=>done(),true]]);
    }
  };
  window.movies=(root,done)=>{
    const {show,tell,el}=stage(root);
    const films=[['小猫回家','Xiǎomāo huí jiā','16:00',15],['去月球','Qù yuèqiú','16:30',20],['我的同学','Wǒ de tóngxué','17:00',12]];
    show('А после фильма?', '<p>Что предложила Ниннин в голосовом сообщении?</p>', ['Прогуляться','Поесть вместе','Позвонить учителю'].map((s,i)=>[s,()=>i===1?posters():tell('Вспомни последние слова. Что значит 吃饭?')]));
    function posters(){
      show('Какой фильм выберешь ты?', '<p>Ниннин предлагает сеанс в четыре. Найди его и предложи свой выбор.</p><div class="tv-films">'+films.map(([cn,py,t,p],i)=>'<div><button type="button" class="tv-poster" aria-label="Выбрать '+cn+'"><span ><img alt="" src="posters.webp" style="transform:translateX(-'+i*100/3+'%)"></span>'+t+' · '+p+' 元</button>'+zh(cn,py)+'</div>').join('')+'</div><p>Нажми на название для пиньиня, на афишу для покупки.</p>',[]);
      el.querySelectorAll('.tv-poster').forEach((b,i)=>b.onclick=()=>buy(i));
    }
    function buy(i){
      const [cn,py,t,p]=films[i];
      let count=1;
      const [hour,hourPy]=[['四点','sì diǎn'],['四点半','sì diǎn bàn'],['五点','wǔ diǎn']][i];
      show('Два места рядом','<p>Попроси билеты для себя и Ниннин. Назови сеанс и спроси общую цену.</p><div class="tv-ticket"><div>'+zh(cn,py)+'<p>'+t+' · '+p+' 元 за билет</p></div><div class="tv-controls"><button type="button" aria-label="Убрать билет">−</button><strong>1 张</strong><button type="button" aria-label="Добавить билет">+</button></div></div>'+hint('我想买两张'+hour+'的电影票。一共多少钱？','Wǒ xiǎng mǎi liǎng zhāng '+hourPy+' de diànyǐngpiào. Yígòng duōshao qián?'),
      [['К афишам',posters],['Купить билеты',()=>count===2?talk():tell('У вас с Ниннин должно быть по одному билету.'),true]]);
      const btn=el.querySelectorAll('.tv-controls button');
      function draw(){
        btn[0].disabled=count===1;btn[1].disabled=count===4;
        el.querySelector('strong').textContent=count+' 张';
        tell('');
      }
      btn.forEach((b,j)=>b.onclick=()=>{count+=j?1:-1;draw()});
      draw();
      function talk(){
        show('Всё готово к сеансу','<div class="tv-ticket"><div>'+zh(cn,py)+'<p>'+t+' · 2 张 · '+2*p+' 元</p></div><strong>06　07</strong></div><p>Объясни Ниннин, почему выбрала этот фильм. Затем предложи, где поесть после кино.</p>'+hint('我想看这部电影，因为我喜欢这个故事。看完电影，我们去吃面条吧！','Wǒ xiǎng kàn zhè bù diànyǐng, yīnwèi wǒ xǐhuan zhège gùshi. Kàn wán diànyǐng, wǒmen qù chī miàntiáo ba!'),[['Дальше →',()=>done(),true]]);
      }
    }
  };
})();


