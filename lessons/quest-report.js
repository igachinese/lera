(() => {
  'use strict';
  const chapters = ['Утро дома', 'В школе', 'Фруктовая лавка', 'В автобусе', 'У кинотеатра'];
  const levels = ['Сама', 'После повтора', 'С опорой', 'Повторить', 'Без оценки'];
  const skills = ['Слух', 'Чтение', 'Фразы', 'Речь', 'Письмо'];
  const names = ['На слух', 'Чтение', 'Фразы', 'Устная речь', 'Письмо'];
  const svgNS = 'http://www.w3.org/2000/svg';
  const el = (parent, tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  };
  const icon = (parent, d) => {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
    parent.append(svg);
  };
  function button(parent, label, action, path, cls = '') {
    const b = el(parent, 'button', 'fr-btn ' + cls);
    b.type = 'button';
    icon(b, path);
    el(b, 'span', '', label);
    b.addEventListener('click', action);
    return b;
  }
  const counts = rows => levels.map((_, n) => rows.filter(r => r.level === n).length);
  const dot = (parent, n) => el(parent, 'i', 'fr-dot fr-c' + n).setAttribute('aria-hidden', 'true');

  function graph(parent, rows) {
    const chart = el(parent, 'div', 'fr-chart');
    const totals = counts(rows);
    const key = el(chart, 'div', 'fr-key');
    levels.forEach((v, i) => {
      if (!totals[i] && i === 4) return;
      const item = el(key, 'div');
      dot(item, i);
      el(item, 'span', '', v);
      el(item, 'strong', '', totals[i]);
    });
    const grid = el(chart, 'div', 'fr-bars');
    skills.forEach((skill, i) => {
      const matches = rows.filter(r => r.skill === skill);
      if (!matches.length) return;
      const row = el(grid, 'div', 'fr-skill');
      el(row, 'span', '', names[i]);
      const parts = counts(matches);
      const graph = el(row, 'div', 'fr-bar');
      graph.setAttribute('role', 'img');
      const alt = parts.flatMap((n, k) => n ? [levels[k] + ' — ' + n] : []).join(', ');
      graph.setAttribute('aria-label', alt);
      graph.title = alt;
      parts.forEach((count, k) => {
        if (!count) return;
        const segment = el(graph, 'b', 'fr-c' + k, count);
        segment.style.flexGrow = count;
      });
      el(row, 'strong', 'fr-total', matches.length);
    });
    el(chart, 'p', 'fr-caption', 'Проверяли пройденные темы. Цвет показывает, какая помощь понадобилась. Речь и письмо оценивали вместе с учителем. По этим заданиям нельзя предсказать балл HSK.');
  }

  function handwriting(parent, ink) {
    if (!ink?.some(lines => lines?.some(line => line?.length))) return;
    const panel = el(parent, 'div', 'fr-writing');
    const text = el(panel, 'div');
    el(text, 'h3', '', 'Почерк Леры');
    el(text, 'p', 'fr-caption', 'Образцы с занятия');
    ['买', '等'].forEach((hanzi, i) => {
      const lines = ink[i];
      if (!lines?.some(line => line.length)) return;
      const fig = el(panel, 'figure');
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 480 480');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Лера пишет ' + hanzi);
      for (const line of lines) {
        if (!line.length) continue;
        const stroke = document.createElementNS(svgNS, 'polyline');
        stroke.setAttribute('points', (line.length === 1 ? [line[0], line[0]] : line).map(p => p.join(',')).join(' '));
        svg.append(stroke);
      }
      fig.append(svg);
      el(fig, 'figcaption', '', hanzi).lang = 'zh';
    });
  }

  // Select observations from different chapters before adding a second example from one scene.
  function samples(rows, key) {
    const out = [];
    for (const distinct of [true, false]) {
      for (const row of rows) {
        if (out.length === 2) return out;
        if (!row[key] || out.some(r => r[key] === row[key])) continue;
        if (distinct && out.some(r => r.chapter === row.chapter || r.skill === row.skill)) continue;
        out.push(row);
      }
    }
    return out;
  }
  function notes(parent, rows) {
    const group = el(parent, 'div', 'fr-notes');
    const wins = rows.filter(r => r.level <= 2).sort((a,b) => a.level - b.level);
    const sameLevel = wins.filter(r => r.level === wins[0].level);
    const list = samples(sameLevel, 'example');
    const first = el(group, 'section', 'fr-note');
    const headings = ['Получилось самостоятельно', 'Получилось после повтора', 'Получилось с опорой'];
    el(first, 'h3', '', headings[wins[0]?.level] || 'Наблюдения');
    if (list.length) el(first, 'p', 'fr-caption', 'Примеры из заданий');
    if (!list.length) el(first, 'p', '', wins[0]?.topic || 'Для вывода о сильных сторонах нужно ещё несколько ответов.');
    list.forEach(r => {
      const entry = el(first, 'div', 'fr-observation');
      el(entry, 'span', '', r.topic);
      el(entry, 'div', 'fr-quote', r.example).lang = 'zh';
    });
    const practice = rows.filter(r => r.level >= 1 && r.level <= 3).sort((a,b) => b.level - a.level);
    const review = samples(practice, 'next');
    const last = el(group, 'section', 'fr-note');
    el(last, 'h3', '', 'Что попробовать дальше');
    if (!review.length) {
      el(last, 'p', '', wins.length ? 'Поменять время и место встречи. Разыграть новый диалог и договориться о встрече без текста перед глазами.' : 'Выбрать одну короткую сцену и попробовать её вместе с учителем.');
    }
    review.forEach(r => {
      const entry = el(last, 'div', 'fr-observation');
      el(entry, 'strong', 'fr-sub', chapters[r.chapter] + ' · ' + levels[r.level].toLowerCase());
      el(entry, 'p', '', r.next);
    });
  }

  function scenes(parent, rows, actions) {
    const page = el(parent, 'section', 'fr-pages');
    el(page, 'div', 'fr-printdate', 'Лера · 23 декабря 2026');
    el(page, 'h3', '', 'По ходу истории');
    const list = el(page, 'div', 'fr-scenes');
    let active;
    chapters.forEach((name, chapter) => {
      const items = rows.filter(r => r.chapter === chapter);
      if (!items.length) return;
      const scene = el(list, 'article', 'fr-scene');
      const head = el(scene, 'button', 'fr-head');
      head.type = 'button';
      const img = el(head, 'img');
      img.src = 'media/day/' + chapter + '.webp';
      img.alt = '';
      const title = el(head, 'span', 'fr-scene-title');
      el(title, 'small', '', 'Эпизод 0' + (chapter + 1));
      el(title, 'strong', '', name);
      const ticks = el(head, 'span', 'fr-ticks');
      for (const row of items) dot(ticks, row.level);
      const chevron = el(head, 'span', 'fr-chevron');
      icon(chevron, 'M6 9l6 6 6-6');
      const content = el(scene, 'div', 'fr-detail');
      content.id = 'fr-details-' + chapter;
      head.setAttribute('aria-controls', content.id);
      head.setAttribute('aria-expanded', 'false');
      for (const r of items) {
        const line = el(content, 'div', 'fr-row');
        el(line, 'span', 'fr-which', names[skills.indexOf(r.skill)] || r.skill);
        el(line, 'span', 'fr-topic', r.topic);
        const outcome = el(line, 'span', 'fr-which');
        dot(outcome, r.level);
        el(outcome, 'span', '', levels[r.level]);
      }
      button(content, 'Открыть эпизод', () => actions.review(chapter), 'M4 12h16M14 6l6 6-6 6', 'fr-review');
      head.addEventListener('click', () => {
        const open = active !== head;
        if (active) active.setAttribute('aria-expanded', 'false');
        active = open ? head : null;
        head.setAttribute('aria-expanded', String(open));
        if (open && head.getBoundingClientRect().top < 0) head.scrollIntoView({block:'start'});
      });
    });
  }

  window.questReport = function questReport(container, rows, ink, actions) {
    container.replaceChildren();
    container.classList.add('family');
    const panel = el(container, 'div', 'fr-summary');
    const bar = el(panel, 'div', 'fr-actions');
    button(bar, 'К началу', () => actions.home(), 'M20 12H4M10 6l-6 6 6 6');
    button(bar, 'Печать или PDF', () => window.print(), 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1', 'fr-print');
    const hero = el(panel, 'div', 'fr-hero');
    const art = el(hero, 'img');
    art.src = 'media/day/4.webp';
    art.alt = '';
    const lead = el(hero, 'div', 'fr-intro');
    el(lead, 'span', 'fr-date', 'Лера 莉拉  ·  23 декабря 2026');
    el(lead, 'h2', '', 'День на китайском');
    const evaluated = rows.filter(r => r.level < 4);
    const count = evaluated.filter(r => r.level === 0).length;
    if (evaluated.length) {
      const score = el(lead, 'p', 'fr-score');
      el(score, 'strong', '', count + ' из ' + evaluated.length);
      el(score, 'span', '', 'самостоятельно');
    } else {
      el(lead, 'p', 'fr-score', 'Задания пока не оценены');
    }
    graph(panel, rows);
    notes(panel, rows);
    handwriting(panel, ink);
    scenes(container, rows, actions);
  };
})();
