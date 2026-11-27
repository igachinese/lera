const clips = 'media/rail-time/';
const audioStatus = document.querySelector('#audio-status');
let activeAudio;

function speakFallback(text, slow, feedback) {
  if (!('speechSynthesis' in window) || !text) {
    feedback.textContent = 'Озвучка недоступна в этом браузере. Прочитай китайский текст рядом с заданием.';
    return;
  }
  activeAudio?.pause();
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'zh-CN';
  utter.rate = slow ? 0.72 : 0.92;
  feedback.textContent = '';
  window.speechSynthesis.speak(utter);
}
function play(id, slow, feedback) {
  activeAudio?.pause();
  window.speechSynthesis?.cancel();
  const current = new Audio(clips + id + (slow ? '-slow' : '') + '.mp3');
  activeAudio = current;
  feedback.textContent = '';
  current.play().catch(error => {
    if (activeAudio === current && error.name !== 'AbortError') {
      feedback.textContent = 'Запись не открылась. Китайский текст есть рядом с заданием.';
    }
  });
}
document.addEventListener('click', event => {
  const speakBtn = event.target.closest('[data-speak]');
  if (speakBtn) {
    speakFallback(speakBtn.dataset.speak, speakBtn.hasAttribute('data-slow'), audioStatus);
    return;
  }
  const button = event.target.closest('[data-audio]');
  if (button) {
    const feedback = button.closest('#lesson-done') ? document.querySelector('#exit-audio-status') : audioStatus;
    play(button.dataset.audio,button.hasAttribute('data-slow'),feedback);
  }
});
window.addEventListener('pagehide', () => activeAudio?.pause());

const planMessages = document.querySelector('#plan-messages');
document.querySelector('#plan-replays').append(...[...planMessages.children].map(card => card.cloneNode(true)));

const earQuestions = [
  {id:'daily-clock', title:'Вопрос 1', zh:'你下午几点有空？', answer:'clock', note:'几点 спрашивает, во сколько это произойдёт.'},
  {id:'daily-duration', title:'Вопрос 2', zh:'你做作业要多长时间？', answer:'duration', note:'多长时间 спрашивает, сколько времени займут задания.'},
];
const questionCards = document.querySelector('#question-cards');
questionCards.innerHTML = earQuestions.map(({id,title,zh}) => `<article class="rail-card" data-question="${id}">
  <h3>${title}</h3><button type="button" class="btn" data-audio="${id}">Слушать вопрос</button>
  <div class="actions"><button class="btn secondary" type="button" data-guess="clock">Во сколько</button>
    <button class="btn secondary" type="button" data-guess="duration">Как долго</button></div>
  <p class="status" role="status"></p>
  <details class="hint"><summary>Текст вопроса</summary><p lang="zh">${zh}</p></details></article>`).join('');
questionCards.addEventListener('click', event => {
  const button = event.target.closest('[data-guess]');
  if (!button) return;
  const card = button.closest('[data-question]');
  const model = earQuestions.find(item => item.id === card.dataset.question);
  const correct = button.dataset.guess === model.answer;
  card.querySelector('.status').textContent = correct ? model.note : 'Послушай ещё раз и найди вопросительное слово.';
  if (correct) {
    card.querySelector('details').open = true;
    button.dataset.correct = '';
    for (const choice of card.querySelectorAll('[data-guess]')) choice.disabled = true;
  }
});

const start = 14 * 60;
const gateCloses = start + 20;
const departure = start + 25;
const walk = 8;
const queue = 7;
const coffee = 8;
const variants = [
  {id:'departure', title:'Когда поезд отправляется', answer:'14:25', options:['14:20','14:25','14:35']},
  {id:'gate', title:'Когда заканчивают проверку', answer:'14:20', options:['14:15','14:20','14:25']},
  {id:'walk', title:'Дорога до выхода', answer:String(walk), options:['5','7','8'], minutes:true},
  {id:'queue', title:'Очередь и проверка', answer:String(queue), options:['6','7','8'], minutes:true},
  {id:'coffee', title:'Покупка кофе', answer:String(coffee), options:['8','9','10'], minutes:true},
];
const facts = document.querySelector('#station-facts');
const inputs = document.querySelector('#fact-inputs');
const factStatus = document.querySelector('#fact-status');
const plan = document.querySelector('#route-plan');
inputs.innerHTML = variants.map(({id,title,options,minutes}) => `<label>${title}
  <select data-fact="${id}"><option value="">Выбрать</option>${options.map(value => `<option value="${value}">${value}${minutes ? ' мин' : ''}</option>`).join('')}</select>
</label>`).join('');
facts.addEventListener('submit', event => {
  event.preventDefault();
  let found = 0;
  for (const select of inputs.querySelectorAll('select')) {
    const correct = variants.find(item => item.id === select.dataset.fact).answer === select.value;
    if (correct) found++;
    select.toggleAttribute('data-correct', correct);
    select.setAttribute('aria-invalid', String(!correct));
  }
  plan.hidden = found !== variants.length;
  factStatus.textContent = plan.hidden ? 'Совпало '+found+' из '+variants.length+'. Переслушай числа для отмеченных полей.' :
    'Все данные сверены. Теперь сравни маршруты.';
  if (!plan.hidden) drawPlan();
});
facts.addEventListener('change', event => {
  event.target.removeAttribute('aria-invalid');
  event.target.removeAttribute('data-correct');
  plan.hidden = true;
  factStatus.textContent = '';
});

function hhmm(total) {
  return [Math.floor(total/60),total%60].map(value => String(value).padStart(2,'0')).join(':');
}

const routeResult = document.querySelector('#route-outcome');
const bars = document.querySelector('#rail-steps');
function drawPlan() {
  const takesCoffee = plan.querySelector('input[name=route]:checked').value === 'coffee';
  const delay = document.querySelector('#longer-queue').checked ? 6 : 0;
  const phases = [
    ...(takesCoffee ? [{name:'Кофе',time:coffee,type:'coffee'}] : []),
    {name:'Пешком',time:walk,type:'walk'},
    {name:'Проверка',time:queue+delay,type:'queue'},
  ];
  const duration = phases.reduce((sum,phase) => sum + phase.time,0);
  const finish = start + duration;
  const spare = gateCloses - finish;
  bars.innerHTML = phases.map(({name,time,type}) => `<span class="rail-segment ${type}" style="--duration:${100*time/30}%">${name} ${time}′</span>`).join('');
  const conclusion = spare > 0 ? 'До закрытия выхода останется '+spare+' мин.' : 'К закрытию выхода уже не успеете.';
  routeResult.textContent = 'Весь маршрут займёт '+duration+' мин. Проверка закончится в '+hhmm(finish)+'. '+conclusion;
  routeResult.dataset.late = String(spare<=0);
}
document.querySelector('.rail-times').innerHTML = [start,gateCloses,departure].map((value,i) =>
  `<span style="--mark:${(value-start)*100/30}%" title="${['Старт','Конец проверки','Отправление'][i]}">${hhmm(value)}</span>`).join('');
plan.addEventListener('change',drawPlan);

const speechTasks = [
  {id:'studied',title:'1. Вчера я занималась двадцать минут',phrase:['我','昨天','学了','二十分钟'],bank:['二十分钟','我','几点','学了','昨天'],hint:'Поставь 二十分钟 после 学了.'},
  {id:'study-length',title:'2. Домашнее задание займёт сорок минут',phrase:['做作业','要','四十分钟'],bank:['四十分钟','要','做作业','四点'],hint:'Поставь 四十分钟 после 要. 四点 — это время начала на часах.'},
  {id:'classroom-wait',tts:true,title:'3. Я ждала в классе десять минут',phrase:['我','在','教室','等了','十分钟'],bank:['等了','教室','十分钟','在','我','学校'],hint:'Поставь 在教室 перед глаголом 等了, а длительность 十分钟 — в конец.'},
  {id:'help-question',tts:true,title:'4. Я не умею решать это задание, можешь помочь?',phrase:['这道题','我','不会做，','你能','帮忙吗？'],bank:['你能','不会做，','这道题','帮忙吗？','我','没事'],hint:'Сначала тема (这道题), потом 我不会做， и вопрос 你能帮忙吗？'},
  {id:'call-duration',tts:true,title:'5. Мы поговорили по телефону пятнадцать минут',phrase:['我们','打电话','说了','十五分钟'],bank:['说了','十五分钟','我们','打电话','三点'],hint:'Длительность 十五分钟 ставится после глагола 说了.'},
  {id:'prepare-lesson',tts:true,title:'6. Перед уроком я готовилась пять минут',phrase:['上课前','我','准备了','五分钟'],bank:['五分钟','上课前','准备了','我','下课后'],hint:'Время действия 上课前 ставь в начало, а 五分钟 — после 准备了.'},
  {id:'school-home',tts:true,title:'7. От школы до дома нужно двадцать минут',phrase:['从学校','到家','要','二十分钟'],bank:['要','二十分钟','从学校','到家','在教室'],hint:'Маршрут 从学校到家, затем 要 и длительность 二十分钟.'},
  {id:'everyday-hours',tts:true,title:'8. Я каждый день учусь восемь часов',phrase:['我','每天','学习','八个小时'],bank:['八个小时','每天','我','学习','八点'],hint:'После 学习 поставь длительность 八个小时 (八点 — это время на часах).'},
  {id:'or-time',tts:true,title:'9. Позвонить днём в 14:40 или в 14:50',phrase:['下午','两点四十','或者','两点五十','打电话'],bank:['或者','两点五十','下午','打电话','两点四十','可是'],hint:'Союз 或者 («или») соединяет два варианта времени: 两点四十 и 两点五十.'},
];
const speechCards = document.querySelector('#speech-cards');
speechCards.innerHTML = speechTasks.map(task => `<article class="rail-card" data-speech="${task.id}">
  <h3>${task.title}</h3><div class="chunk-line" lang="zh" aria-live="polite"></div>
  <div class="chunk-bank">${task.bank.map((piece,i) => `<button type="button" class="btn secondary" data-piece="${i}" lang="zh">${piece}</button>`).join('')}</div>
  <div class="actions"><button type="button" class="btn" data-check>Проверить</button><button type="button" class="btn secondary" data-undo>Убрать последнее</button></div>
  <p class="status" role="status"></p>
  <details class="hint"><summary>Фраза для сверки</summary><p lang="zh" class="chinese-line">${task.phrase.join('')}。</p>
  <button type="button" class="btn secondary" ${task.tts ? `data-speak="${task.phrase.join('')}"` : `data-audio="${task.id}"`}>Слушать фразу</button></details></article>`).join('');

for (const task of speechTasks) {
  const card = speechCards.querySelector('[data-speech="'+task.id+'"]');
  const built = [];
  const tiles = [...card.querySelectorAll('[data-piece]')];
  const preview = card.querySelector('.chunk-line');
  const check = card.querySelector('[data-check]');
  const undo = card.querySelector('[data-undo]');
  const feedback = card.querySelector('.status');
  function drawSpeech() {
    preview.innerHTML = built.map(i => '<span>'+task.bank[i]+'</span>').join('');
    for (const [i,button] of tiles.entries()) button.disabled = built.includes(i) || built.length === task.phrase.length;
    check.disabled = built.length !== task.phrase.length;
    undo.disabled = !built.length;
  }
  for (const [i,button] of tiles.entries()) button.addEventListener('click', () => {
    built.push(i);
    feedback.textContent = '';
    drawSpeech();
    (tiles.find(tile => !tile.disabled) || check).focus({preventScroll:true});
  });
  undo.addEventListener('click', () => {
    const index = built.pop();
    feedback.textContent = '';
    drawSpeech();
    tiles[index]?.focus({preventScroll:true});
  });
  check.addEventListener('click', () => {
    const correct = task.phrase.every((word,i) => task.bank[built[i]] === word);
    feedback.textContent = correct ? 'Верно. Прочитай фразу вслух, затем сравни с записью.' :
      task.hint;
    if (correct) card.querySelector('details').open = true;
  });
  drawSpeech();
}

const digits = ['零','一','二','三','四','五','六','七','八','九'];
function chineseNumber(number) {
  if (number < 10) return digits[number];
  return (number>=20 ? digits[Math.floor(number/10)] : '')+'十'+(number%10 ? digits[number%10] : '');
}
function chineseClock(total) {
  const m = total % 60;
  const h = Math.floor(total / 60) % 12 || 12;
  return (h===2 ? '两' : chineseNumber(h))+'点'+(m===30 ? '半' : m ? (m<10 ? '零' : '')+chineseNumber(m)+'分' : '');
}
const leave = document.querySelector('#leave-time');
const trip = document.querySelector('#trip-time');
const readingFinish = document.querySelector('#reading-finish');
function readingEnd() {
  return Number(leave.value) + Number(trip.value);
}
function drawDay() {
  const startAt = Number(leave.value);
  const minutes = Number(trip.value);
  readingFinish.textContent = '';
  document.querySelector('#day-phrase').textContent = '我下午'+chineseClock(startAt)+'开始看书，要看'+
    (minutes===30 ? '半个小时' : chineseNumber(minutes)+'分钟')+'。'+chineseClock(readingEnd())+'看完。';
}
leave.addEventListener('change',drawDay);
trip.addEventListener('change',drawDay);
document.querySelector('#reveal-reading-finish').addEventListener('click',()=>{
  readingFinish.textContent = 'Закончишь в '+hhmm(readingEnd())+'. Скажи это по-китайски.';
});
drawDay();

const phoneSlots = document.querySelector('#phone-slots');
const slotStatus = document.querySelector('#slot-status');
const slotExplanation = document.querySelector('#slot-explanation');
const dayMeter = document.querySelector('#day-meter');
const prepStart = 55;
function showCall(minute, length) {
  dayMeter.hidden = false;
  document.querySelector('#day-meter-labels').hidden = false;
  dayMeter.style.setProperty('--call-start', (minute/60*100)+'%');
  dayMeter.style.setProperty('--call-length', (length/60*100)+'%');
  dayMeter.toggleAttribute('data-overlap',minute+length>prepStart);
}
phoneSlots.addEventListener('click', event => {
  const slot = event.target.closest('[data-slot]');
  if (!slot) return;
  showCall(Number(slot.dataset.slot.slice(-2)),10);
  if (slot.dataset.slot === '14:50') {
    slotStatus.textContent = 'Звонок закончится в 15:00 и займёт пять минут подготовки. Попробуй другое время.';
    return;
  }
  slotStatus.textContent = 'Подходит 14:40. Звонок закончится в 14:50, и до подготовки ещё пять минут.';
  slotExplanation.hidden = false;
  slot.dataset.correct = '';
  for (const button of phoneSlots.querySelectorAll('button')) button.disabled = true;
});
const changeOptions = document.querySelector('#change-options');
const changeStatus = document.querySelector('#change-status');
changeOptions.addEventListener('click', event => {
  const choice = event.target.closest('[data-minutes]');
  if (!choice) return;
  const fits = 50 + Number(choice.dataset.minutes) <= prepStart;
  document.querySelector('#phone-change').toggleAttribute('data-solved',fits);
  changeStatus.textContent = fits
    ? 'С 14:50 до 14:55 ровно пять минут. Подтверди короткий звонок или предложи время после урока.'
    : 'Десять минут займут всё время до 15:00. Посчитай, сколько минут остаётся до 14:55.';
  if (fits) {
    choice.dataset.correct = '';
    document.querySelector('#change-model').hidden = false;
    for (const option of changeOptions.querySelectorAll('button')) option.disabled = true;
  }
});

const glossary = [
  {clip:'word-classroom',zh:'教室',py:'jiàoshì',ru:'класс, учебная аудитория',example:'她还在教室。',translation:'Она ещё в классе.'},
  {clip:'word-problem',zh:'题',py:'tí',ru:'вопрос или задача в задании',example:'这道题我不会做。',translation:'Я не знаю, как решить эту задачу.'},
  {clip:'word-help',zh:'帮忙',py:'bāngmáng',ru:'помочь',example:'你能帮忙吗？',translation:'Можешь помочь?'},
  {clip:'word-okay',zh:'没事',py:'méishì',ru:'ничего страшного',example:'没事，我可以帮忙。',translation:'Ничего страшного, я могу помочь.'},
];
const glossaryMount = document.querySelector('#lesson-vocabulary');
glossaryMount.innerHTML = glossary.map(({clip,zh,py,ru,example,translation}) => `<article class="rail-card word-card">
  <h3 lang="zh">${zh}</h3>
  <button class="btn secondary" type="button" data-audio="${clip}">Слушать</button>
  <details class="hint"><summary>Пиньинь и значение</summary>
  <p class="pinyin-line" lang="zh-Latn">${py}</p><p>${ru}</p>
  <p lang="zh" class="word-example">${example}</p>
  <p>${translation}</p></details>
</article>`).join('');

const audioFacts = [
  {label:'Где сейчас подруга?',answer:'В классе',options:['Дома','В классе','У школы'],cue:'Место — в первой фразе подруги.'},
  {label:'О чём она просит?',answer:'Помочь с задачей',options:['Показать дорогу','Позвать учителя','Помочь с задачей'],cue:'Причина звонка — сразу после места.'},
  {label:'Во сколько Лера приходит домой?',answer:'14:00',options:['13:00','14:00','15:00'],cue:'Время прихода — в начале первого сообщения.'},
  {label:'Сколько занимает домашнее задание?',answer:'40 мин',options:['30 мин','40 мин','50 мин'],cue:'Длительность домашнего задания звучит после 做作业要.'},
  {label:'Сколько минут подруга предлагает говорить?',answer:'10 мин',options:['5 мин','10 мин','15 мин'],cue:'Длительность разговора — в конце сообщения подруги.'},
];
const listeningForm = document.querySelector('#listen-check');
const audioFields = audioFacts.map(({label,options},index) => `<label>${label}
  <select data-listen-fact="${index}">
    <option value="">Выбрать</option>${options.map(value=>`<option>${value}</option>`).join('')}
  </select>
</label>`);
document.querySelector('#listen-meaning').innerHTML = audioFields.slice(0,2).join('');
document.querySelector('#listen-facts').innerHTML = audioFields.slice(2).join('');
const listeningStatus = document.querySelector('#listen-status');
listeningForm.addEventListener('submit', event => {
  event.preventDefault();
  let correct = 0;
  const missed = [];
  for (const select of listeningForm.querySelectorAll('select')) {
    const fact = audioFacts[Number(select.dataset.listenFact)];
    const matches = select.value === fact.answer;
    if (matches) correct++;
    else missed.push(fact.cue);
    select.toggleAttribute('data-correct', matches);
    select.setAttribute('aria-invalid', String(!matches));
  }
  listeningStatus.textContent = correct === audioFacts.length
    ? 'Все пять деталей совпали. Теперь выбери время звонка.'
    : 'Совпало '+correct+' из '+audioFacts.length+'. '+missed[0];
});
listeningForm.addEventListener('change', event => {
  event.target.removeAttribute('aria-invalid');
  event.target.removeAttribute('data-correct');
  listeningStatus.textContent = '';
});

const stageNav = document.querySelector('.lesson-steps');
const links = [...stageNav.querySelectorAll('[data-stage]')];
const stages = links.map(link => document.querySelector(link.hash));
const stagePosition = document.querySelector('#lesson-position');
const stageCount = document.querySelector('#stage-count');
const nextStage = document.querySelector('#next-stage');
const previousStage = document.querySelector('#previous-stage');
const finishDialog = document.querySelector('#lesson-done');
const teacherDialog = document.querySelector('#teacher');
const stationDialog = document.querySelector('#mission');
let stageIndex = 0;

function stopPlayback() {
  activeAudio?.pause();
  activeAudio = undefined;
  audioStatus.textContent = '';
}
function revealStage(index, focusHeading = false) {
  const direction = index < stageIndex ? 'back' : 'forward';
  stageIndex = index;
  for (const [i,stage] of stages.entries()) {
    stage.hidden = i !== index;
    if (i === index) links[i].setAttribute('aria-current','step');
    else links[i].removeAttribute('aria-current');
  }
  const current = stages[index];
  current.dataset.direction = direction;
  stagePosition.value = index + 1;
  stageCount.textContent = 'Этап '+(index+1)+' из '+stages.length;
  previousStage.disabled = index === 0;
  nextStage.textContent = index === stages.length-1 ? 'К итогу →' : 'Дальше →';

  const link = links[index];
  const shift = link.offsetLeft - (stageNav.clientWidth-link.offsetWidth)/2;
  stageNav.scrollLeft = shift;
  if (focusHeading) {
    const heading = current.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    window.scrollTo({top:0});
  }
}
function goTo(index, focusHeading = true) {
  if (index !== stageIndex || location.hash !== links[index].hash) {
    history.pushState(null,'',links[index].hash);
    stopPlayback();
    revealStage(index,focusHeading);
  }
}
function useLocation(focusHeading = false) {
  if (location.hash === '#mission') {
    stopPlayback();
    if (!stationDialog.open) stationDialog.showModal();
    return;
  }
  if (stationDialog.open) stationDialog.close();
  const hash = location.hash === '#questions' ? '#words' : location.hash;
  const index = links.findIndex(link => link.hash === hash);
  stopPlayback();
  revealStage(index < 0 ? 0 : index,focusHeading);
  if (location.hash === '#questions') document.querySelector('#questions').open = true;
}
stageNav.addEventListener('click', event => {
  const link = event.target.closest('[data-stage]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  goTo(links.indexOf(link));
});
stageNav.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  const index = links.indexOf(event.target.closest('[data-stage]'));
  if (index < 0) return;
  event.preventDefault();
  let target = index;
  if (event.key === 'ArrowLeft') target = Math.max(0,index-1);
  if (event.key === 'ArrowRight') target = Math.min(links.length-1,index+1);
  if (event.key === 'Home') target = 0;
  if (event.key === 'End') target = links.length-1;
  goTo(target,false);
  links[target].focus();
});
previousStage.addEventListener('click',()=>goTo(stageIndex-1));
nextStage.addEventListener('click',()=>{
  if (stageIndex < stages.length-1) goTo(stageIndex+1);
  else {
    stopPlayback();
    finishDialog.showModal();
  }
});
document.querySelector('#back-to-start').addEventListener('click',()=>{
  finishDialog.close();
  goTo(0);
});
finishDialog.addEventListener('close',()=>{
  stopPlayback();
  document.querySelector('#exit-audio-status').textContent = '';
});
document.querySelector('#open-teacher').addEventListener('click',()=>{
  stopPlayback();
  teacherDialog.showModal();
});
document.querySelector('#teacher-station').addEventListener('click',()=>{
  teacherDialog.close();
  stopPlayback();
  stationDialog.showModal();
});
stationDialog.addEventListener('close',()=>{
  stopPlayback();
  if (location.hash === '#mission') history.replaceState(null,'',links[stageIndex].hash);
});
window.addEventListener('hashchange',()=>useLocation(true));
if (location.hash === '#mission') revealStage(0);
useLocation();

const vocabularyCheck = document.querySelector('#vocabulary-check');
vocabularyCheck.addEventListener('click', event => {
  const answer = event.target.closest('[data-vocab-answer]');
  if (!answer) return;
  const correct = answer.dataset.vocabAnswer === 'help';
  vocabularyCheck.querySelector('.status').textContent = correct ? 'Верно. 你能帮忙吗？ — «Можешь помочь?»' :
    'Послушай ещё раз и найди слово действия после 你能.';
  if (correct) {
    answer.dataset.correct = '';
    for (const button of vocabularyCheck.querySelectorAll('button')) button.disabled = true;
  }
});

const exitCheck = document.querySelector('#exit-check');
const exitWord = document.querySelector('#exit-word');
const exitPaper = document.querySelector('#exit-paper');
const exitStatus = document.querySelector('#exit-status');
const exitItems = [
  {field:document.querySelector('#exit-place'), answer:'class', hint:'Переслушай слова после 我在.'},
  {field:document.querySelector('#exit-reply'), answer:'okay', hint:'Как по-доброму ответить на 不好意思?'},
  {field:exitWord, answer:'题', hint:'Вспомни иероглиф tí из этой задачи.'},
];
exitCheck.addEventListener('submit', event => {
  event.preventDefault();
  const tested = exitPaper.checked ? exitItems.slice(0,2) : exitItems;
  const missed = [];
  for (const item of tested) {
    const isCorrect = item.field.value.trim().normalize('NFKC') === item.answer;
    item.field.toggleAttribute('data-correct',isCorrect);
    item.field.setAttribute('aria-invalid',String(!isCorrect));
    if (!isCorrect) missed.push(item.hint);
  }
  let feedback = 'Верно '+(tested.length-missed.length)+' из '+tested.length+'. ';
  feedback += missed[0] || (exitPaper.checked ? 'Покажи иероглиф преподавателю.' : 'Все ответы совпали.');
  exitStatus.textContent = feedback;
  if (!missed.length && !exitPaper.checked) document.querySelector('#exit-solution').open = true;
});
exitCheck.addEventListener('input', event => {
  if (event.target === exitPaper) {
    exitWord.disabled = exitPaper.checked;
    exitWord.removeAttribute('aria-invalid');
    exitWord.removeAttribute('data-correct');
  }
  event.target.removeAttribute('aria-invalid');
  event.target.removeAttribute('data-correct');
  exitStatus.textContent = '';
});
