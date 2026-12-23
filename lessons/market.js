window.market = function(root,done){
 const products=[
 ['苹果','píngguǒ','Яблоко',3,'苹果一个三块钱。','Píngguǒ yí ge sān kuài qián.','<path d="M37 24Q4 8 10 43T37 68Q60 78 66 40Q67 14 37 24" fill="#ca5038"/><path d="M36 24Q36 12 30 7" stroke="#79442e" stroke-width="4"/><path d="M37 18Q41 1 61 6Q54 20 37 18" fill="#718a43"/><path d="M18 42Q17 33 23 31" fill="none" stroke="#ffc28e" stroke-width="4" stroke-linecap="round"/>'],
 ['茶','chá','Чай',5,'茶一杯五块钱。','Chá yì bēi wǔ kuài qián.','<circle cx="60" cy="43" r="11" fill="none" stroke="#438270" stroke-width="5"/><path d="M8 28Q10 70 35 67Q60 70 62 28Z" fill="#438270"/><ellipse cx="35" cy="28" rx="26" ry="7" stroke="#e8d7a4" stroke-width="4" fill="#b46b22"/><path d="M15 43Q34 52 55 43M29 17Q21 12 29 4M42 17Q34 12 42 4" stroke="#e1c994" stroke-width="3" fill="none"/>'],
 ['香蕉','xiāngjiāo','Банан',4,'香蕉一根四块钱。','Xiāngjiāo yì gēn sì kuài qián.','<path d="M6 52Q47 59 51 18L49 8L57 6L60 17Q79 43 50 62Q23 77 6 55Z" fill="#edb239"/><path d="M7 53Q54 55 56 18Q62 65 7 55" fill="#ffdb67"/><path d="M49 10L57 7M7 52L9 57" stroke="#895029" stroke-width="5"/>']
 ];
 const lines=[['你想买什么？','Nǐ xiǎng mǎi shénme?'],...products.map(p=>p.slice(4,6)),['一共十一块钱。','Yígòng shíyī kuài qián.'],['我想买两根香蕉。','Wǒ xiǎng mǎi liǎng gēn xiāngjiāo.'],['我给你十块钱。','Wǒ gěi nǐ shí kuài qián.']];
 const steps=[
 ['Ты покупатель','Какой глагол нужен тебе? Скажи «Хочу купить два яблока».'],
 ['Собери заказ','Добавь два яблока и стакан чая. Спроси, сколько всё стоит.'],
 ['У кассы','Послушай сумму. Назови её и выбери одну купюру, которой хватит для оплаты.'],
 ['Проверь сдачу','Ты даёшь 20 юаней. Сколько тебе должны вернуть?'],
 ['Теперь ты продавец','Какой глагол пропущен? Скажи «Я продаю фрукты».'],
 ['Что просит клиент?','Послушай заказ и собери его. Назови клиенту сумму по-китайски.'],
 ['Верни сдачу','Послушай, сколько дал клиент. Сколько нужно вернуть?'],
 ['Покупка готова','Поменяйтесь ролями ещё раз. Придумай свой заказ, уложись в 20 юаней и проверь сдачу вслух.']
 ];
 let s=0,cart=[0,0,0],line=0,heard=false;
 const btn=(a,t,c='',label='')=>`<button type="button" class="${c}" data-mk="${a}" ${label?'aria-label="'+label+'"':''}>${t}</button>`;
 const total=()=>cart.reduce((a,b,i)=>a+b*products[i][3],0);
 const coin=v=>btn('v'+v,v+' 元','mkcash');
 const hints=(zh,py,ru="")=>`<details><summary>Подсказка</summary><span lang="zh">${zh}</span><small>${py}</small>${ru}</details>`;
 const play=i=>{line=i;heard=true;window.speak(lines[i][0])};
 function render(){
 const seller=s>=4,shop=s===1||s===5, voice=[2,5,6].includes(s);
 const cards=products.map(([zh,py,name,cost,,,art],i)=>`<div class="mkitem ${cart[i]?'mkin':''}">
 ${btn('a'+i,`<svg viewBox="0 0 76 76" aria-hidden="true">${art}</svg><b lang="zh">${zh}</b><small>${name} · ${cost} 元</small>`,'mkadd','Добавить '+name)}
 <div class="mkqty">${btn('d'+i,'−','','Убрать '+name)}<strong>${cart[i]}</strong>${btn('a'+i,'+','','Добавить '+name)}</div>
 ${btn('p'+i,'▷ Цена','mksound','Послушать цену · '+name)}</div>`).join('');
 const task=shop?'<div class="mkgrid">'+cards+'</div>':
 s===0||s===4?`<div class="mksentence" lang="zh">${seller?'我 ___ 水果。':'我想 ___ 两个苹果。'}</div><div class="mkrow">${btn('v1','买','mkhan')+btn('v2','卖','mkhan')}</div>`:
 s===7?'<div class="mkticket"><b>两个苹果 ＋ 一杯茶</b><span>20 − 11 = 9 元</span><b>两根香蕉</b><span>10 − 8 = 2 元</span></div>':
 '<div class="mkrow">'+(s===2?[10,20,5]:s===3?[11,7,9]:[2,8,4]).map(coin).join('')+'</div>';
 root.innerHTML=`<section class="mk">
 <div class="mkart"><div class="mkcap">${seller?'Продавец · 卖家':'Покупатель · 买家'}　${s+1} / 8</div>
 <div class="mklisten" ${[4,7].includes(s)?'hidden':''}>${btn('l','▷ '+(seller?'Покупатель':'Продавец'),'mkplay')}
 ${hints(...lines[line],window.lineMeaning(line))}</div></div>
 <div class="mkpanel"><h2>${steps[s][0]}</h2><p>${steps[s][1]}</p>
 ${task}
 ${s===0?hints('买 mǎi · покупать','卖 mài · продавать'):s===4?hints('买 mǎi · покупать','卖 mài · продавать'):s===1?hints('一共多少钱？','Yígòng duōshao qián?','Сколько всего? 一共 — за всё вместе.'):s===5?hints('一共 ___ 块钱。','Yígòng ___ kuài qián.','Всего ___ юаней. Вставь сумму перед 块钱.'):''}
 <div class="mkfeedback" role="status"></div>
 ${shop||s===7?btn('next',s===7?'Продолжить путь →':seller?'Передать заказ →':'К оплате →','mknext'):''}
 </div></section>`;
 const section=root.querySelector('.mk'),msg=section.querySelector('.mkfeedback');
 section.onclick=e=>{
 const b=e.target.closest('[data-mk]');if(!b)return;
 const [action,...digits]=b.dataset.mk,n=Number(digits.join(''));
 const warn=t=>msg.textContent=t;
 if(action==='l'){play(s===2?4:s===5?5:s===6?6:line);return}
 if(action==='p'){window.speak(products[n][4]);warn(lines[n+1].join(" · ")+" · "+window.lineMeaning(n+1));return}
 if(action==='a'||action==='d'){
 if(action==='a'&&total()+products[n][3]>20)return warn('В кошельке всего 20 юаней. Убери лишнее.');
 cart[n]=Math.max(0,cart[n]+(action==='a'?1:-1));let item=b.closest('.mkitem');item.classList.toggle('mkin',!!cart[n]);item.querySelector('strong').textContent=cart[n];warn('');return
 }
 if(s===7)return done();
 if(voice&&!heard)return warn('Сначала послушай реплику или открой подсказку.');
 if(shop&&cart.join('')!==(seller?'002':'210'))return warn(seller?'Уточни товар и количество. Послушай ещё раз.':'Проверь, что в корзине только два яблока и один чай.');
 if(!shop&&n!==[1,0,20,9,2,0,2][s])return warn(['Ты хочешь получить товар. Попробуй другой глагол.','','Этой купюры не хватает. Выбери одну покрупнее.','Вычти стоимость покупки из 20.','Товар отдаёшь ты. Попробуй другой глагол.','','Вычти стоимость двух бананов из суммы клиента.'][s]);
 s++;if(s===4)cart=[0,0,0];heard=false;line=[0,0,4,4,5,5,6,6][s];
 render();if([1,2,5,6].includes(s))play(line)
 };
 section.querySelector('.mklisten details').ontoggle=e=>{if(e.target.open)heard=true};
 }
 render()
}


