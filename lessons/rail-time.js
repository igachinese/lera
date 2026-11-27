const clips = 'media/rail-time/';
const audioStatus = document.querySelector('#audio-status');
let activeAudio;

function play(id, slow) {
  activeAudio?.pause();
  const current = new Audio(clips + id + (slow ? '-slow' : '') + '.mp3');
  activeAudio = current;
  audioStatus.textContent = '';
  current.play().catch(error => {
    if (activeAudio === current && error.name !== 'AbortError') {
      audioStatus.textContent = 'Запись не открылась. Китайский текст есть рядом с заданием.';
    }
  });
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-audio]');
  if (button) play(button.dataset.audio, button.hasAttribute('data-slow'));
});
window.addEventListener('pagehide', () => activeAudio?.pause());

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
  {id:'studied',title:'Вчера я занималась двадцать минут',phrase:['我','昨天','学了','二十分钟'],bank:['二十分钟','我','几点','学了','昨天'],hint:'Поставь 二十分钟 после 学了.'},
  {id:'study-length',title:'Домашнее задание займёт сорок минут',phrase:['做作业','要','四十分钟'],bank:['四十分钟','要','做作业','四点'],hint:'Поставь 四十分钟 после 要. 四点 — это время начала на часах.'},
];
const speechCards = document.querySelector('#speech-cards');
speechCards.innerHTML = speechTasks.map(task => `<article class="rail-card" data-speech="${task.id}">
  <h3>${task.title}</h3><div class="chunk-line" lang="zh" aria-live="polite"></div>
  <div class="chunk-bank">${task.bank.map((piece,i) => `<button type="button" class="btn secondary" data-piece="${i}" lang="zh">${piece}</button>`).join('')}</div>
  <div class="actions"><button type="button" class="btn" data-check>Проверить</button><button type="button" class="btn secondary" data-undo>Убрать последнее</button></div>
  <p class="status" role="status"></p>
  <details class="hint"><summary>Фраза для сверки</summary><p lang="zh" class="chinese-line">${task.phrase.join('')}。</p>
  <button type="button" class="btn secondary" data-audio="${task.id}">Слушать фразу</button></details></article>`).join('');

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
  return chineseNumber(h)+'点'+(m===30 ? '半' : m ? (m<10 ? '零' : '')+chineseNumber(m)+'分' : '');
}
const leave = document.querySelector('#leave-time');
const trip = document.querySelector('#trip-time');
function drawDay() {
  const startAt = Number(leave.value);
  const minutes = Number(trip.value);
  const arriveAt = startAt + minutes;
  document.querySelector('#reading-finish').textContent = 'Закончишь в '+hhmm(arriveAt)+'. Скажи это по-китайски.';
  document.querySelector('#day-phrase').textContent = '我下午'+chineseClock(startAt)+'开始看书，要看'+
    (minutes===30 ? '半个小时' : chineseNumber(minutes)+'分钟')+'。'+chineseClock(arriveAt)+'看完。';
}
leave.addEventListener('change',drawDay);
trip.addEventListener('change',drawDay);
drawDay();

const phoneSlots = document.querySelector('#phone-slots');
const slotStatus = document.querySelector('#slot-status');
const slotExplanation = document.querySelector('#slot-explanation');
phoneSlots.addEventListener('click', event => {
  const slot = event.target.closest('[data-slot]');
  if (!slot) return;
  if (slot.dataset.slot === '14:50') {
    slotStatus.textContent = 'Звонок закончится в 15:00. Когда нужно начать готовиться к уроку?';
    return;
  }
  slotStatus.textContent = 'Подходит 14:40. Звонок закончится в 14:50, и до подготовки ещё пять минут.';
  slotExplanation.hidden = false;
  slot.dataset.correct = '';
  for (const button of phoneSlots.querySelectorAll('button')) button.disabled = true;
});

const glossary = [
  {clip:'vocab-free',zh:'有空',py:'yǒu kòng',ru:'быть свободной',example:'你下午有空吗？'},
  {clip:'vocab-before',zh:'上课前',py:'shàngkè qián',ru:'до начала урока',example:'上课前我要准备一下。'},
  {clip:'vocab-call',zh:'给你打电话',py:'gěi nǐ dǎ diànhuà',ru:'позвонить тебе',example:'我下午给你打电话。'},
  {clip:'vocab-chat',zh:'聊十分钟',py:'liáo shí fēnzhōng',ru:'поговорить десять минут',example:'我们聊十分钟吧。'},
];
const glossaryMount = document.querySelector('#lesson-vocabulary');
glossaryMount.innerHTML = glossary.map(({clip,zh,py,ru,example}) => `<article class="rail-card word-card">
  <h3 lang="zh">${zh}</h3><p class="pinyin-line">${py}</p><p>${ru}</p>
  <p lang="zh" class="word-example">${example}</p>
  <button class="btn secondary" type="button" data-audio="${clip}">Слушать фразу</button>
</article>`).join('');

const audioFacts = [
  {label:'Во сколько Лера приходит домой?',answer:'14:00',options:['13:00','14:00','15:00']},
  {label:'Сколько занимает домашнее задание?',answer:'40 мин',options:['30 мин','40 мин','50 мин']},
  {label:'Сколько длится звонок?',answer:'10 мин',options:['5 мин','10 мин','15 мин']},
];
const listeningForm = document.querySelector('#listen-check');
document.querySelector('#listen-facts').innerHTML = audioFacts.map(({label,options},index) => `<label>${label}
  <select data-listen-fact="${index}">
    <option value="">Выбрать</option>${options.map(value=>`<option>${value}</option>`).join('')}
  </select>
</label>`).join('');
const listeningStatus = document.querySelector('#listen-status');
listeningForm.addEventListener('submit', event => {
  event.preventDefault();
  let correct = 0;
  for (const select of listeningForm.querySelectorAll('select')) {
    const matches = select.value === audioFacts[Number(select.dataset.listenFact)].answer;
    if (matches) correct++;
    select.toggleAttribute('data-correct', matches);
    select.setAttribute('aria-invalid', String(!matches));
  }
  listeningStatus.textContent = correct === audioFacts.length
    ? 'Ты услышала все три детали. Теперь выбери время звонка.'
    : 'Совпало '+correct+' из '+audioFacts.length+'. Переслушай место, где звучит нужное число.';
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
  const correct = answer.dataset.vocabAnswer === 'chat';
  vocabularyCheck.querySelector('.status').textContent = correct ? 'Верно. 聊十分钟 — поговорить десять минут.' :
    '上课前 говорит о том, когда что-то будет. Как назвать длительность разговора?';
  if (correct) {
    answer.dataset.correct = '';
    for (const button of vocabularyCheck.querySelectorAll('button')) button.disabled = true;
  }
});
