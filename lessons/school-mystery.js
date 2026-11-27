const $ = selector => document.querySelector(selector);
const media = 'media/school-mystery/';
const audioStatus = $('#school-audio-status');
const speech = new Audio();
const ambient = new Audio();
const soundToggle = $('#scene-sound');
const stageLinks = [...document.querySelectorAll('[data-stage]')];
const stageSections = stageLinks.map(link => $(link.hash));
const stageSounds = ['yard-sound','school-hall','school-hall','school-hall','pharmacy-room',null,'yard-sound'];
const previousStage = $('#prev-stage');
const nextStage = $('#next-stage');
const teacher = $('#teacher');
const storageKey = 'lera.school-mystery.v1';
let sceneSound = false;
let ambientClip = null;
let stageIndex = 0;
let voiceSerial = 0;
let saved = {};

ambient.loop = true;
ambient.volume = 0.7;
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}

function playScene() {
  const clip = stageSounds[stageIndex];
  if (!sceneSound || !clip || document.hidden) {
    ambient.pause();
    return;
  }
  if (clip !== ambientClip) {
    ambientClip = clip;
    ambient.src = media + clip + '.mp3';
  }
  ambient.play().catch(error => {
    if (error.name !== 'AbortError' && sceneSound && clip === ambientClip) {
      audioStatus.textContent = 'Фоновый звук не включился. Голосовые записи можно слушать отдельно.';
    }
  });
}

soundToggle.addEventListener('click', () => {
  sceneSound = !sceneSound;
  audioStatus.textContent = '';
  soundToggle.setAttribute('aria-pressed', String(sceneSound));
  soundToggle.textContent = sceneSound ? 'Выключить звуки сцены' : 'Включить звуки сцены';
  playScene();
});

function stopSpeech() {
  voiceSerial++;
  speech.pause();
  ambient.volume = 0.7;
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-audio]');
  if (!button) return;
  stopSpeech();
  const id = voiceSerial;
  ambient.volume = 0.24;
  audioStatus.textContent = '';
  speech.src = media + button.dataset.audio + '.mp3';
  speech.play().catch(error => {
    if (id === voiceSerial && error.name !== 'AbortError') {
      ambient.volume = 0.7;
      audioStatus.textContent = 'Запись не открылась. Китайский текст есть рядом с заданием.';
    }
  });
});
speech.addEventListener('ended', () => { ambient.volume = 0.7; });
speech.addEventListener('error', () => { ambient.volume = 0.7; });

function stopAll() {
  stopSpeech();
  ambient.pause();
}
window.addEventListener('pagehide', stopAll);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAll();
  else playScene();
});

function renderStage(index, focusHeading = false) {
  stageIndex = index;
  for (const [i, section] of stageSections.entries()) {
    section.hidden = i !== index;
    if (i === index) stageLinks[i].setAttribute('aria-current','step');
    else stageLinks[i].removeAttribute('aria-current');
  }
  previousStage.disabled = index === 0;
  nextStage.hidden = index === stageSections.length - 1;
  $('#to-cabinet').hidden = !nextStage.hidden;
  $('#stage-position').textContent = 'Этап '+(index + 1)+' из '+stageSections.length;
  const route = $('.school-route ol');
  const active = stageLinks[index];
  route.scrollLeft += active.getBoundingClientRect().left - route.getBoundingClientRect().left - (route.clientWidth - active.offsetWidth) / 2;
  if (focusHeading) {
    const heading = stageSections[index].querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll:true });
    window.scrollTo(0,0);
  }
  playScene();
}

function navigate(index, focusHeading = true) {
  if (index < 0 || index >= stageSections.length) return;
  if (location.hash !== stageLinks[index].hash) history.pushState(null,'',stageLinks[index].hash);
  stopSpeech();
  renderStage(index, focusHeading);
}

function followLocation(focusHeading = false) {
  const index = stageLinks.findIndex(link => link.hash === location.hash);
  stopSpeech();
  renderStage(Math.max(0,index), focusHeading && location.hash !== '#recall');
  if (location.hash === '#recall') $('#recall').scrollIntoView();
}

stageLinks.forEach((link, index) => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(index);
  });
  link.addEventListener('keydown', event => {
    const target = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:stageLinks.length-1}[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (stageLinks[target]) {
      navigate(target,false);
      stageLinks[target].focus();
    }
  });
});
window.addEventListener('hashchange', () => followLocation(true));
previousStage.addEventListener('click', () => navigate(stageIndex-1));
nextStage.addEventListener('click', () => navigate(stageIndex+1));
$('#teacher-open').addEventListener('click', () => { stopSpeech(); teacher.showModal(); });

const words = [
  ['girl','女孩儿','nǚháir','девочка','那个女孩儿是谁？','Кто та девочка?'],
  ['grandma','奶奶','nǎinai','бабушка по папе','她奶奶在等她。','Её бабушка ждёт её.'],
  ['surname','姓','xìng','носить фамилию','她姓林。','Её фамилия Линь.'],
  ['name','姓名','xìngmíng','имя и фамилия','请写一下您的姓名。','Напишите, пожалуйста, ваше имя и фамилию.'],
  ['pharmacy','药店','yàodiàn','аптека','学校旁边有一家药店。','Рядом со школой есть аптека.'],
  ['medicine','药','yào','лекарство','我去药店买药。','Я иду в аптеку купить лекарство.'],
];
$('#school-words').innerHTML = words.map(([id,word,pinyin,meaning,example,translation]) => `
  <article class="school-card">
    <h3 lang="zh">${word}</h3>
    <button class="btn secondary" type="button" data-audio="word-${id}" aria-label="Послушать ${word}">Послушать</button>
    <details><summary>Значение и пример</summary><p lang="zh-Latn">${pinyin}</p><p>${meaning}</p><p lang="zh">${example}</p><p>${translation}</p></details>
  </article>`).join('');

saved.recall ||= {};
for (const mark of document.querySelectorAll('[data-recall]')) {
  const topic = mark.dataset.recall;
  mark.value = saved.recall[topic] || '';
  mark.addEventListener('change', () => { saved.recall[topic] = mark.value; save(); });
}

const cards = [...document.querySelectorAll('[data-student]')];
const secondClue = $('#second-clue');
const mysteryStatus = $('#mystery-status');
for (const pick of cards) {
  pick.addEventListener('click', () => {
    for (const card of cards) {
      card.removeAttribute('data-correct');
      card.removeAttribute('data-wrong');
      card.setAttribute('aria-pressed', String(card === pick));
    }
    const id = pick.dataset.student;
    if (id === 'wang') {
      pick.dataset.wrong = '';
      mysteryStatus.textContent = 'У этой девочки фамилия 王. Переслушай, какую фамилию назвал учитель.';
    } else if (secondClue.hidden) {
      mysteryStatus.textContent = 'Фамилия подходит обеим девочкам. Уточни у учителя полное имя.';
    } else if (id === 'xiaoyue') {
      pick.dataset.wrong = '';
      mysteryStatus.textContent = 'Фамилия совпадает. Переслушай полное имя и сравни последние иероглифы.';
    } else {
      pick.dataset.correct = '';
      mysteryStatus.textContent = 'Ты нашла Сяоюй. Скажи, какая деталь помогла, и переходи к пересказу.';
    }
  });
}
$('#ask-name').addEventListener('click', event => {
  secondClue.hidden = false;
  event.currentTarget.setAttribute('aria-expanded','true');
  secondClue.querySelector('button').focus();
});
$('#return-cards').addEventListener('click', () => {
  $('.suspects').scrollIntoView({block:'start'});
  (cards.find(card => card.getAttribute('aria-pressed') === 'true') || cards[0]).focus({preventScroll:true});
});

function setupCheck(form, fields, success, reveal = () => {}) {
  const feedback = form.querySelector('.school-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const active = fields.filter(([field]) => !field.disabled);
    const missing = active.find(([field]) => !field.value.trim());
    if (missing) {
      feedback.textContent = 'Ответь на все вопросы перед проверкой.';
      missing[0].focus();
      return;
    }
    let hits = 0;
    let hint = '';
    for (const [field, expected, cue] of active) {
      const correct = field.value.trim().normalize('NFKC') === expected;
      field.toggleAttribute('data-correct',correct);
      field.setAttribute('aria-invalid',String(!correct));
      if (correct) hits++;
      else hint ||= cue;
    }
    feedback.textContent = hits === active.length ? success(active.length) : 'Верно '+hits+' из '+active.length+'. '+hint;
    reveal();
  });
  form.addEventListener('input', event => {
    event.target.removeAttribute('data-correct');
    event.target.removeAttribute('aria-invalid');
    feedback.textContent = '';
  });
}

setupCheck($('#name-check'), [[$('#surname'),'林','На карточке фамилия стоит первой.']], () => 'Верно. 林 — фамилия, 小雨 — имя.');
setupCheck($('#pharmacy-check'), [
  [$('#stock'),'no','Переслушай, что звучит после 这儿.'],
  [$('#other-shop'),'near','Найди в записи ориентир 学校 и слово о расположении.'],
], () => 'Верно. Здесь лекарства нет, а другая аптека рядом со школой.');

const paper = $('#exit-paper');
const hanzi = $('#exit-hanzi');
paper.addEventListener('change', () => {
  hanzi.disabled = paper.checked;
  hanzi.removeAttribute('data-correct');
  hanzi.removeAttribute('aria-invalid');
});
setupCheck($('#final-check'), [
  [$('#exit-place'),'store','Переслушай, где ждёт бабушка.'],
  [$('#exit-name'),'王小月','Сверь все три иероглифа имени.'],
  [$('#exit-surname'),'王','Отдели фамилию от имени.'],
  [hanzi,'药','Вспомни отдельный иероглиф со значением «лекарство».'],
], count => paper.checked ? 'Три ответа совпали. Покажи написанный иероглиф учителю.' : 'Все '+count+' ответа совпали.', () => { $('#exit-key').hidden = false; });

const reflection = $('#reflection-note');
const wins = [...reflection.querySelectorAll('input[name=win]')];
const repeat = reflection.elements.namedItem('repeat');
const moment = reflection.elements.namedItem('moment');
const reflectionStatus = reflection.querySelector('.school-status');
const priorReflection = saved.reflection;
if (priorReflection) {
  for (const item of wins) item.checked = Array.isArray(priorReflection.wins) && priorReflection.wins.includes(item.value);
  repeat.value = priorReflection.repeat || '';
  moment.value = priorReflection.moment || '';
}
reflection.addEventListener('submit', event => {
  event.preventDefault();
  const chosen = wins.filter(item => item.checked).map(item => item.value);
  if (!chosen.length && !repeat.value && !moment.value.trim()) {
    reflectionStatus.textContent = 'Отметь, что получилось, или запиши один момент урока.';
    return;
  }
  saved.reflection = { wins:chosen, repeat:repeat.value, moment:moment.value.trim() };
  const stored = save();
  reflectionStatus.textContent = stored ? 'Итог сохранён в этом браузере.' : 'Браузер не сохранил отметки. Итог пока открыт на странице.';
  if (repeat.value) reflectionStatus.textContent += ' На повтор — '+repeat.value+'.';
});

followLocation();
