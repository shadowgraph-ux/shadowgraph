/* DARKROOM — local board tools. All user data is inserted as text or escaped. */
window.createDarkroom=function(A){
 const {esc:E,toast,close,profile,portal,current}=A;
 const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
 const btn=(id,label)=>`<button type="button" class="btn" id="dr-${id}">${label}</button>`;
 const prefs=()=>profile.prefs.archive8||{};
 const save=patch=>profile.save(p=>({archive8:{...p.archive8,...patch}}));
 const valid=p=>A.account()&&p===current()&&!A.busy();
 const time=t=>new Date(t).toLocaleString('ru-RU');
 const list=(values,fn)=>values.map(fn).join('');
 function panel(name,html,large=false){
   A.modal(`<div class="arc-bar"><div><small>DARKROOM   /   8.1</small><h2>${E(name)}</h2></div>${btn('close','Закрыть')}</div>${html}`);
   const el=$('#modalRoot .modal');el.classList.add('arc-panel','dr-panel');if(large)el.classList.add('dr-wide');
   $('#dr-close',el).onclick=close;return el;
 }
 function disposal(el,fn){
   const observer=new MutationObserver(()=>{if(!el.isConnected){observer.disconnect();fn()}});
   observer.observe($('#modalRoot'),{childList:true,subtree:true})
 }
 function home(){
   const bar=$('#homeRoot67 [data-arc=calendar]')?.parentElement;
   if(!bar||$('#dr-homechat',bar))return;
   bar.insertAdjacentHTML('beforeend',btn('homechat','Синапс')+btn('homeflow','Сценарии'));
   $('#dr-homechat').onclick=homeChat;$('#dr-homeflow').onclick=()=>flow(null);
 }
 let tabs=[],speech;
 const strip=document.createElement('nav');strip.id='dr-tabs';strip.setAttribute('aria-label','Открытые доски');
 $('#workspace').append(strip);
 const toolbar=$('#boardDock751 .toolbar');
 const choices=all('button',toolbar).filter(b=>b.id!=='moreTools'&&b.dataset.mode!=='select');
 function dock(){
   choices.forEach((b,i)=>b.classList.toggle('dr-hidden',(prefs().hiddenTools||[]).includes(i)));
   document.body.classList.toggle('dr-min',!!prefs().minimal);
 }
 function reset(){jobs.forEach(j=>j.stop=true);jobs.length=0;tabs=[];strip.replaceChildren();if(speech)speechSynthesis.cancel();document.body.classList.remove('dr-min');choices.forEach(b=>b.classList.remove('dr-hidden'))}
 function tab(p){
   if(!p||!A.account())return;
   dock();
   tabs=tabs.filter(id=>A.projects().some(b=>b.id===id&&!b.archived67));
   if(!tabs.includes(p.id))tabs.push(p.id);
   strip.innerHTML=btn('desk','Darkroom')+list(tabs,(id,i)=>`<span class="dr-tab"><button data-open="${i}" aria-pressed="${id===p.id}">${E(A.projects().find(b=>b.id===id)?.name||'Доска')}</button>${tabs.length>1?' <button data-x="'+i+'" aria-label="Закрыть вкладку">×</button>':''}</span>`)+btn('addtab','＋');
   $('#dr-desk').onclick=()=>desk(p);$('#dr-addtab').onclick=()=>{
     const projects=A.projects().filter(b=>!b.archived67&&!b._draft67);
     const el=panel('Открыть доску',list(projects,b=>`<button class="arc-item">${E(b.name)}</button>`)+btn('new','Создать проект'));
     all('.arc-item',el).forEach((b,i)=>b.onclick=()=>open(projects[i].id));
     $('#dr-new').onclick=()=>{close();portal.createDialog()}
   };
   function open(id){if(!valid(p))return;close();portal.openBoard(id)}
   all('[data-open]',strip).forEach(b=>b.onclick=()=>open(tabs[b.dataset.open]));
   all('[data-x]',strip).forEach(b=>b.onclick=()=>{if(!valid(p))return;const [id]=tabs.splice(+b.dataset.x,1);if(id===p.id)open(tabs.at(-1));else tab(p)});
 }
 const tools={room:['Evidence Room',room],atlas:['Карта событий',atlas],split:['Два документа',split],history:['Машина времени',history],bin:['Корзина',trash],pin:['Закреплённые',pins],analysis:['Проверка источников',analysis],flow:['Сценарии и задачи',flow],editor:['Конструктор PDF',editor],options:['Панель и вид',options]};
 function desk(p){
   const el=panel('Рабочее пространство',`<div class="dr-menu">${list(Object.keys(tools),k=>btn(k,tools[k][0]))}</div>`);
   for(const [k,[,fn]] of Object.entries(tools))$('#dr-'+k,el).onclick=()=>{if(valid(p))fn(p)};
 }
 const tool=document.createElement('button');tool.id='darkroom81';tool.className='tool';tool.textContent='Darkroom · инструменты';tool.onclick=()=>desk(current());A.tools.push(tool);
 function options(p){
   const el=panel('Панель и вид',`<label><input id="dr-min" type="checkbox" ${prefs().minimal?'checked':''}> Минимализм</label><p>Оставьте нужные инструменты в нижнем меню.</p>${list(choices,(b,i)=>`<label class="arc-row"><input data-k="${i}" type="checkbox" ${b.classList.contains('dr-hidden')?'':'checked'}>${E(b.title||b.ariaLabel||b.textContent||b.id)}</label>`)}${btn('apply','Применить')}`);
   $('#dr-apply').onclick=async()=>{await save({minimal:$('#dr-min').checked,hiddenTools:all('[data-k]:not(:checked)',el).map(n=>+n.dataset.k)});if(el.isConnected&&valid(p)){dock();close()}}
 }
 function cards(el,nodes){
   el.innerHTML=list(nodes,n=>`<button type="button" class="arc-item">${E(n.label)} <small>${E(n.detail||'')}</small></button>`)||'<p>Нет карточек.</p>';
   all('button',el).forEach((b,i)=>b.onclick=()=>{close();A.focus(nodes[i].id)})
 }
 function pins(p){
   const el=panel('Закреплённые карточки','<input class="input" type="search" placeholder="Поиск по доске"><div class="arc-results"></div>');
   const input=$('input',el),out=$('.arc-results',el);
   function draw(){
     const q=input.value.toLowerCase(),ns=p.nodes.filter(n=>String(n.label).toLowerCase().includes(q)).sort((a,b)=>Number(!!b.pin81)-Number(!!a.pin81)||Number(b.id===A.selected())-Number(a.id===A.selected())).slice(0,200);
     out.innerHTML=list(ns,n=>`<div class="arc-row"><button class="btn" aria-pressed="${!!n.pin81}">${n.pin81?'★ Снять':'☆ Закрепить'}</button><button class="arc-item">${E(n.label)}</button></div>`)||'Пусто';
     all('.arc-row',out).forEach((r,i)=>{
       const n=ns[i];r.firstChild.onclick=()=>{if(!valid(p))return;n.pin81=!n.pin81;A.save('Закрепление карточки');draw()};
       r.lastChild.onclick=()=>{close();A.focus(n.id)}
     })
   }
   input.oninput=draw;draw();
 }
 function history(p){
   const rows=p.history||[];
   if(!rows.length)return panel('Машина времени','<p>История появится после первого изменения.</p>');
   const el=panel('Машина времени',`<input type="range" min="0" max="${rows.length}" value="${rows.length}" aria-label="Версия"><p></p><div class="arc-results"></div>${btn('restore','Восстановить версию')}`);
   const slider=$('input',el);
   function draw(){
     const i=+slider.value,state=i===rows.length?p:rows[i].before;
     $('p',el).textContent=(i===rows.length?'Текущая версия':'До «'+rows[i].label+'» · '+time(rows[i].at))+' · Карточек '+state.nodes.length+' · Связей '+state.edges.length;
     $('.arc-results',el).innerHTML=list(state.nodes,n=>`<p>${E(n.label)} · ${E(n.detail||'')}</p>`);
     $('#dr-restore').disabled=state===p;
     $('#dr-restore').onclick=()=>{if(valid(p)&&confirm('Восстановить эту версию доски?')){close();A.restore(state,'Машина времени')}}
   }
   slider.oninput=draw;draw();
 }
 function trash(p){
   const removed=new Map();
   for(const row of p.history||[])for(const k of ['nodes','edges','files']){
      const seen=new Set(row.after[k].map(o=>o.id));
      for(const v of row.before[k])if(!seen.has(v.id)&&!p[k].some(o=>o.id===v.id))removed.set(k+v.id,{k,v,row});
   }
   const items=[...removed.values()].reverse();
   const el=panel('Корзина',`<p>Доступны удаления из истории этой доски. Для восстановления связей сначала верните их карточки.</p>${list(items,({v,row})=>`<button class="arc-item">↶ ${E(v.name||v.label||v.relation||'Связь')} · ${time(row.at)}</button>`)||'Корзина пуста.'}`);
   all('.arc-item',el).forEach((b,i)=>b.onclick=()=>{
     const {k,v}=items[i];if(!valid(p)||p[k].some(o=>o.id===v.id))return;
     if(k==='edges'&&![v.from,v.to].every(id=>p.nodes.some(n=>n.id===id)))return toast('Восстановите обе карточки');
     const file=k==='files'&&p.historyAssets?.find(f=>f.id===v.id);
     if(k==='files'&&!file)return toast('Оригинал файла недоступен');
     p[k].push(structuredClone({...file,...v}));A.save('Восстановление из корзины');trash(p)
   })
 }
 function split(p){
   const files=p.files.filter(f=>f.text||f.ocr?.pages?.length);
   if(files.length<2)return panel('Два документа','<p>Нужны два документа с извлечённым текстом на этой доске.</p>');
   const el=panel('Сравнение документов','<div class="dr-pair">'+list([0,1],i=>`<section><select class="input" aria-label="Документ ${i+1}">${list(files,f=>`<option>${E(f.name)}</option>`)}</select><pre></pre></section>`)+'</div><label><input type="checkbox"> Синхронная прокрутка</label>',true);
   const panes=all('pre',el);
   all('select',el).forEach((s,i)=>{
     s.selectedIndex=i;s.onchange=()=>{const f=files[s.selectedIndex];panes[i].textContent=f.text||f.ocr.pages.map(r=>r.text).join('\n')};s.onchange();
     panes[i].onscroll=()=>{if(!$('input',el).checked)return;const a=panes[i],b=panes[1-i],y=a.scrollTop/Math.max(1,a.scrollHeight-a.clientHeight)*(b.scrollHeight-b.clientHeight);if(Math.abs(y-b.scrollTop)>1)b.scrollTop=y};
   })
 }


 function room(p){
   const el=panel('Evidence Room',`<div class="dr-lens" tabindex="0" aria-label="Комната. Поворот мышью, движение WASD"><div class="dr-world"></div><aside class="dr-reader" hidden></aside></div>
     <div class="arc-strip">${btn('left','↶')}${btn('up','Вперёд')}${btn('down','Назад')}${btn('right','↷')}${btn('center','В центр')}${btn('batch','Следующие 48')}<input class="input" type="search" placeholder="Поиск по названию"><small></small></div>`,true);
   const screen=$('.dr-lens',el),world=$('.dr-world',el),input=$('input',el),reader=$('.dr-reader',el);
   let batch=0,x=0,z=0,angle=6,pitch=0,drag=null,moved=false;
   function view(){
     const f=Math.min(screen.clientWidth*.46,screen.clientHeight*.71,540);
     screen.style.perspective=f+'px';
     world.style.transform=`translateZ(${f}px) rotateX(${pitch}deg) rotateY(${angle}deg) translate3d(${-x}px,0,${-z}px)`;
   }
   function draw(){
     const filtered=p.nodes.filter(n=>String(n.label).toLowerCase().includes(input.value.toLowerCase()));
     if(batch>=filtered.length)batch=0;
     $('#dr-batch').hidden=filtered.length<=48;
     const nodes=filtered.slice(batch,batch+48),files=new Map(p.files.map(f=>[f.id,f]));
     $('.arc-strip small',el).textContent=(nodes.length?(batch+1)+'–'+(batch+nodes.length):'0')+' из '+filtered.length+' · тяните для поворота, WASD для движения';
     reader.hidden=true;world.innerHTML='<div class="dr-ground"></div><div class="dr-ground roof"></div>';
     for(let wall=0;wall<4;wall++){
       const panel=document.createElement('section');panel.className='dr-wall';
       panel.style.transform='rotateY('+(-90*wall)+'deg) translateZ(-800px)';
       panel.innerHTML=`<h3>SG / 0${wall+1}　 ${E(p.name)}</h3>`;
       const segment=nodes.slice(wall*12,wall*12+12);
       const pos=new Map(segment.map((n,i)=>[n.id,[245+i%4*370,206+Math.floor(i/4)*228]]));
       const ctx=document.createElement('canvas');ctx.width=1600;ctx.height=900;panel.append(ctx);
       const g=ctx.getContext('2d');g.strokeStyle='#d5d4ce';g.lineWidth=2;
       for(const edge of p.edges)if(pos.has(edge.from)&&pos.has(edge.to)){g.beginPath();g.moveTo(...pos.get(edge.from));g.lineTo(...pos.get(edge.to));g.stroke()}
       for(const [i,n] of segment.entries()){
         const [x,y]=pos.get(n.id),b=document.createElement('button');b.className='dr-clue';
         b.title=n.label;b.style.cssText=`left:${x-123}px;top:${y-85}px;transform:rotate(${(i%3-1)*3}deg) translateZ(6px)`;
         const src=files.get(n.fileId)?.data;
         if(/^data:image\/(jpeg|png|webp);base64,/i.test(src)){const img=new Image();img.src=src;b.append(img)}
         else{const span=document.createElement('span');span.textContent=n.detail||A.type?.(n.type)||n.type; b.append(span)}
         const h=document.createElement('strong');h.textContent=(n.pin81?'★ ':'')+n.label;b.append(h);
         b.onclick=()=>{
           if(moved||!valid(p))return;
           reader.innerHTML='<button class="btn" aria-label="Закрыть карточку">×</button><h3>'+E(n.label)+'</h3><p>'+E(n.detail||n.type)+'</p>'+btn('goto','На доску ↗');
           reader.hidden=false;reader.firstChild.onclick=()=>reader.hidden=true;
           $('#dr-goto',reader).onclick=()=>{if(valid(p)){close();A.focus(n.id)}}
         };panel.append(b);
       }
       world.append(panel)
     }
     view()
   }
   function move(v,side=0){const a=angle*Math.PI/180,cl=v=>Math.max(-620,Math.min(620,v));x=cl(x+Math.sin(a)*v+Math.cos(a)*side);z=cl(z-Math.cos(a)*v+Math.sin(a)*side);view()}
   const keys={w:()=>move(64),s:()=>move(-64),a:()=>move(0,-64),d:()=>move(0,64),ArrowRight:()=>{angle+=8;view()},ArrowLeft:()=>{angle-=8;view()}};
   screen.onkeydown=e=>{const run=keys[e.key]||keys[e.code.replace('Key','').toLowerCase()];if(run){e.preventDefault();e.stopPropagation();run()}};
   screen.onpointerdown=e=>{if(reader.contains(e.target))return;reader.hidden=true;moved=false;drag=[e.clientX,e.clientY,angle,pitch];screen.focus()};
   screen.onpointermove=e=>{if(!drag)return;const [px,py,a,b]=drag;if(Math.hypot(e.clientX-px,e.clientY-py)<4&&!moved)return;moved=true;screen.setPointerCapture(e.pointerId);angle=a+(px-e.clientX)*.18;pitch=Math.max(-48,Math.min(48,b+(e.clientY-py)*.12));view()};
   screen.onpointerup=screen.onpointercancel=()=>drag=null;
   screen.onwheel=e=>{e.preventDefault();move(-Math.sign(e.deltaY)*60)};
   $('#dr-up').onclick=()=>move(110);$('#dr-down').onclick=()=>move(-110);
   $('#dr-left').onclick=()=>{angle-=90;view()};$('#dr-right').onclick=()=>{angle+=90;view()};
   $('#dr-center').onclick=()=>{x=z=angle=pitch=0;view()};$('#dr-batch').onclick=()=>{batch+=48;x=z=pitch=angle=0;draw()};input.oninput=()=>{batch=0;x=z=pitch=angle=0;draw()};
   const obs=new ResizeObserver(view);obs.observe(screen);disposal(el,()=>obs.disconnect());draw();screen.focus()
 }
 function atlas(p){
   const places=p.nodes.filter(n=>A.geo.coordinates(n));
   const el=panel('Карта событий',`<p>${places.length} карточек с координатами. Подложка OpenFreeMap загружается по запросу. Сервис видит область просмотра.</p>
     <div class="arc-strip">${btn('map','Загрузить карту мира')}${btn('point','Добавить точку')}<input class="input" placeholder="Событие или год"></div><div id="dr-earth" hidden></div><div class="arc-results"></div>`,true);
   let map,lib,pins=[];const out=$('.arc-results',el),input=$('input',el);
   function draw(){
     pins.forEach(m=>m.remove());pins=[];out.replaceChildren();
     for(const n of places){
       const {lat,lon}=A.geo.coordinates(n),label=[n.date||n.event?.date,n.label].filter(Boolean).join(' · ');
       if(!label.toLowerCase().includes(input.value.toLowerCase()))continue;
       const b=document.createElement('button');b.className='arc-item';b.textContent=label+' · '+lat+', '+lon;
       if(map){
         const m=new lib.Marker({color:'#dedede'}).setLngLat([lon,lat]).setPopup(new lib.Popup().setText(label)).addTo(map);
         pins.push(m);b.onclick=()=>{map.flyTo({center:[lon,lat],zoom:11});if(!m.getPopup().isOpen())m.togglePopup()}
       }else b.onclick=()=>{close();A.focus(n.id)};
       out.append(b)
     }
   }
   $('#dr-point').onclick=()=>{close();A.geo.open()};
   $('#dr-map').onclick=async e=>{
     e.target.disabled=true;
     try{lib=await A.geo.load();if(!el.isConnected)return;
       const container=$('#dr-earth');container.hidden=false;
       map=new lib.Map({container,style:'https://tiles.openfreemap.org/styles/dark',center:[20,33],zoom:1.35});
       map.addControl(new lib.NavigationControl());map.once('error',()=>{if(el.isConnected)$('p',el).textContent='Ошибка загрузки карты. Список координат доступен ниже.'});draw()
     }catch{toast('Не удалось подключить карту');e.target.disabled=false}
   };
   disposal(el,()=>map?.remove());input.oninput=draw;draw()
 }


 function speak(entry,answer){
   if(!window.speechSynthesis||answer.welcome)return;
   const b=document.createElement('button');b.type='button';b.className='arc-note';b.textContent='Озвучить';
   b.onclick=()=>{
     if(speech){const same=speech.button===b;speech.button.textContent='Озвучить';speechSynthesis.cancel();speech=null;if(same)return}
     const msg=new SpeechSynthesisUtterance([answer.title,...answer.text,...(answer.table?.rows||[]).map(r=>r.join(', '))].join('. '));
     msg.button=b;msg.lang='ru-RU';speech=msg;b.textContent='Остановить';
     msg.onend=msg.onerror=()=>{if(speech===msg){speech=null;b.textContent='Озвучить'}};
     speechSynthesis.speak(msg)
   };entry.append(b)
 }
 function homeChat(){
   const el=panel('Синапс · общий чат','<p>В этом чате модель видит только переписку. Для первого запуска может понадобиться загрузка модели.</p><div class="arc-results" role="log"></div><form class="arc-strip"><input class="input" required maxlength="1200" placeholder="Напишите вопрос"><button class="btn primary">Отправить</button></form>');
   let history=[],abort;
   disposal(el,()=>{abort?.abort();if(speech&&el.contains(speech.button))speechSynthesis.cancel()});
   const log=$('[role=log]',el),input=$('input',el),button=$('form button',el);
   function bubble(text){const item=document.createElement('p');item.textContent=text;log.append(item);log.scrollTop=log.scrollHeight;return item}
   $('form',el).onsubmit=async e=>{
     e.preventDefault();const q=input.value.trim();if(!q||button.disabled)return;
     bubble(q).className='dr-question';input.value='';button.disabled=true;const item=bubble('Готовлю ответ…');
     abort=new AbortController();const timer=setTimeout(()=>abort.abort(),240000);
     try{
       const engine=window.ShadowSynapse;
       const direct=engine.quickReply(q);let text=direct?[direct.title,...direct.text].join('\n'):'';
       if(!text&&['localhost','127.0.0.1'].includes(location.hostname))try{text=await engine.generalReply(q,history,abort.signal,engine.isCodeQuestion(q))}catch{}
       if(!text&&!abort.signal.aborted)text=await A.chat.runBrowserModel('chat',{question:q,history,code:engine.isCodeQuestion(q)},abort.signal,{onStage:s=>item.textContent=s,onText:s=>item.textContent=s});
       if(!text)throw Error();
       item.textContent=text;speak(item,{title:'Синапс',text:[text]});history=[...history,{role:'user',content:q},{role:'assistant',content:text.slice(0,1200)}].slice(-8)
     }catch{item.textContent='Модель недоступна. Проверьте подключение и повторите вопрос.'}
     finally{clearTimeout(timer);button.disabled=false;log.scrollTop=log.scrollHeight;input.focus()}
   };input.focus()
 }
 function chronology(p){
   const rows=A.dates(p).map(v=>({stamp:v.stamp,text:v.ref+' · '+v.label}));
   for(const f of p.files)for(const [i,t] of String(f.text||'').split(/\r?\n/).entries()){
     const m=t.match(/\b(?:(\d{4})-(\d{2})-(\d{2})|(\d{1,2})[./](\d{1,2})[./](\d{4}))\b/);if(!m)continue;
     const date=[m[1]||m[6],m[2]||m[5],m[3]||m[4]].map(a=>a.padStart(2,'0')).join('-');
     if(Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date))rows.push({stamp:date,text:f.name+' · строка '+(i+1)+' · '+t.slice(0,260)})
   }
   return rows.sort((a,b)=>a.stamp.localeCompare(b.stamp)).map(v=>v.stamp+' — '+v.text)
 }
 function inspect(p){
   const index=new Map(),output=[];
   for(const f of p.files)for(const [i,line] of String(f.text||'').split(/\r?\n/).entries()){
     const m=line.match(/^\s*([^:=\t]{2,100}?)\s*[:=\t]\s*(.{1,260})$/);if(!m)continue;
     const key=m[1].toLowerCase().trim(),value=m[2].trim();
     if(!index.has(key))index.set(key,new Map());
     const map=index.get(key);if(!map.has(value))map.set(value,new Map());map.get(value).set(f.id,f.name+' · '+(i+1))
   }
   for(const [key,map] of index)if(map.size>1&&new Set([...map.values()].flatMap(r=>[...r.keys()])).size>1){
     output.push(key+' — '+[...map].map(([value,src])=>value+' ('+[...src.values()].join(', ')+')').join(' / '))
   }
   return output
 }
 function query(p,q){
   if(/^(?:покажи |построй |составь )?хронологи[яю]/i.test(q))return {title:'Хронология · даты в материалах',text:chronology(p).slice(0,60).concat('Даты из карточек и строк файлов. Назначение каждой даты нужно проверить.'),refs:[]};
   if(/^(?:проверь |найди )?(?:противоречия|расхождения)/i.test(q)){
     const lines=inspect(p);return {title:'Различающиеся значения · '+lines.length,text:['Сверены поля вида «название: значение» в текстах разных файлов. Проверьте, относятся ли они к одному объекту.',...lines.slice(0,30)],refs:[]}
   }
   if(/^(?:проверь )?гипотез[ау]\s*[: ]/i.test(q)){
     const term=q.replace(/^(?:проверь )?гипотез[ау][ :]+/i,'').trim().toLowerCase().replace(/\?$/,'');
     if(!term)return null;
     const m=term.split(/\s*(?:↔|->|—)\s*/);
     if(m.length===2&&m.every(Boolean)){
       const find=t=>p.nodes.filter(n=>String(n.label).toLowerCase()===t);
       const [a,b]=m.map(find);
       if(a.length!==1||b.length!==1)return {title:'Уточните две карточки',text:['Нужны два уникальных названия через знак ↔.'],refs:[]};
       const edges=p.edges.filter(e=>e.from===a[0].id&&e.to===b[0].id||e.to===a[0].id&&e.from===b[0].id);
       return {title:'Проверка прямой связи',text:edges.length?edges.map(e=>[e.label||e.relation||'Связь',e.reason||e.detail||'Нет основания',e.review||e.status||'Не проверено'].join(' · ')):['На доске прямая связь не записана. Это не опровергает гипотезу.'],refs:[...a,...b].map(({id,label})=>({id,label}))}
     }
     const matches=[];
     for(const f of p.files)String(f.text||'').split(/\r?\n/).forEach((line,i)=>{if(line.toLowerCase().includes(term))matches.push(f.name+' · '+(i+1)+' — '+line.slice(0,250))});
     return {title:'Упоминания в текстах · '+matches.length,text:['Совпадение фразы требует проверки по контексту.',...matches.slice(0,20)],refs:[]}
   }
   if(/диаграмм[ау].*(статус|проверк)/i.test(q)){
     const counts=new Map();for(const n of p.nodes){const s=n.review||n.status||'unreviewed';counts.set(s,(counts.get(s)||0)+1)}
     return {title:'Проверка карточек',text:['Всего — '+p.nodes.length],refs:[],chart8:[...counts].sort((a,b)=>b[1]-a[1])}
   }
 }
 function analysis(p){
   const el=panel('Проверка источников','<p>Выберите документы. Карточки доски учитываются в хронологии и проверке прямой связи.</p>'+list(p.files,f=>`<label class="arc-row"><input type="checkbox" checked>${E(f.name)}</label>`)+`<div class="arc-strip">${btn('time','Хронология')}${btn('check','Расхождения')}${btn('suggest','Предложить карточки')}</div><input class="input" placeholder="Фраза или Карточка А ↔ Карточка Б">${btn('test','Проверить гипотезу')}<div class="arc-results"></div>`);
   const out=$('.arc-results',el);
   function run(q){
     const result=query({...p,files:all('[type=checkbox]:not(.dr-accept)',el).flatMap((b,i)=>b.checked?[p.files[i]]:[])},q);
     out.innerHTML=result?'<h3>'+E(result.title)+'</h3>'+list(result.text,r=>'<p>'+E(r)+'</p>'):'Введите гипотезу';
   }
   $('#dr-suggest').onclick=()=>{
     const chosen=all('[type=checkbox]:not(.dr-accept)',el).flatMap((b,i)=>b.checked?[p.files[i]]:[]);
     const seen=new Set(p.nodes.map(n=>n.label));
     const proposed=[];
     for(const f of chosen){
       for(const [i,t] of String(f.text||'').split(/\r?\n/).entries()){
         const label=t.trim().slice(0,155);
         if(!label||seen.has(label))continue;
         const stamp=chronology({files:[{...f,text:t}],nodes:[]})[0]?.slice(0,10);
         if(!stamp)continue;
         seen.add(label);proposed.push({label,detail:f.name+' · строка '+(i+1)+'\n'+t.slice(0,1000),fileId:f.id,date:stamp});
         if(proposed.length>=60)break
       }
       if(proposed.length>=60)break
     }
     if(!proposed.length){out.textContent='Новых строк с полной датой нет.';return}
     out.innerHTML='<p>До 60 строк с датами. Проверьте каждую запись перед добавлением.</p>'+list(proposed,n=>'<label class="arc-row"><input type="checkbox" class="dr-accept">'+E(n.detail)+'</label>')+btn('addfacts','Добавить выбранные');
     $('#dr-addfacts').onclick=()=>{
       const pick=all('.dr-accept',out).flatMap((b,i)=>b.checked?[proposed[i]]:[]);
       if(!pick.length||!valid(p))return toast('Выберите записи');
       A.suggest(pick);close()
     }
   };
   $('#dr-time').onclick=()=>run('Хронология');$('#dr-check').onclick=()=>run('Расхождения');$('#dr-test').onclick=()=>run('Гипотеза: '+$('.input',el).value);run('Хронология')
 }


 // The same ordered list is used in the scenario builder and PDF editor.
 function order(box,names,keys,enabled){
   box.innerHTML=list([...new Set([...keys,...Object.keys(names)])].filter(k=>Object.hasOwn(names,k)),k=>`<div draggable="true" class="arc-row" data-step="${k}"><span>⠿</span><label><input type="checkbox" ${enabled.includes(k)?'checked':''}> ${E(names[k])}</label><button class="btn" aria-label="Поднять">↑</button><button class="btn" aria-label="Опустить">↓</button></div>`);
   let drag;
   for(const row of box.children){
     row.ondragstart=e=>{drag=row;e.dataTransfer.setData('text/plain',row.dataset.step)};
     row.ondragover=e=>e.preventDefault();row.ondragend=()=>drag=null;
     row.ondrop=e=>{e.preventDefault();if(drag&&drag!==row){if(e.clientY>row.getBoundingClientRect().top+row.offsetHeight/2)row.after(drag);else row.before(drag)}};
     const [a,b]=all('button',row);a.onclick=()=>row.previousElementSibling?.before(row);b.onclick=()=>row.nextElementSibling?.after(row)
   }
   return ()=>all('[data-step]',box).filter(r=>$('input',r).checked).map(r=>r.dataset.step)
 }
 const steps={groups:'Группировать по формату',dupes:'Найти похожие фотографии',audit:'Сверить поля документов',timeline:'Собрать хронологию',report:'Скачать PDF со сводкой'};
 const jobs=[];
 function flow(p){
   const el=panel('Сценарий обработки',`<p>Перетащите этапы в нужном порядке. Сценарий обрабатывает материалы всей доски. PDF включает результаты предыдущих этапов.</p><div id="dr-order"></div>
   <label><input type="checkbox" id="dr-auto" ${prefs().auto81?'checked':''}> Запускать сохранённый сценарий после импорта файлов</label>
   <div class="arc-strip">${btn('save','Сохранить')}${p?btn('run','Запустить')+btn('rename','Переименовать файлы'):''}${btn('tasks','Центр задач')}</div>`);
   const sequence=prefs().steps81||['groups','dupes','audit','timeline'];
   const read=order($('#dr-order'),steps,sequence,sequence);
   $('#dr-save').onclick=async()=>{await save({steps81:read(),auto81:$('#dr-auto').checked});if(el.isConnected)toast('Сценарий сохранён')};
   $('#dr-tasks').onclick=tasks;
   if(p){
     $('#dr-run').onclick=()=>{if(!valid(p)||!read().length)return toast('Выберите этапы');start(p,read());tasks()};
     $('#dr-rename').onclick=()=>rename(p)
   }
 }
 function rename(p){
   const el=panel('Переименование файлов','<input class="input" maxlength="70" value="Материал" aria-label="Префикс"><div class="arc-results"></div>'+btn('apply','Применить к файлам доски'));
   const input=$('input',el);
   function draw(){
     const prefix=input.value.trim().replace(/[\\/:*?"<>|]/g,'_');
     const names=p.files.map((f,i)=>prefix+'-'+String(i+1).padStart(3,'0')+(f.name.match(/\.[a-z0-9]{1,10}$/i)?.[0]||''));
     $('.arc-results',el).innerHTML=list(names,(n,i)=>'<p>'+E(p.files[i].name)+' → '+E(n)+'</p>');
     $('#dr-apply').disabled=!prefix||!names.length;
     $('#dr-apply').onclick=()=>{if(!valid(p)||names.length!==p.files.length)return;names.forEach((v,i)=>p.files[i].name=v);close();A.save('Пакетное переименование')}
   }
   input.oninput=draw;draw()
 }
 async function fingerprint(f){
   const src=f.data||f.content;if(!/^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(src))return;
   const img=new Image();img.src=src;await img.decode();
   const c=document.createElement('canvas');c.width=9;c.height=8;
   const ctx=c.getContext('2d');ctx.drawImage(img,0,0,9,8);
   const d=ctx.getImageData(0,0,9,8).data;
   const gray=k=>d[k*4]+2*d[k*4+1]+d[k*4+2];
   return Array.from({length:64},(_,i)=>{const a=i+Math.floor(i/8);return gray(a)>gray(a+1)})
 }
 function tasks(){
   const el=panel('Центр задач','<p>Обработка идёт в этой вкладке. При выходе из профиля журнал очищается.</p><div class="arc-results"></div>');
   function draw(){
     const out=$('.arc-results',el);
     if(!jobs.length){out.textContent='Задач пока нет';return}
     if(out.children.length!==jobs.length)out.innerHTML=list(jobs,()=>'<section><h3></h3><progress max="1"></progress><p></p><button class="btn">Остановить</button><pre></pre></section>');
     jobs.forEach((j,i)=>{
       const r=out.children[i];$('h3',r).textContent=j.name;$('progress',r).value=j.progress;$('p',r).textContent=j.state;
       const b=$('button',r);b.hidden=j.done;b.onclick=()=>j.stop=true;
       const text=j.lines.join('\n');if($('pre',r).textContent!==text)$('pre',r).textContent=text
     })
   }
   draw();const timer=setInterval(draw,180);disposal(el,()=>clearInterval(timer))
 }
 function after(p,n){if(n&&prefs().auto81&&prefs().steps81?.length)start(p,prefs().steps81)}
 async function start(p,sequence){
   if(jobs.some(j=>!j.done&&j.id===p.id))return toast('Эта доска уже обрабатывается');
   const user=A.account(),j={id:p.id,name:p.name,lines:[],state:'Подготовка',progress:0};
   jobs.unshift(j);if(jobs.length>15&&jobs.at(-1).done)jobs.pop();
   const verify=()=>{if(j.stop||user!==A.account()||!A.projects().includes(p))throw Error('Остановлено')};
   const yieldStep=async()=>{await new Promise(r=>setTimeout(r,45));verify()};
   try{
     const frozen=structuredClone({name:p.name,files:p.files,nodes:p.nodes,edges:p.edges});
     for(const [i,k] of sequence.entries()){
       j.state=steps[k];await yieldStep();
       const lines=[];
       if(k==='groups'){
         const groups=new Map();
         for(const f of frozen.files){const key=f.name.match(/\.[^.]+$/)?.[0].toLowerCase()||'Прочее';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(f.name)}
         for(const [key,files] of groups)lines.push(key+' · '+files.length+' — '+files.join(', '))
       }
       if(k==='dupes'){
         const seen=[];
         for(const [index,f] of frozen.files.entries()){
           let hash;try{hash=await fingerprint(f)}catch{lines.push('Не удалось прочитать '+f.name)}
           if(hash){
             const hit=seen.find(o=>o.hash.reduce((d,b,n)=>d+(b!==hash[n]),0)<=4);
             if(hit)lines.push('Сравните '+hit.f.name+' и '+f.name);
             seen.push({hash,f})
           }
           j.progress=(i+(index+1)/frozen.files.length)/sequence.length;
           if(hash||index%32===0)await yieldStep()
         }
       }
       if(k==='timeline')lines.push(...chronology(frozen).slice(0,300));
       if(k==='audit')lines.push(...inspect(frozen).slice(0,300));
       if(k==='report')await pdf(frozen,[['Результаты анализа',[A.review(frozen).draft,...j.lines]]],frozen.name,[],verify);
       j.lines.push(steps[k],...(lines.length?lines:[k==='report'?'PDF подготовлен':'Нет результатов']));j.progress=(i+1)/sequence.length
     }
     j.state='Завершено'
   }catch(e){j.state=e.message||'Ошибка'}finally{j.done=true;if(A.account()===user)toast(j.state+' · '+j.name)}
 }
 function editorButton(p){
   const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Конструктор PDF';b.id='dr-editor';b.onclick=()=>editor(p);
   $('#arc-preview').before(b)
 }
 function editor(p){
   const names={summary:'Сводка',facts:'Карточки',timeline:'Хронология',edges:'Связи',sources:'Источники'};
   const el=panel('Конструктор PDF',`<label>Заголовок<input class="input" id="dr-title" maxlength="90" value="${E(p.name)}"></label><p>Каждый блок начинается с новой страницы. Меняйте порядок и исключайте разделы.</p><div id="dr-pages"></div>
     <label>Скрыть текст во всём документе, по одному фрагменту на строку<textarea id="dr-mask" class="input" rows="3" placeholder="Например, фамилия или номер"></textarea></label>
     <p>Совпадения заменяются в тексте до создания PDF. Другие написания укажите отдельно. При маскировании все внешние ссылки отключены. Карта и фотографии в конструктор не включаются.</p>
     <div class="arc-strip">${btn('preview','Проверить текст')}${btn('export','Скачать PDF')}</div><pre></pre>`);
   const read=order($('#dr-pages'),names,[],Object.keys(names));
   function build(){
     const ids=new Map(p.nodes.map((n,i)=>[n.id,'N'+(i+1)]));
     const sections={
       summary:()=>[A.review(p).draft],timeline:()=>chronology(p),
       facts:()=>p.nodes.map(n=>[ids.get(n.id),n.label,n.detail].filter(Boolean).join(' · ')),
       edges:()=>p.edges.map((e,i)=>'R'+(i+1)+' · '+(ids.get(e.from)||'?')+' → '+(ids.get(e.to)||'?')+' · '+(e.label||e.relation||'')),
       sources:()=>[...p.files.map(f=>f.name),...new Set(p.nodes.flatMap(n=>[n.url,n.source,n.label,n.detail].flatMap(v=>String(v||'').match(/https?:\/\/[^\s<>"']+/ig)||[])))].map((s,i)=>'S'+(i+1)+' · '+s)
     };
     const blocks=read().map(k=>[names[k],sections[k]()]);
     const mask=$('#dr-mask').value.split('\n').map(s=>s.trim()).filter(Boolean).sort((a,b)=>b.length-a.length);
     const title=$('#dr-title').value||'Дело';
     $('pre',el).textContent=redact([title,...blocks.flatMap(([n,v])=>[n,...v])].join('\n'),mask);
     return {blocks,mask,title}
   }
   $('#dr-preview').onclick=build;
   $('#dr-export').onclick=async e=>{
     const {blocks,title,mask}=build();if(!blocks.length)return toast('Добавьте раздел');
     const b=e.currentTarget;b.disabled=true;
     try{await pdf(p,blocks,title,mask,()=>{if(!el.isConnected||!valid(p))throw Error()})}catch{if(el.isConnected)toast('Не удалось создать отчёт')}finally{b.disabled=false}
   }
 }
 function redact(value,mask){
   for(const term of mask)value=value.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'giu'),'[скрыто]');
   return value
 }
 async function pdf(p,blocks,title,mask,verify){
   const [PDF,font]=await A.pdf();verify();
   const doc=new PDF({unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});
   doc.addFileToVFS('Noto.ttf',font);doc.addFont('Noto.ttf','Noto','normal');doc.setFont('Noto');
   const text=(s,x,y,pt=11,color='#171717')=>{doc.setFontSize(pt);doc.setTextColor(color);doc.text(redact(String(s),mask),x,y)};
   doc.setFillColor('#111111');doc.rect(0,0,210,297,'F');text('SHADOWGRAPH    /    DARKROOM',18,28,12,'#eeeeee');
   doc.setDrawColor('#888888');doc.line(18,43,192,43);doc.line(18,245,192,245);
   doc.setFontSize(28);doc.splitTextToSize(redact(title,mask),172).forEach((s,i)=>text(s,18,104+14*i,28,'#ffffff'));
   text('МАТЕРИАЛЫ ДЕЛА    /    '+new Date().toLocaleDateString('ru-RU'),18,264,11,'#dddddd');
   let count=1,y;
   function page(name){doc.addPage();text('SG    /    '+String(++count).padStart(3,'0'),18,18,9);text(name,18,38,21);doc.line(18,45,192,45);y=60}
   for(const [name,rows] of blocks){
     page(name);
     for(const row of rows.length?rows:['Нет записей']){
       const url=!mask.length&&name==='Источники'&&row.match(/https?:\/\/\S+/i)?.[0];
       doc.setFontSize(11);
       for(const s of doc.splitTextToSize(redact(row,mask),171)){
         if(y>278)page(name);
         text(s,18,y,11,url?'#234b76':'#171717');if(url)doc.link(18,y-5,172,6,{url});y+=6
       }
       y+=4
     }
     await new Promise(r=>setTimeout(r,10));verify()
   }
   verify();A.download(doc.output('blob'),'SHADOWGRAPH-Darkroom.pdf')
 }
 return {home,tab,reset,speak,query,after,editorButton}
};
