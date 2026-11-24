const checks = document.querySelector('#platform-checks');
const media = 'lessons/media/platform-change/studio/';
const key = 'lera-platform-homework-2026-11-25';
const tasks = [
  {title:'Объявление 1', clip:'pa1', text:'请注意，去上海的 G18 次列车改到三号站台。请拿好车票，去三号站台等车。',
    prompt:'Сверь поезд, город и новую платформу.',
    choices:[['G18','上海','8'],['D52','天津','3'],['G18','上海','3']], answer:2,
    tip:'Послушай часть после 改到. Номер поезда и город тоже должны совпасть.',
    solved:'Верно. G18 до Шанхая перенесли на третью платформу.'},
  {title:'Объявление 2', clip:'pa2', text:'请注意，去天津的 D52 次列车改到五号站台。请拿好车票。',
    prompt:'Какая строка передаёт информацию о второй смене платформы?',
    choices:[['D52','天津','5'],['G18','上海','5'],['D52','天津','3']], answer:0,
    tip:'Сначала найди нужный рейс, потом переслушай номер платформы.',
    solved:'Верно. D52 до Тяньцзиня отправляется с пятой платформы.'},
  {title:'Ты слушала, но не разобрала объявление', choices:['我没听广播。','我听了广播，可是没听懂。','我听懂广播了。'],answer:1,
    tip:'Действие уже было. Нужно показать, что результат не получился.',
    solved:'听了 сообщает о действии, 没听懂 — о том, что объявление осталось непонятным.'},
  {title:'Сообщение на табло ещё не дочитано', choices:['我还没看完消息。','我已经看完消息了。','我现在看不了屏幕。'],answer:0,
    tip:'Здесь важно «ещё не закончила». Возможность посмотреть табло есть.',
    solved:'还没看完 означает «ещё не дочитала». 看不了 говорит о невозможности посмотреть.'},
  {title:'Предложи ждать поезд на пятой платформе', choices:['我们去五号站台买票吧。','我们去三号站台等车吧。','我们去五号站台等车吧。'],answer:2,
    tip:'Проверь и номер платформы, и цель: нужно ждать поезд.',
    solved:'去五号站台 — куда идём, 等车 — зачем.'},
];
let state={completed:[], lines:{}};
try {
  const saved=JSON.parse(localStorage.getItem(key));
  if (saved && Array.isArray(saved.completed) && saved.lines && typeof saved.lines==='object') state=saved;
} catch {}

function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch { document.querySelector('#draft-note').textContent='Сохранение недоступно. Скопируй черновик перед закрытием страницы.'; }
}

function update() {
  const count=state.completed.length;
  checks.querySelector('#checks-progress').value=count;
  checks.querySelector('#checks-summary').textContent=count===tasks.length
    ? 'Табло проверено, фразы собраны. Перейди к сообщению попутчице.'
    : 'Проверено ' + count + ' из ' + tasks.length;
}

checks.innerHTML=`<p id="checks-summary" class="eyebrow" role="status"></p>
  <progress class="progress" id="checks-progress" max="${tasks.length}" value="0" aria-label="Проверка заданий"></progress>
  ${tasks.map((task,i) => `<section class="practice" data-task="${i}">
    <h3>${task.title}</h3>
    ${task.clip ? `<p>${task.prompt}</p>
      <audio controls preload="none" aria-label="${task.title}" src="${media}${task.clip}.mp3"></audio>
      <details class="hint"><summary>Текст объявления</summary><p lang="zh">${task.text}</p></details>` : ''}
    <div class="${task.clip ? 'board' : 'checks'}">
      ${task.clip ? '<p class="board-head"><span>Рейс</span><span>Город</span><span>Платформа</span></p>' : ''}
      ${task.choices.map((answer,j)=>`<button class="opt" type="button" data-answer="${j}">
        ${Array.isArray(answer)?`<span>${answer[0]}</span><span lang="zh">${answer[1]}</span><span>${answer[2]}</span>`:
          `<span lang="zh">${answer}</span>`}</button>`).join('')}
    </div><p class="status" role="status"></p>
  </section>`).join('')}`;

for(const block of checks.querySelectorAll('[data-task]')){
  const i=Number(block.dataset.task);
  const task=tasks[i];
  const status=block.querySelector('.status');
  const options=[...block.querySelectorAll('button')];
  function correct(){
    options.forEach(option=>{option.disabled=true;});
    options[task.answer].dataset.correct='';
    status.textContent=task.solved;
  }
  if(state.completed.includes(i)) correct();
  options.forEach((option,j)=>option.addEventListener('click',()=>{
    if(j===task.answer){
      state.completed.push(i);
      correct();
      save();
      update();
    }else {
      status.textContent=task.tip;
      option.removeAttribute('data-retry');
      void option.offsetWidth;
      option.dataset.retry='';
    }
  }));
  block.querySelector('audio')?.addEventListener('error',()=>{
    block.querySelector('details').open=true;
    status.textContent='Звук не загрузился. Текст объявления открыт.';
  });
}
for(const line of document.querySelectorAll('[data-line]')){
  line.value=state.lines[line.dataset.line]||'';
  line.addEventListener('input',()=>{state.lines[line.dataset.line]=line.value;save();});
}
document.addEventListener('play',event=>{
  if(event.target instanceof HTMLAudioElement){
    for(const audio of document.querySelectorAll('audio')) if(audio!==event.target) audio.pause();
  }
},true);
update();
