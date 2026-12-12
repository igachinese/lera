"use strict";
const lesson = JSON.parse(document.getElementById("lesson-data").textContent);
const { game, extra, words, lines, translations, roman } = lesson;
const stages = [
  "Разминка",
  "Слова",
  "Сцена",
  "Игра",
  "Чтение",
  "Твоя роль",
  "Финал",
];
const headings = extra[0].split("|");
const panel = document.querySelector("article");
const nav = document.querySelector("nav");
const key = "winter-lesson-v1:" + lesson.id;
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(key)) || {};
} catch {}
const state = Object.assign(
  {
    page: 0,
    round: 0,
    first: {},
    done: {},
    notes: {},
    feedback: "",
    heard: {},
    usedText: {},
    mode: {},
  },
  saved,
);
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {}
}
const el = (tag, cls, value) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (value !== undefined) n.textContent = value;
  return n;
};
function add(parent, tag, cls, value) {
  const n = el(tag, cls, value);
  parent.append(n);
  return n;
}
function btn(parent, label, fn, cls = "") {
  const b = add(parent, "button", cls, label);
  b.type = "button";
  b.onclick = fn;
  return b;
}
function chinese(parent, value, cls = "widezh") {
  const n = add(parent, "p", cls, value);
  n.lang = "zh-CN";
  return n;
}
function details(parent, label) {
  const d = add(parent, "details");
  add(d, "summary", "", label);
  return d;
}
function box(parent, title, cls = "box") {
  const b = add(parent, "section", cls);
  if (title) add(b, "h3", "", title);
  return b;
}
function intro(title, hint) {
  add(panel, "h2", "", title);
  if (hint) add(panel, "p", "sectionIntro", hint);
}
function note(parent, id, label, placeholder) {
  const n = add(parent, "label", "fieldname", label);
  const t = add(parent, "textarea", "note");
  n.htmlFor = t.id = "note-" + id;
  t.placeholder = placeholder;
  t.value = state.notes[id] || "";
  t.oninput = () => {
    state.notes[id] = t.value;
    persist();
  };
}
const player = new Audio();
let active = null,
  audioRequest = 0;
function stop() {
  audioRequest++;
  player.pause();
  if (active) {
    active.classList.remove("playing");
    active.setAttribute("aria-pressed", "false");
  }
  active = null;
}
let currentClip = "";
player.onended = () => {
  if (currentClip) {state.heard[currentClip]=true;persist();}
  stop();
};
function sound(parent, file, label = "Слушать") {
  const b = btn(
    parent,
    "▷ " + label,
    async () => {
      if (active === b) {
        stop();
        return;
      }
      stop();
      const request = audioRequest;
      active = b;
      b.classList.add("playing");
      b.setAttribute("aria-pressed", "true");
      currentClip=file;
      player.src = lesson.assets + "/" + file + ".mp3";
      try {
        await player.play();
      } catch {
        if (request === audioRequest) {
          stop();
          document.querySelector(".audioStatus").textContent =
            "Запись не открылась. Попробуй ещё раз.";
        }
      }
    },
    "sound",
  );
  b.setAttribute("aria-pressed", "false");
  return b;
}
function transcript(parent, zh, py, ru, source) {
  const d = details(parent, "Текст и подсказка");
  if(source) d.ontoggle=()=>{if(d.open){state.usedText[source]=true;persist();}};
  chinese(d, zh);
  if (py) add(d, "p", "pinyin", py);
  if (ru) add(d, "p", "muted", ru);
}
function film(parent) {
  const f = add(parent, "div", "film");
  lesson.alts.forEach((v, i) => {
    const fig = add(f, "figure");
    const im = add(fig, "img");
    im.src = lesson.assets + "/frame-" + i + ".webp";
    im.alt = v;
    add(fig, "figcaption", "", v);
  });
  return f;
}
const listeningTargets = {
  breakfast:[0,1,2], puppet:[0,1,2], parade:[0,1,2], studio:[0,1,2],
  market:[0,1,2], picnic:[0,1,2], rain:[0,1,2], map:[0,1,2],
  radio:[0,1,2], counter:[1,2,2], signal:[0,1,2]
};
function sourcesFor(id) {
  if (id.startsWith("game") && window.openBooth) return ["cue"+id.slice(4)];
  if (id.startsWith("warm")) return ["q"+id.slice(4)];
  if (id.startsWith("more")) return [id];
  if (id.startsWith("hear")) return ["s"+listeningTargets[lesson.id][Number(id.slice(4))],"conversation"];
  if (id==="transfer") return ["s3"];
  return [];
}
function listeningMode(id) {
  const sources=sourcesFor(id);
  if (!sources.length) return "";
  if (sources.some(s=>state.usedText[s])) return "text";
  if (sources.some(s=>state.heard[s])) return "audio";
  return "unconfirmed";
}


function score(id, correct) {
  if (!(id in state.first)) {
    state.first[id]=correct;
    state.mode[id]=listeningMode(id);
  }
  if (correct) state.done[id] = true;
  persist();
}
function quiz(parent, id, title, options, hint) {
  const q = box(parent, "", "question");
  add(q, "strong", "", title);
  const c = add(q, "div", "choices");
  const msg = add(q, "p", "response");
  msg.setAttribute("aria-live", "polite");
  const order = options.map((_, i) => i);
  let seed = Array.from(lesson.id + id).reduce(
    (a, ch) => ((a * 33) ^ ch.charCodeAt(0)) >>> 0,
    5381,
  );
  for (let i = order.length - 1; i > 0; i--) {
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
    seed = (seed >>> 1) ^ 0x93f1;
  }
  order.forEach((i) => {
    const b = btn(c, options[i], () => {
      const ok = i === 0;
      score(id, ok);
      if (ok) {
        for (const x of c.children) x.disabled = true;
        b.classList.add("answer-good");
        msg.textContent = "Верно. " + (hint.success || "");
      } else {
        b.classList.add("answer-miss");
        msg.textContent = hint.retry || "Попробуй ещё раз.";
      }
    });
    if (state.done[id]) {
      b.disabled = true;
      if (i === 0) b.classList.add("answer-good");
    }
  });
  if (state.done[id]) msg.textContent = "Верно.";
  return q;
}
function warm() {
  intro(
    headings[0],
    "Сначала вспомни на слух. Если слово потерялось, открой подсказку и повтори.",
  );
  const wrap = add(panel, "div", "stack");
  extra[1].forEach((row, i) => {
    const [zh, task, ...opt] = row.split("~");
    const b = box(wrap, "");
    sound(b, "q" + i, "Реплика " + (i + 1));
    quiz(b, "warm" + i, task, opt, {
      retry: "Послушай реплику ещё раз и найди знакомое слово.",
    });
    transcript(b, zh, roman.warm[i], "", "q"+i);
  });
}
function vocab() {
  intro(
    "Слова в нашей истории",
    "Послушай, скажи вслух и только потом проверь значение. Затем замени одно слово в реплике героя.",
  );
  const g = add(panel, "div", "grid");
  words.forEach(([zh, py, ru], i) => {
    const b = box(g, "", "word");
    chinese(b, zh, "bigzh");
    add(b, "span", "pinyin", py);
    sound(b, "w" + i, "Произношение");
    add(details(b, "Вспомнить значение"), "p", "", ru);
  });
  const d = details(panel, "Где это пригодится?");
  chinese(d, lines[0]);
  sound(d, "s0", "Послушать в истории");
}
function scene() {
  intro(
    headings[1],
    "Послушай разговор целиком. Во второй раз найди детали для трёх ответов.",
  );
  sound(panel, "conversation", "Разговор целиком");
  sound(panel, "fx", "Звук места");
  const sceneStyle =
    lesson.person === "askar" || lesson.id === "studio"
      ? "grid scene-cards"
      : ["radio", "signal"].includes(lesson.id)
        ? "stack radio-track"
        : "stack chat";
  const grid = add(panel, "div", sceneStyle + " group");
  lines.slice(0, 3).forEach((line, i) => {
    const b = box(grid, lesson.speakers[i], "record");
    if (sceneStyle.includes("scene-cards")) {
      const im = el("img");
      im.src = lesson.assets + "/frame-" + i + ".webp";
      im.alt = lesson.alts[i];
      b.prepend(im);
    }
    sound(b, "s" + i, "Сообщение " + (i + 1));
    transcript(b, line, roman.scene[i], translations[i],"s"+i);
  });
  extra[2].forEach((s, i) => {
    const [task, ...opt] = s.split("~");
    quiz(panel, "hear" + i, task, opt, {
      retry: lesson.hearHints[i],
    });
  });
}
function gamePage() {
  if(window.openBooth)return window.openBooth();
  intro(headings[2], lesson.gameIntro);
  const card = box(panel, "", "game " + game.kind);
  add(card, "span", "badge", game.scene);
  if (state.round >= 3) {
    add(card, "h3", "", "Все три раунда готовы");
    add(card, "p", "", game.role);
    btn(card, "Сыграть заново", () => {
      state.round = 0;
      persist();
      render();
    });
    return;
  }
  const r = state.round;
  const round = add(card, "p", "muted", "Раунд " + (r + 1) + " из 3");
  const order = game.orders?.[r];
  const request = game.requests?.[r]?.split("~");
  if(["serve","stage","order","photos","invite","map","till"].includes(game.kind)) {
    add(card,"h3","",lesson.missionAction);
    sound(card,"cue"+r,"Послушать задание");
    add(details(card,"Подсказка к заданию"),"p","",request?request[0]:game.clues[r]);
  }else{
    add(card, "h3", "", request ? request[0] : game.clues[r]);
    sound(card,"cue"+r,"Голосовая подсказка");
  }
  transcript(card, lesson.cues[r]);
  const area = add(card, "div");
  const message = add(card, "p", "response");
  message.setAttribute("aria-live", "polite");
  const feedback = (ok) => {
    score("game" + r, ok);
    message.textContent = ok
      ? "Получилось!"
      : "Пока не сходится. Проверь подсказку и попробуй снова.";
    if (ok) {
      if (lesson.person === "askar") {
        const result = add(card, "div", "reveal");
        const labels = {
          breakfast: ["🍎　→　🐼", "🍚　→　🐶", "🥛　→　🐼"],
          puppet: ["🐶　👂", "👏　👏", "🐘　👃"],
          parade: ["🦒　🐕🐕　🐘", "🐘　🦒　🐕🐕", "🐕🐕　🐘　🦒"],
        };
        result.textContent = labels[lesson.id][r];
      }
      Array.from(area.querySelectorAll("button,select")).forEach(
        (b) => (b.disabled = true),
      );
      state.round++;
      persist();
      const next = btn(
        card,
        state.round === 3 ? "Завершить игру" : "Следующий раунд →",
        render,
        "primary",
      );
      next.focus();
    }
  };
  if (request) {
    if (game.kind === "receipt") {
      const pr = add(area, "div", "receipt");
      chinese(pr, "蓝本子　8 元　／　红本子　6 元");
    }
    if (game.kind === "evidence")
      sound(area, r === 2 ? "s3" : r === 0 ? "s0" : "s2", "Сверить улику");
    if (game.kind === "forecast")
      add(area, "p", "muted", "下课 15:00　·　步行 20 分钟");
    const g = add(area, "div", "tiles");
    game.items.forEach((label, i) => {
      const b = btn(g, label, () => feedback(i === Number(request[1])), "tile");
      if (game.kind === "photos") {
        b.classList.add("photoBtn");
        const im = el("img");
        im.src = lesson.assets + "/frame-" + i + ".webp";
        im.alt = "";
        b.prepend(im);
      }
    });
  } else if (game.kind === "till") {
    let counts = [0, 0, 0];
    const ticket = add(area, "div", "receipt");
    const out = add(ticket, "p");
    const show = () => {
      out.textContent =
        counts
          .map((v, i) => game.items[i].split(" · ")[0] + " × " + v)
          .join("　") +
        "　= " +
        counts.reduce((sum, n, i) => sum + n * game.prices[i], 0) +
        " 元";
    };
    const g = add(area, "div", "tiles");
    game.items.forEach((v, i) =>
      btn(
        g,
        v,
        () => {
          counts[i]++;
          show();
        },
        "tile",
      ),
    );
    btn(area, "Очистить корзину", () => {
      counts = [0, 0, 0];
      show();
    });
    btn(
      area,
      "Пробить чек",
      () => feedback(counts.every((v, i) => v === order[i])),
      "primary",
    );
    show();
  } else if (game.kind === "invite") {
    const page = add(area, "div", "invite");
    const selects = game.items.map((list, i) => {
      const label = add(
        page,
        "label",
        "",
        ["Место ", "Время ", "Я возьму "][i],
      );
      const s = add(label, "select");
      add(s, "option", "", "Выбери");
      list.forEach((v) => add(s, "option", "", v));
      return s;
    });
    btn(
      area,
      "Проверить приглашение",
      () => feedback(selects.every((s, i) => s.selectedIndex - 1 === order[i])),
      "primary",
    );
  } else {
    let selection = [];
    if (game.kind === "map") {
      const map = add(area, "div", "rail");
      ["学校 · школа", "桥 · мост", "书店 · книжный"].forEach((v) =>
        add(map, "b", "", v),
      );
    }
    const slots = add(area, "div", "slots group");
    const show = () => {
      slots.replaceChildren();
      order.forEach((_, i) =>
        add(
          slots,
          "span",
          "slot",
          selection[i] === undefined ? "…" : game.items[selection[i]],
        ),
      );
    };
    const g = add(area, "div", "tiles");
    const indices = game.items.map((_, i) => i);
    if (game.kind === "edit" || game.kind === "order")
      indices.push(...indices.splice(0, 1));
    indices.forEach((i) =>
      btn(
        g,
        game.items[i],
        () => {
          if (selection.length < order.length) {
            selection.push(i);
            show();
          }
        },
        "tile",
      ),
    );
    btn(area, "Убрать последнее", () => {
      selection.pop();
      show();
    });
    btn(
      area,
      "Проверить",
      () =>
        feedback(
          selection.length === order.length &&
            selection.every((v, i) => v === order[i]),
        ),
      "primary",
    );
    show();
  }
}
function reading() {
  const [zh, q] = extra[3].split("|");
  intro(
    "Читаем самостоятельно",
    "Прочитай записку и найди место, которое подтверждает твой ответ. После ответа можно послушать чтение.",
  );
  const b = box(panel, "", "box role");
  chinese(b, zh);
  const [task, ...opts] = q.split("~");
  quiz(panel, "read", task, opts, {
    retry: "Вернись к последней фразе и проверь, кто что делает.",
  });
  const d = details(panel, "Проверить звучание");
  sound(d, "read");
  add(d, "p", "pinyin", roman.read);
  if (lesson.person !== "askar")
    note(
      panel,
      "quote",
      "Выпиши слова, которые помогли ответить",
      "Слово или короткая цитата…",
    );
}
function roles() {
  const [task, stem, model] = extra[4].split("|");
  intro("Теперь очередь за тобой", task);
  film(panel);
  const b = box(panel, "Второй дубль", "box role");
  add(b, "p", "", game.role);
  const d = details(b, "Начало фразы");
  chinese(d, stem);
  const m = details(b, "Один из вариантов");
  chinese(m, model);
  sound(m, "model", "Послушать вариант");
  if (lesson.person !== "askar")
    note(panel, "role", "Моя версия", "Запиши свою реплику по-китайски…");
}
function finish() {
  intro(
    lesson.person === "lera" ? "Проверка без опор" : "Что получилось?",
    "Послушай новое сообщение и ответь. После первой попытки можно раскрыть текст.",
  );
  sound(panel, "s3", "Новое сообщение");
  const [task, ...opts] = game.exitQuiz;
  quiz(panel, "transfer", task, opts, {
    retry: "Переслушай последнее сообщение. Здесь детали изменились.",
  });
  transcript(panel, lines[3], roman.scene[3], translations[3], "s3");
  const [challenge, model] = extra[5].split("|");
  const b = box(
    panel,
    lesson.person === "askar" ? "Скажи сам" : "Самостоятельный ответ",
    "box group",
  );
  add(b, "p", "", challenge);
  if (lesson.person !== "askar")
    note(b, "exit", "Мой ответ", "Можно сначала сказать, затем записать…");
  const d = details(b, "Сверить с примером");
  chinese(d, model);
  sound(d, "exit", "Послушать");
  const reflections = add(panel, "div", "box");
  add(reflections, "h3", "", "Что получилось сегодня?");
  const choices = add(reflections, "div", "choices");
  const msg = add(reflections, "p", "response");
  for (const v of [
    "Понимаю на слух",
    "Могу сказать сам" + (lesson.person === "askar" ? "" : "а"),
    "Хочу ещё раз потренироваться",
  ]) {
    const b = btn(choices, v, () => {
      state.feedback = v;
      persist();
      finishMessage();
    });
    b.dataset.reflect = v;
  }
  function finishMessage() {
    for (const b of choices.children)
      b.classList.toggle("answer-good", b.dataset.reflect === state.feedback);
    msg.textContent = state.feedback ? "Моя отметка: " + state.feedback : "";
  }
  finishMessage();
  const sum = details(panel, "Мои первые ответы");
  const recount = () => {
    sum.querySelectorAll("p").forEach((p) => p.remove());
    for (const [name, keys] of [
      ["Разминка", ["warm0", "warm1", "warm2"]],
      ["Понимание на слух", ["hear0", "hear1", "hear2", "transfer"]],
      ["Игра", ["game0", "game1", "game2"]],
      ["Чтение", ["read"]],
      ...(lesson.id === "signal"
        ? [
            ["Лексика и смысл", ["lex", "time", "return"]],
            ["Порядок слов", ["write0", "write1"]],
          ]
        : []),
    ]) {
      const tried = keys.filter((k) => k in state.first);
      if(keys.some(k=>sourcesFor(k).length)){
        const independent=tried.filter(k=>state.mode[k]==="audio");
        const supported=tried.filter(k=>state.mode[k]==="text").length;
        add(sum,"p","",name+" · на слух без текста: "+independent.filter(k=>state.first[k]).length+" из "+independent.length+" · с текстом: "+supported+" · прослушивание не подтверждено: "+(tried.length-independent.length-supported)+" · осталось: "+(keys.length-tried.length));
        continue;
      }
      add(
        sum,
        "p",
        "",
        name +
          " · верно сразу " +
          tried.filter((k) => state.first[k]).length +
          " из " +
          tried.length +
          " · осталось " +
          (keys.length - tried.length),
      );
    }
  };
  sum.ontoggle = recount;
  recount();
  btn(sum, "Начать с чистого листа", () => {
    if (confirm("Стереть ответы и записи только этого урока?")) {
      try {
        localStorage.removeItem(key);
      } catch {}
      location.hash = "";
      location.reload();
    }
  });
}
function pattern() {
  const b = box(panel, lesson.pattern[0], "box group");
  const g = add(b, "div", "grid");
  lesson.pattern[1].split("|").forEach((t) => chinese(g, t));
  sound(b, "grammar", "Послушать обе фразы");
  add(b, "p", "muted", lesson.pattern[2]);
  add(b, "p", "", lesson.pattern[3]);
}
function variation() {
  const p = lesson.person;
  if (p === "askar") {
    const d = details(panel, "Игра с движением");
    const prompts = {
      breakfast:
        "Поставь три воображаемые тарелки. Покажи, как ешь яблоко, пьёшь молоко и ешь рис. Партнёр называет действие, а потом вы меняетесь.",
      puppet:
        "Спрячь руки за спиной. Один командует 摸摸耳朵 или 拍拍手, другой выполняет. В третьем раунде кукла нарочно ошибается — поправь её.",
      parade:
        "Встань высоким жирафом, затем стань маленьким щенком. Партнёр закрывает глаза и по китайской подсказке угадывает, кого ты показываешь.",
    };
    add(d, "p", "", prompts[lesson.id]);
  }
  if (p === "katya") {
    const d = details(panel, "Свой кадр");
    film(d);
    note(
      d,
      "caption",
      "Придумай подпись к одному кадру",
      "Одно предложение по-китайски…",
    );
  }
  if (p === "lera") {
    const b = details(panel, "Восстановить по памяти");
    add(
      b,
      "p",
      "",
      "Назови две детали без текста, затем открой соответствующую реплику и проверь одно слово.",
    );
    note(
      b,
      "evidence",
      "Мои две детали",
      "Например, кто говорит и почему меняет план…",
    );
  }
}
function diagnosis() {
  const b = box(panel, "Самостоятельная мини-проверка", "box group");
  add(
    b,
    "p",
    "",
    "Сначала ответь по памяти. Первые попытки останутся в итогах. Затем собери фразы и запиши сообщение своими словами.",
  );
  [
    ["lex", "哪个地方可以买药？", ["药店", "书店", "教室"]],
    [
      "time",
      "她下午三点半才到。Что передаёт 才?",
      [
        "Она добралась только в половине четвёртого",
        "Она ушла до трёх",
        "Она ждала полчаса",
      ],
    ],
    [
      "return",
      "从书店回学校，不下雪就怎么去？",
      ["走路去", "坐公交车去", "打车去"],
    ],
  ].forEach(([id, q, a]) =>
    quiz(b, id, q, a, {
      retry: "Прочитай фразу ещё раз. Проверь место, условие или время.",
    }),
  );
  const sentences = [
    ["昨天", "我", "去学校", "帮忙", "。"],
    ["书店", "在", "药店", "旁边", "。"],
  ];
  sentences.forEach((tokens, i) => {
    const sub = box(b, "Собери фразу " + (i + 1), "question group");
    const order = i === 0 ? [2, 0, 3, 1] : [3, 1, 0, 2];
    let picked = [];
    const out = add(sub, "p", "widezh", "…");
    const g = add(sub, "div", "choices");
    order.forEach((k) =>
      btn(g, tokens[k], () => {
        if (!picked.includes(k) && picked.length < 4) picked.push(k);
        out.textContent = picked.map((x) => tokens[x]).join("");
      }),
    );
    btn(sub, "Сбросить", () => {
      picked = [];
      out.textContent = "…";
    });
    const msg = add(sub, "p", "response");
    btn(sub, "Проверить фразу", () => {
      const v = picked.join("");
      const ok = i === 0 ? ["0123", "1023"].includes(v) : v === "0123";
      score("write" + i, ok);
      msg.textContent = ok
        ? "Верно. " + out.textContent + "。"
        : "Проверь порядок слов и попробуй снова.";
    });
  });
}

function morePractice() {
  const b = details(
    panel,
    lesson.person === "askar"
      ? "Ещё два хода с новым голосом"
      : "Два новых сообщения",
  );
  lesson.slips.forEach(([zh, task, ...opts], i) => {
    const entry = box(b, "", "box group");
    sound(entry, "more" + i, "Сообщение " + (i + 1));
    quiz(entry, "more" + i, task, opts, {
      retry: "Послушай ключевое слово ещё раз.",
    });
    transcript(entry, zh, lesson.moreRoman[i], "", "more"+i);
  });
}
const sequence = {
  breakfast: [0, 1, 2, 3, 4, 5, 6],
  puppet: [0, 2, 1, 3, 4, 5, 6],
  parade: [0, 1, 4, 2, 3, 5, 6],
  studio: [0, 2, 1, 4, 3, 5, 6],
  market: [0, 1, 2, 3, 4, 5, 6],
  picnic: [0, 4, 2, 1, 3, 5, 6],
  rain: [0, 1, 2, 4, 3, 5, 6],
  map: [0, 2, 1, 3, 4, 5, 6],
  radio: [0, 4, 2, 1, 3, 5, 6],
  counter: [0, 2, 4, 1, 3, 5, 6],
  signal: [0, 2, 3, 4, 1, 5, 6],
}[lesson.id];
const gameNames = {
  breakfast: "Кафе",
  puppet: "Слонёнок",
  parade: "Парад",
  studio: "Фотолента",
  market: "Рынок",
  picnic: "Приглашение",
  rain: "Прогноз",
  map: "Маршрут",
  radio: "Монтаж",
  counter: "Мастерская",
  signal: "Улики",
};
const studyViews = [
  warm,
  () => {
    vocab();
    pattern();
  },
  () => {
    scene();
    variation();
  },
  () => {
    gamePage();
    morePractice();
  },
  reading,
  roles,
  () => {
    finish();
    if (lesson.id === "signal") diagnosis();
  },
];
stages[3] = gameNames[lesson.id];
const tabLabels = sequence.map((i) => stages[i]);
const views = sequence.map((i) => studyViews[i]);

function jump(i) {
  if (i < 0 || i >= views.length) return;
  state.page = i;
  persist();
  history.replaceState(null, "", "#step-" + (i + 1));
  render();
  nav.scrollIntoView({ block: "start" });
  panel.focus({ preventScroll: true });
}
function render() {
  stop();
  panel.replaceChildren();
  nav.replaceChildren();
  tabLabels.forEach((s, i) => {
    const b = btn(nav, s, () => jump(i));
    if (i === state.page) b.setAttribute("aria-current", "step");
  });
  views[state.page]();
  document.getElementById("prev").disabled = state.page === 0;
  document.getElementById("next").disabled = state.page === 6;
  document.querySelector(".progress").textContent =
    state.page + 1 + " / " + views.length;
  document.querySelector(".audioStatus").textContent = "";
  const activeTab = nav.querySelector("[aria-current]");
  nav.scrollLeft = Math.max(
    0,
    activeTab.offsetLeft -
      nav.offsetLeft -
      nav.clientWidth / 2 +
      activeTab.offsetWidth / 2,
  );
}
const focusBooth=()=>panel.querySelector('.booth')?.scrollIntoView({block:'center',behavior:'instant'})
const requested = Number(location.hash.match(/^#step-([1-7])$/)?.[1]);
if (requested) state.page = requested - 1;
if (!Number.isInteger(state.page) || !views[state.page]) state.page = 0;
document.getElementById("prev").onclick = () => jump(state.page - 1);
document.getElementById("next").onclick = () => jump(state.page + 1);
render();
if(window.openBooth&&requested===sequence.indexOf(3)+1)requestAnimationFrame(focusBooth);
