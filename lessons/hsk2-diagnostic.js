const key = [
  ...'BBCAC EACBF CDBEA ACCAB CACAC'.replaceAll(' ', ''),
  ...'BEACF CADBF DBAFC CDEAB CABBC'.replaceAll(' ', ''),
  // The published key numbers writing 54–63. The question paper uses 51–60.
  ...'BDCAF的可好学洗',
];

const sections = {
  listen: {
    title: 'Аудирование', order: 1,
    note: 'Страницы 1–5 по номерам внизу PDF. Для заданий 6–15 используются два разных набора картинок.',
    groups: [
      { from: 1, to: 5, letters: 'ABC', title: 'Фраза → картинка', page: 'стр. 1–2' },
      { from: 6, to: 15, letters: n => n <= 10 ? 'ABCDEF' : 'ABCDE', title: 'Диалог → картинка', page: 'стр. 3–4' },
      { from: 16, to: 25, letters: 'ABC', title: 'Диалог и вопрос', page: 'стр. 5' },
    ],
  },
  read: {
    title: 'Чтение', order: 2, time: { short: 12, full: 25 },
    note: 'Страницы 6–11. Читай задания с пиньинем, как в оригинале.',
    groups: [
      { from: 26, to: 30, short: [26, 28, 30], letters: 'ABCDEF', title: 'Предложение → картинка', page: 'стр. 6' },
      { from: 31, to: 35, short: [31, 33, 35], letters: 'ABCDEF', title: 'Слово в пропуск', page: 'стр. 7' },
      { from: 36, to: 45, short: [36, 39, 43], letters: n => n <= 40 ? 'ABCDEF' : 'ABCDE', title: 'Соедини реплики', page: 'стр. 8–9' },
      { from: 46, to: 50, short: [46, 48, 50], letters: 'ABC', title: 'Короткий текст и вопрос', page: 'стр. 10–11' },
    ],
  },
  write: {
    title: 'Письмо', order: 3, time: { short: 6, full: 10 },
    note: 'Страницы 12–13. Для первой части выбери ответ здесь. Для второй подготовь тетрадь.',
    groups: [
      { from: 51, to: 55, short: [51, 53, 55], letters: 'ABCDEF', title: 'Найди общий компонент', page: 'стр. 12' },
      { from: 56, to: 60, short: [56, 58, 60], title: 'Запиши иероглиф по пиньиню', page: 'стр. 13' },
    ],
  },
};

const stages = ['intro', ...Object.keys(sections), 'result'];
const storageKey = 'lera-hsk2-3-sample-v1';
const $ = selector => document.querySelector(selector);
const audio = $('#exam-audio');
const answerForm = $('#exam-answers');
const examScreen = $('#test-screen');
const routeLinks = [...document.querySelectorAll('[data-step]')];
let step = 'intro';
let state = restore();

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && ['short', 'full'].includes(saved.mode) && saved.answers && saved.marks && saved.timers) return saved;
  } catch {
    // The test is also usable when the browser blocks local storage.
  }
  return null;
}

function save() {
  try {
    if (state) localStorage.setItem(storageKey, JSON.stringify(state));
    else localStorage.removeItem(storageKey);
  } catch {
    // Keep the current attempt available in memory.
  }
}

function items(group) {
  if (state.mode === 'short' && group.short) return group.short;
  return Array.from({ length: group.to - group.from + 1 }, (_, index) => group.from + index);
}

function stats(group) {
  const questions = items(group);
  const submitted = group.letters ? questions.filter(n => state.answers[n]) : questions.filter(n => state.marks[n]);
  const correct = submitted.filter(n => group.letters ? state.answers[n] === key[n - 1] : state.marks[n] === 'yes');
  return { questions, count: questions.length, checked: submitted.length, correct: correct.length };
}

function go(target) {
  if (location.hash !== '#' + target) history.pushState(null, '', '#' + target);
  show(target, true);
}

function show(target, moveFocus = false) {
  if (!stages.includes(target) || (!state && target !== 'intro') || (target === 'result' && !state?.submitted)) target = 'intro';
  if (state?.submitted && target in sections) target = 'result';
  if (step === 'listen' && target !== 'listen') audio.pause();
  step = target;
  $('#intro').hidden = step !== 'intro';
  examScreen.hidden = !(step in sections);
  $('#result').hidden = step !== 'result';
  $('#exam-route').hidden = !state;
  for (const link of routeLinks) {
    const id = link.dataset.step;
    link.parentElement.hidden = (id === 'result' && !state?.submitted) || (id in sections && state?.submitted);
    if (id === step) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }

  if (step === 'intro') {
    $('#exam-modes').hidden = Boolean(state);
    $('#exam-resume').hidden = !state;
    if (state) {
      $('#resume-note').textContent = state.submitted ? 'Результат сохранён в этом браузере.' : 'Ответы сохранены. Можно продолжить с того же раздела.';
      $('#resume-test').textContent = state.submitted ? 'Открыть результат' : 'Продолжить';
    }
  } else if (step === 'result') {
    renderResult();
  } else {
    state.lastStep = step;
    renderSection();
    save();
  }
  if (moveFocus) {
    const heading = step in sections ? $('#section-name') : document.getElementById(step + '-title');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function renderSection() {
  const section = sections[step];
  $('#section-label').textContent = (state.mode === 'short' ? 'Срез на занятии' : 'Полный пробник') + ' · раздел ' + section.order + ' из 3';
  $('#section-name').textContent = section.title;
  $('#section-note').textContent = section.note;
  $('#audio-box').hidden = step !== 'listen';
  if (step === 'listen' && !audio.getAttribute('src')) {
    audio.src = $('#audio-box a').href;
    audio.addEventListener('loadedmetadata', () => {
      if (state?.audioTime > 0 && state.audioTime < audio.duration) audio.currentTime = state.audioTime;
    }, { once: true });
  }
  $('#exam-timer').hidden = !section.time;
  $('#timer-status').textContent = '';
  $('#next-section').textContent = step === 'write' ? 'Сдать и разобрать' : 'Дальше →';

  answerForm.innerHTML = section.groups.map((group, i) => {
    const questions = items(group);
    const fields = group.letters ? '<div class="exam-grid">' + questions.map(n => {
      const letters = typeof group.letters === 'function' ? group.letters(n) : group.letters;
      const choices = [...letters].map(letter => `<label><input type="radio" name="q${n}" value="${letter}" data-question="${n}" ${state.answers[n] === letter ? 'checked' : ''}><span>${letter}</span></label>`).join('');
      return `<fieldset class="exam-row"><legend>№ ${n}</legend><div class="exam-choices">${choices}</div></fieldset>`;
    }).join('') + '</div>' : '<p>В тетради запиши по одному иероглифу для № ' + questions.join(', ') + '. Сверка будет после сдачи.</p>';
    return `<section class="exam-group" aria-labelledby="group-${i}"><h3 id="group-${i}">${group.title}</h3><p>PDF, ${group.page} · № ${questions.join(', ')}</p>${fields}</section>`;
  }).join('');
  updateAnswered();
  updateTimer();
}

function updateAnswered() {
  const groups = sections[step].groups.filter(group => group.letters);
  const counts = groups.map(stats);
  const answered = counts.reduce((sum, row) => sum + row.checked, 0);
  const total = counts.reduce((sum, row) => sum + row.count, 0);
  $('#answered-progress').textContent = 'В онлайн-бланке ' + answered + ' из ' + total;
}

function updateTimer() {
  const minutes = sections[step]?.time?.[state.mode];
  if (!minutes) return;
  const clock = state.timers[step];
  const remaining = Math.max(0, Math.ceil(clock?.until ? (clock.until - Date.now()) / 1000 : (clock?.seconds ?? minutes * 60)));
  $('#timer-display').value = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0');
  $('#timer-button').disabled = remaining === 0;
  $('#timer-button').textContent = clock?.until ? 'Пауза' : clock ? 'Продолжить отсчёт' : 'Запустить таймер';
  $('#timer-caption').textContent = minutes + ' мин на раздел';
  if (!remaining) $('#timer-status').textContent = 'Время вышло.';
}

function renderResult() {
  const rows = Object.values(sections).map(section => ({
    ...section,
    types: section.groups.map(group => ({ ...group, ...stats(group) })),
  }));
  const allTypes = rows.flatMap(row => row.types);
  const totals = type => type.reduce((sum, row) => sum + row.count, 0);
  const correct = type => type.reduce((sum, row) => sum + row.correct, 0);
  const paper = allTypes.find(type => !type.letters);
  const left = paper.count - paper.checked;
  const provisional = left ? 'Сверь ещё ' + left + ' из ' + paper.count + ' иероглифов, чтобы увидеть итог по письму.' : 'Верно ' + correct(allTypes) + ' из ' + totals(allTypes) + ' заданий.';
  $('#result-intro').textContent = (state.mode === 'short' ? 'Срез на занятии. ' : 'Полный пробник. ') + provisional + ' Это результат по заданиям пробника в сырых баллах.';
  $('#exam-scores').innerHTML = rows.map(row => {
    const max = totals(row.types);
    const points = correct(row.types);
    const pending = row.order === 3 && left;
    return `<article class="exam-card exam-score"><h3>${row.title}</h3><p class="exam-score-figure">${points} / ${max}</p>
      <progress max="${max}" value="${points}" aria-label="${row.title}: правильные ответы"></progress>
      <p>${pending ? 'До сверки тетради' : 'Верные ответы'}</p></article>`;
  }).join('');

  if (!$('#paper-marks').children.length) {
    $('#paper-marks').innerHTML = paper.questions.map(n => `<label>№ ${n} · <b lang="zh">${key[n - 1]}</b>
      <select data-paper-mark="${n}" aria-label="Сверка задания ${n}">
        <option value="">Сверить</option><option value="yes">Верно</option><option value="no">Ошибка</option>
      </select></label>`).join('');
  }
  for (const select of document.querySelectorAll('[data-paper-mark]')) select.value = state.marks[select.dataset.paperMark] || '';

  const review = allTypes
    .filter(type => (type.letters || !left) && type.correct < type.count)
    .sort((a, b) => a.correct / a.count - b.correct / b.count)
    .slice(0, 3);
  $('#review-focus').innerHTML = review.length ? review.map(type => {
    const missed = type.questions.filter(n => type.letters ? state.answers[n] !== key[n - 1] : state.marks[n] !== 'yes');
    return `<li><strong>${type.title}</strong> · ${type.correct} из ${type.count}. Разобрать № ${missed.join(', ')}.</li>`;
  }).join('') : '<li>' + (left ? 'Дождитесь сверки тетради.' : 'Все задания этой попытки выполнены верно.') + '</li>';

  $('#answer-breakdown').innerHTML = allTypes.map(type => {
    const reviewItems = type.questions.map(n => {
      const answer = type.letters ? state.answers[n] : state.marks[n];
      const correct = type.letters ? answer === key[n - 1] : answer === 'yes';
      const label = type.letters ? answer || 'пропуск' : answer === 'yes' ? 'верно' : answer === 'no' ? 'ошибка' : 'ждёт сверки';
      return `<li ${!correct && (type.letters || answer) ? 'data-wrong' : ''}>№ ${n} · ${label} → <b>${key[n - 1]}</b></li>`;
    }).join('');
    return `<h4>${type.title} · ${type.page}</h4><ul class="answer-rows">${reviewItems}</ul>`;
  }).join('');
}

for (const link of routeLinks) {
  link.addEventListener('click', event => {
    event.preventDefault();
    go(link.dataset.step);
  });
}
for (const button of document.querySelectorAll('[data-start]')) {
  button.addEventListener('click', () => {
    state = { mode: button.dataset.start, answers: {}, marks: {}, timers: {}, audioTime: 0, lastStep: 'listen', submitted: false };
    $('#paper-marks').replaceChildren();
    $('#answer-review').open = false;
    audio.currentTime = 0;
    go('listen');
  });
}

$('#resume-test').addEventListener('click', () => go(state.submitted ? 'result' : state.lastStep));
$('#reset-test').addEventListener('click', () => {
  if (!window.confirm('Начать заново и удалить ответы этой попытки?')) return;
  state = null;
  save();
  go('intro');
});
$('#prev-section').addEventListener('click', () => go(stages[stages.indexOf(step) - 1]));
$('#next-section').addEventListener('click', () => {
  if (step !== 'write') return go(stages[stages.indexOf(step) + 1]);
  const missing = Object.values(sections).flatMap(section => section.groups)
    .filter(group => group.letters).map(stats).reduce((sum, row) => sum + row.count - row.checked, 0);
  const message = (missing ? 'В онлайн-бланке пропущено заданий: ' + missing + '. ' : '') + 'После сдачи ответы закроются и откроется ключ. Сдать сейчас?';
  if (!window.confirm(message)) return;
  state.submitted = true;
  save();
  go('result');
});

answerForm.addEventListener('change', event => {
  const { question } = event.target.dataset;
  if (!question) return;
  state.answers[question] = event.target.value;
  save();
  updateAnswered();
});
answerForm.addEventListener('submit', event => event.preventDefault());
$('#paper-marks').addEventListener('change', event => {
  const n = event.target.dataset.paperMark;
  if (!n) return;
  state.marks[n] = event.target.value;
  save();
  renderResult();
});

$('#timer-button').addEventListener('click', () => {
  const clock = state.timers[step];
  if (clock?.until) state.timers[step] = { seconds: Math.max(0, Math.ceil((clock.until - Date.now()) / 1000)) };
  else state.timers[step] = { until: Date.now() + (clock?.seconds ?? sections[step].time[state.mode] * 60) * 1000 };
  save();
  updateTimer();
});

audio.addEventListener('error', () => {
  $('#audio-box p').textContent = 'Запись не загрузилась в плеере. Открой MP3 по ссылке ниже.';
});
function rememberAudio() {
  if (!state || state.submitted || step !== 'listen') return;
  const time = Math.floor(audio.currentTime);
  if (state.audioTime === time) return;
  state.audioTime = time;
  save();
}
audio.addEventListener('timeupdate', rememberAudio);
window.addEventListener('popstate', () => show(location.hash.slice(1), true));
window.setInterval(updateTimer, 1000);
show(location.hash.slice(1));
