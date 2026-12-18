function forecastFilm(parent) {
  const parts = [
    [0, "Зимой", "这里冬天有时下雪，有时是阴天。", "Zhèlǐ dōngtiān yǒushí xià xuě, yǒushí shì yīntiān.", "Зимой здесь иногда идёт снег, иногда пасмурно.", "有时…有时… • иногда так, иногда иначе"],
    [3.53, "Сегодня", "今天白天很暖和。", "Jīntiān báitiān hěn nuǎnhuo.", "Сегодня днём тепло.", "今天 • сегодня　白天 • днём"],
    [5.39, "От школы", "我三点下课，到书店要二十分钟。", "Wǒ sān diǎn xià kè, dào shūdiàn yào èrshí fēnzhōng.", "Уроки заканчиваются в три. До книжного двадцать минут.", "三点 • во сколько　 二十分钟 • как долго"],
    [8.57, "В аптеке", "我得先去药店帮奶奶买药。", "Wǒ děi xiān qù yàodiàn bāng nǎinai mǎi yào.", "Мне нужно сначала зайти в аптеку за лекарством для бабушки.", "得 • нужно　先 • сначала　买药 • купить лекарство"],
    [10.77, "Задержка", "三点半以前我到不了。", "Sān diǎn bàn yǐqián wǒ dào bu liǎo.", "Раньше половины четвёртого я не успею.", "到不了 • не получится добраться"],
    [12.83, "Предложение", "我们在书店门口见，好吗？", "Wǒmen zài shūdiàn ménkǒu jiàn, hǎo ma?", "Встретимся у входа в книжный, хорошо?", "门口 • у входа　见 • встретиться"],
    [14.82, "Прогноз", "好啊！天气预报说四点就晴了。", "Hǎo a! Tiānqì yùbào shuō sì diǎn jiù qíng le.", "Хорошо! По прогнозу к четырём уже прояснится.", "天气预报 • прогноз погоды　晴 • ясно"],
    [17.75, "Встреча", "我们四点在书店门口见。", "Wǒmen sì diǎn zài shūdiàn ménkǒu jiàn.", "Встретимся в четыре у входа в книжный.", "我们 + время + 在 + место + 见"]
  ];
  const film = document.createElement('section');
  film.className = 'forecastMovie';
  film.innerHTML = `
    <div class="filmRow"><strong>Встреча после школы</strong><button class="expand">На весь экран</button></div>
    <video controls playsinline preload="metadata" poster="rain/forecast.webp" src="rain/forecast.mp4" aria-label="Встреча после школы на китайском"></video>
    <div class="filmRow"><button class="whole">Смотреть с начала</button><button class="speed" aria-pressed="false">Медленнее</button><button class="decode" aria-expanded="false">Разобрать фразы</button></div>
    <div class="filmQuestion">Куда сначала пойдёт Ниннин? Когда девочки смогут встретиться без дождя?</div>
    <div class="study" hidden>
      <div class="filmRow"><button class="back">Назад</button><button class="repeat">Повторить фразу</button><button class="forward">Дальше</button></div>
      <div class="phrase" lang="zh"></div>
      <div class="roman" hidden></div><div class="meaning" hidden></div>
      <div class="filmRow"><button class="pin" aria-pressed="false">Пиньинь</button><button class="ru" aria-pressed="false">Перевод и слова</button></div>
    </div>
    <div class="filmRow"><a href="rain/forecast.mp4" download>Скачать MP4</a><button class="tasks">К заданиям прогноза</button></div>`;
  parent.append(film);
  const get = selector => film.querySelector(selector);
  const video = get('video');
  let index = 0;
  let end = Infinity;
  let timer;
  function show(i) {
    index = i;
    const [, title, zh, py, ru, words] = parts[i];
    get('.phrase').textContent = zh;
    get('.roman').textContent = py;
    get('.meaning').textContent = ru + '  /  ' + words;
    get('.repeat').textContent = '▶ ' + (i+1) + '/8 · ' + title;
    get('.back').disabled = i === 0;
    get('.forward').disabled = i === parts.length - 1;
  }
  function follow(){
    if (video.currentTime >= end) {
      video.pause();
      end = Infinity;
      return;
    }
    const i = parts.findLastIndex(part => video.currentTime >= part[0]);
    if (i >= 0 && i !== index) show(i);
  }
  video.onplay = () => {
    stop();
    clearInterval(timer);
    timer = setInterval(follow, 30);
  };
  video.onpause = () => clearInterval(timer);
  video.onseeked = follow;
  function play(i, single){
    show(i);
    end = single ? parts[i+1]?.[0] ?? Infinity : Infinity;
    video.currentTime = parts[i][0];
    video.play().catch(error=>{
      if(error.name !== 'AbortError') get('.filmQuestion').textContent='Открой MP4 по ссылке под видео.';
    });
  }
  get('.repeat').onclick = () => play(index,true);
  get('.back').onclick = () => play(index-1,true);
  get('.forward').onclick = () => play(index+1,true);
  get('.whole').onclick = () => play(0,false);
  get('.decode').onclick = e => {
    video.pause();
    const study = get('.study');
    study.hidden = !study.hidden;
    get('.filmQuestion').hidden = !study.hidden;
    e.currentTarget.setAttribute('aria-expanded',String(!study.hidden));
    e.currentTarget.textContent = study.hidden ? 'Разобрать фразы' : 'Скрыть текст';
    if (!study.hidden && video.ended) show(0);
  };
  for (const [control,target] of [['.pin','.roman'],['.ru','.meaning']]){
    get(control).onclick = e => {
      get(target).hidden = !get(target).hidden;
      e.currentTarget.setAttribute('aria-pressed',String(!get(target).hidden));
    };
  }
  get('.speed').onclick = e => {
    video.playbackRate = video.playbackRate === 1 ? .75 : 1;
    e.currentTarget.setAttribute('aria-pressed',String(video.playbackRate !== 1));
    e.currentTarget.textContent = video.playbackRate === 1 ? 'Медленнее' : 'Скорость 0,75×';
  };
  function resize(){
    const big = document.fullscreenElement === film || film.classList.contains('expanded');
    get('.expand').textContent = big ? 'Свернуть' : 'На весь экран';
    document.body.classList.toggle('cinema',big);
  }
  film.onfullscreenchange = resize;
  function close(){
    if(document.fullscreenElement === film) document.exitFullscreen();
    film.classList.remove('expanded');
    resize();
  }
  get('.expand').onclick = async () => {
    if(document.fullscreenElement === film || film.classList.contains('expanded')) return close();
    try { await film.requestFullscreen(); }
    catch { film.classList.add('expanded'); resize(); }
  };
  film.onkeydown = e => { if(e.key==='Escape') close(); };
  get('.tasks').onclick = () => {
    video.pause();
    close();
    requestAnimationFrame(()=>parent.querySelector('.game').scrollIntoView({block:'start'}));
  };
  show(0);
}
