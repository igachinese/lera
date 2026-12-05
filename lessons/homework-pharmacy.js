"use strict";

const reading = [
  ["姓名", "xìngmíng", "Полное имя включает и фамилию, и личное имя.", ["фамилия", "полное имя", "время"], 1],
  ["药店", "yàodiàn", "店 означает «магазин». Здесь продают лекарства.", ["аптека", "лекарство", "библиотека"], 0],
  ["女孩", "nǚhái", "女 обозначает женский пол, 孩 — ребёнка.", ["бабушка", "фамилия", "девочка"], 2],
  ["等", "děng", "Например, 等我 — «подожди меня».", ["время", "ждать", "покупать"], 1],
  ["教室", "jiàoshì", "室 — комната. В этой комнате занимаются.", ["класс", "аптека", "библиотека"], 0],
  ["药", "yào", "Сравни 药 и 药店. Слово 店 добавляет значение «магазин».", ["аптека", "класс", "лекарство"], 2],
  ["奶奶", "nǎinai", "Поищи два одинаковых иероглифа. Так называют бабушку со стороны папы.", ["бабушка", "девочка", "ждать"], 0],
  ["图书馆", "túshūguǎn", "书 означает «книга».", ["класс", "библиотека", "аптека"], 1],
  ["姓", "xìng", "У 姓名 два знака. Здесь перед тобой только первый.", ["время", "полное имя", "фамилия"], 2],
  ["时间", "shíjiān", "Первый знак 时 связан со временем.", ["ждать", "время", "полное имя"], 1],
];

const dialogue = [
  ["Я хочу купить лекарство. 我想 ___ 药。", ["买", "卖"], 0, "Покупатель хочет взять лекарство и заплатить за него. Это 买, mǎi."],
  ["В этой аптеке продают лекарства. 这家药店 ___ 药。", ["买", "卖"], 1, "Аптека продаёт лекарство. Это 卖, mài."],
  ["___，请问，您这儿有这种药吗？", ["没事", "不好意思", "不客气"], 1, "不好意思 подходит, чтобы вежливо привлечь внимание."],
  ["Ты у стойки и спрашиваешь про эту аптеку. 您 ___ 有这种药吗？", ["这儿", "那儿", "哪儿"], 0, "Ты спрашиваешь у человека перед тобой, есть ли лекарство здесь."],
  ["Спроси, где другая аптека. 另一家药店在 ___？", ["这儿", "那儿", "哪儿"], 2, "Ты спрашиваешь «где?». Место ещё неизвестно."],
  ["Продавец говорит о другой аптеке у библиотеки. 图书馆旁边有一家药店。___ 有这种药。", ["这儿", "那儿", "哪儿"], 1, "Продавец говорит о другой аптеке у библиотеки: там."],
  ["Я быстро сбегаю за сумкой. Попроси друга подождать.", ["等我一下", "帮我一下", "不客气"], 0, "等 — ждать. 一下 здесь смягчает просьбу."],
  ["Я не могу открыть дверь. Попроси друга помочь.", ["等我一下", "没事", "帮我一下"], 2, "帮 — помогать. С другом естественно: 帮我一下，好吗？"],
];

const compare = [
  ["这儿的药店比那儿的药店 ___。", ["大", "小"], 0, "Здесь 80 м², там 30 м². Значит, здесь больше."],
  ["那儿的药店比这儿的药店 ___。", ["大", "小"], 1, "Теперь сравниваем в обратную сторону. Там 30 м², здесь 80 м²."],
];

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function renderQuiz(id, questions) {
  const form = document.getElementById(id);
  const items = questions.map((question, i) => {
    const isReading = id === "reading";
    const [prompt, options, correct, hint, pinyin] = question;
    const field = element("fieldset");
    const legend = element("legend");
    const chineseStart = prompt.search(/[\u3400-\u9fff]/);
    if (isReading || chineseStart === 0) {
      legend.lang = "zh-CN";
      legend.textContent = prompt;
    } else if (chineseStart > 0) {
      const chinese = element("span", "", prompt.slice(chineseStart));
      chinese.lang = "zh-CN";
      legend.append(prompt.slice(0, chineseStart), chinese);
    } else {
      legend.textContent = prompt;
    }
    const choices = element("div", "options");
    options.forEach((value, j) => {
      const label = element("label");
      if (/[\u3400-\u9fff]/.test(value)) label.lang = "zh-CN";
      const input = element("input");
      input.type = "radio";
      input.name = id + "-" + i;
      input.value = String(j);
      const mark = element("span", "print-dot", "○");
      mark.setAttribute("aria-hidden", "true");
      label.append(input, mark, document.createTextNode(value));
      choices.append(label);
    });
    const feedback = element("p", "feedback");
    feedback.id = id + "-feedback-" + i;
    field.setAttribute("aria-describedby", feedback.id);
    field.append(legend, choices, feedback);
    form.firstElementChild.append(field);
    return { field, correct, hint, pinyin, feedback };
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let score = 0;
    let answered = 0;
    for (const { field, correct, hint, pinyin, feedback } of items) {
      const selected = field.querySelector(":checked");
      const correctNow = selected?.value === String(correct);
      if (selected) answered++;
      if (correctNow) score++;
      field.dataset.state = correctNow ? "ok" : selected ? "retry" : "";
      if (correctNow) {
        feedback.textContent = pinyin ? "Верно · " + pinyin + "." : "Верно. " + hint;
      } else {
        feedback.textContent = selected ? "Попробуй ещё раз. " + hint : "Выбери вариант.";
      }
    }
    const result = form.querySelector(".result");
    const unanswered = items.length - answered;
    result.textContent = "Верно: " + score + " из " + items.length + "." +
      (unanswered ? " Без ответа: " + unanswered + "." : "");
  });
}

renderQuiz("reading", reading.map(([word, pinyin, hint, options, correct]) =>
  [word, options, correct, hint, pinyin]
));
renderQuiz("dialogue", dialogue);
renderQuiz("compare", compare);
document.getElementById("print").addEventListener("click", () => window.print());
