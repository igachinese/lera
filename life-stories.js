/* Personal vocabulary only. No cross-student requests or shared content bank. */
(() => {
'use strict';
const shuffle=(items,random=Math.random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function choose(items, seen = [], random = Math.random) {
  const completed = new Set(seen);
  const fresh = shuffle(items.filter(item => !completed.has(item.id)), random);
  const previous = shuffle(items.filter(item => completed.has(item.id)), random);
  const round = [];
  const illustrations = new Set();

  for (const item of [...fresh, ...previous]) {
    if (illustrations.has(item.art)) continue;
    illustrations.add(item.art);
    round.push(item);
    if (round.length === 6) break;
  }
  return round;
}
function summary(rows){const correct=rows.filter(r=>r.correct).length,independent=rows.filter(r=>r.correct&&!r.hint).length;return {correct,total:rows.length,independent,percent:rows.length?Math.round(correct/rows.length*100):0};}
function validateArtwork(data) {
  const illustrations = data.artwork;
  if (!Array.isArray(illustrations) || illustrations.length < 6) {
    throw Error('Недостаточно иллюстраций');
  }
  const slots = new Set();
  for (const {title, sheet, cell, grid} of illustrations) {
    const slot = `${sheet}:${cell}`;
    if (!title || !/^(scenes|actions-[12]|action-details|life-more-[12]|school-day)\.webp$/.test(sheet)
      || grid !== (sheet === 'scenes.webp' ? 2 : 4)
      || !Number.isInteger(cell) || cell < 0 || cell >= grid ** 2 || slots.has(slot)) {
      throw Error('Некорректная иллюстрация');
    }
    slots.add(slot);
  }
  const uses = Array(illustrations.length).fill(0);
  for (const item of data.items) {
    if (!Number.isInteger(item.art) || !illustrations[item.art] || ++uses[item.art] > 4) {
      throw Error('Ситуации нужна другая иллюстрация');
    }
  }
  if (uses.includes(0)) throw Error('Иллюстрация не привязана к ситуации');
}
function validate(data,source,student){const words=new Set(source.topics.flatMap(t=>(t.words||t.w).map(w=>w[0])));if(data.student!==student||data.source!==`data/${student}.json`)throw Error('Неверный личный словарь');validateArtwork(data);const ids=new Set();for(const q of data.items){if(ids.has(q.id)||!words.has(q.target)||q.choices.length!==3||new Set(q.choices).size!==3||!q.choices.includes(q.target)||!q.choices.every(w=>words.has(w)))throw Error('Ситуация не соответствует личному словарю');ids.add(q.id);}return true;}
function applyRound(p,rows,time){p=p&&typeof p==='object'&&!Array.isArray(p)?p:{};p.words=p.words&&typeof p.words==='object'?p.words:{};p.rounds=Array.isArray(p.rounds)?p.rounds:[];p.days=Array.isArray(p.days)?p.days:[];p.writing=p.writing||{};const s=summary(rows);p.completedRounds=(Number(p.completedRounds)||p.rounds.length)+1;p.correct=(Number(p.correct)||0)+s.correct;p.attempts=(Number(p.attempts)||0)+s.total;const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date(time));if(!p.days.includes(date))p.days.push(date);for(const r of rows){const w=p.words[r.target]||{correct:0,wrong:0,weak:false,streak:0};if(r.correct){w.correct++;w.streak=r.hint?0:(w.streak||0)+1;if(w.streak>=2)w.weak=false;}else{w.wrong++;w.streak=0;w.weak=true;}p.words[r.target]=w;}p.rounds.push({kind:'life-context',mode:'Китайский в жизни',topic:'Ситуации из личного словаря',correct:s.correct,total:s.total,independent:s.independent,time});p.rounds=p.rounds.slice(-100);return p;}
if(typeof module!=='undefined'&&module.exports){module.exports={shuffle,choose,summary,validate,applyRound};return;}
const $=id=>document.getElementById(id),student=document.body.dataset.student,key=`${student}.life.v1`,practiceKey=`${student}.practice.v2`,escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s).replace(/<[^>]*>/g,'').replace(/✅/g,'').trim();let data,queue=[],rows=[],position=0,locked=false,hinted=false,history=[],storageOK=true,finished=false;
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')||fallback;}catch{storageOK=false;return fallback;}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{storageOK=false;return false;}}
function note(){$('storage-note').textContent=storageOK?'Результаты сохраняются в этом браузере и появляются в «Моих успехах». Это практика в игре; разговор на уроке проверим отдельно.':'Браузер не разрешает сохранять результаты. Можно играть, но после закрытия страницы они могут пропасть.';}
function coverArt(scene) {
  return `<div class="scene-art scene-${scene}" role="img" aria-label="${escape(data.scenes[scene])}"></div>`;
}

function situationArt(index) {
  const {title, sheet, cell, grid} = data.artwork[index];
  const step = 100 / (grid - 1);
  const x = (cell % grid) * step;
  const y = Math.floor(cell / grid) * step;
  return `<div class="scene-art" role="img" aria-label="${escape(title)}"
    style="background-image:url('assets/life-stories/${escape(sheet)}');background-size:${grid * 100}% ${grid * 100}%;background-position:${x}% ${y}%"></div>`;
}

function focusTitle(){const el=$('game').hidden?$('result-title'):$('question-title');el?.focus();}
function start(review){window.LearningSpeech?.stop();const seen=history.flatMap(r=>r.rows.map(q=>q.id));queue=review?.length?choose(data.items.filter(q=>review.includes(q.id))):choose(data.items,seen);position=0;rows=[];finished=false;$('intro').hidden=true;$('result').hidden=true;$('game').hidden=false;render();focusTitle();$('game').scrollIntoView({behavior:'auto',block:'start'});}
function dialogueMarkup(question) {
  const lines = [];
  if (question.opening) {
    lines.push(`<div lang="zh-CN">${escape(question.opening)}</div>`);
  }
  if (question.dialogue && !question.replies) {
    lines.push(`<div lang="zh-CN">${escape(question.dialogue).replace('___', '<span class="gap">…</span>')}</div>`);
  }
  if (question.dialoguePinyin) {
    lines.push(`<small lang="zh-Latn-pinyin" class="dialogue-pinyin">${escape(question.dialoguePinyin)}</small>`);
  }
  return lines.length ? `<div class="dialogue">${lines.join('')}</div>` : '';
}

function render(){locked=false;hinted=false;const q=queue[position];$('game').innerHTML=`<div class="round-top"><a href="life-stories.html">← В начало</a><span>Ситуация ${position+1} из ${queue.length}</span></div><progress value="${position}" max="${queue.length}" aria-label="Пройдено ситуаций"></progress><div class="play-grid">${situationArt(q.art)}<div class="question"><span class="eyebrow">${escape(data.artwork[q.art].title)}</span><h2 id="question-title" tabindex="-1">${q.dialogue?'Продолжи разговор':'Как поступишь?'}</h2><p class="context">${escape(q.prompt)}</p>${dialogueMarkup(q)}<p class="instruction">${q.replies?'Выбери реплику, которая подходит по смыслу.':q.dialogue?'Выбери слово для пропуска.':'Выбери подходящее слово или реплику.'}</p><div id="choices" class="choices">${shuffle(q.choices).map((w,i)=>`<button class="choice" data-answer="${escape(w)}"><span class="option-number">${i+1}</span><span lang="zh-CN">${escape(q.replies?.[w] ?? w)}</span></button>`).join('')}</div><button class="text-button" id="hint">Подсказка: пиньинь и перевод</button><div id="feedback" class="feedback" role="status" hidden></div><div class="actions"><button class="primary" id="next" hidden>${position+1===queue.length?'Мои результаты':'Следующая ситуация →'}</button></div></div></div>`;
$('hint').onclick=()=>{if(locked||hinted)return;hinted=true;$('hint').disabled=true;$('hint').textContent='Подсказка открыта · ответ учтём с помощью';document.querySelectorAll('[data-answer]').forEach(b=>{const w=b.dataset.answer;const small=document.createElement('small');small.textContent=clean(q.pinyin[w])+' · '+clean(q.meanings[w]);b.append(small);});};
document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(b.dataset.answer));$('next').onclick=()=>{if(!locked)return;window.LearningSpeech?.stop();position++;if(position===queue.length)finish();else{render();focusTitle();}};}
function answer(value){if(locked)return;locked=true;const q=queue[position],correct=value===q.target;rows.push({id:q.id,target:q.target,correct,hint:hinted});document.querySelectorAll('[data-answer]').forEach(b=>{b.disabled=true;if(b.dataset.answer===q.target)b.classList.add('right');else if(b.dataset.answer===value)b.classList.add('wrong');});$('hint').disabled=true;const fb=$('feedback');fb.hidden=false;fb.className='feedback '+(correct?'success':'retry');fb.innerHTML=`<b>${correct?'Получилось!':'Давай разберёмся'}</b><p><span lang="zh-CN">${escape(q.target)}</span> · ${escape(clean(q.pinyin[q.target]))} · ${escape(clean(q.meanings[q.target]))}</p><p>${escape(q.outcome)}</p>${q.dialogue?`<p class="model" lang="zh-CN">${escape(q.dialogue.replace('___',q.target))}</p>`:''}<button class="text-button" id="say">Послушать ${q.dialogue?'фразу':'ответ'}</button><small id="sound-message"></small>`;$('say').onclick=async()=>{const status=$('sound-message');const text=q.replies?.[q.target] ?? (q.dialogue?q.dialogue.replace('___',q.target):q.target);try{const result=await window.LearningSpeech.speak(text);status.textContent=result===false?'Озвучка недоступна. Можно прочитать ответ и продолжить.':'';}catch{status.textContent='Озвучка недоступна. Можно продолжить без звука.';}};$('next').hidden=false;}
function finish(){if(finished)return;finished=true;const time=Date.now(),s=summary(rows);history.push({time,rows});history=history.slice(-30);write(key,history);write(practiceKey,applyRound(read(practiceKey,{}),rows,time));$('game').hidden=true;$('result').hidden=false;const mistakes=rows.filter(r=>!r.correct||r.hint);$('result').innerHTML=`<span class="eyebrow">Истории, в которых ты участвовал${student==='askar'?'':'а'}</span><h2 id="result-title" tabindex="-1">Ещё один шаг к живому китайскому</h2><div class="score">${s.percent}%</div><p>${s.correct} из ${s.total} верно с первой попытки</p><p class="independent">${s.independent} из ${s.total} — самостоятельно, без подсказки</p><div class="result-list">${rows.map(r=>`<div><span lang="zh-CN">${escape(r.target)}</span><span>${r.correct?(r.hint?'Получилось с подсказкой':'Получилось самостоятельно'):'Повторим без спешки'}</span></div>`).join('')}</div><p>${mistakes.length?'Некоторые слова ещё потренируем — уже в знакомой ситуации.':'Все ситуации этого раунда получились самостоятельно. Попробуем новые!'}</p><div class="actions"><button class="primary" id="again">Ещё 6 ситуаций</button>${mistakes.length?'<button class="secondary" id="review">Повторить сложное</button>':''}<a class="secondary" href="trainer.html#progress">Мои успехи →</a></div>`;$('again').onclick=()=>start();if($('review'))$('review').onclick=()=>start(mistakes.map(r=>r.id));note();focusTitle();$('result').scrollIntoView({block:'start'});}
async function init(){try{const responses=await Promise.all([fetch('data/life-stories.json?v=6'),fetch(`data/${student}.json`)]);if(responses.some(r=>!r.ok))throw Error();const [bank,source]=await Promise.all(responses.map(r=>r.json()));validate(bank,source,student);data=bank;const raw=read(key,[]);history=Array.isArray(raw)?raw.filter(r=>Number.isFinite(r.time)&&Array.isArray(r.rows)&&r.rows.every(q=>typeof q.correct==='boolean'&&data.items.some(i=>i.id===q.id))):[];$('collection').innerHTML=data.scenes.map((s,i)=>`<div class="scene-card">${coverArt(i)}<span>${escape(s)}</span></div>`).join('');$('coverage').textContent=`${data.targets} из ${data.dictionarySize} слов · ${(100*data.targets/data.dictionarySize).toLocaleString('ru-RU',{maximumFractionDigits:1})}% твоего словаря`;$('start').disabled=false;$('start').textContent='Начать · 6 ситуаций →';$('start').onclick=()=>start();if(history.length){const last=summary(history.at(-1).rows);$('last-result').textContent=`В прошлый раз: ${last.correct} из ${last.total} верно · ${last.independent} без подсказки.`;}note();window.LearningSpeech?.bind({voiceSelect:$('voice-choice'),rateSelect:$('voice-speed'),status:$('voice-status'),testButton:$('voice-test'),testPhrase:data.items[0].target});}catch{$('coverage').textContent='Не удалось загрузить твои ситуации. Попробуй обновить страницу.';$('start').textContent='Обновить страницу';$('start').disabled=false;$('start').onclick=()=>location.reload();}}
init();
})();
