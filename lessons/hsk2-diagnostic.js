const key = [
  ...'BBCAC EACBF CDBEA ACCAB CACAC'.replaceAll(' ', ''),
  ...'BEACF CADBF DBAFC CDEAB CABBC'.replaceAll(' ', ''),
  // The published key numbers writing 54–63. The question paper uses 51–60.
  ...'BDCAF的可好学洗',
];
const sheetSizes = [
  [1171, 1823], [1171, 800], [1014, 1751], [1046, 1632], [1112, 1734],
  [1127, 1767], [1002, 1593], [1146, 1719], [1148, 1385], [1127, 1559],
  [1117, 710], [1046, 1429], [869, 1048],
];

const sections = {
  listen: {
    title: 'Аудирование', order: 1,
    note: 'Слушай запись и выбирай ответы. После № 3, 5, 10 и 15 перейди на следующую страницу.',
    groups: [
      { from: 1, to: 5, letters: 'ABC', title: 'Фраза → картинка', pages: [[1, 3], [2, 5]] },
      { from: 6, to: 15, letters: n => n <= 10 ? 'ABCDEF' : 'ABCDE', title: 'Диалог → картинка', pages: [[3, 10], [4, 15]] },
      { from: 16, to: 25, letters: 'ABC', title: 'Диалог и вопрос', pages: [[5, 25]] },
    ],
  },
  read: {
    title: 'Чтение', order: 2, time: { short: 12, full: 25 },
    note: 'Читай задания с пиньинем и отмечай ответы рядом с ними.',
    groups: [
      { from: 26, to: 30, short: [26, 28, 30], letters: 'ABCDEF', title: 'Предложение → картинка', pages: [[6, 30]] },
      { from: 31, to: 35, short: [31, 33, 35], letters: 'ABCDEF', title: 'Слово в пропуск', pages: [[7, 35]] },
      { from: 36, to: 45, short: [36, 39, 43], letters: n => n <= 40 ? 'ABCDEF' : 'ABCDE', title: 'Соедини реплики', pages: [[8, 40], [9, 45]] },
      { from: 46, to: 50, short: [46, 48, 50], letters: 'ABC', title: 'Короткий текст и вопрос', pages: [[10, 48], [11, 50]] },
    ],
  },
  write: {
    title: 'Письмо', order: 3, time: { short: 6, full: 10 },
    note: 'Сначала выбери общий компонент, затем впиши пропущенный иероглиф.',
    groups: [
      { from: 51, to: 55, short: [51, 53, 55], letters: 'ABCDEF', title: 'Найди общий компонент', pages: [[12, 55]] },
      { from: 56, to: 60, short: [56, 58, 60], title: 'Запиши иероглиф по пиньиню', pages: [[13, 60]] },
    ],
  },
};

const stages = ['intro', ...Object.keys(sections), 'result'];
const storageKey = 'lera-hsk2-3-sample-v1';
const $ = selector => document.querySelector(selector);
const audio = $('#exam-audio');
const answerForm = $('#exam-answers');
const pageNavigation = $('#exam-pages');
const zoomDialog = $('#exam-zoom');
const examScreen = $('#test-screen');
const routeLinks = [...document.querySelectorAll('[data-step]')];
let step = 'intro';
let state = restore();

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && ['short', 'full'].includes(saved.mode) && saved.answers && saved.marks && saved.timers) {
      return { pages: {}, handwriting: true, ...saved };
    }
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

function pagesFor(group) {
  return group.pages.map(([number, end], index) => {
    const start = index ? group.pages[index - 1][1] + 1 : group.from;
    return { number, start, end, group, questions: items(group).filter(n => n >= start && n <= end) };
  }).filter(page => page.questions.length);
}

function sectionPages() {
  return sections[step].groups.flatMap(pagesFor);
}

function usesOnlineAnswer(group) {
  return Boolean(group.letters) || !state.handwriting;
}

function isCorrect(group, n) {
  return usesOnlineAnswer(group) ? state.answers[n] === key[n - 1] : state.marks[n] === 'yes';
}

function stats(group) {
  const questions = items(group);
  const submitted = questions.filter(n => usesOnlineAnswer(group) ? state.answers[n] : state.marks[n]);
  const correct = submitted.filter(n => isCorrect(group, n));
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
  document.body.classList.toggle('exam-in-progress', step in sections);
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
    audio.src = $('#audio-source').href;
    audio.addEventListener('loadedmetadata', () => {
      if (state?.audioTime > 0 && state.audioTime < audio.duration) audio.currentTime = state.audioTime;
    }, { once: true });
  }
  $('#exam-timer').hidden = !section.time;
  $('#timer-status').textContent = '';
  renderPage();
  updateTimer();
}

function sheetImage(page) {
  const file = 'media/hsk2-diagnostic/page-' + String(page.number).padStart(2, '0') + '.webp';
  const [width, height] = sheetSizes[page.number - 1];
  const description = 'Страница ' + page.number + ' официального пробника. Задания ' + page.start + '–' + page.end + '.';
  return `<button type="button" class="exam-image" data-zoom="Страница ${page.number}" aria-label="Увеличить страницу ${page.number}">
    <img src="${file}" width="${width}" height="${height}" alt="${description}" loading="lazy" decoding="async">
  </button>`;
}

function renderPage() {
  const pages = sectionPages();
  const index = Math.max(0, pages.findIndex(page => page.number === state.pages[step]));
  const page = pages[index];
  const { group, questions } = page;
  state.pages[step] = page.number;
  pageNavigation.hidden = pages.length < 2;
  pageNavigation.innerHTML = pages.map(item => `<button type="button" data-page="${item.number}"
    ${item.number === page.number ? 'aria-current="page"' : ''}>№ ${item.start}–${item.end}</button>`).join('');
  $('#prev-section').textContent = index ? '← Предыдущая страница' : '← Назад';
  $('#next-section').textContent = index < pages.length - 1 ? 'Следующая страница →' :
    step === 'write' ? 'Сдать и разобрать' : 'К разделу «' + sections[stages[stages.indexOf(step) + 1]].title + '» →';

  const fields = group.letters ? '<div class="exam-grid">' + questions.map(n => {
      const letters = typeof group.letters === 'function' ? group.letters(n) : group.letters;
      const choices = [...letters].map(letter => `<label><input type="radio" name="q${n}" value="${letter}" data-question="${n}" ${state.answers[n] === letter ? 'checked' : ''}><span>${letter}</span></label>`).join('');
      return `<fieldset class="exam-row"><legend>№ ${n}</legend><div class="exam-choices">${choices}</div></fieldset>`;
    }).join('') + '</div>' : `
    <label class="exam-handwriting"><input type="checkbox" id="handwriting-mode" ${state.handwriting ? 'checked' : ''}> Пишу от руки</label>
    ${state.handwriting ? '<p>Запиши по одному иероглифу для каждого номера. Сверка откроется после сдачи.</p>' :
      '<p>Введи по одному иероглифу китайской клавиатурой.</p><div class="exam-type-grid">' + questions.map(n => `
        <label>№ ${n}<input type="text" lang="zh" data-hanzi="${n}" spellcheck="false" autocomplete="off" aria-describedby="hanzi-status"></label>`).join('') +
      '</div><p id="hanzi-status" role="status"></p>'}`;
  answerForm.innerHTML = `<section class="exam-group" aria-labelledby="page-title">
    <h3 id="page-title" tabindex="-1">${group.title}</h3>
    <div class="exam-page-grid">
      <figure>${sheetImage(page)}<figcaption>Страница ${page.number} · нажми на лист, чтобы увеличить</figcaption></figure>
      <div class="exam-page-fields"><p>Ответь на № ${questions.join(', ')}.</p>${fields}</div>
    </div>
  </section>`;
  for (const input of answerForm.querySelectorAll('[data-hanzi]')) input.value = state.answers[input.dataset.hanzi] || '';
  updateAnswered();
}

function turnPage(number, fromFooter = false) {
  state.pages[step] = number;
  renderPage();
  save();
  const selected = pageNavigation.querySelector('[aria-current="page"]');
  selected.focus({ preventScroll: true });
  if (fromFooter) pageNavigation.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function adjacentPage(offset) {
  const pages = sectionPages();
  const index = pages.findIndex(page => page.number === state.pages[step]);
  return pages[index + offset]?.number;
}

function updateAnswered() {
  const groups = sections[step].groups.filter(usesOnlineAnswer);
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
  const left = state.handwriting ? paper.count - paper.checked : 0;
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

  $('#paper-review').hidden = !state.handwriting;
  if (state.handwriting && !$('#paper-marks').children.length) {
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
    const missed = type.questions.filter(n => !isCorrect(type, n));
    return `<li><strong>${type.title}</strong> · ${type.correct} из ${type.count}. Разобрать № ${missed.join(', ')}.</li>`;
  }).join('') : '<li>' + (left ? 'Дождитесь сверки тетради.' : 'Все задания этой попытки выполнены верно.') + '</li>';

  $('#answer-breakdown').innerHTML = allTypes.map(type => {
    const reviewItems = type.questions.map(n => {
      const online = usesOnlineAnswer(type);
      const answer = online ? state.answers[n] : state.marks[n];
      const valid = type.letters ? /^[A-F]$/.test(answer) : /^\p{Unified_Ideograph}$/u.test(answer);
      const label = online ? (valid ? answer : 'пропуск') : answer === 'yes' ? 'верно' : answer === 'no' ? 'ошибка' : 'ждёт сверки';
      const showError = !isCorrect(type, n) && (online || answer);
      return `<li ${showError ? 'data-wrong' : ''}>№ ${n} · ${label} → <b>${key[n - 1]}</b></li>`;
    }).join('');
    const pages = pagesFor(type);
    return `<h4>${type.title}</h4><ul class="answer-rows">${reviewItems}</ul><details class="exam-review-pages">
      <summary>Посмотреть задание</summary><div>${pages.map(sheetImage).join('')}</div></details>`;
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
    state = { mode: button.dataset.start, answers: {}, marks: {}, timers: {}, pages: {}, handwriting: false, audioTime: 0, lastStep: 'listen', submitted: false };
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
pageNavigation.addEventListener('click', event => {
  const button = event.target.closest('[data-page]');
  if (button) turnPage(Number(button.dataset.page));
});
$('#prev-section').addEventListener('click', () => {
  const previous = adjacentPage(-1);
  if (previous) turnPage(previous, true);
  else go(stages[stages.indexOf(step) - 1]);
});
$('#next-section').addEventListener('click', () => {
  const next = adjacentPage(1);
  if (next) return turnPage(next, true);
  if (step !== 'write') return go(stages[stages.indexOf(step) + 1]);
  const missing = Object.values(sections).flatMap(section => section.groups)
    .filter(usesOnlineAnswer).map(stats).reduce((sum, row) => sum + row.count - row.checked, 0);
  const message = (missing ? 'В онлайн-бланке пропущено заданий: ' + missing + '. ' : '') + 'После сдачи ответы закроются и откроется ключ. Сдать сейчас?';
  if (!window.confirm(message)) return;
  state.submitted = true;
  save();
  go('result');
});

answerForm.addEventListener('change', event => {
  if (event.target.id === 'handwriting-mode') {
    state.handwriting = event.target.checked;
    save();
    renderPage();
    $('#handwriting-mode').focus();
    return;
  }
  const { question } = event.target.dataset;
  if (!question) return;
  state.answers[question] = event.target.value;
  save();
  updateAnswered();
});
function recordHanzi(event) {
  const input = event.target;
  const n = input.dataset.hanzi;
  if (!n || event.isComposing) return;
  const value = input.value.normalize('NFKC').trim();
  const valid = !value || /^\p{Unified_Ideograph}$/u.test(value);
  if (valid) input.removeAttribute('aria-invalid');
  else input.setAttribute('aria-invalid', 'true');
  if (valid && value) state.answers[n] = value;
  else delete state.answers[n];
  $('#hanzi-status').textContent = valid ? '' : 'Для ответа нужен один китайский иероглиф.';
  save();
  updateAnswered();
}
answerForm.addEventListener('input', recordHanzi);
answerForm.addEventListener('compositionend', recordHanzi);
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
  $('#audio-source').hidden = false;
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-zoom]');
  if (!button) return;
  const image = button.querySelector('img');
  $('#zoom-image').src = image.src;
  $('#zoom-image').alt = image.alt;
  $('#zoom-title').textContent = button.dataset.zoom;
  zoomDialog.showModal();
  $('.exam-zoom-scroll').scrollTo(0, 0);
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
