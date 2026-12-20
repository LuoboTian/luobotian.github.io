// Isolated design review. Reuse the current diary, calendar, forms and milestones.
(() => {
const $ = id => document.getElementById(id);
const one = selector => document.querySelector(selector);
const paths = {
    play:'M7 4 20 12 7 20Z',stop:'M5 5h14v14H5z',
    home:'M3 10 12 3l9 7v10H15v-6H9v6H3z',
    grow:'M12 21v-8C4 13 3 9 3 5c6 0 9 3 9 8 0-7 4-10 10-10 0 6-3 10-10 10M6 21h12',
    me:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 21c1-9 17-9 18 0',
    edit:'M4 7h9m4 0h3M4 17h3m4 0h9M17 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    chart:'M4 20V10m7 10V4m7 16v-7',
    family:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20c0-8 14-8 14 0M16 5c4 1 4 6 0 7m2 3q4 1 4 5',
    chat:'M21 11c0 6-5 9-11 8l-6 2 1-5C-2 6 11-1 18 5q3 2 3 6M8 11h.1M12 11h.1M16 11h.1',
    mail:'M3 5h18v14H3zM3 6l9 7 9-7',
    back:'m15 5-7 7 7 7', plus:'M5 12h14M12 5v14',
    gear:one('#navSettings path').getAttribute('d')+' M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
};
const icon = key => `<svg class="line" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
const face = '<g fill="#553f35"><circle cx="20" cy="32" r="1.6"/><circle cx="30" cy="32" r="1.6"/></g><path d="M23 35q2 3 4 0" fill="none" stroke="#714e38" stroke-width="1.5" stroke-linecap="round"/>';
const art = {
    feed:'<g transform="rotate(32 26 25)" stroke="#538571" stroke-width="1.7"><path fill="#f7c596" d="M18 15q0-6 5-6V6a3 3 0 0 1 6 0v3q5 0 5 6z"/><rect x="15" y="17" width="22" height="30" rx="7" fill="#fffdf3"/><rect x="13" y="14" width="26" height="7" rx="3" fill="#98c6ab"/><path d="M16 30q5-3 10 0t10 0v10q0 6-6 6h-8q-6 0-6-6" fill="#f8daa0" stroke="none"/><path d="M31 26h5m-4 5h4m-5 5h5"/></g>',
    sleep:'<path d="M29 5a19 19 0 1 0 17 26Q21 36 29 5" fill="#f8d18c" stroke="#a48053" stroke-width="1.4"/><path d="M39 5l2 6 5 2-5 2-2 6-2-6-5-2 5-2" fill="#9baad9"/><path d="M10 45C-1 44 1 32 9 32c4-12 19-10 21 0 11-2 13 13 4 13z" fill="#fffeff" stroke="#8493b2" stroke-width="1.6"/><path d="M11 36q2 3 5 0m7 0q2 3 5 0" fill="none" stroke="#676f92" stroke-width="1.6"/>',
    stool:'<path d="M11 44C1 44 0 32 9 29Q5 22 14 19C12 12 26 17 21 6q16 2 15 13 10 2 6 10c10 5 6 15-2 15z" stroke="#986741" stroke-width="1.7" fill="#dca377"/><path d="M10 29q3-2 8-2m-4-8h7" stroke="#ad714d" fill="none" stroke-width="1.7"/>'+face,
    tummy:'<path d="M8 31Q3 11 22 10q-2-4-6-5 7-2 11 5 18 0 16 20l6-1q-1 16-23 16Q6 45 3 35z" fill="#f7ce73" stroke="#b58033" stroke-width="1.6"/><path d="M13 29q-1 10 11 8l-3-5m-8-10h.2m12 0h.2" fill="none" stroke="#805a33" stroke-linecap="round" stroke-width="3"/><path d="m16 25 4 4 4-4z" fill="#d27938"/>',
    pee:'<path d="M25 4C24 12 8 23 8 31a17 15 0 1 0 34 0C42 23 26 12 25 4Z" fill="#99cee0" stroke="#6595ae" stroke-width="2"/>'+face,
    bottle:'<path d="M18 5h16v9l6 8v23H12V22l6-8z" fill="white" stroke="#a98164" stroke-width="2"/><path d="M13 26h26v18H13zM18 5h16v9H18z" fill="#ebbe92"/>'+face,
    baby:'<circle cx="26" cy="26" r="26" fill="#f4dbba"/><path d="M6 32Q6 12 26 12T46 32Q46 47 26 47T6 32" fill="#fff6e7"/><path d="M17 16q14-12 14 0c0 8-11 4-6-1" fill="none" stroke="#91623e" stroke-width="2"/>'+face,
    mother:'<circle cx="26" cy="26" r="26" fill="#dbe8d9"/><path d="M5 47Q0 6 26 6t20 41" fill="#664637"/><circle cx="26" cy="55" r="15" fill="#e49b72"/><path d="M11 27q10-1 16-13 3 9 14 11Q42 43 26 43T11 27" fill="#ffe4ca"/>'+face
};
const picture = k => `<svg class="art" viewBox="0 0 52 52" aria-hidden="true">${art[k]}</svg>`;
const label = {feed:'母乳亲喂', sleep:'睡觉', stool:'大便', tummy:'练习趴', pee:'小便', bottle:'配方奶', expressed:'母乳瓶喂'};
let cards = Object.keys(label).slice(0,4);
const dayAt = offset => { const d = now(); d.setDate(d.getDate()+offset); return dateKey(d); };
const ago = minutes => new Date(Date.now()-minutes*60000).toISOString();
profile = {growthPlan:birthdayPlan.defaults(),name:'小沅', birthDate:dayAt(-40), gender:'女'};
updateBabyIdentity();
renderAvatar('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(picture('baby').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')));
$('previewVersion').textContent=one('.version').textContent;
let currentChild=0,twins=false,viewChild='all';
const children=[];
let sampleDiary,scene='single';
const childKey=key=>scene==='siblings'?'siblings-'+(profile.previewId||currentChild)+'-'+key:profile.previewId?profile.previewId+'-'+key:currentChild?'twin-'+key:key;
const preferenceKey=key=>storage+(['layout','lastMl','lastExpressedMl'].includes(key)?childKey(key):key);
$('sceneMenu').textContent='演示 ⌄';
const samples = [
    ['feed',136,14],['sleep',118,70],['stool',192],['tummy',38,5],['pee',23],
    ['feed',319,18],['sleep',285,82],['tummy',364,7],['stool',425],['feed',487,13],
    ['sleep',450,80],['bottle',645,12],['sleep',619,110],['feed',831,16],['sleep',798,130],
    ['stool',933],['sleep',1089,131],['feed',1120,16],['sleep',1350,195]
];
records = samples.map(([key,age,minutes],i)=>{
    const r = {id:'sample-'+i,at:ago(age),type:key,minutes};
    if (key==='feed') Object.assign(r,{method:'母乳',milk:'母乳',side:i%2?'右侧':'左侧',endedAt:ago(age-minutes)});
    if (key==='bottle') Object.assign(r,{type:'feed',method:'奶瓶',milk:'配方奶',amount:90,endedAt:ago(age-minutes)});
    if (['pee','stool'].includes(key)) Object.assign(r,{type:'diaper',detail:label[key]});
    return r;
});
for(let day=1;day<=29;day++) {
    for(let n=0;n<[7,6,8,7,8,6][(day-1)%6];n++){
        const at = new Date(dayAt(-day)+'T02:00');
        at.setHours(2+n*3);
        if(at>=new Date(ago(1360))) continue;
        records.push({id:'prev-'+day+'-'+n,type:'feed',method:'母乳',side:n%2?'左侧':'右侧',at:at.toISOString(),endedAt:new Date(+at+840000).toISOString()});
    }
}
// Additional fictional samples for the range picker. Leave occasional gaps.
for(let day=2;day<=29;day++){
    if(day%9===0)continue;
    const add=(clock,type,data)=>records.push({id:'demo-'+day+'-'+clock,at:new Date(dayAt(-day)+'T'+clock).toISOString(),type,...data});
    for(const hour of [0,3,6,9,12,15,18,21]){
        add(String(hour).padStart(2,'0')+':30','sleep',{minutes:80+(day*13+hour*7)%58});
    }
    add('08:00','diaper',{detail:'都有'});
    if(day%3)add('14:05','diaper',{detail:'大便'});
    if(day%2)add('20:20','diaper',{detail:'小便'});
    add('14:12','tummy',{minutes:4+day%6});
    const feed=records.find(r=>r.id==='prev-'+day+'-2');
    if(feed)Object.assign(feed,{method:'奶瓶',side:'',milk:'配方奶',amount:70+day%4*10});
}
function sheet(title,html){
    $('toast').classList.remove('show');
    $('formTitle').textContent=twins&&(['记录管理','首页布局','喂养方式','新增记录','数据趋势'].includes(title)||title.endsWith('详情'))?profile.name+' · '+title:title;
    $('formBody').innerHTML=html;
    watchEditor($('formBody'));
    $('backdrop').classList.add('show');
    one('.sheet').scrollTop=0;
}
function matches(k,r){
    if(k==='pee'||k==='stool') return r.type==='diaper' && [label[k],'都有'].includes(r.detail);
    if(isBottle(k))return r.type==='feed'&&feedKind(r)===k;
    if(k==='nursing')return r.type==='feed'&&r.method!=='奶瓶';
    return r.type===k;
}
const span = m => m>=60 ? Math.floor(m/60)+'小时'+(m%60?m%60+'分':'') : m+'分钟';
const duration = rows => Math.round(rows.reduce((s,r)=>s+r.duration,0)/60000);
const running = k => localStorage.getItem('little-days-active-'+k);
const timed = ['feed','sleep','tummy'];
let timeline = false;
one('.timer-tools').insertAdjacentHTML('afterend',`
    <div id="viewBar"><div class="switcher"><button id="quick">记录</button><button id="history">时间轴</button></div>
        <button id="settingsItems" aria-label="记录管理与首页布局">${icon('edit')}管理</button></div>
    <div id="live"></div>
    <div id="combinedCards"></div>
    <div id="dashboard">
        <section id="commonGroup"><div class="blockTitle"><button id="commonToggle" class="fold"></button></div>
            <div id="tiles"></div></section>
        <section id="careGroup"><div class="blockTitle"><button class="fold" id="careToggle"></button></div><div id="dailyItems"></div></section>
        <section id="activityGroup"><div class="blockTitle"><button class="fold" id="activityToggle"></button><button id="toggleActivities"></button></div><div id="activities"></div></section>
        <section id="growthGroup"><div class="blockTitle" id="sizesTitle"><button id="growthToggle" class="fold"></button><button id="multiMeasure">${icon('plus')}一起测量</button></div>
        <div id="growthContent"><div id="homeGrowth" role="group" aria-label="生长测量"></div></div></section>
    </div>`);
$('statsTitle').insertAdjacentHTML('afterend',`<button id="week">${icon('chart')}数据趋势 ›</button>`);
$('settingsItems').onclick=()=>chooseOwner('管理哪位宝宝的首页？',manageRoutines);
$('combinedCards').onclick=pairClick;
$('quick').onclick=()=>switchView(false);
$('history').onclick=()=>switchView(true);
function switchView(value){
    timeline=value;
    $('recordsView').classList.toggle('inHistory',value);
    $('quick').setAttribute('aria-pressed',!value);
    $('history').setAttribute('aria-pressed',value);
    renderHistory();
}

let importedPreview=false;
const privatePrefs=previewStorage();
const storage='yuandian-compare-';
function remember(key,value){
    try{(importedPreview?privatePrefs:window.localStorage).setItem(preferenceKey(key),value);}catch{showToast('仅本次生效');}
}
function recall(key){
    try{return (importedPreview?privatePrefs:window.localStorage).getItem(preferenceKey(key));}catch{return null;}
}
applyTextSize(recall('textSize'));
$('textSize').onchange=e=>{
    applyTextSize(e.target.value);
    remember('textSize',e.target.value);
};
const systemNight=matchMedia('(prefers-color-scheme: dark)');
function setAppearance(){
    const dark=(recall('appearance')||'auto')==='auto'?systemNight.matches:recall('appearance')==='dark';
    document.documentElement.classList.toggle('night',dark);
    document.querySelector('meta[name=theme-color]').content=dark?'#161e20':'#f7f6f2';
    $('night').innerHTML=icon(dark?'sunrise':'moon');
    $('night').setAttribute('aria-label',dark?'切换日间模式':'切换夜间模式');
}
paths.moon='M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z';
paths.sunrise='M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1';
paths.checked='m5 12 5 5L20 6';
one('.baby').insertAdjacentHTML('beforeend','<button id="night"></button>');
$('night').onclick=()=>{
    remember('appearance',document.documentElement.classList.contains('night')?'light':'dark');
    setAppearance();
    $('appearance').value=recall('appearance');
};
systemNight.addEventListener('change',setAppearance);
setAppearance();
const feedKeys=['feed','expressed','bottle'];
const isBottle=k=>k==='expressed'||k==='bottle';
function feedKind(r){
    return r.method!=='奶瓶'?'feed':r.milk==='母乳'?'expressed':'bottle';
}
function feedingSummary(){
    const rows=timelineRows(records.filter(r=>r.type==='feed'&&dateKey(r.at)===selectedDate).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)));
    sheet('喂养合计',`<p class="hint">${shortDay(selectedDate)} · 共 ${rows.length} 次</p>
        ${feedKeys.map(k=>{
            const list=rows.filter(x=>feedKind(x.record)===k);
            const total=isBottle(k)?list.reduce((n,x)=>n+(x.record.amount||0),0)+' ml':span(duration(list));
            return `<button class="feedOption" data-total="${k}">${picture(theme(k).symbol)}<span><b>${label[k]}</b><small>${list.length} 次 · ${total}</small></span>›</button>`;
        }).join('')}
        <button class="routine-link" id="feedingTrend">查看喂养合计趋势 ›</button>`);
    document.querySelectorAll('[data-total]').forEach(b=>b.onclick=()=>{itemDetails(b.dataset.total);backTo(feedingSummary);});
    $('feedingTrend').onclick=()=>{trend.metric='feed';showTrends();backTo(feedingSummary);};
}
function chooseFeed(){
    const chosen=new Set(cards.filter(k=>feedKeys.includes(k)));
    sheet('喂养方式',`<p class="hint">选择首页显示的记录方式，可多选。喂养合计包含所有方式的记录。</p>
        ${feedKeys.map((k,i)=>`<button class="feedOption" data-feedmode="${k}" aria-pressed="${chosen.has(k)}">${picture(theme(k).symbol)}<span><b>${label[k]}</b><small>${['按左右侧计时','记录瓶喂母乳的毫升数','记录配方奶的毫升数'][i]}</small></span><i>${chosen.has(k)?'✓':'＋'}</i></button>`).join('')}
        <button class="save" id="saveFeeding">保存</button>`);
    document.querySelectorAll('[data-feedmode]').forEach(b=>b.onclick=()=>{
        const k=b.dataset.feedmode;
        if(chosen.has(k))chosen.delete(k);else chosen.add(k);
        b.setAttribute('aria-pressed',chosen.has(k));b.querySelector('i').textContent=chosen.has(k)?'✓':'＋';
    });
    backTo(manageRoutines);
    $('saveFeeding').onclick=()=>{
        cards=cards.filter(k=>!feedKeys.includes(k)||chosen.has(k));
        for(const k of feedKeys)if(chosen.has(k)&&!cards.includes(k)){
            const last=cards.findLastIndex(id=>feedKeys.includes(id));
            cards.splice(last+1,0,k);
        }
        saveSettings();renderHistory();manageRoutines();
    };
}
// Keep the original form controls as the source of truth for validation and saving.
function entryCard(k,previous,title=label[k]){
    const body=$('formBody');
    const form=body.querySelector('form')||body;
    watchEditor(body);
    const anchor=form.querySelector('.save');
    const group=document.createElement('div');
    group.className='entryFields';
    form.insertBefore(group,anchor);
    const clock=document.createElement('div');
    clock.className='entryClock';
    form.insertBefore(clock,anchor);
    for(const field of form.querySelectorAll(':scope > .amountPicker,:scope > .field,:scope > .sleep-total,:scope > label,:scope > .volume,:scope > .sizes')){
        const isTime=field.matches('.sleep-total')||field.querySelector('input[type=datetime-local],input[type=date]');
        (isTime?clock:group).append(field);
    }
    for(const input of clock.querySelectorAll('input[type=datetime-local]'))inlineTime(input);
    const volume=$('ml')||$('amount');
    if(volume)bindVolume(volume);
    if($('feedEnd')){
        const elapsed=document.createElement('div');
        elapsed.className='entryDuration';
        clock.append(elapsed);
        function update(){
            const mins=($('feedEnd').valueAsNumber-$('eventTime').valueAsNumber)/60000;
            elapsed.textContent=mins>0?'持续时长　'+span(mins):'';
        }
        clock.addEventListener('input',update);
        update();
    }
    if($('feedSide')){
        const side=$('feedSide');
        side.hidden=true;
        const buttons=document.createElement('div');
        buttons.className='chips';
        side.after(buttons);
        for(const option of side.options){
            const b=document.createElement('button');
            b.className='chip';b.type='button';b.textContent=option.textContent;
            b.onclick=()=>{
                side.value=option.value;
                [...buttons.children].forEach(el=>el.setAttribute('aria-pressed',el===b));
            };
            buttons.append(b);
            if(side.value===option.value)b.setAttribute('aria-pressed','true');
        }
    }
    function heading(){
        let name=title;
        if($('feedSide')){
            name=selected('method');
            k=feedKeys.find(key=>label[key]===name);
        }else if(body.querySelector('[data-group=detail]')){
            name=selected('detail');
            k=name==='小便'?'pee':'stool';
            if(!label[k]||name!==label[k])name='尿布';
        }
        const style=theme(k);
        group.style.cssText=style.css;
        const badge=document.createElement('span');
        badge.style.cssText=style.css;
        badge.innerHTML=art[style.symbol]?picture(style.symbol):icon(paths[k]?k:'edit');
        $('formTitle').replaceChildren(badge,name);
    }
    heading();
    if(twins)entryOwner(k,previous);
    group.addEventListener('methodchange',heading);
    group.addEventListener('click',e=>{if(e.target.matches('[data-group=detail]'))heading();});
    if(!$('multiForm')){
        anchor.insertAdjacentHTML('beforebegin','<details class="entryNote"><summary>添加备注</summary><textarea rows="2" id="entryNote" aria-label="备注" placeholder="写点备注…"></textarea></details>');
        const note=$('entryNote');
        note.value=previous?.note||'';
        note.parentElement.open=!!note.value;
        const updateLabel=()=>note.previousElementSibling.textContent=note.parentElement.open?'备注':note.value?'查看备注':'添加备注';
        note.parentElement.ontoggle=updateLabel;
        updateLabel();
    }
    const actions=document.createElement('div');
    actions.className='editActions';
    anchor.before(actions);actions.append(anchor);
    const deletion=form.querySelector('.delete-record,#deleteRoutineLog,#removeMeasure');
    if(deletion)actions.append(deletion);
    anchor.textContent=previous?'保存修改':anchor.textContent.startsWith('结束')?'结束并保存':'保存记录';
}
function inlineTime(input){
    const field=input.parentElement;
    const label=field.querySelector('label');
    const trigger=document.createElement('button');
    trigger.type='button';trigger.className='entryTime';
    trigger.id=input.id+'Button';
    label.htmlFor=trigger.id;
    label.textContent=label.textContent.replace('（可选）','');
    trigger.disabled=input.disabled;
    trigger.setAttribute('aria-expanded','false');
    input.after(trigger);
    input.hidden=true;
    input.oninvalid=e=>{
        e.preventDefault();showToast(input.validationMessage||'请检查记录时间');trigger.focus();
    };
    const refresh=()=>{
        const [day,time]=input.value.split('T');
        trigger.textContent=day?shortDay(day)+'  '+time:'选填';
    };
    refresh();
    input.addEventListener('input',refresh);
    const close=()=>{
        $('entryWheels')?.remove();
        one('.entryTime[aria-expanded=true]')?.setAttribute('aria-expanded','false');
    };
    trigger.onclick=()=>{
        const opened=trigger.getAttribute('aria-expanded')==='true';
        close();
        if(opened)return;
        trigger.setAttribute('aria-expanded','true');
        const panel=document.createElement('div');
        panel.id='entryWheels';
        panel.innerHTML='<div class="wheelTrack"></div><div class="wheelActions"><button type="button">现在</button><button type="button">完成</button></div>';
        field.after(panel);
        const actions=panel.lastChild;
        const commit=value=>{
            input.value=value;
            input.dispatchEvent(new Event('input',{bubbles:true}));
        };
        actions.firstChild.onclick=()=>{commit(localMinute(now()));close();};

        if(input.id==='feedEnd'){
            const clear=document.createElement('button');
            clear.type='button';clear.textContent='清除';
            clear.onclick=()=>{commit('');close();};
            actions.prepend(clear);
        }
        const base=input.value||$('eventTime')?.value||localMinute(now());
        const parts=base.split(/[T:]/);
        const oldest=[profile.birthDate,parts[0],dayAt(-90)].filter(Boolean).sort()[0];
        const days=Math.round((Date.parse(dayAt(0))-Date.parse(oldest))/86400000);
        const dates=Array.from({length:days+1},(_,i)=>dayAt(i-days));
        const range=n=>Array.from({length:n},(_,i)=>String(i).padStart(2,'0'));
        function write(){commit(parts[0]+'T'+parts[1]+':'+parts[2]);}
        [dates,range(24),range(60)].forEach((items,i)=>{
            const wheel=document.createElement('div');
            wheel.className='timeWheel';
            wheel.tabIndex=0;
            wheel.setAttribute('role','spinbutton');
            wheel.setAttribute('aria-label',['日期','小时','分钟'][i]);
            wheel.setAttribute('aria-valuemin',0);
            wheel.setAttribute('aria-valuemax',items.length-1);
            const names=items.map(v=>i?v:shortDay(v));
            wheel.innerHTML=names.map(v=>'<div>'+v+'</div>').join('');
            panel.firstChild.append(wheel);
            let index=Math.max(0,items.indexOf(parts[i]));
            const size=wheel.firstChild.offsetHeight;
            function mark(next){
                wheel.children[index].classList.remove('current');
                index=next;
                wheel.children[index].classList.add('current');
                wheel.setAttribute('aria-valuenow',index);
                wheel.setAttribute('aria-valuetext',names[index]);
            }
            mark(index);
            wheel.scrollTop=index*size;
            wheel.onscroll=()=>{
                if(!wheel.isConnected)return;
                const next=Math.max(0,Math.min(items.length-1,Math.round(wheel.scrollTop/size)));
                if(next===index)return;
                mark(next);parts[i]=items[index];write();
            };
            wheel.onclick=e=>{
                if(e.target.parentElement===wheel)wheel.scrollTop=e.target.offsetTop-wheel.firstChild.offsetTop;
            };
            wheel.onkeydown=e=>{
                if(['ArrowUp','ArrowDown'].includes(e.key)){
                    e.preventDefault();wheel.scrollTop+=e.key==='ArrowUp'?-size:size;
                }
            };
        });
        actions.lastChild.onclick=()=>{write();close();trigger.focus();};
        panel.scrollIntoView({block:'nearest'});
    };
}
window.entryCard=entryCard;
function volumePicker(id){
    return `<div class="volume">
        <button type="button" data-step="-10" aria-label="减少10毫升">−</button>
        <label><input id="${id}" aria-label="奶量（毫升）" type="number" ${id==='ml'?'min="1" required inputmode="numeric"':'min="0" step="any" placeholder="选填" inputmode="decimal"'}> ml</label>
        <button type="button" data-step="10" aria-label="增加10毫升">＋</button></div>
        <div class="sizes">${[60,90,120,150].map(n=>`<button type="button" data-ml="${n}">${n} ml</button>`).join('')}</div>`;
}
window.volumePicker=volumePicker;
function bindVolume(ml){
    const highlight=()=>document.querySelectorAll('[data-ml]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ml===ml.value));
    ml.oninput=highlight;highlight();
    document.querySelectorAll('[data-step],[data-ml]').forEach(b=>b.onclick=()=>{
        ml.value=b.dataset.ml||Math.max(1,Number(ml.value)+Number(b.dataset.step));highlight();
    });
}
function quickBottle(k){
    const memory=k==='expressed'?'lastExpressedMl':'lastMl';
    const last=Number(recall(memory))||records.filter(r=>matches(k,r)&&r.amount).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0]?.amount||90;
    sheet('记录'+label[k],`<form id="bottleForm">${volumePicker('ml')}        <p class="hint">上次使用 ${last} ml · 可直接输入奶量</p>
        ${timeField(entryDate(),'bottleTime','喂养时间')}<button class="save">确认记录</button></form>`);
    $('ml').value=last;
    entryCard(k);
    const ml=$('ml'),time=$('bottleTime');
    time.max=localMinute(now());time.required=true;
    $('bottleForm').onsubmit=e=>{
        e.preventDefault();
        const at=new Date(time.value).toISOString();
        records.push({id:crypto.randomUUID(),type:'feed',method:'奶瓶',milk:k==='expressed'?'母乳':'配方奶',amount:Number(ml.value),note:entryNote(),at});
        remember(memory,ml.value);closeSheet();persist();selectDate(dateKey(at));showToast('已记录'+label[k]+' '+ml.value+' ml');window.previewSaved(records.at(-1));
    };
}
function checkDaily(item){
    const entry={id:crypto.randomUUID(),type:'routine',routineId:item.id,detail:item.name,symbol:theme(item.id).symbol,daily:true,at:now().toISOString()};
    records.push(entry);persist();
    showToast(item.name+' · '+hm(entry.at)+' 已完成');
    $('toast').insertAdjacentHTML('beforeend','<button id="undoDaily">撤销</button>');
    $('undoDaily').onclick=()=>{records=records.filter(r=>r!==entry);persist();showToast('已撤销');};
}
const sectionNames={common:'常用记录',care:'每日护理',activity:'日常活动',growth:'生长测量'};
const sectionBodies={common:'tiles',care:'dailyItems',activity:'activities',growth:'growthContent'};
const defaultOrder=Object.keys(sectionNames);
let order=[...defaultOrder],folded=new Set(['activity','growth']);
try{
    const saved=JSON.parse(recall('layout'));
    if(saved){
        order=[...new Set([...saved.order,...defaultOrder])].filter(k=>defaultOrder.includes(k));
        folded=new Set(saved.folded.filter(k=>defaultOrder.includes(k)));
    }
}catch{}
function saveLayout(){
    remember('layout',JSON.stringify({order,folded:[...folded]}));
}
function arrangeHome(){
    for(const k of order)$('dashboard').append($(k+'Group'));
}
function foldGroup(k,on){
    if(on)folded.add(k);else folded.delete(k);
    saveLayout();
}
function drawHeaders(){
    const daily=cards.filter(k=>routines.get(k)?.daily);
    const n=daily.filter(k=>routineEntries(routines.get(k)).length).length;
    const last=cards.filter(k=>frequency(routines.get(k))==='rare').map(k=>activityRows(k)[0]).filter(Boolean).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
    const latest=metrics.map(m=>measurements(m,selectedDate).at(-1)).filter(Boolean).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
    const summary={
        common:$('tiles').querySelectorAll('.record-row').length+' 项',
        care:n===daily.length?'全部完成':n+' / '+daily.length,
        activity:last?last.detail+' · '+relativeTime(last,selectedDate):'暂无记录',
        growth:latest?'最近测量 · '+relativeTime(latest,selectedDate):'暂无测量'
    };
    $('growthGroup').hidden=$('homeGrowth').hidden;
    for(const k of order){
        const button=$(k+'Toggle'),closed=folded.has(k);
        $(sectionBodies[k]).hidden=closed;
        button.setAttribute('aria-expanded',!closed);
        button.setAttribute('aria-controls',sectionBodies[k]);
        button.innerHTML=`<b>${sectionNames[k]}</b>${k==='care'||closed?'<small>'+escapeHtml(summary[k])+'</small>':''}
            ${k==='care'&&daily.length?'<span class="meter"><i style="width:'+n/daily.length*100+'%"></i></span>':''}
            ${icon('back')}`;
    }
    $('toggleActivities').hidden=folded.has('activity')||cards.filter(k=>frequency(routines.get(k))==='rare').length<=3;
    $('multiMeasure').hidden=folded.has('growth');
}
arrangeHome();
for(const k of order)$(k+'Toggle').onclick=()=>{
    foldGroup(k,!folded.has(k));
    renderHistory();
};
function layoutEditor(){
    let draft=[...order];
    const closed=new Set(folded);
    function draw(){
        sheet('首页布局',`<p class="hint">用箭头调整顺序，选择哪些分组默认收起。首页点标题也可以随时展开或收起。</p>
        <div id="layoutRows">${draft.map((k,i)=>`<div class="layoutRow">
            <b>${sectionNames[k]}</b>
            <button data-fold="${k}" aria-label="${sectionNames[k]}状态">${closed.has(k)?'已收起':'已展开'}</button>
            <button data-shift="-1" aria-label="上移${sectionNames[k]}" ${i?'':'disabled'}>↑</button>
            <button data-shift="1" aria-label="下移${sectionNames[k]}" ${i===draft.length-1?'disabled':''}>↓</button></div>`).join('')}</div>
            <button id="saveLayout" class="save">保存布局</button>
            <button id="defaultLayout" class="plainAction">恢复默认布局</button>`);
        document.querySelectorAll('.layoutRow').forEach((el,i)=>{
            el.querySelector('[data-fold]').onclick=()=>{
                const k=draft[i];if(closed.has(k))closed.delete(k);else closed.add(k);draw();
            };
            el.querySelectorAll('[data-shift]').forEach(btn=>btn.onclick=()=>{
                draft.splice(i+Number(btn.dataset.shift),0,...draft.splice(i,1));draw();
            });
        });
        $('saveLayout').onclick=()=>{
            order=draft;folded=closed;saveLayout();arrangeHome();renderHistory();closeSheet();
            $('dashboard').scrollTop=0;showToast('首页布局已保存');
        };
        $('defaultLayout').onclick=()=>{
            draft=[...defaultOrder];closed.clear();closed.add('activity');closed.add('growth');draw();
        };
        backTo(manageRoutines);
    }
    draw();
}

function drawCare(){
    const daily=cards.filter(k=>routines.get(k)?.daily);
    $('careGroup').hidden=!daily.length;
    $('dailyItems').innerHTML=daily.map(k=>routineRow(routines.get(k))).join('');
}

function applyCard(k){
    if(isBottle(k))return quickBottle(k);
    const item=routines.get(k);
    if(item?.daily&&(!item.method||item.method==='count')&&selectedDate===dayAt(0)&&!routineEntries(item).length)return checkDaily(item);

    if(routines.has(k))return logRoutine(routines.get(k));
    if(selectedDate!==dayAt(0)){
        if(k==='feed'){
            openForm('feed');
            setFeedMethod('母乳亲喂');
        } else if(timed.includes(k)) openForm(k);
        else {
            openForm('diaper');
            for(const button of document.querySelectorAll('[data-group="detail"]')){
                if(button.textContent===label[k])button.click();
            }
        }
        return;
    }
    if(k==='feed'){
        if(!activeFeed()) toggleHomeFeed();
        else {
            const start=activeFeed();
            const end=now().toISOString();
            sheet((twins?profile.name+' · ':'')+'结束母乳亲喂',`<p>本次亲喂 ${formatDuration(Date.parse(end)-Date.parse(start))}</p>
                <div class="choices"><button>左侧</button><button>右侧</button><button>未标记</button></div>`);
            one('.choices').onclick=e=>{
                if(!e.target.matches('button'))return;
                if(activeFeed()===start) changeFeedTimer('end',end,e.target.textContent==='未标记'?'':e.target.textContent);
                closeSheet();renderHistory();
            };
        }
    } else if(timed.includes(k)){
        changeActivityTimer(running(k)?'结束':'开始',label[k]);
    } else {
        const r={id:crypto.randomUUID(),at:now().toISOString(),type:'diaper',detail:label[k]};
        records.push(r);persist();
        showToast('已记录一次'+label[k]);
        $('toast').insertAdjacentHTML('beforeend','<button id="undo">撤销</button>');
        $('undo').onclick=()=>{records=records.filter(x=>x!==r);persist();showToast('已撤销');};
    }
    renderHistory();
}
// Routine definitions are independent of the visible shortcuts and of historical entries.
const routines=new Map();
Object.assign(art,{
    drop:'<path d="M26 5C22 14 10 24 10 33a16 15 0 0 0 32 0C42 24 30 14 26 5Z" fill="#f6d080" stroke="#ad7839" stroke-width="2"/><path d="M16 32q0 7 7 9" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/>',
    care:'<path d="M9 42 43 8" stroke="#609484" stroke-width="5" stroke-linecap="round"/><g fill="#fffdf4" stroke="#78a29a" stroke-width="2" transform="rotate(45 26 26)"><rect x="20" y="1" width="12" height="17" rx="6"/><rect x="20" y="34" width="12" height="17" rx="6"/></g><path d="M11 7v12M5 13h12m24 19v12m-6-6h12" stroke="#79a995" stroke-width="3" stroke-linecap="round"/>',
    heart:'<path d="M26 45Q-5 21 10 11q9-6 16 4 7-10 16-4 15 10-16 34Z" fill="#efa590" stroke="#ae695d" stroke-width="2"/>',
    sun:'<circle cx="26" cy="26" r="12" fill="#ffd991" stroke="#c68538" stroke-width="2"/><path d="M26 3v6m0 34v6M3 26h6m34 0h6M10 10l5 5m22 22 5 5m-32 0 5-5m22-22 5-5" stroke="#c68538" stroke-width="3" stroke-linecap="round"/>'
});
function storeRoutine(item){
    routines.set(item.id,item);
    label[item.id]=escapeHtml(item.name);
    art[item.id]=art[item.symbol];
}
storeRoutine({id:'ad',name:'吃 AD',symbol:'drop',daily:true,time:'09:00'});
storeRoutine({id:'navel',name:'脐部护理',symbol:'care',daily:true,time:''});
function routineEntries(item,day=selectedDate){
    return records.filter(r=>r.type==='routine'&&r.routineId===item.id&&dateKey(r.at)===day)
        .sort((a,b)=>b.at.localeCompare(a.at));
}
function schedule(item){
    return item.daily?'每天'+(item.time?' '+item.time:''):'按需记录';
}
// A row contains two sibling targets. Statistics never dispatch recording actions.
function recordRow(k,caption,detail,action,timer=null){
    const routine=routines.has(k);
    const symbol=action==='修改'?'checked':timer?'stop':action==='开始'?'play':'plus';
    const value=timer?`<span data-timer="${timer}"></span>`:caption;
    return `<div style="${theme(k).css}" class="record-row ${routine?'custom-row':k}${timer?' timing':''}${action==='修改'?' done':''}">
        <button class="record-info" data-stats="${k}" aria-label="查看${label[k]}统计，${timer?'计时中':caption}，${detail}">
            ${picture(theme(k).symbol)}<span class="record-copy">
                <span class="record-heading"><b>${label[k]}</b><i aria-hidden="true">›</i></span>
                <span class="record-caption">${value}</span>
                ${detail?`<small>${detail}</small>`:''}
            </span>
        </button>
        <button class="record-action" data-k="${k}" aria-label="${action}${label[k]}">${icon(symbol)}${action}</button>
    </div>`;
}
function routineRow(item){
    const entries=routineEntries(item);
    const done=item.daily&&entries.length>0;
    const day=selectedDate===dayAt(0)?'今天':'当天';
    const caption=item.daily?(done?day+' '+hm(entries[0].at)+' 已完成':'待完成'+(item.time?' · 计划 '+item.time:'')):
        entries.length?'已记 '+entries.length+' 次 · '+hm(entries[0].at):schedule(item);
    const latest=entries[0];
    const extra=latest?.value!=null?latest.value+' '+escapeHtml(latest.unit):latest?.minutes?span(latest.minutes):'';
    return recordRow(item.id,caption,extra,done?'修改':selectedDate===dayAt(0)?item.daily?'完成':'记一次':'补记');
}
const activities=[
    ['bath','洗澡',2,'count'],['swim','游泳',8,'timer'],['cut','理发',23,'count']
];
Object.assign(art,{
    bath:'<g stroke="#548b95" stroke-width="2"><path d="M9 41v5m33-5v5M8 25V11q0-9 10-5v5" fill="none"/><path fill="#efffff" d="M14 12q4-8 9 0z"/><path fill="#a9dce1" d="M4 24h44l-4 13q-2 6-8 6H16q-7 0-9-7Z"/><rect x="2" y="22" width="48" height="5" rx="2" fill="#fff"/><g fill="#f0ffff"><circle cx="30" cy="16" r="5"/><circle cx="41" cy="9" r="3"/></g></g>'+face,
    swim:'<g fill="none" stroke-linecap="round"><circle cx="26" cy="26" r="17" stroke="#b57251" stroke-width="14"/><circle cx="26" cy="26" r="17" stroke="#ffb287" stroke-width="11"/><path d="M22 9h8M22 43h8M9 22v8m34-8v8" stroke="#fffbef" stroke-width="11"/></g>',
    cut:'<path d="M17 34 41 5 28 26M35 34 11 5 25 26" fill="#d1dfea" stroke="#57758d" stroke-width="2.2" stroke-linejoin="round"/><g fill="none" stroke="#e58c82" stroke-width="5"><circle cx="13" cy="38" r="8"/><circle cx="39" cy="38" r="8"/></g><circle cx="26" cy="24" r="3" fill="#d59453"/>'
});
function seedActivities(){
    for(const [id,name,days,method] of activities){
        if(!migrated&&![...routines.values()].some(r=>r.name===name||r.id===id)){
            storeRoutine({id,name,symbol:id,frequency:'rare',daily:false,method});
            cards.push(id);
        }
        const item=routines.get(id);
        if(!item)continue;
        for(const age of [days,days+12]){
            records.push({id:id+age,type:'routine',routineId:id,detail:name,symbol:id,at:new Date(dayAt(-age)+'T15:30').toISOString(),
                method,minutes:method==='timer'?20:undefined});
        }
    }
    migrated=true;
}
function frequency(item){
    return item?.frequency||(item?.daily?'daily':'any');
}
function relativeTime(r,until){
    if(!r)return '暂无记录';
    const days=dateNumber(until)-dateNumber(dateKey(r.at));
    if(until!==dayAt(0))return shortDay(dateKey(r.at));
    return days===0?'今天 '+hm(r.at):days===1?'昨天':days+'天前';
}
function activityRows(id){
    return records.filter(r=>r.type==='routine'&&r.routineId===id&&dateKey(r.at)<=selectedDate).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
}
function itemDetails(k,range=7,expanded=false){
    const item=routines.get(k),t=theme(k);
    const name=item?.name||label[k];
    const history=(k==='sleep'?calendarEntries(records):records).filter(r=>dateKey(r.at)<=selectedDate&&(item?r.type==='routine'&&r.routineId===k:matches(k==='feed'?'nursing':k,r)))
        .sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
    const days=new Map();
    for(const r of history){
        const day=dateKey(r.at);
        if(!days.has(day))days.set(day,[]);
        days.get(day).push(r);
    }
    const today=selectedDate===dayAt(0);
    const entries=days.get(selectedDate)||[];
    const rows=timelineRows([...entries].reverse());
    const isDuration=k==='sleep'||k==='tummy'||item?.method==='timer';
    const totalMl=list=>list.reduce((n,r)=>n+(r.amount||0),0);
    const blocks=[[(today?'今日':'当日')+(k==='sleep'?'入睡':'次数'),rows.filter(x=>!x.record.continued).length+' 次']];
    if(k==='feed'||isDuration)blocks.push(['累计时长',duration(rows)?span(duration(rows)):'—']);
    if(isBottle(k))blocks.push(['累计奶量',totalMl(entries)+' ml']);
    if(item?.method==='value'){
        const last=entries.find(r=>r.value!=null);
        blocks.push(['最近一次',last?last.value+' '+last.unit:'—']);
    }
    if(blocks.length===1)blocks.push(['上次记录',history.length?relativeTime(history[0],selectedDate):'暂无']);
    const sideInfo=['左侧','右侧','未标记'].map(side=>[side,rows.filter(x=>(x.record.side||'未标记')===side).length]).filter(x=>x[1]).map(([side,n])=>side+' '+n+' 次').join('　');
    const unit=isDuration?'分钟':isBottle(k)?'ml':'次';
    const returnHere=()=>itemDetails(k,range,expanded);
    sheet(name+'详情',`<div id="itemDetail" style="${t.css}">
        <div class="itemHero"><div>${picture(t.symbol)}<b>${shortDay(selectedDate)}</b>
        <button id="detailAdd">${item?.daily&&entries.length?'修改打卡':'＋ 记录'}</button></div>
        <div class="itemTotals">${blocks.map(([key,value])=>`<div><small>${key}</small><strong>${escapeHtml(value)}</strong></div>`).join('')}</div>
        ${k==='feed'&&sideInfo?'<p>'+sideInfo+'</p>':''}</div>
        <div class="itemHead">趋势 · ${isDuration?'时:分':unit}<select id="itemRange" aria-label="趋势范围">${[7,14,30,90].map(n=>`<option value="${n}" ${n===range?'selected':''}>近 ${n} 天</option>`).join('')}</select></div>
        <div id="itemPlot"></div>
        <div class="itemHead">最近记录<button id="allHistory" ${history.length<=4?'hidden':''}>${expanded?'收起':'全部 '+history.length+' 条 ›'}</button></div>
        <div id="itemLog"></div>
        ${item?'<button class="plainAction" id="configureActivity">编辑事项与分组 ›</button>':''}
    </div>`);
    function plot(){
        const series=Array.from({length:range},(_,i)=>{
            const day=dateString(dateNumber(selectedDate)-range+1+i);
            const list=days.get(day)||[];
            const grouped=timelineRows([...list].reverse());
            const value=isDuration?duration(grouped):isBottle(k)?totalMl(list):grouped.length;
            return {day,value,hasData:list.length>0};
        });
        const plot=$('itemPlot');
        const max=Math.max(...series.map(p=>p.value));
        if(!max){plot.innerHTML='<p class="hint">这段时间暂无可统计数据</p>';return;}
        const scale=Math.pow(10,Math.floor(Math.log10(max/4)));
        const step=isDuration&&max>=120?
            Math.ceil(max/4/60)*60:
            Math.max(1,[1,2,2.5,3,4,5,6,8,10].map(n=>n*scale).find(n=>n>=max/4&&Number.isInteger(n))||Math.ceil(max/4));
        const ticks=Math.ceil(max/step);
        const top=ticks*step;
        const display=v=>isDuration?Math.floor(v/60)+':'+String(v%60).padStart(2,'0'):v;
        const columns=Math.min(range,Math.max(3,Math.floor((plot.clientWidth-63)/44)));
        const labels=Array.from({length:columns},(_,i)=>Math.round(i*(range-1)/(columns-1)));
        plot.innerHTML=`<div class="plotReadout">
            <button aria-label="前一天数据" id="plotPrev">${icon('back')}</button>
            <output id="plotValue" aria-live="polite"></output>
            <button aria-label="后一天数据" id="plotNext">${icon('back')}</button></div>
            <div id="plotTrack" tabindex="0" role="slider" aria-label="按日期查看趋势" aria-valuemin="1" aria-valuemax="${range}">
            ${Array.from({length:ticks+1},(_,i)=>`<div class="guide" style="bottom:${100*i/ticks}%"><span>${display(i*step)}</span></div>`).join('')}
            ${series.map(({value},i)=>`<div class="plotColumn" aria-hidden="true"><i style="height:${value/top*100}%"></i></div>`).join('')}
            <div class="plotDates">${labels.map(i=>`<small style="left:${(i+.5)/range*100}%">${series[i].day.slice(5).replace('-','/')}</small>`).join('')}</div></div>`;
        const track=$('plotTrack'),bars=track.querySelectorAll('.plotColumn');
        let index=-1;
        function select(i){
            i=Math.min(range-1,Math.max(0,i));
            if(i===index)return;
            bars[index]?.classList.remove('selected');
            index=i;
            bars[i].classList.add('selected');
            const {day,value,hasData}=series[i];
            const text=!hasData?'暂无记录':isDuration?span(value):value+' '+unit;
            $('plotValue').innerHTML=`<span>${day.replaceAll('-','/')}</span> <b>${text}</b>`;
            track.setAttribute('aria-valuenow',i+1);
            track.setAttribute('aria-valuetext',day+' '+text);
            $('plotPrev').disabled=i===0;
            $('plotNext').disabled=i===range-1;
        }
        function locate(e){
            const rect=track.getBoundingClientRect();
            select(Math.floor((e.clientX-rect.left)/rect.width*range));
        }
        track.onpointerdown=e=>{
            if(!e.isPrimary||e.button!==0)return;
            track.setPointerCapture(e.pointerId);
            locate(e);
        };
        track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId))locate(e);};
        track.oncontextmenu=e=>e.preventDefault();
        track.onkeydown=e=>{
            const keys={ArrowLeft:index-1,ArrowRight:index+1,ArrowDown:index-1,ArrowUp:index+1,Home:0,End:range-1};
            if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key]);}
        };
        $('plotPrev').onclick=()=>select(index-1);
        $('plotNext').onclick=()=>select(index+1);
        select(range-1);
    }
    function listHistory(){
        $('allHistory').textContent=expanded?'收起':'全部 '+history.length+' 条 ›';
        $('itemLog').innerHTML=history.slice(0,expanded?history.length:4).map((r,i)=>{
            const min=Math.round(countedDuration(r)/60000);
            const info=[r.continued?'跨天续睡':r.continues?'延续至次日':'',r.side,r.amount?r.amount+' ml':'',r.value!=null?r.value+' '+r.unit:'',r.needsEnd?'待补结束':min?span(min):''].filter(Boolean).join(' · ');
            return `<button class="recentRow" data-entry="${i}"><span>${shortDay(dateKey(r.at))}　${hm(r.at)}</span><b>${escapeHtml(info||'已记录')}</b> ›</button>`;
        }).join('')||'<p class="hint">还没有记录，点上方「＋ 记录」添加</p>';
    }
    $('itemLog').onclick=e=>{
        const btn=e.target.closest('[data-entry]');
        if(btn){editRecord(history[btn.dataset.entry].id);backTo(returnHere);}
    };
    $('itemRange').onchange=e=>{range=Number(e.target.value);plot();};
    $('allHistory').onclick=()=>{expanded=!expanded;listHistory();};
    $('detailAdd').onclick=()=>openPickerItem(k,returnHere);
    if(item)$('configureActivity').onclick=()=>{
        editRoutine(item,k);if($('routineForm'))backTo(returnHere);
    };
    plot();listHistory();
}
let showAll=false;
function drawActivities(){
    const ids=cards.filter(k=>frequency(routines.get(k))==='rare');
    $('activityGroup').hidden=!ids.length;
    $('toggleActivities').hidden=ids.length<=3;
    $('toggleActivities').textContent=showAll?'只看前三项':'全部 '+ids.length+' ›';
    $('activities').innerHTML=ids.slice(0,showAll?ids.length:3).map(k=>{
        const t=theme(k),last=activityRows(k)[0];
        return `<div class="activityTile" style="${t.css}">
            <button data-activity="${k}" aria-label="${label[k]}历史">${picture(t.symbol)}<b>${label[k]} ›</b><small>${relativeTime(last,selectedDate)}</small></button>
            <button data-k="${k}" aria-label="记录${label[k]}">${icon('plus')}</button>
        </div>`;
    }).join('');
}
$('toggleActivities').onclick=()=>{showAll=!showAll;drawActivities();};
$('activities').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.k)logRoutine(routines.get(b.dataset.k));
    else itemDetails(b.dataset.activity);
};
function radioGroup(name,choices,current){
    return '<div class="routine-frequency">'+Object.entries(choices).map(([key,text])=>`<label><input type="radio" name="${name}" value="${key}" ${key===current?'checked':''}>${text}</label>`).join('')+'</div>';
}
const palette=['#287052','#625ca1','#93562f','#a2581d','#326a94','#a34563','#197375','#765186','#975042','#646b27','#4d6378','#66605a'];
const colors=['松绿','藤紫','栗棕','琥珀','湖蓝','玫瑰','青竹','梅紫','陶红','橄榄','雾蓝','暖灰'];
const symbols={feed:'亲喂',expressed:'奶瓶',sleep:'月亮',stool:'便便',tummy:'小鸭',pee:'水滴',bottle:'奶罐',drop:'滴剂',care:'护理',heart:'爱心',sun:'太阳',baby:'宝宝',mother:'妈妈',bath:'洗澡',swim:'游泳',cut:'理发'};
art.expressed=art.feed;
art.feed='<path fill="#8fc4a4" stroke="#4c896b" stroke-width="1.6" d="M6 46Q3 22 20 20Q44 23 39 46Z"/><circle cx="19" cy="14" r="11" fill="#ffe0bc" stroke="#92634b" stroke-width="1.6"/><path d="M6 20Q2 0 19 2Q31 2 31 13Q19 12 15 7Q17 22 6 20" fill="#986c52"/><path d="m20 16 3 1 2-2" fill="none" stroke="#84543d" stroke-width="1.5"/><path d="M11 39Q25 19 46 27Q45 46 22 47Z" fill="#fff3d2" stroke="#bc9660" stroke-width="1.6"/><circle cx="37" cy="27" r="9" fill="#ffdfc0" stroke="#b08b69" stroke-width="1.5"/><path d="M31 27q2 2 4 0M39 27q2 2 4 0M19 35l13 8" stroke="#a27655" stroke-width="1.5" fill="none"/>';
const defaultColors={expressed:5,feed:0,sleep:1,stool:2,tummy:3,pee:4,bottle:4,ad:3,navel:6,bath:6,swim:3,cut:4};
const defaults=[...cards,'ad','navel'];
const initialRoutines=structuredClone([...routines.values()]);
const configKey='yuandian-preview-items-compare-v2';
let migrated=false,pinnedMetrics=[];
let styles={},filter='all',descending=true;
cards=[...defaults];
const backupDefaults={items:[...routines.values(),...activities.map(([id,name,,method])=>({id,name,method,symbol:id,frequency:'rare',daily:false}))],
    migrated:true,cards:[...defaults,...activities.map(([id])=>id)],styles:{},pinnedMetrics:[],descending:true,hideGrowth:false};
try{
    const saved=JSON.parse((importedPreview?privatePrefs:window.localStorage).getItem(configKey));
    if(saved){
        for(const k of routines.keys()){delete label[k];if(!symbols[k])delete art[k];}
        routines.clear();
        for(const item of saved.items)storeRoutine(item);
        cards=saved.cards.filter(k=>Object.hasOwn(label,k));
        styles=saved.styles;
        migrated=!!saved.migrated;
        pinnedMetrics=saved.pinnedMetrics||[];
        descending=saved.descending;
        $('homeGrowth').hidden=saved.hideGrowth;
    }
}catch{}
seedActivities();
function saveSettings(){
    try{
        (importedPreview?privatePrefs:window.localStorage).setItem(childKey(configKey),JSON.stringify(homeConfig()));
    }catch{showToast('浏览器无法保存设置，仅本次有效');}
}
function theme(k){
    if(k==='nursing')k='feed';
    const s=styles[k];
    const index=s?.color??defaultColors[k]??5;
    const color=palette[index];
    const symbol=s?.symbol||routines.get(k)?.symbol||k;
    return {symbol,color,css:'--text:var(--item'+index+','+color+');--tone:color-mix(in srgb,var(--text) 11%,var(--paper))'};
}
function manageRoutines(sorting=false){
    sorting=sorting===true;
    const hidden=Object.keys(label).filter(k=>!cards.includes(k));
    const groups={any:'常用记录',daily:'每日护理',rare:'日常活动'};
    const group=k=>cards.filter(id=>frequency(routines.get(id))===frequency(routines.get(k)));
    const row=(k,i)=>`<div class="configRow" style="${theme(k).css}">
        <button data-edit="${k}">${picture(theme(k).symbol)}<b>${label[k]}</b><i>›</i></button>
        ${i>=0?`<button data-move="-1" aria-label="上移${label[k]}" ${i?'':'disabled'}>↑</button><button data-move="1" aria-label="下移${label[k]}" ${i===group(k).length-1?'disabled':''}>↓</button>`:''}
        ${i<0?`<button data-show="${k}">显示</button>`:''}
        ${i>=0?'<span class="grip" aria-hidden="true">☰</span>':''}</div>`;
    sheet('记录管理',`<div id="manageList" class="${sorting?'sorting':''}">
        <button id="layoutButton">${icon('edit')}<span>首页布局<small>调整模块顺序和展开状态</small></span> ›</button>
        <button id="feedSettings">喂养方式 <span>${cards.filter(k=>feedKeys.includes(k)).map(k=>label[k]).join('、')||'未显示'}</span> ›</button>
        <div class="adminHead"><b>我的事项</b><button id="sortItems">${sorting?'完成':'排序'}</button><button id="newRoutine">＋ 新建</button></div>
        ${sorting?'<p class="hint">拖动右侧把手或点箭头调整组内顺序，修改自动保存。</p>':''}
        <div id="visibleItems">${Object.entries(groups).map(([id,title])=>{
            const ids=cards.filter(k=>frequency(routines.get(k))===id);
            return ids.length?'<h3>'+title+'</h3><div>'+ids.map(row).join('')+'</div>':'';
        }).join('')}</div>
        ${hidden.length?'<details id="hiddenList"><summary>已隐藏事项 · '+hidden.length+'</summary>'+hidden.map(k=>row(k,-1)).join('')+'</details>':''}
        <details id="growthPrefs"><summary>生长测量设置</summary><label class="routine-option">首页显示身高、体重、头围<input type="checkbox" id="growthVisible" ${$('homeGrowth').hidden?'':'checked'}></label>
        <h3>在常用记录中显示</h3>
        ${metrics.map(m=>`<label class="routine-option">${m.name}<input type="checkbox" data-pinmetric="${m.key}" ${pinnedMetrics.includes(m.key)?'checked':''}></label>`).join('')}
        </details><button class="plainAction" id="restoreItems">恢复默认样式与排序</button>
        <p class="hint">隐藏事项不会删除记录。</p></div>`);
    $('sortItems').onclick=()=>manageRoutines(!sorting);
    function refresh(){
        const scroll=one('.sheet').scrollTop;
        const hiddenOpen=$('hiddenList')?.open;
        saveSettings();renderHistory();manageRoutines(sorting);
        if($('hiddenList'))$('hiddenList').open=!!hiddenOpen;
        one('.sheet').scrollTop=scroll;
    }
    $('growthVisible').onchange=e=>{$('homeGrowth').hidden=!e.target.checked;saveSettings();drawHeaders();};
    document.querySelectorAll('[data-pinmetric]').forEach(el=>el.onchange=()=>{
        pinnedMetrics=[...document.querySelectorAll('[data-pinmetric]:checked')].map(x=>x.dataset.pinmetric);
        saveSettings();renderHistory();
    });
    $('layoutButton').onclick=layoutEditor;
    $('feedSettings').onclick=chooseFeed;
    $('newRoutine').onclick=()=>{editRoutine();backTo(manageRoutines);};
    $('restoreItems').onclick=()=>{
        if(!confirm('恢复默认图标、颜色和排序？自建事项会保留。'))return;
        styles={};pinnedMetrics=[];cards=[...new Set([...defaults.filter(k=>label[k]),...routines.keys()])];
        refresh();
    };
    document.querySelectorAll('.configRow').forEach(el=>{
        const k=el.querySelector('[data-edit]').dataset.edit;
        const siblings=group(k),i=siblings.indexOf(k);
        el.querySelector('[data-edit]').disabled=sorting;
        el.querySelector('[data-edit]').onclick=()=>{
            editRoutine(routines.get(k),k);
            if($('routineForm'))backTo(manageRoutines);
        };
        if(i<0)el.querySelector('[data-show]').onclick=()=>{
            cards.push(k);refresh();
        };
        const move=to=>{
            siblings.splice(to,0,...siblings.splice(i,1));
            let next=0;
            cards=cards.map(id=>siblings.includes(id)?siblings[next++]:id);
            refresh();
        };
        el.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>move(i+Number(btn.dataset.move)));
        const grip=el.querySelector('.grip');
        if(!grip)return;
        grip.onpointerdown=e=>{
            grip.setPointerCapture(e.pointerId);
            const rows=[...el.parentElement.children];
            let target=i;
            const clear=()=>rows.forEach(r=>r.classList.remove('dropTarget'));
            grip.onpointermove=ev=>{
                clear();
                const sheet=one('.sheet');
                if(ev.clientY>sheet.getBoundingClientRect().bottom-40)sheet.scrollTop+=12;
                if(ev.clientY<sheet.getBoundingClientRect().top+40)sheet.scrollTop-=12;
                target=rows.findIndex(r=>r.getBoundingClientRect().bottom>ev.clientY);
                if(target<0)target=rows.length-1;
                rows[target].classList.add('dropTarget');
            };
            grip.onpointercancel=()=>{clear();grip.onpointermove=null;};
            grip.onpointerup=()=>{clear();grip.onpointermove=null;if(i!==target)move(target);};
        };
    });
}
function editRoutine(item,k){
    const system=k&&!item;
    if(item&&running(k))return showToast('请先结束计时再编辑事项');
    const initial=theme(k);
    sheet(k?'编辑事项':'新建事项',`<form id="routineForm">
        <div id="stylePreview"></div>
        ${system?'':`<div class="field"><label for="routineName">事项名称</label><input id="routineName" required maxlength="18" placeholder="例如，洗澡、晒太阳"></div>`}
        <b>图标</b><div class="itemGrid">${Object.entries(symbols).map(([key,title])=>`<label><input type="radio" name="symbol" value="${key}" aria-label="${title}" ${(initial.symbol||'heart')===key?'checked':''}>${picture(key)}</label>`).join('')}</div>
        <b>颜色</b><div class="itemGrid">${palette.map((c,i)=>`<label><input type="radio" name="tone" value="${i}" aria-label="${colors[i]}" ${initial.color===c?'checked':''}><i style="background:${c}"></i></label>`).join('')}</div>
        ${system?'':`<b>记录频率</b>
        ${radioGroup('repeat',{any:'高频记录',daily:'每天一次',rare:'偶尔记录'},item?frequency(item):'daily')}
        <b>记录方式</b>
        ${radioGroup('kind',{count:'记次数',timer:'计时',value:'记数值'},item?.method||'count')}
        <div class="field" id="unitField"><label for="unitName">单位</label><input maxlength="8" id="unitName" placeholder="例如 ml、次、页" value="${escapeHtml(item?.unit||'')}"></div>
        <div id="routineSchedule"><label class="routine-option">计划时间（可选）<input type="time" id="routineTime" value="${item?.time||''}"></label>
        <p class="hint">计划时间仅作展示，不发送通知。</p></div>`}
        <label class="routine-option">在首页显示<input id="routinePin" type="checkbox" ${!k||cards.includes(k)?'checked':''}></label>
        <label class="routine-option">时间轴显示间隔<input id="showGap" type="checkbox" ${styles[k]?.gap===false?'':'checked'}></label>
        <div class="editActions"><button class="save">${k?'保存修改':'创建事项'}</button>
        ${item?'<button type="button" id="retireRoutine">停用事项</button>':''}</div>
    </form>`);
    const form=$('routineForm'),name=$('routineName');
    if(name)name.value=item?.name||'';
    form.oninput=()=>{
        name?.setCustomValidity('');
        if(!system){
            $('routineSchedule').hidden=form.elements.repeat.value!=='daily';
            $('unitField').hidden=form.elements.kind.value!=='value';
            $('unitName').required=!$('unitField').hidden;
        }
        const c='var(--item'+form.elements.tone.value+','+palette[form.elements.tone.value]+')';
        $('stylePreview').style.cssText='color:'+c+';background:color-mix(in srgb,'+c+' 11%,var(--paper))';
        $('stylePreview').innerHTML=picture(form.elements.symbol.value)+(system?label[k]:escapeHtml(name.value.trim()||'新事项'));
    };
    form.oninput();
    form.onsubmit=e=>{
        e.preventDefault();
        const value=name?.value.trim();
        if(!system&&(!value||Object.keys(label).some(id=>id!==k&&label[id]===escapeHtml(value)))){
            name.setCustomValidity(value?'已有同名事项':'请填写事项名称');name.reportValidity();return;
        }
        const id=k||crypto.randomUUID(),symbol=form.elements.symbol.value;

        if(!system){
            const daily=form.elements.repeat.value==='daily';
            const method=form.elements.kind.value,unit=$('unitName').value.trim();
            if(method==='value'&&!unit)return showToast('请填写数值单位');
            storeRoutine({id,name:value,symbol:item?.symbol||symbol,daily,frequency:form.elements.repeat.value,method,unit,time:daily?$('routineTime').value:''});
        }
        styles[id]={symbol,color:Number(form.elements.tone.value),gap:$('showGap').checked};
        if($('routinePin').checked){if(!cards.includes(id))cards.push(id);}
        else cards=cards.filter(x=>x!==id);
        if(cards.includes(id))foldGroup(({any:'common',daily:'care',rare:'activity'})[frequency(routines.get(id))],false);
        if(frequency(routines.get(id))==='rare')showAll=true;
        closeSheet();renderHistory();saveSettings();
        if(!timeline&&$('recordsView').classList.contains('active')){
            const selector=combined()?`.pairRow[data-owner="${currentChild}"][data-item="${id}"]`:`[data-k="${id}"]`;
            one(selector)?.scrollIntoView({block:'nearest'});
        }
    };
    if(item)$('retireRoutine').onclick=()=>{
        if(!confirm('停用「'+item.name+'」？将从首页移除，保留历史记录。'))return;
        cards=cards.filter(x=>x!==k);routines.delete(k);delete label[k];if(!symbols[k])delete art[k];
        if(filter===k)filter='all';
        saveSettings();renderHistory();manageRoutines();
    };
}
function logRoutine(item,existing){
    const previous=existing||(!running(item.id)&&item.daily?routineEntries(item)[0]:null);
    const method=previous?(previous.method||'count'):(item.method||'count');
    const unit=previous?.unit||item.unit;
    const timerKey='little-days-active-'+item.id;
    const started=!previous&&running(item.id);
    const start=previous?.at||started||entryDate();
    const mins=started?Math.max(1,Math.round((Date.now()-Date.parse(started))/60000)):previous?.minutes;
    const canStart=method==='timer'&&!previous&&!started&&selectedDate===dayAt(0);
    sheet(previous?'修改记录':started?'结束计时':method==='timer'?'记录时长':'添加记录',`<form id="routineLog">
        ${previous&&item.daily?'<p class="hint">这一天已记录过，保存只会修改原记录。</p>':''}
        ${timeField(start,'actualAt',method==='timer'?'开始时间':'实际完成时间')}
        ${method==='timer'?`<div class="field"><label for="routineMinutes">时长（分钟）</label><input id="routineMinutes" required min="1" type="number" inputmode="numeric" value="${mins??''}" placeholder="手动填写时长"></div>
        ${canStart?'<button class="routine-link" type="button" id="startRoutine">'+icon('play')+'现在开始计时</button>':''}`:''}
        ${method==='value'?`<div class="field"><label for="routineValue">数值（${escapeHtml(unit)}）</label><input required type="number" inputmode="decimal" step="any" id="routineValue" value="${previous?.value??''}"></div>`:''}
        <button class="save">${previous?'保存修改':'确认记录'}</button>
        ${previous?'<button type="button" id="deleteRoutineLog">删除这条记录</button>':''}
    </form>`);
    entryCard(item.id,previous,previous?.detail||item.name);
    if(canStart)$('startRoutine').onclick=()=>{
        localStorage.setItem(timerKey,now().toISOString());closeSheet();renderHistory();
    };
    const time=$('actualAt');
    time.required=true;time.max=localMinute(now());
    time.oninput=()=>time.setCustomValidity('');
    $('routineLog').onsubmit=e=>{
        e.preventDefault();
        const at=new Date(time.value).toISOString();
        if(item.daily&&routineEntries(item,dateKey(at)).some(r=>r!==previous)){
            time.setCustomValidity('所选日期已有记录，请在时间轴修改');time.reportValidity();return;
        }
        const record=previous||{id:crypto.randomUUID(),type:'routine',routineId:item.id,detail:item.name,symbol:theme(item.id).symbol,daily:item.daily};
        record.at=at;record.method=method;record.note=entryNote();
        if(method==='timer')record.minutes=$('routineMinutes').valueAsNumber;
        if(method==='value')Object.assign(record,{value:$('routineValue').valueAsNumber,unit});
        if(!previous)records.push(record);
        if(started)localStorage.removeItem(timerKey);
        closeSheet();persist();selectDate(dateKey(at));showToast(previous?'已修改记录':'已记录完成');if(!previous)window.previewSaved(record);
    };
    if(previous)$('deleteRoutineLog').onclick=()=>{
        removeWithUndo(previous);
    };
}
window.editRoutineEntry=r=>logRoutine(routines.get(r.routineId)||{id:r.routineId,name:r.detail,symbol:r.symbol,daily:r.daily},r);
// Keep the return action local to the sheet that opened this editor.
function backTo(action){
    const back=document.createElement('button');
    back.className='sheetBack';back.setAttribute('aria-label','返回');
    back.innerHTML=icon('back');
    back.onclick=()=>{editingId=null;action();};
    $('formBody').prepend(back);
    one('.sheet').scrollTop=0;
}
function openPickerItem(k,back=routineMenu){
    const measure=metrics.find(m=>m.key===k);
    if(k==='batch')return multiMeasure(selectedDate,true);
    else if(measure)showMeasurement(measure,selectedDate,true);
    else if(routines.has(k))logRoutine(routines.get(k));
    else if(isBottle(k))quickBottle(k);
    else if(k==='feed'){openForm('feed');setFeedMethod('母乳亲喂');}
    else if(k==='sleep'||k==='tummy')openForm(k);
    else{
        openForm('diaper');
        const choice=[...document.querySelectorAll('[data-group=detail]')].find(b=>b.textContent===label[k]);
        if(choice)choice.click();
    }
    backTo(back);
}
function routineMenu(){

    const group=(title,list)=>list.length?`<h3>${title}</h3><div class="pickerGrid">${list.map(k=>{
        const m=metrics.find(x=>x.key===k);
        if(m)return `<button data-create="${k}" style="${theme(k).css}">${icon(k)}${m.name}</button>`;
        const item=routines.get(k),done=item?.daily&&routineEntries(item).length;
        const t=theme(k);
        return `<button style="${t.css}" data-create="${k}">${picture(t.symbol)}<span>${label[k]}</span>${done?'<small>已完成 · 修改</small>':''}</button>`;
    }).join('')}</div>`:'';
    sheet(selectedDate===dayAt(0)?'新增记录':'补记 · '+shortDay(selectedDate),`<div id="recordPicker">
        <p class="hint">${selectedDate} · 选择事项后可调整时间</p>
        ${order.map(id=>{
            if(id==='growth')return $('homeGrowth').hidden?'':`<button class="routine-link" data-create="batch">${icon('grow')}生长测量 · 身高、体重、头围</button>`;
            const list=cards.filter(k=>frequency(routines.get(k))===({common:'any',care:'daily',activity:'rare'})[id]);
            if(id==='common')list.push(...pinnedMetrics);
            return group(sectionNames[id],list);
        }).join('')}
        ${!cards.length&&!pinnedMetrics.length&&$('homeGrowth').hidden?'<p class="hint">首页暂无事项，请到「管理」中开启。</p>':''}
    </div>`);
    $('recordPicker').onclick=e=>{
        const key=e.target.closest('[data-create]')?.dataset.create;
        if(key)openPickerItem(key);
    };
}
one('.add-record').onclick=()=>chooseOwner('为谁记录？',routineMenu);
function recentRecords(metric){
    const kind=measures().get(metric)?.kind;
    const rows=(kind==='sleep'?calendarEntries(records):records).filter(r=>dateKey(r.at)<=selectedDate&&(kind?matches(kind,r):r.type==='routine'&&r.routineId===metric))
        .sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).slice(0,30);
    sheet('最近记录',`<p class="hint">截至 ${selectedDate} · 点一条记录修改时间或内容</p>
        ${rows.map((r,i)=>{
            const duration=Math.round(countedDuration(r)/60000);
            const info=[r.type==='diaper'?r.detail:r.type==='feed'?label[feedKind(r)]:r.type==='routine'?r.detail:label[r.type],r.side,r.amount&&r.amount+' ml',r.value!=null?r.value+' '+r.unit:'',duration?span(duration):''].filter(Boolean).join(' · ');
            return `<button class="recentRow" data-recent="${i}"><span>${shortDay(dateKey(r.at))}　${hm(r.at)}</span><b>${escapeHtml(info)}</b> ›</button>`;
        }).join('')||'<p class="empty">还没有记录</p>'}`);
    backTo(showTrends);
    document.querySelectorAll('[data-recent]').forEach(b=>b.onclick=()=>{
        editRecord(rows[b.dataset.recent].id);backTo(()=>recentRecords(metric));
    });
}
// Start dates match the diary. Days without a measurement do not enter the average.
const dayMs=86400000;
const dateNumber=day=>Date.parse(day+'T00:00:00Z')/dayMs;
const dateString=n=>new Date(n*dayMs).toISOString().slice(0,10);
const trend={metric:'feed',range:7};
function measures(){
    const options=[
        ['feed','喂养合计','次'],['nursing','母乳亲喂次数','次'],['nursing','母乳亲喂时长','分钟'],
        ['expressed','母乳瓶喂次数','次'],['expressed','母乳瓶喂总量','ml'],['bottle','配方奶次数','次'],['bottle','配方奶总量','ml'],
        ['sleep','睡眠时长','分钟'],['sleep','睡眠次数','次'],['stool','大便次数','次'],
        ['pee','小便次数','次'],['tummy','练习趴时长','分钟'],['tummy','练习趴次数','次']
    ];
    const result=new Map();
    for(const [kind,title,unit] of options){
        const key=kind+(unit==='分钟'?'Duration':unit==='次'&&isBottle(kind)?'Count':'');
        result.set(key,{kind,title,unit});
    }
    for(const item of routines.values())result.set(item.id,{title:item.name,unit:'次'});
    for(const r of records)if(r.type==='routine'&&!result.has(r.routineId)){
        result.set(r.routineId,{title:r.detail+'（已停用）',unit:'次'});
    }
    return result;
}
function measureDay(rows,metric,key){
    const relevant=rows.filter(({record:r})=>metric.kind?matches(metric.kind,r):r.type==='routine'&&r.routineId===key);
    if(!relevant.length)return null;
    if(metric.unit==='分钟')return relevant.some(x=>x.duration>0)?duration(relevant):null;
    if(metric.unit==='ml'){
        const amounts=relevant.flatMap(row=>row.originals).filter(r=>r.amount!=null);
        return amounts.length?amounts.reduce((s,r)=>s+Number(r.amount),0):null;
    }
    return relevant.filter(x=>!x.record.continued).length;
}
function showTrends(){
    const options=measures();
    if(!options.has(trend.metric))trend.metric='overview';
    const end=selectedDate>dayAt(0)?dayAt(0):selectedDate;
    if(trend.range){
        trend.to=end;
        trend.from=dateString(dateNumber(end)-trend.range+1);
    }
    sheet('数据趋势',`<div id="trends">
        <label class="metric-select">统计项<select id="metricChoice"><option value="overview">日常总览</option>${[...options].map(([key,m])=>`<option value="${key}">${escapeHtml(m.title)}</option>`).join('')}</select></label>
        <div class="periods">${[7,14,30,90,0].map(n=>`<button data-period="${n}">${n?n+'天':'自选'}</button>`).join('')}</div>
        <div id="dateRange"><input aria-label="开始日期" type="date" id="trendStart" max="${dayAt(0)}"><span>至</span><input aria-label="结束日期" type="date" id="trendEnd" max="${dayAt(0)}"></div>
        <button class="routine-link" id="recentEdit">查看与修改最近记录 ›</button><div id="trendChart"></div></div>`);
    $('recentEdit').onclick=()=>recentRecords(trend.metric);
    $('metricChoice').value=trend.metric;
    $('metricChoice').onchange=e=>{trend.metric=e.target.value;draw();};
    $('trendStart').value=trend.from;
    $('trendEnd').value=trend.to;
    $('trendStart').onchange=$('trendEnd').onchange=draw;
    document.querySelectorAll('[data-period]').forEach(btn=>btn.onclick=()=>{
        trend.range=Number(btn.dataset.period);
        if(trend.range){
            $('trendEnd').value=end;
            $('trendStart').value=dateString(dateNumber(end)-trend.range+1);
        }
        draw();
    });
    const grouped=new Map();
    for(const record of calendarEntries(records)){
        const day=dateKey(record.at);
        if(!grouped.has(day))grouped.set(day,[]);
        grouped.get(day).push(record);
    }
    function draw(){
        document.querySelectorAll('[data-period]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.period)===trend.range));
        $('dateRange').hidden=!!trend.range;
        const from=$('trendStart').value,to=$('trendEnd').value;
        $('recentEdit').hidden=trend.metric==='overview';
        const chart=$('trendChart');
        if(!from||!to||from>to||to>dayAt(0)||from.length!==10||to.length!==10){
            chart.innerHTML='<p class="hint">请选择有效日期，开始日期不能晚于结束日期，结束日期不能晚于今天。</p>';return;
        }
        trend.from=from;trend.to=to;
        const metric=options.get(trend.metric);
        chart.style.cssText=theme(metric?.kind||trend.metric).css;
        const count=dateNumber(to)-dateNumber(from)+1;
        const period=from.replaceAll('-','/')+' – '+to.replaceAll('-','/');
        const daily=[...grouped].filter(([day])=>from<=day&&day<=to)
            .map(([day,entries])=>({day,rows:timelineRows(entries)}));
        function pointsFor(key){
            return daily.map(({day,rows})=>({day,value:measureDay(rows,options.get(key),key)}))
                .filter(point=>point.value!==null);
        }
        if(trend.metric==='overview'){
            chart.innerHTML=`<p class="hint">${period} · 各项合计</p>
                <div class="overview-list">${[...options].map(([key,m])=>{
                    const data=pointsFor(key);
                    const sum=data.reduce((n,p)=>n+p.value,0);
                    const total=!data.length?'—':m.unit==='分钟'?span(sum):Number(sum.toFixed(1))+' '+m.unit;
                    return `<button style="${theme(m.kind||key).css}" data-summary="${key}"><span>${escapeHtml(m.title)}<small>${data.length?'有记录 '+data.length+' 天':'无记录'}</small></span><b>${total}</b> ›</button>`;
                }).join('')}</div><p class="hint">点一项查看这段时间的每日变化。身高、体重和头围请在首页分别查看。</p>`;
            chart.querySelectorAll('[data-summary]').forEach(b=>b.onclick=()=>{
                $('metricChoice').value=trend.metric=b.dataset.summary;
                draw();one('.sheet').scrollTop=0;
            });
            return;
        }
        const points=pointsFor(trend.metric);
        if(!points.length){
            chart.innerHTML=`<p class="hint">${period}</p><div class="trend-empty">这段时间没有「${escapeHtml(metric.title)}」记录</div>`;return;
        }
        const total=points.reduce((sum,p)=>sum+p.value,0);
        const max=Math.max(1,...points.map(p=>p.value));
        const number=v=>Number(v.toFixed(1));
        const unit=metric.unit;
        const fmt=v=>unit==='分钟'&&v>=60?span(Math.round(v)):number(v)+' '+unit;
        const barValue=v=>unit==='分钟'?Math.floor(v/60)+':'+String(v%60).padStart(2,'0'):number(v);
        const x=day=>count===1?50:(dateNumber(day)-dateNumber(from)+0.5)/count*100;
        const width=Math.min(9,65/count);
        const selected=points.at(-1);
        chart.innerHTML=`<p class="hint">${period} · 有记录 ${points.length} 天</p>
            <div class="trend-summary"><div>合计<b>${fmt(total)}</b></div><div>日均（有记录）<b>${fmt(total/points.length)}</b></div></div>
            <div id="trendBars" role="group" aria-label="每日${escapeHtml(metric.title)}，单位${unit}">
            ${points.map(({day,value})=>`<button data-day="${day}" aria-label="${day} ${fmt(value)}" style="left:${x(day)}%;width:${100/count}%;--bar:${width*count}%;--height:${value/max*85}%"><span>${count<=8?barValue(value):''}</span></button>`).join('')}</div>
            <div class="trend-labels ${count>7?'wide':''}">${Array.from({length:Math.min(count,7)},(_,i)=>dateString(dateNumber(from)+Math.round(i*(count-1)/Math.max(1,Math.min(count,7)-1)))).map(d=>`<span>${d.slice(5).replace('-','/')}</span>`).join('')}</div>
            <button id="trendDetail"></button>
            ${metric.kind==='sleep'?'<div id="sleepDetail"></div>':''}
            <p class="hint">点柱子查看当天数据。空白日期无该项数据，不计入日均。${metric.kind==='sleep'?'睡眠时长按自然日拆分，次数按入睡日统计。':unit==='分钟'?'时长按开始日统计，只计已确认时长。柱顶数字为小时和分钟。':unit==='ml'?'仅合计填写了奶量的瓶喂记录。':trend.metric==='feed'?'合计包含母乳亲喂、母乳瓶喂和配方奶。':''}</p>`;
        function inspect(point){
            for(const btn of chart.querySelectorAll('[data-day]'))btn.setAttribute('aria-pressed',btn.dataset.day===point.day);
            $('trendDetail').innerHTML=`<span>${point.day}　${fmt(point.value)}</span>看时间轴 ›`;
            if(metric.kind==='sleep')sleepStats(daily.find(d=>d.day===point.day).rows);
            $('trendDetail').onclick=()=>{closeSheet();selectDate(point.day);switchView(true);};
        }
        for(const btn of chart.querySelectorAll('[data-day]'))btn.onclick=()=>inspect(points.find(p=>p.day===btn.dataset.day));
        inspect(selected);
    }
    draw();
}
$('week').onclick=()=>chooseOwner('查看谁的数据趋势？',()=>{trend.metric=['all','measurement'].includes(filter)?'overview':['sleep','tummy'].includes(filter)?filter+'Duration':filter;showTrends();});
function sleepStats(rows){
    const sleep=rows.filter(x=>x.record.type==='sleep');
    let light=0;
    for(const row of sleep){
        const start=new Date(row.record.at),end=+start+row.duration;
        const day=new Date(start);
        for(day.setHours(6,0,0,0);+day<end;day.setDate(day.getDate()+1)){
            const dusk=new Date(day);dusk.setHours(18);
            light+=Math.max(0,Math.min(+dusk,end)-Math.max(+day,+start));
        }
    }
    const total=duration(sleep),nap=Math.round(light/60000);
    $('sleepDetail').innerHTML=`<div><b>当天睡眠</b><span>白天 ${span(nap)}</span><span>夜间 ${span(total-nap)}</span></div>
        <small>按自然日统计，06:00–18:00 计为白天，跨时段拆分。</small>`;
}
$('dayScroll').insertAdjacentHTML('beforebegin','<div id="axisTools"></div>');
one('.day-stats').insertAdjacentHTML('beforeend','<span id="axisSummary"></span>');
function axisKey(r){
    if(r.type==='diaper')return r.detail==='小便'?'pee':r.detail==='干爽'?'diaper':'stool';
    if(r.type==='routine')return r.routineId;
    if(r.type==='feed')return feedKind(r);
    return r.type;
}
function filterOptions(){
    const choices=new Map();
    const sources=combined()?activeIds().map(id=>({id,records:children[id].records,...children[id].config})):[{records,cards,items:[...routines.values()]}];
    for(const source of sources){
        const add=(key,name,section,symbol=key)=>{
            if(choices.has(key))return;
            const k=key==='nursing'?'feed':key;
            const t=combined()?pairStyle(source.id,k):theme(k);
            const image=metrics.some(m=>m.key===key)?icon(key):picture(art[t.symbol]?t.symbol:art[symbol]?symbol:'heart');
            choices.set(key,{name,section,image,css:t.css});
        };
        for(const key of ['nursing','expressed','bottle'])add(key,label[key==='nursing'?'feed':key],'喂养方式');
        for(const key of ['sleep','stool','pee','tummy'])add(key,label[key],'日常记录');
        const used=new Set(source.records.map(r=>r.routineId));
        for(const item of source.items){
            if(source.cards.includes(item.id)||used.has(item.id))
                add(item.id,item.name,item.daily?'每日护理':item.frequency==='rare'?'日常活动':'日常记录',item.symbol);
        }
        for(const r of source.records)if(r.type==='routine'&&!choices.has(r.routineId))
            add(r.routineId,r.detail||'历史事项','日常活动',r.symbol);
        for(const m of metrics)add(m.key,m.name,'生长测量');
    }
    return choices;
}
function renderAxis(rows){
    const list=$('historyContent'),choices=filterOptions();
    if(!['all','feed','sleep'].includes(filter))filter=filter.split('|').filter(k=>choices.has(k)).join('|')||'all';
    function change(k){
        filter=k;renderHistory();list.scrollTop=$('dayScroll').scrollTop=0;
    }
    timelineFilters({filter,select:change,choices,descending,icon,sheet,sort:()=>{
        descending=!descending;saveSettings();change(filter);
    }});
    const keys=filter.split('|');
    const shown=rows.filter(({record:r})=>keys.some(k=>k==='all'||matches(k,r)||r.routineId===k||r.metric===k));
    list.replaceChildren();
    if(!shown.length){
        list.innerHTML='<p class="empty">'+(filter==='all'?'当天暂无记录':'没有符合条件的记录')+'</p>';
        if(filter!=='all'){
            list.insertAdjacentHTML('beforeend','<button id="clearFilters" class="routine-link">查看全部</button>');
            $('clearFilters').onclick=()=>change('all');
        }
    }
    // Track the previous start per category, independent of sorting and filters.
    const gaps=new Map();
    const key=r=>r.type==='feed'?'feed':axisKey(r);
    const sources=combined()?children.map(child=>child.profile.archived?[]:child.records):[records];
    sources.forEach((records,owner)=>{
        const previous=new Map();
        for(const r of records){
            const k=key(r);
            if(dateKey(r.at)<selectedDate&&(!previous.has(k)||Date.parse(previous.get(k).at)<Date.parse(r.at)))previous.set(k,r);
        }
        for(const {record:r,owner:id=0} of rows){
            if(id!==owner)continue;
            const k=key(r),prev=previous.get(k);
            previous.set(k,r);
            if(!prev||k==='measurement'||(combined()?children[owner].config.styles:styles)[axisKey(r)]?.gap===false)continue;
            const sleep=k==='sleep';
            if(sleep&&(!countedDuration(prev)||prev.needsEnd))continue;
            const minutes=Math.floor((Date.parse(r.at)-Date.parse(prev.at)-(sleep?countedDuration(prev):0))/60000);
            if(sleep&&minutes>=1440)continue;
            if(minutes>=0)gaps.set(r,(sleep?'距上次醒来 ':k==='feed'?'距上次喂养 ':'距上次 ')+(minutes>=1440?Math.floor(minutes/1440)+'天'+(minutes%1440>=60?Math.floor(minutes%1440/60)+'小时':''):minutes?span(minutes):'不足1分钟'));
        }
    });
    for(const row of descending?[...shown].reverse():shown){
        const {record:r,duration:ms,owner}=row,k=axisKey(r),t=combined()?pairStyle(owner,k):theme(k);
        const title=r.type==='routine'?escapeHtml(r.detail):r.type==='feed'?label[k]:
            r.type==='diaper'&&r.detail==='都有'?'大小便':label[k]||escapeHtml(r.detail);
        const end=new Date(r.endedAt||Date.parse(r.at)+ms);
        const endText=(dateKey(end)===selectedDate?'':'次日 ')+hm(end);
        const minutes=Math.round(ms/60000);
        const slots=row.lastMinute-Math.floor(Date.parse(r.at)/60000)+1;
        const detail=[r.type==='routine'&&r.value!=null?r.value+' '+r.unit:'',r.side,r.amount?Number((r.amount*slots).toFixed(6))+' ml':'',r.needsEnd?'待补结束':minutes?span(minutes):''].filter(Boolean).join(' · ');
        const sub=[r.continued?'跨天续睡':'',r.continues?'延续至次日':k==='sleep'&&ms?endText+' 醒来':'',r.continued?'':gaps.get(r)].filter(Boolean).join(' · ');
        const btn=document.createElement('button');
        btn.className='axisRow';btn.style.cssText=t.css;
        btn.innerHTML=`<time>${hm(r.at)}</time>
            <i>${k==='measurement'?icon(r.metric):picture(art[t.symbol]?t.symbol:r.symbol||'heart')}</i>
            <span><span class="axisTitle"><b>${combined()?childName(owner)+' · ':''}${title}</b><span>${escapeHtml(detail)}</span></span>${sub?'<small>'+sub+'</small>':''}</span><em>›</em>`;
        btn.owner=owner;
        btn.recordIds=row.originals.map(x=>x.id);
        const edit=()=>row.originals.length>1?openFeedGroup(row):editRecord(r.id);
        btn.onclick=()=>owner==null?edit():withOwner(owner,edit);
        list.append(btn);
    }
    const summary=$('axisSummary');
    if(combined()){
        summary.innerHTML=activeIds().map(id=>'<span>'+childName(id)+' '+shown.filter(x=>x.owner===id).length+' 条</span>').join('');
        return;
    }
    if(keys.length>1||metrics.some(m=>m.key===filter)){
        summary.textContent=(keys.length>1?'已筛选':choices.get(filter).name)+' · '+shown.length+' 条';
        return;
    }
    const ml=shown.reduce((n,x)=>n+(x.record.amount||0)*(x.lastMinute-Math.floor(Date.parse(x.record.at)/60000)+1),0);
    if(filter==='all'||filter==='feed'){
        const total=document.createElement('button');
        total.id='feedingTotal';
        total.textContent='喂养合计'+$('feeds').textContent.replaceAll(' ','')+' ›';
        total.onclick=feedingSummary;
        summary.replaceChildren(total);
        const stats=filter==='all'?['睡眠'+$('sleep').textContent,'大便'+$('stools').textContent]:ml?['瓶喂共'+ml+'ml']:[];
        for(const text of stats){
            const span=document.createElement('span');
            span.textContent=text.replaceAll(' ','');
            summary.append(span);
        }
    }
    else{
        summary.textContent=(routines.get(filter)?.name||({nursing:'母乳亲喂'})[filter]||label[filter]||'生长测量')+' '+shown.filter(x=>!x.record.continued).length+' 次'+(duration(shown)?'　'+span(duration(shown)):'')+(ml?'　'+ml+' ml':'');
    }
}
function updateTimes(){
    document.querySelectorAll('[data-timer]').forEach(el=>{
        const seconds=Math.max(0,Math.floor((Date.now()-Date.parse(el.dataset.timer))/1000));
        el.textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    });
}
window.updatePreviewCards=rows=>{
    const today=selectedDate===dayAt(0);
    one('.add-record').textContent=today?'＋ 记录':'＋ 补记';
    $('recordsView').classList.toggle('combined',combined());
    if(combined()){renderPairs();return true;}
    $('combinedCards').replaceChildren();
    const live=[...timed,...routines.keys()].filter(k=>running(k)&&(routines.has(k)||timeline||folded.has('common')||!today||!cards.includes(k)));
    $('live').innerHTML=live.map(k=>`<button style="${theme(k).css}" data-k="${k}">结束${label[k]} <span data-timer="${running(k)}"></span></button>`).join('');
    drawCare();
    drawActivities();

    $('tiles').innerHTML=cards.filter(k=>frequency(routines.get(k))==='any').map(k=>{
        if(routines.has(k))return routineRow(routines.get(k));
        const relevant=r=>matches(k,r)&&(k!=='feed'||r.method!=='奶瓶');
        const list=rows.filter(x=>relevant(x.record));
        const last=(today?records:list.map(x=>x.record)).filter(r=>relevant(r)&&Date.parse(r.at)<=Date.now()).sort((a,b)=>b.at.localeCompare(a.at))[0];
        const timer=today&&running(k);
        const minutes=last?Math.max(0,Math.floor((Date.now()-Date.parse(last.at)-(['sleep','tummy'].includes(k)?countedDuration(last):0))/60000)):0;
        const elapsed=minutes?span(minutes)+'前':'刚刚';
        const caption=!last?'暂无记录':!today?'最后一次 '+hm(last.at):
            k==='sleep'?(minutes?'醒来 '+span(minutes):'刚醒来'):
            k==='tummy'?'上次结束 '+elapsed:minutes?'上次 '+elapsed:'刚刚记录';
        const sum=k==='sleep'||k==='tummy'?span(duration(list)).replace('小时','时'):
            isBottle(k)?list.reduce((s,x)=>s+(x.record.amount||0),0)+' ml':list.length+' 次';
        const lastCaption=last&&today&&k==='feed'&&last.side?'上次'+escapeHtml(last.side)+' · '+elapsed:
            last&&today&&isBottle(k)&&last.amount?'上次 '+last.amount+' ml · '+elapsed:caption;
        const extra=k==='sleep'?' · 入睡 '+list.filter(x=>!x.record.continued).length+' 次':k==='tummy'?' · '+list.length+' 次':'';
        const detail=k==='sleep'?(today?'今日':'当日')+sum+extra.replaceAll(' ',''):(today?'今日 ':'当日 ')+sum+extra;
        const action=!today?'补记':timer?(k==='sleep'?'醒来':'结束'):timed.includes(k)?'开始':isBottle(k)?'记录':'记一次';
        return recordRow(k,lastCaption,detail,action,timer);
    }).join('');
    for(const m of metrics.filter(x=>pinnedMetrics.includes(x.key))){
        const last=measurements(m,selectedDate).at(-1);
        $('tiles').insertAdjacentHTML('beforeend',`<div class="record-row"><button class="record-info" data-measure="${m.key}">${icon(m.key)}<span><b>${m.name} ›</b><br><small>${last?last.value+' '+m.unit+' · ':''}${relativeTime(last,selectedDate)}</small></span></button><button class="record-action" data-add-measure="${m.key}">＋ 记录</button></div>`);
    }
    if(!$('tiles').children.length){
        $('tiles').innerHTML='<button class="routine-link" id="emptyCommon">＋ 添加常用事项</button>';
        $('emptyCommon').onclick=manageRoutines;
    }
    $('homeGrowth').innerHTML=metrics.map(m=>growthTile(m,selectedDate)).join('');
    drawHeaders();
    if(timeline)renderAxis(rows);
    updateTimes();
    return timeline;
};
for(const container of [$('tiles'),$('dailyItems'),$('live')]){
    container.onclick=e=>{
        if(combined())return pairClick(e);
        if(handleMeasureClick(e))return;
        const stats=e.target.closest('[data-stats]')?.dataset.stats;
        if(stats)return itemDetails(stats);
        const k=e.target.closest('[data-k]')?.dataset.k;
        if(!k)return;
        if(container===$('live'))selectDate(dayAt(0));
        applyCard(k);
    };
}
let knownDay=dayAt(0);
function checkMidnight(){
    const current=dayAt(0);
    if(current===knownDay)return;
    const follow=selectedDate===knownDay;
    knownDay=current;
    if(follow)selectDate(current);
    else renderHistory();
    updateBabyIdentity();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkMidnight();});
window.addEventListener('pageshow',checkMidnight);
window.addEventListener('focus',checkMidnight);
window.previewSaved=r=>{
    if(!timeline||!r||filter==='all')return;
    const k=axisKey(r);
    const name=r.type==='routine'||r.type==='measurement'?r.detail:r.type==='diaper'?r.detail:label[k];
    showToast('已记录'+name);
    const btn=document.createElement('button');
    btn.id='viewSaved';btn.textContent='查看记录';
    $('toast').append(btn);
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').classList.remove('show'),5000);
    btn.onclick=()=>{
        $('toast').classList.remove('show');
        filter='all';selectDate(dateKey(r.at));switchView(true);
        const row=[...document.querySelectorAll('.axisRow')].find(el=>(!combined()||el.owner===currentChild)&&el.recordIds.includes(r.id));
        if(row){row.scrollIntoView({block:'center'});row.classList.add('justSaved');}
    };
};
let lastMinute;
setInterval(()=>{
    checkMidnight();
    const minute=Math.floor(Date.now()/60000);
    if(lastMinute!==minute){
        lastMinute=minute;
        if(!timeline || $('live').childElementCount) renderHistory();
    }
    else updateTimes();
},1000);

// Growth overview and the full existing appointment list share the same state.
// Each metric has its own dates. A missing measurement never borrows another metric's date.
const metrics=[
    {key:'height',name:'身高',unit:'cm',sample:[49,50.2,51,52.7,53.5,55.2],path:'M7 3h10v18H7zM7 7h5M7 11h3M7 15h5'},
    {key:'weight',name:'体重',unit:'kg',sample:[3.25,3.36,3.65,4.17,4.42,4.8],path:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7 9q5-5 10 0m-5 2 2-4'},
    {key:'head',name:'头围',unit:'cm',sample:[34,34.3,35,35.8,36.2,37.1],path:'M5 11a7 7 0 0 1 14 0M5 13a7 7 0 0 0 14 0M5 9q-6 3 0 5 7 2 14 0 6-2 0-5M9 9v2m6-2v2'}
];
for(const m of metrics){
    paths[m.key]=m.path;
    [-40,-33,-26,-17,-9,m.key==='weight'?-1:-7].forEach((offset,i)=>records.push({
        id:m.key+'-'+i,type:'measurement',metric:m.key,at:new Date(dayAt(offset)+'T09:00').toISOString(),
        value:m.sample[i],detail:m.name+' '+m.sample[i]+' '+m.unit
    }));
}
function measurements(m,until=dayAt(0)){
    return records.filter(r=>r.type==='measurement'&&r.metric===m.key&&dateKey(r.at)<=until)
        .sort((a,b)=>a.at.localeCompare(b.at));
}
function shortDay(day){
    if(day===dayAt(0))return '今天';
    if(day===dayAt(-1))return '昨天';
    return (day.slice(0,4)===dayAt(0).slice(0,4)?day.slice(5):day).replaceAll('-','/');
}
function saveReading(m,day,value){
    const previous=measurements(m,day).find(r=>dateKey(r.at)===day);
    const entry=previous||{id:crypto.randomUUID(),type:'measurement',metric:m.key,at:new Date(day+'T'+hm(now())).toISOString()};
    entry.value=value;
    entry.detail=m.name+' '+value+' '+m.unit;
    if(!previous)records.push(entry);
    return entry;
}
function multiMeasure(day,fromPicker=false){
    sheet('一起测量',`<form class="measurement" id="multiForm">
        <label>测量日期<input type="date" id="multiDate" required max="${dayAt(0)}" value="${day}"></label>
        ${metrics.map(m=>{
            const current=measurements(m,day).find(r=>dateKey(r.at)===day);
            return `<label>${m.name}<input id="batch-${m.key}" type="number" inputmode="decimal" step="0.01" min="0.01" value="${current?.value??''}" placeholder="选填">${m.unit}</label>`;
        }).join('')}
        <p class="hint">可只填本次测量的项目。同一天已有数据会回填，留空保留原记录。</p>
        <button class="save">保存测量</button></form>`);
    entryCard('height',null,'一起测量');
    if(fromPicker)backTo(routineMenu);
    $('multiDate').onchange=e=>{if(e.target.value&&e.target.validity.valid)multiMeasure(e.target.value,fromPicker);};
    $('multiForm').onsubmit=e=>{
        e.preventDefault();
        if(day!==$('multiDate').value)return multiMeasure($('multiDate').value,fromPicker);
        const filled=metrics.filter(m=>$('batch-'+m.key).value);
        if(!filled.length)return showToast('请至少填写一项');
        const saved=filled.map(m=>saveReading(m,day,$('batch-'+m.key).valueAsNumber));
        closeSheet();persist();selectDate(day);showToast('已保存 '+filled.length+' 项测量');window.previewSaved(saved[0]);
    };
}
$('multiMeasure').onclick=()=>multiMeasure(selectedDate);
function growthTile(m,until){
    const series=measurements(m,until),last=series.at(-1),prev=series.at(-2);
    const diff=prev?Number((last.value-prev.value).toFixed(2)):null;
    const delta=diff===null?'':diff===0?'与上次相同':(diff>0?'↑ ':'↓ ')+Math.abs(diff)+' '+m.unit;
    const recorded=last&&dateKey(last.at)===until;
    return `<div class="growthTile"><button data-measure="${m.key}">
        <span>${icon(m.key)}${m.name}<i>›</i></span>
        <strong>${last?.value??'—'} <small>${m.unit}</small></strong>
        <small>${delta}</small><small>${relativeTime(last,until)}</small></button>
        <button data-add-measure="${m.key}" aria-label="${recorded?'修改':'记录'}${m.name}">${recorded?'修改':icon('plus')}</button></div>`;
}
// Day zero is the date of birth, regardless of the inclusive age label in the header.
function growthCurve(m,series,focusDay){
    const source=window.whoInfant?.[m.key];
    const table=source?.[profile.gender];
    const birth=dateNumber(profile.birthDate);
    const age=r=>dateNumber(dateKey(r.at))-birth;
    const focus=series.find(r=>dateKey(r.at)===focusDay)||series.at(-1);
    const pointDay=focus?age(focus):dateNumber(dayAt(0))-birth;
    const reason=!source?'参考表未加载':!table||!Number.isFinite(birth)?'请先在宝宝资料中填写性别和出生日期':
        pointDay<0||pointDay>=table.length?'所选测量不在出生至 730 日龄内':'';
    if(reason)return measuredOnly(m,series)+`<p class="hint">${reason}，仅展示实测数据。</p>`;
    const valid=series.filter(r=>age(r)>=0&&age(r)<table.length);
    const end=Math.min(table.length-1,Math.max(28,Math.ceil(Math.max(pointDay,...valid.map(age))/14)*14));
    const samples=table.slice(0,end+1);
    const values=valid.map(r=>r.value);
    const lo=Math.floor(Math.min(...samples.map(row=>row[0]),...values));
    const hi=Math.ceil(Math.max(...samples.map(row=>row[2]),...values));
    const x=d=>+(32+272*d/end).toFixed(2);
    const y=v=>+(137-118*(v-lo)/(hi-lo)).toFixed(2);
    const line=col=>samples.map((row,d)=>x(d)+','+y(row[col]));
    const measured=valid.map(r=>x(age(r))+','+y(r.value)).join(' ');
    const ticks=[0,.5,1].map(t=>lo+t*(hi-lo));
    const [low,mid,high]=table[pointDay];
    const rounded=v=>v.toFixed(m.key==='weight'?2:1);
    const title=m.key==='height'?'卧位身长':m.name;
    const unit=m.unit;
    return `<section class="growth-reference">
        <div class="ref-heading"><span>WHO · ${profile.gender}宝宝 · ${title} (${unit})</span><a target="_blank" rel="noopener noreferrer" href="https://www.who.int/tools/child-growth-standards/standards/${source.source}">数据来源 ↗</a></div>
        <svg viewBox="0 0 320 164" role="img" aria-label="${title}，从出生至 ${end} 日龄。浅色为第 3 至第 97 百分位，虚线为中位数，实线为宝宝实测值">
            ${ticks.map(v=>`<path d="M32 ${y(v)}H304" stroke="#e1e6df"/><text x="26" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}
            <polygon points="${line(0).concat(line(2).reverse()).join(' ')}" fill="#dcece0" fill-opacity=".9"/>
            <polyline points="${line(1).join(' ')}" stroke="#678977" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>
            <polyline points="${measured}" fill="none" stroke="#145d47" stroke-linejoin="round" stroke-width="2.5"/>
            ${valid.map(r=>`<circle cx="${x(age(r))}" cy="${y(r.value)}" r="${r===focus?4.5:3}" fill="${r===focus?'#145d47':'#fffefa'}" stroke="#145d47" stroke-width="1.8"><title>${age(r)} 日龄 · ${r.value} ${unit}</title></circle>`).join('')}
            ${[0,.25,.5,.75,1].map(r=>Math.round(end*r)).map(d=>`<text x="${x(d)}" y="157" text-anchor="${d===0?'start':d===end?'end':'middle'}">${d?d+' 天':'出生'}</text>`).join('')}
        </svg>
        <div class="ref-legend"><span>实测</span><span>中位数</span><span>P3–P97</span></div>
        <div class="ref-value"><span>${pointDay?pointDay+' 日龄':'出生时'}${focus?' · 实测 '+focus.value+' '+unit:''}</span><b>参考 ${rounded(low)}–${rounded(high)} ${unit}</b></div>
        <p class="ref-note">足月儿参考，未做早产校正。单次测量不能判断发育是否正常。</p>
        ${valid.length!==series.length?'<p class="ref-note">超出 0–730 日龄的记录仅在历史列表中显示。</p>':''}
        <details class="ref-guide"><summary>怎么看参考曲线？</summary>
        <p>浅色带表示同日龄、同性别的 WHO 标准中第 3 至第 97 百分位。虚线是第 50 百分位，本次对应 ${rounded(mid)} ${unit}。中位数不是必须达到的目标。</p>
        <p>适用于足月婴幼儿参考，按出生日为 0 天计算，未做早产校正。${m.key==='height'?'此阶段请记录平躺时量得的身长。':''}建议结合连续测量观察变化，有疑问请咨询儿保医生。</p></details>
        </section>`;
}

function measuredOnly(m,series){
    if(!series.length)return '<p class="hint">还没有测量记录，记下第一次测量吧。</p>';
    const values=series.map(r=>r.value),low=Math.min(...values),high=Math.max(...values);
    const first=series[0],last=series.at(-1);
    const start=dateNumber(dateKey(first.at)),days=dateNumber(dateKey(last.at))-start;
    const points=series.map(r=>[
        days?8+300*(dateNumber(dateKey(r.at))-start)/days:158,
        high===low?50:84-(r.value-low)/(high-low)*69
    ]);
    const caption=r=>shortDay(dateKey(r.at))+' · '+r.value+' '+m.unit;
    return `<svg viewBox="0 0 316 98" role="img" aria-label="${m.name}实测曲线，单位${m.unit}">
        <path d="M8 15H308M8 50H308M8 84H308" fill="none" stroke="#e6e9df" stroke-dasharray="4 4"/>
        <polyline points="${points.join(' ')}" fill="none" stroke="#528264" stroke-width="2.5"/>
        ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="#fffefa" stroke="#528264" stroke-width="2"><title>${caption(series[i])}</title></circle>`).join('')}</svg>
        <div><span>${caption(first)}</span><span>${series.length>1?caption(last):''}</span></div>`;
}
function showMeasurement(m,day,quick=false){
    const series=measurements(m);
    const existing=series.find(r=>dateKey(r.at)===day);
    const last=series.at(-1);
    if(!quick){
        sheet(m.name+'详情',`<div class="measurement">
            <div class="panel"><div class="last-size">最近测量 <b>${last?last.value+' '+m.unit:'—'}</b></div>
            <div class="growth-curve">${growthCurve(m,series,day)}</div></div>
            <button id="editMeasureDay" class="save">${existing?'修改':'记录'}${m.name}</button>
            <h3>历史记录 <small>${series.length} 次</small></h3>
            ${series.reverse().map(r=>`<button class="measure-history" data-date="${dateKey(r.at)}">${dateKey(r.at)}<b>${r.value} ${m.unit}</b> ›</button>`).join('')}
            </div>`);
        const edit=date=>{
            showMeasurement(m,date,true);
            backTo(()=>showMeasurement(m,day));
        };
        $('editMeasureDay').onclick=()=>edit(day);
        document.querySelectorAll('.measure-history').forEach(btn=>btn.onclick=()=>edit(btn.dataset.date));
        return;
    }
    sheet(m.name,`<div class="measurement">
        <p class="hint">${existing?'当天已有记录，保存后将更新原值':last?'最近测量 · '+shortDay(dateKey(last.at))+'　'+last.value+' '+m.unit:'首次测量'}</p>
        <form id="measureForm">
            <label>测量日期<input type="date" id="measureDay" required max="${dayAt(0)}" value="${day}"></label>
            <label>${m.key==='height'?'身长（卧位）':m.name}<input id="measureValue" type="number" inputmode="decimal" required step="0.01" min="0.01" placeholder="填写实测值" value="${existing?.value??''}">${m.unit}</label>
            <button class="save">${existing?'保存修改':'记录'+m.name}</button>
            ${existing?'<button type="button" id="removeMeasure">删除当天测量</button>':''}
        </form>
        </div>`);
    entryCard(m.key,existing,m.name);
    const date=$('measureDay');
    date.onchange=()=>{
        if(!date.value||!date.validity.valid)return;
        const returnAction=one('.sheetBack')?.onclick;
        showMeasurement(m,date.value,true);
        if(returnAction)backTo(returnAction);
    };
    function finish(message){
        closeSheet();persist();
        if($('recordsView').classList.contains('active')&&selectedDate!==day)selectDate(day);
        showToast(message);
    }
    $('measureForm').onsubmit=e=>{
        e.preventDefault();
        if(date.value!==day)return showMeasurement(m,date.value,quick);
        const value=$('measureValue').valueAsNumber;
        const saved=saveReading(m,day,value);
        saved.note=entryNote();
        finish('已更新'+m.name);if(!existing)window.previewSaved(saved);
    };
    if(existing)$('removeMeasure').onclick=()=>{
        removeWithUndo(existing);
    };
}
function handleMeasureClick(e){
    const button=e.target.closest('[data-measure],[data-add-measure]');
    if(!button)return false;
    const {measure,addMeasure}=button.dataset;
    showMeasurement(metrics.find(m=>m.key===(measure||addMeasure)),selectedDate,!!addMeasure);
    return true;
}
$('homeGrowth').onclick=handleMeasureClick;
window.editMeasurement=r=>showMeasurement(metrics.find(m=>m.key===r.metric),dateKey(r.at),true);
$('milestonesView').insertAdjacentHTML('afterbegin',`
    <div class="heading"><div class="avatar" id="growthAvatar" data-avatar></div><div><h1 id="growthTitle">成长</h1><small id="growthAge"></small></div><button id="addDay">${icon('plus')}添加</button></div>
    <header id="growthNav"><button id="returnGrowth">${icon('back')}成长</button></header>
    <div id="appointments"><h3>近期安排</h3><button id="allDays">全部安排 ›</button></div><div id="growthHub"></div>`);
$('milestonesView').insertAdjacentHTML('beforeend',`
    <section id="development" hidden><h3>成长瞬间</h3><div class="panel moments">${picture('baby')}<div><b>第一次对妈妈笑</b><small>${dayAt(-4)} · 午睡醒来，笑得眼睛都弯了。</small></div></div></section>`);
// Use the same per-child, per-day readings as the home growth curves.
window.checkupReadings={
    metrics,
    get:(m,day)=>measurements(m,day).find(r=>dateKey(r.at)===day)?.value,
    save(day,changes){
        changes.forEach(([m,v])=>saveReading(m,day,v));
        persist();
    }
};
const growthNav=$('growthNav');
growthNav.append($('milestoneTitle'),$('newMilestone'));
let growthPosition=0;
window.archiveNav=()=>{
    growthPosition=one('.diary-content').scrollTop;
    $('milestoneTitle').textContent='健康档案';
    $('newMilestone').innerHTML=icon('plus')+'补记';
    $('newMilestone').onclick=()=>$('logPast').click();
};
const addPlan=$('newMilestone').onclick;
function fullList(on,key='all'){
    if(on&&!$('milestonesView').matches('.full,.archive'))growthPosition=one('.diary-content').scrollTop;
    $('milestoneTitle').textContent='全部安排';
    $('newMilestone').innerHTML=icon('plus')+'添加';
    $('newMilestone').onclick=addPlan;
    $('milestonesView').classList.remove('archive');
    $('milestonesView').classList.toggle('full',on);
    milestones.list(key);
    one('.diary-content').scrollTop=on?0:growthPosition;window.scrollTo(0,0);
}
$('allDays').onclick=()=>fullList(true);
$('returnGrowth').onclick=()=>fullList(false);
window.openGrowthList=k=>fullList(true,k);
$('addDay').onclick=()=>$('newMilestone').click();

// Personal identity and feedback stay one tap away. Preferences are one level deeper.
const settings=$('settingsView');
const personal=document.createElement('div');
personal.id='personal';
personal.innerHTML=`<div class="heading"><h2>我的</h2><button id="gear" aria-label="设置">${icon('gear')}设置</button></div>
    <button class="person" id="user">${picture('mother')}<span><b id="nickname">沅沅妈妈</b><small>个人资料</small></span><i>›</i></button>
    <h3>我的家庭</h3>
    <div class="pref-list">
        <button class="pref-row" id="myBaby"><div class="avatar" data-avatar></div><span id="babyName"></span><i>›</i></button>
        <button class="pref-row" id="addBaby">${icon('plus')}添加宝宝</button>
        <button class="pref-row" id="familyHome">${icon('home')}首页默认显示<small></small><i>›</i></button>
        <div id="pastBabies"></div>
    </div>
    <div class="pref-list kinGroup">
        <button class="pref-row" id="family">${icon('family')}亲友<small></small><i>›</i></button>
    </div>
    <h3>帮助与反馈</h3><div class="pref-list" id="feedback"></div>
    <p class="hint">沅点 · V2 演示<br>日记刷新后还原，事项配置保存在本机</p>`;
const feedback=one('a.pref-row').parentElement;
feedback.previousElementSibling.remove();
[...feedback.children].forEach((a,i)=>{
    a.insertAdjacentHTML('afterbegin',icon(i?'mail':'chat'));
    if(!i){a.firstChild.nextSibling.textContent='小红书反馈';a.querySelector('span').remove();}
    personal.querySelector('#feedback').append(a);
});
feedback.remove();
const prefs=document.createElement('section');
prefs.setAttribute('aria-labelledby','prefsTitle');
prefs.id='preferences';
prefs.append(...settings.children);
settings.append(personal,prefs);
prefs.querySelector('h2').outerHTML=`<header class="prefsTop"><button id="returnMe" aria-label="返回我的">${icon('back')}我的</button><h2 id="prefsTitle">设置</h2></header>`;
const babyInfo=document.createElement('div');
babyInfo.id='babyInfo';
babyInfo.innerHTML=`<header class="prefsTop"><button id="fromBaby">${icon('back')}我的</button><h2>宝宝资料</h2></header>`;
for(const h of [...prefs.querySelectorAll('h3')]){
    if(['头像','宝宝资料'].includes(h.textContent))babyInfo.append(h,h.nextElementSibling);
    if(h.textContent==='本机数据'){
        h.nextElementSibling.hidden=true;
        h.hidden=true;
    }
}
babyInfo.insertAdjacentHTML('beforeend','<button id="archiveBaby">收起宝宝</button><p class="hint">从首页和成长中隐藏，记录仍保留。可在「我的家庭」恢复。</p>');
settings.append(babyInfo);
$('appearance').value=recall('appearance')||'auto';
$('appearance').onchange=e=>{remember('appearance',e.target.value);setAppearance();};
function mine(view){
    fillSettings();
    $('babyName').textContent=[profile.name,ageSummary(profile.birthDate).split(' · ')[0]].filter(Boolean).join(' · ');
    one('#myBaby .avatar').replaceChildren(...[...one('.baby .avatar').childNodes].map(n=>n.cloneNode(true)));
    if(view===personal)drawFamily();
    for(const el of [personal,prefs,babyInfo,familyPage])el.hidden=el!==view;
    one('.diary-content').scrollTop=0;window.scrollTo(0,0);
}
function openPreferences(){
    showPage('settings');
    mine(prefs);
    $('returnMe').focus({preventScroll:true});
}
$('gear').onclick=()=>{
    history.pushState({preferences:true},'','#settings');
    openPreferences();
};
$('returnMe').onclick=()=>{
    if(history.state?.preferences)history.back();
    else {
        history.replaceState(null,'',location.pathname+location.search);
        mine(personal);
        $('gear').focus({preventScroll:true});
    }
};
window.addEventListener('popstate',()=>{
    if(location.hash==='#settings')openPreferences();
    else if(!prefs.hidden&&settings.classList.contains('active')){
        mine(personal);
        $('gear').focus({preventScroll:true});
    }
});
$('fromBaby').onclick=()=>mine(personal);
$('myBaby').onclick=()=>mine(babyInfo);
// One simulated household, scoped to the current baby. No account or invitation leaves the page.
const familyPage=document.createElement('section');
familyPage.id='kin';
settings.append(familyPage);
const scopeNames={daily:'日常记录',plans:'大日子',growth:'生长数据',moments:'成长瞬间'};
const scopeHints={
    daily:'喂养、睡眠、尿布和练习趴',
    plans:'只显示下次预约的名称与日期',
    growth:'最近一次身长、体重和头围',
    moments:'仅限标记为亲友可见的内容'
};
const presets={care:['daily','plans','growth','moments'],read:['moments']};
let relatives=[
    {name:'爸爸',role:'care',scopes:[...presets.care]},
    {name:'奶奶',role:'read',scopes:[...presets.read]}
];
const memberLabel=m=>m.role==='care'?'共同照护':'仅查看';
const summary=m=>m.scopes.map(k=>scopeNames[k]).join('、');
const baby=()=>escapeHtml(profile.name||'宝宝');
const portrait=m=>`<span class="kin-face ${m.role}" aria-hidden="true">${escapeHtml(Array.from(m.name)[0])}</span>`;
function familyCount(){
    const active=relatives.filter(m=>!m.pending).length;
    const pending=relatives.length-active;
    one('#family small').textContent=(active?active+' 位亲友':'邀请亲友')+(pending?' · '+pending+' 待加入':'');
}
function kinScreen(title,back,content,action='',onAction=null){
    mine(familyPage);
    familyPage.innerHTML=`<header><button id="kinBack" aria-label="返回">${icon('back')}</button>
        <h2>${title}</h2><button id="kinAction" ${action?'':'hidden'}>${action}</button></header>${content}`;
    if($('saveKin'))watchEditor(familyPage);
    $('kinBack').onclick=back;
    $('kinAction').onclick=onAction;
}
function familyList(){
    familyCount();
    const members=relatives.filter(m=>!m.pending);
    const waiting=relatives.filter(m=>m.pending);
    const row=m=>`<div class="kin-row">
        <button data-edit="${relatives.indexOf(m)}">${portrait(m)}
        <span><b>${escapeHtml(m.name)}</b><small>${memberLabel(m)} · ${m.scopes.length} 项</small></span></button>
        <button data-see="${relatives.indexOf(m)}">${m.pending?'查看邀请':'看对方视角'} ›</button></div>`;
    kinScreen('亲友',()=>mine(personal),`
        <div class="kin-baby"><div>${picture('baby')}<b>${baby()}的亲友</b></div>
        <small>仅共享这个宝宝的指定内容</small></div>
        <h3>家庭成员 · ${members.length+1}</h3>
        <div class="kin-group"><div class="kin-row owner">${picture('mother')}<span><b>我 · ${escapeHtml($('nickname').textContent)}</b><small>管理员 · 管理邀请与权限</small></span></div>
        ${members.map(row).join('')}</div>
        ${waiting.length?`<h3>待加入 · ${waiting.length}</h3><div class="kin-group">${waiting.map(row).join('')}</div>`:''}
        <button class="kin-primary" id="invite">${icon('plus')}邀请亲友</button>
        <p>点成员姓名调整权限。体检单、私密备注和账号资料始终不共享。</p>
        <p class="kin-note">演示家庭 · 邀请不会发出，刷新后还原</p>`);
    $('invite').onclick=()=>editMember();
    familyPage.querySelectorAll('[data-edit]').forEach(btn=>btn.onclick=()=>editMember(relatives[btn.dataset.edit]));
    familyPage.querySelectorAll('[data-see]').forEach(btn=>btn.onclick=()=>{
        const m=relatives[btn.dataset.see];
        if(m.pending)inviteReview(m);else asGuest(m);
    });
}
function editMember(member){
    const draft=member?{...member,scopes:[...member.scopes]}:{role:'read',name:'',scopes:[...presets.read]};
    const title=member?'亲友权限':'邀请亲友';
    function draw(){
        const care=draft.role==='care';
        kinScreen(title,familyList,`
            <label class="kin-input">亲友称呼<input id="kinName" placeholder="填写称呼，如外婆" maxlength="8" value="${escapeHtml(draft.name)}"></label>
            <h3>选择角色</h3>
            <div class="kin-roles">${['read','care'].map(role=>`<button data-role="${role}" aria-pressed="${draft.role===role}"><b>${memberLabel({role})}</b><small>${role==='read'?'不能更改记录':'可一起记日常'}</small></button>`).join('')}</div>
            <h3>共享范围 · ${baby()}</h3>
            <div class="kin-group">${Object.keys(scopeNames).map(k=>`<label class="kin-scope"><span><b>${scopeNames[k]}</b>
                <small>${k==='daily'&&care?'可新增、接手计时、修改自己记录':scopeHints[k]}</small></span>
                <input type="checkbox" value="${k}" ${draft.scopes.includes(k)?'checked':''} ${care&&k==='daily'?'disabled':''}></label>`).join('')}</div>
            <p>${care?'除日常记录外，其他已选内容仅可查看。':'所有已选内容仅可查看。'}亲友无法邀请他人、导出备份或查看医疗附件。</p>
            <div class="editActions"><button class="kin-primary" id="saveKin">${member?'保存权限':'预览邀请'}</button>
            ${member?`<button id="removeKin">${member.pending?'撤回邀请':'移除亲友'}</button>`:''}</div>`);
        const name=$('kinName');
        function validate(){
            draft.name=name.value.trim();
            $('saveKin').disabled=!draft.name||!draft.scopes.length;
        }
        name.oninput=validate;
        validate();
        familyPage.querySelectorAll('[data-role]').forEach(btn=>btn.onclick=()=>{
            if(draft.role===btn.dataset.role)return;
            draft.role=btn.dataset.role;
            draft.scopes=draft.scopes.filter(k=>k!=='daily');
            if(draft.role==='care')draft.scopes.unshift('daily');
            draw();
        });
        familyPage.querySelectorAll('.kin-scope input').forEach(input=>input.onchange=()=>{
            draft.scopes=[...familyPage.querySelectorAll('.kin-scope input:checked')].map(el=>el.value);
            validate();
        });
        $('saveKin').onclick=()=>{
            if(member){
                Object.assign(member,draft);
                familyList();showToast('已更新演示权限');
            }else inviteReview(draft,draw);
        };
        if(member)$('removeKin').onclick=()=>removeMember(member);
    }
    draw();
}
function removeMember(member){
    const action=member.pending?'撤回邀请':'移除亲友';
    sheet(action,`<p>${member.pending?'撤回后，原邀请将失效。':'移除后，'+escapeHtml(member.name)+'将无法继续查看'+baby()+'的内容。已保存的副本无法收回。'}</p>
        <button id="confirmRemove">确认${action}</button><button class="kin-cancel" id="cancelRemove">取消</button>`);
    $('cancelRemove').onclick=closeSheet;
    $('confirmRemove').onclick=()=>{
        relatives.splice(relatives.indexOf(member),1);
        closeSheet();familyList();showToast('已'+action);
    };
}
function inviteReview(m,back){
    kinScreen(m.pending?'待加入':'预览邀请',back||familyList,`
        <div class="kin-baby"><b>${escapeHtml(m.name)}，一起见证${baby()}的成长</b>
            <small>${m.pending?'等待对方接受邀请':'对方接受后才能看到共享内容'}</small></div>
        <h3>邀请详情</h3><div class="kin-group">
        <div class="kin-field">宝宝<b>${baby()}</b></div>
        <div class="kin-field">角色<b>${memberLabel(m)}</b></div>
        <div class="kin-field">可见<b>${summary(m)}</b></div></div>
        <p>只在本机演示，不会发送消息或生成真实邀请链接。</p>
        <button id="acceptKin" class="kin-primary">${m.pending?'模拟对方接受':'生成演示邀请'}</button>
        ${m.pending?'<button id="removeKin">撤回邀请</button>':''}`);
    $('acceptKin').onclick=()=>{
        if(!m.pending){
            m.pending=true;relatives.push(m);familyCount();inviteReview(m);
        }else{
            m.pending=false;familyCount();asGuest(m);
        }
    };
    if(m.pending)$('removeKin').onclick=()=>removeMember(m);
}
function asGuest(m){
    const shared=k=>m.scopes.includes(k);
    const care=m.role==='care'&&shared('daily');
    let body='';
    if(shared('daily')){
        const latest=records.filter(r=>r.type!=='routine'&&r.type!=='measurement'&&Date.parse(r.at)<=Date.now()).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,3);
        const daily=latest.map(r=>{
            const key=r.type==='feed'?feedKind(r):Object.keys(label).find(k=>matches(k,r));
            return `<div class="kin-event">${picture(key||'pee')}${label[key]||'尿布'}<small>${dateKey(r.at)===dayAt(0)?'今天':dateKey(r.at)} ${hm(r.at)}</small></div>`;
        }).join('');
        body+=`<h3>最近记录</h3><div class="kin-group">${daily||'<p>还没有记录</p>'}</div>
            ${care?'<p>可新增日常记录、接手计时，只能修改本人记录。</p>':''}`;
    }
    if(shared('plans')){
        const next=milestones.nextAppointment();
        body+=`<h3>下一件大日子</h3><div class="kin-group kin-field">${next?escapeHtml(next.title)+'<small>'+escapeHtml(next.time)+'</small>':'暂无已预约的日程'}</div>`;
    }
    if(shared('growth'))body+=`<h3>生长数据</h3><div class="kin-group kin-metrics">${metrics.map(m=>`<div><small>${m.name}</small><b>${measurements(m).at(-1)?.value??'—'} ${m.unit}</b></div>`).join('')}</div>`;
    if(shared('moments'))body+=`<h3>成长瞬间</h3><div class="kin-group kin-moment">${one('.moments').innerHTML}</div>`;
    kinScreen('亲友视角',familyList,`<div class="kin-view">${portrait(m)}<div><b>${escapeHtml(m.name)}眼中的${baby()}</b>
        <small>${memberLabel(m)} · ${m.scopes.length} 项可见</small></div></div>
        ${body}<p class="kin-note">正在预览对方可见的内容 · 仅作展示</p><button id="exitGuest">退出预览</button>`,'改权限',()=>editMember(m));
    $('exitGuest').onclick=familyList;
}
familyCount();
$('family').onclick=familyList;
$('user').onclick=()=>{
    sheet('个人资料','<div class="field"><label for="alias">昵称</label><input id="alias" maxlength="18"></div><button class="save" id="saveName">保存</button>');
    $('alias').value=$('nickname').textContent;
    $('saveName').onclick=()=>{$('nickname').textContent=$('alias').value.trim()||$('nickname').textContent;closeSheet();};
};
// Keep separate in-memory diaries for each baby. Only presentation preferences persist.
function homeConfig(){
    return {items:[...routines.values()],migrated,pinnedMetrics,cards,styles,descending,hideGrowth:$('homeGrowth').hidden};
}
function captureChild(){
    return {profile,records,localStorage,relatives,preferences,config:homeConfig(),order,folded};
}
function makeTwin(copy){
    const items=[...initialRoutines,...activities.map(([id,name,,method])=>({id,name,method,symbol:id,frequency:'rare'}))];
    const standard={items,cards:[...defaults,...activities.map(a=>a[0])],styles:{},pinnedMetrics:[],descending:true,migrated:true,hideGrowth:false};
    let config=copy?structuredClone(homeConfig()):standard;
    let layout=copy?{order:[...order],folded:[...folded]}:{order:defaultOrder,folded:['growth','activity']};
    try{
        config=JSON.parse((importedPreview?privatePrefs:window.localStorage).getItem('twin-'+configKey))||config;
        layout=JSON.parse((importedPreview?privatePrefs:window.localStorage).getItem(storage+'twin-layout'))||layout;
    }catch{}
    try{
        (importedPreview?privatePrefs:window.localStorage).setItem('twin-'+configKey,JSON.stringify(config));
        (importedPreview?privatePrefs:window.localStorage).setItem(storage+'twin-layout',JSON.stringify(layout));
    }catch{}
    const diary=previewStorage();
    diary.setItem(sleepKey,ago(24));
    const entries=[
        {type:'feed',method:'母乳',milk:'母乳',side:'右侧',at:ago(52),endedAt:ago(38)},
        {type:'diaper',detail:'大便',at:ago(83)},
        {type:'sleep',at:ago(206),minutes:94},
        {type:'feed',method:'母乳',milk:'母乳',side:'左侧',at:ago(219),endedAt:ago(208)},
        {type:'measurement',metric:'weight',value:4.5,detail:'体重 4.5 kg',at:ago(1500)}
    ];
    return {preferences:{...defaultPreferences},profile:{growthPlan:birthdayPlan.defaults(),name:'小满',gender:'男',birthDate:profile.birthDate},localStorage:diary,
        records:entries.map((r,i)=>({...r,id:'twin-sample-'+i})),relatives:[],config,
        order:[...layout.order],folded:new Set(layout.folded)};
}
function switchChild(id,reload=false){
    if(id===currentChild&&!reload)return;
    if(!reload)children[currentChild]=captureChild();
    currentChild=id;
    const next=children[id];
    ({profile,records,localStorage,relatives,order,folded}=next);
    preferences=next.preferences||{...defaultPreferences};
    const config=next.config;
    for(const k of routines.keys()){
        delete label[k];
        if(!symbols[k])delete art[k];
    }
    routines.clear();
    config.items.forEach(storeRoutine);
    ({cards,styles,pinnedMetrics,descending,migrated}=config);
    $('homeGrowth').hidden=config.hideGrowth;
    if(!measures().has(trend.metric))trend.metric='feed';

    $('toast').classList.remove('show');
    $('toast').replaceChildren();
    editingId=null;
    arrangeHome();
    updateBabyIdentity();
    renderAvatar(localStorage.getItem(avatarKey)||defaultPortrait(id));
    familyCount();
    milestones.switchChild(id);
    one('.moments svg').outerHTML=picture(id?'tummy':'baby');
    one('.moments b').textContent=id?'第一次抬头':'第一次对妈妈笑';
    one('.moments small').textContent=id?dayAt(-2)+' · 趴着玩时，抬头看了看我。':dayAt(-4)+' · 午睡醒来，笑得眼睛都弯了。';
    expireFeed();
    updateTimerLabel();
    selectDate(selectedDate);
    if($('recordsView').classList.contains('active'))$('dashboard').scrollTop=0;
    if(!reload&&$('settingsView').classList.contains('active'))mine(personal);
}
function defaultPortrait(id){
    const svg=picture('baby').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(id?svg.replace('#f4dbba','#c7dbee').replace('</svg>','<path d="M33 14l3-8 5 6 6-1-4 8z" fill="#6998bc"/></svg>'):svg);
}
function portraitFor(id){
    const src=children[id].localStorage.getItem(avatarKey)||defaultPortrait(id);
    return '<img alt="" src="'+escapeHtml(src)+'">';
}
function childName(id){
    return escapeHtml(children[id].profile.name||'宝宝');
}
// Combined view reads active diaries. Bind an editor to one diary only on action.
function combined(){
    return twins&&viewChild==='all'&&$('recordsView').classList.contains('active');
}
function withOwner(id,action){
    if(id!==currentChild){
        const positions=[$('combinedCards'),$('historyContent'),$('dayScroll')].map(el=>[el,el.scrollTop]);
        switchChild(id);
        for(const [el,y] of positions)el.scrollTop=y;
    }
    action();
}
function chooseOwner(title,action){
    if(!combined())return action();
    sheet(title,'<div class="chooseOwner">'+activeIds().map(id=>'<button data-owner="'+id+'">'+portraitFor(id)+childName(id)+'<i>›</i></button>').join('')+'</div>');
    one('.chooseOwner').onclick=e=>{
        const btn=e.target.closest('button');
        if(btn)withOwner(+btn.dataset.owner,action);
    };
}
function pairStyle(id,k){
    const config=children[id].config;
    const style=config.styles[k];
    const index=style?.color??defaultColors[k]??5;
    const symbol=style?.symbol||config.items.find(x=>x.id===k)?.symbol||k;
    return {symbol,css:'--text:var(--item'+index+','+palette[index]+');--tone:color-mix(in srgb,var(--text) 10%,var(--paper))'};
}
function pairName(id,k){
    const item=children[id].config.items.find(x=>x.id===k);
    return item?escapeHtml(item.name):label[k]||metrics.find(m=>m.key===k)?.name;
}
function pairRow(id,k,item,rows,timer){
    const today=selectedDate===dayAt(0);
    const metric=metrics.find(m=>m.key===k);
    const belongs=r=>metric?r.metric===k:item?r.routineId===k:k==='feed'?matches('nursing',r):matches(k,r);
    const daily=rows.filter(x=>belongs(x.record));
    const last=children[id].records.filter(r=>belongs(r)&&dateKey(r.at)<=selectedDate).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
    const count=daily.filter(x=>!x.record.continued).length;
    const done=(item?.daily||metric)&&daily.length>0;
    const active=today&&timer;
    const minutes=last?Math.max(0,Math.floor((Date.now()-Date.parse(last.at)-(['sleep','tummy'].includes(k)?countedDuration(last):0))/60000)):0;
    const agoText=minutes>=1440?Math.floor(minutes/1440)+'天前':minutes?span(minutes)+'前':'刚刚';
    let caption=!last?'暂无记录':!today?relativeTime(last,selectedDate):
        k==='sleep'?(minutes?'醒来 '+span(minutes):'刚醒来'):
        k==='feed'&&last.side?escapeHtml(last.side)+' · '+agoText:isBottle(k)&&last.amount?last.amount+' ml · '+agoText:agoText;
    let stat=count+' 次';
    if(item?.method==='value'&&last?.value!=null)stat=last.value+' '+escapeHtml(last.unit);
    if(isBottle(k))stat=daily.reduce((n,x)=>n+(x.record.amount||0),0)+' ml';
    if(['sleep','tummy'].includes(k))stat=span(duration(daily)).replace('小时','时');
    if(item?.daily){
        caption=done?hm(daily.at(-1).record.at)+' 已完成':'待完成'+(item.time?' · '+item.time:'');
    }
    if(item?.frequency==='rare')caption=relativeTime(last,selectedDate);
    if(metric){
        stat=last?last.value+' '+metric.unit:'—';
        caption=relativeTime(last,selectedDate);
    }
    if(active)caption='<time data-timer="'+timer+'"></time>';
    const action=active?k==='sleep'?'醒来':'结束':done?'修改':!today?'补记':timed.includes(k)?'开始':item?.daily?'完成':'记录';
    const name=pairName(id,k);
    return `<div class="pairRow${active?' isRunning':''}" data-owner="${id}" data-item="${k}">
        <button class="pairInfo" aria-label="查看${childName(id)}的${name}详情">
          <span>${portraitFor(id)}<b>${childName(id)}</b>${item?.daily?'':'<em>'+stat+'</em>'}</span>
          <small>${caption}</small>
        </button>
        <button class="pairAction" aria-label="${childName(id)}，${action}${name}">${icon(active?'stop':done?'edit':action==='开始'?'play':'plus')}${action}</button></div>`;
}
const pairedFold=new Set(['activity','growth']);
function renderPairs(){
    children[currentChild]=captureChild();
    const sections=Object.fromEntries(defaultOrder.map(k=>[k,new Map()]));
    const combinedRows=[],timers=[];
    let completed=0,total=0;
    children.forEach((child,id)=>{
        if(child.profile.archived)return;
        const rows=timelineRows(calendarEntries(child.records).filter(r=>dateKey(r.at)===selectedDate));
        combinedRows.push(...rows.map(row=>({...row,owner:id})));
        const cfg=child.config;
        const keys=new Set(cfg.cards);
        for(const k of [...timed,...cfg.items.map(i=>i.id)]){
            if(child.localStorage.getItem('little-days-active-'+k))keys.add(k);
        }
        for(const m of metrics)if(!cfg.hideGrowth||cfg.pinnedMetrics.includes(m.key))keys.add(m.key);
        for(const k of keys){
            const item=cfg.items.find(x=>x.id===k);
            const section=metrics.some(m=>m.key===k)?'growth':item?.daily?'care':item?.frequency==='rare'?'activity':'common';
            const name=pairName(id,k);
            const key=JSON.stringify([item?'routine':k,name,item?.method||'count',item?.unit||'']);
            const timer=child.localStorage.getItem('little-days-active-'+k);
            const group=sections[section];
            if(!group.has(key))group.set(key,{id,k,name,rows:[],active:[]});
            const card=group.get(key);
            if(timer){
                const hint=childName(id)+' · '+name+' <time data-timer="'+timer+'"></time>';
                card.active.push(hint);
                timers.push('<button data-owner="'+id+'" data-item="'+k+'">'+hint+' ›</button>');
            }
            if(item?.daily){
                total++;
                if(rows.some(x=>x.record.routineId===k))completed++;
            }
            if(!timeline)card.rows.push(pairRow(id,k,item,rows,timer));
        }
    });
    $('live').replaceChildren();
    if(timeline){
        $('live').innerHTML=timers.join('');
        renderAxis(combinedRows.sort((a,b)=>Date.parse(a.record.at)-Date.parse(b.record.at)));
    }else{
        $('combinedCards').innerHTML=defaultOrder.map(section=>{
            const groups=[...sections[section].values()];
            if(!groups.length)return '';
            const closed=pairedFold.has(section);
            const active=groups.flatMap(x=>x.active);
            const hint=closed&&active.length?active[0]+(active.length>1?' 等':''):section==='care'?completed+' / '+total:closed?groups.length+' 项':'';
            const head=`<button class="pairFold" data-section="${section}" aria-expanded="${!closed}">${sectionNames[section]}<small>${hint}</small>${icon('back')}</button>`;
            return head+(closed?'':groups.map(({id,k,name,rows})=>{
                const t=pairStyle(id,k);
                return `<section class="pairCard" style="${t.css}"><div>${art[t.symbol]?picture(t.symbol):icon(k)}<b>${name}</b></div><div>${rows.join('')}</div></section>`;
            }).join(''));
        }).join('')||'<p class="empty">可在「管理」中添加常用事项</p>';
    }
    updateTimes();
}
function pairClick(e){
    const btn=e.target.closest('button');
    if(!btn)return;
    const section=btn.dataset.section;
    if(section){
        if(pairedFold.has(section))pairedFold.delete(section);else pairedFold.add(section);
        return renderPairs();
    }
    const row=btn.closest('[data-owner]');
    if(!row)return;
    const k=row.dataset.item;
    withOwner(+row.dataset.owner,()=>{
        const m=metrics.find(x=>x.key===k);
        if(m)return showMeasurement(m,selectedDate,btn.classList.contains('pairAction'));
        if(btn.classList.contains('pairInfo'))return itemDetails(k);
        if(btn.closest('#live'))selectDate(dayAt(0));
        applyCard(k);
    });
}

function childCard(id){
    const age=ageSummary(children[id].profile.birthDate).split(' · ')[0]||'未设生日';
    return '<button data-child="'+id+'" aria-pressed="'+(!combined()&&currentChild===id)+'">'+portraitFor(id)+
        '<span><b>'+childName(id)+'</b><small>'+age+'</small></span>'+icon('checked')+'</button>';
}
function drawChildren(){
    children[currentChild].profile=profile;
    window.twinName=twins?profile.name:'';
    one('.baby').classList.toggle('twins',twins);
    const all=$('recordsView').classList.contains('active')?'<button data-child="all" aria-pressed="'+combined()+'">全部</button>':'';
    $('childTabs').innerHTML=twins?all+activeIds().map(childCard).join(''):'';
    $('childTabs').classList.toggle('many',activeIds().length>2);
    const tabs=$('childTabs'),active=tabs.querySelector('[aria-pressed=true]');
    if(active&&tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=active.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2;
}
const activeIds=()=>children.flatMap((d,i)=>d.profile.archived?[]:[i]);
let homeDefault=0;
const scenes=new Map(),sceneNames={single:'单宝宝',twins:'双胞胎',siblings:'二胎家庭'};
function familyRow(id){
    const data=children[id].profile;
    return '<button class="pref-row" data-profile="'+id+'">'+portraitFor(id)+'<b>'+childName(id)+'</b><small>'+(ageSummary(data.birthDate).split(' · ')[0]||'未设生日')+'</small><i>'+(data.archived?'恢复':'›')+'</i></button>';
}
function drawFamily(){
    children[currentChild].profile=profile;
    const ids=activeIds(),archived=children.flatMap((d,i)=>d.profile.archived?[i]:[]);
    $('myBaby').hidden=ids.length!==1;
    $('familyChildren').innerHTML=ids.length>1?ids.map(familyRow).join(''):'';
    $('familyHome').hidden=ids.length<2;
    $('familyHome').querySelector('small').textContent=homeDefault==='all'?'全部宝宝':children[homeDefault]?.profile.name||'宝宝';
    $('pastBabies').hidden=!archived.length;
    $('pastBabies').innerHTML='<h4>已收起</h4>'+archived.map(familyRow).join('');
    const custom=importedPreview||children.some(d=>d.profile.previewId);
    $('pickScene').textContent=(custom&&children.length>1?'多宝宝':sceneNames[scene])+'演示 ⌄';
    $('archiveBaby').hidden=ids.length<2;
    familyCount();
}
function displayHome(id,saveDefault=false){
    const ids=activeIds();
    twins=ids.length>1;
    homeDefault=viewChild=twins&&id==='all'?'all':ids.includes(id)?id:ids[0];
    if(saveDefault&&scene!=='single'&&!importedPreview&&!children.some(d=>d.profile.previewId))remember(scene+'Default',String(homeDefault));
    switchChild(viewChild==='all'?(ids.includes(currentChild)?currentChild:ids[0]):viewChild);
    drawChildren();renderHistory();mine(personal);
}
function archiveBaby(){
    if(activeIds().length<2)return;
    if([...timed,...routines.keys()].some(running))return showToast('请先结束这位宝宝正在进行的计时');
    if(!confirm('收起「'+profile.name+'」？首页和成长将隐藏这位宝宝。记录和照片会保留，可在「我的家庭」恢复。'))return;
    profile.archived=true;
    children[currentChild]=captureChild();
    displayHome(homeDefault);
    showToast('已收起，可在「我的家庭」恢复');
}
function familyOptions(){
    return activeIds().map(i=>'<option value="'+i+'">'+childName(i)+'</option>').join('')+'<option value="all">全部宝宝</option>';
}
function changeScene(next,copy=true){
    closeSheet();
    if(next===scene)return;
    children[currentChild]=captureChild();
    scenes.set(scene,{group:children.slice(),currentChild,viewChild,homeDefault,draftSpace,importedPreview,growth:milestones.familyState()});
    scene=next;
    let state=scenes.get(next);
    if(!state){
        const first=scenes.get('single').group[0];
        const little={profile:{growthPlan:birthdayPlan.defaults(),name:'小沅',gender:'女',birthDate:dayAt(-40)},records:structuredClone(sampleDiary),
            relatives:[],preferences:{...defaultPreferences},localStorage:previewStorage(),config:structuredClone(first.config),order:[...first.order],folded:new Set(first.folded)};
        const group=[little];
        if(next==='twins'){
            const twin=makeTwin(copy);
            twin.profile.birthDate=little.profile.birthDate;
            group.push(twin);
        }else{
            const today=now();today.setFullYear(today.getFullYear()-3);
            const big={...little,profile:{growthPlan:birthdayPlan.defaults(),name:'小沅',gender:'女',birthDate:dateKey(today)},records:[
                {id:'older-sleep',type:'sleep',at:ago(185),minutes:72},
                {id:'older-height',type:'measurement',metric:'height',value:96,at:ago(1440),detail:'身高 96 cm'}],
                config:structuredClone(backupDefaults),localStorage:previewStorage(),relatives:[],preferences:{...defaultPreferences},folded:new Set(['care']),order:[...defaultOrder]};
            big.config.cards=['sleep','stool',...activities.map(a=>a[0])];
            little.profile={growthPlan:birthdayPlan.defaults(),name:'小满',gender:'男',birthDate:dayAt(-42)};
            group.splice(0,1,big,little);
        }
        const saved=recall(next+'Default')??(next==='twins'?recall('twinView'):null);
        const target=['0','1','all'].includes(saved)?(saved==='all'?'all':Number(saved)):next==='siblings'?1:'all';
        state={group,currentChild:target==='all'?0:target,viewChild:target,homeDefault:target,draftSpace:next,importedPreview:false};
    }
    children.splice(0,children.length,...state.group);
    ({viewChild,homeDefault,draftSpace,importedPreview}=state);
    twins=activeIds().length>1;
    milestones.loadFamily(state.growth,next);
    filter='all';
    switchChild(state.currentChild,true);
    milestones.render();
    renderHistory();drawChildren();drawFamily();
    const url=new URL(location.href);
    url.searchParams.set('scene',next);
    history.replaceState(history.state,'',url);
    if($('settingsView').classList.contains('active'))mine(personal);
}
function scenePicker(){
    sheet('切换演示场景','<div id="scenes">'+Object.entries(sceneNames).map(([key,name])=>
        '<button data-scene="'+key+'" aria-pressed="'+(scene===key)+'"><span><img alt="" src="'+defaultPortrait(0)+'">'+(key==='single'?'':'<img alt="" src="'+defaultPortrait(1)+'">')+'</span><b>'+name+'<small>'+
        (scenes.has(key)||key===scene?'本次预览 · '+(key===scene?children:scenes.get(key).group).length+' 位宝宝':key==='siblings'?'大宝 3 岁 · 二宝 42 天':key==='twins'?'同龄宝宝 · 一起记录':'一位宝宝')+'</small></b>'+icon('checked')+'</button>').join('')+
        (scene!=='twins'&&!scenes.has('twins')?'<label><input type="checkbox" id="copyHome" checked>双胞胎沿用当前宝宝的首页布局</label>':'')+
        (activeIds().length===2?'<button id="copyCurrent">为'+childName(currentChild)+'沿用'+childName(activeIds().find(i=>i!==currentChild))+'的首页布局</button>':'')+
        '<p class="hint">各场景独立。切换保留本次操作，刷新后恢复示例。</p><small>沅点 · '+$('previewVersion').textContent+'</small></div>');
    if($('copyCurrent'))$('copyCurrent').onclick=()=>{
        const other=children[activeIds().find(i=>i!==currentChild)];
        if(!confirm('复制首页分组顺序和折叠状态？不会更改事项、记录或计时。'))return;
        order=[...other.order];folded=new Set(other.folded);
        saveLayout();arrangeHome();renderHistory();closeSheet();showToast('已复制首页布局');
    };
    $('scenes').onclick=e=>{
        const button=e.target.closest('[data-scene]');
        if(button)changeScene(button.dataset.scene,$('copyHome')?.checked??true);
    };
}
function selectChild(value){
    if($('recordsView').classList.contains('active')||viewChild!=='all'){
        viewChild=value;
        if(scene==='twins'&&!importedPreview&&!children.some(d=>d.profile.previewId||d.profile.archived)&&recall('twinsDefault')==null)remember('twinView',String(viewChild));
    }
    if(value!=='all')switchChild(value);
}
let draftSpace='sample';
window.diaryIdentity=()=>draftSpace+'-'+currentChild+'-'+(profile.previewId||'');
function newBaby(){
    sheet('添加宝宝',`<form id="newChildForm">
        <label id="childPhoto"><img src="${defaultPortrait(children.length)}" alt="">选择头像<input type="file" accept="image/*"><input type="hidden" id="photoChanged"></label>
        <div class="field"><label for="childName">宝宝昵称</label><input id="childName" maxlength="20" required placeholder="例如，小禾"></div>
        <div class="field"><label for="childBirth">出生日期</label><input id="childBirth" type="date" required max="${dayAt(0)}"></div>
        <div class="field"><label for="childGender">性别</label><select id="childGender"><option value="">暂不填写</option><option>女</option><option>男</option></select></div>
        <div class="field"><label for="childHome">首页默认显示</label><select id="childHome"><option value="new">新宝宝</option>${familyOptions()}</select></div>
        <div class="planOptions" id="childPlan"></div>
        <label class="copyLayout"><input type="checkbox" id="childCopy">沿用${childName(currentChild)}的首页布局</label>
        <p class="hint">仅复制分组顺序和折叠状态。记录与计时独立，刷新前请先导出备份。</p>
        <div class="editActions"><button class="save">添加宝宝</button></div></form>`);
    const readPlan=birthdayPlan.fields($('childPlan'),$('childBirth'));
    let photo=null;
    const save=one('#newChildForm .save'),preview=one('#childPhoto img'),changed=$('photoChanged');
    one('#childPhoto input').onchange=async e=>{
        const file=e.target.files[0];
        if(!file)return;
        const url=URL.createObjectURL(file),img=new Image();
        save.disabled=e.target.disabled=true;
        try{
            img.src=url;await img.decode();
            const canvas=document.createElement('canvas'),edge=Math.min(img.naturalWidth,img.naturalHeight);
            canvas.width=canvas.height=320;
            canvas.getContext('2d').drawImage(img,(img.naturalWidth-edge)/2,(img.naturalHeight-edge)/2,edge,edge,0,0,320,320);
            preview.src=photo=canvas.toDataURL('image/jpeg',.88);changed.value='yes';
        }catch{showToast('照片无法读取，请换一张');}
        finally{URL.revokeObjectURL(url);save.disabled=e.target.disabled=false;}
    };
    $('newChildForm').onsubmit=e=>{
        e.preventDefault();
        const name=$('childName').value.trim();
        if(!name)return $('childName').focus();
        const birthDate=$('childBirth').value;
        if(children.some(c=>c.profile.name===name&&c.profile.birthDate===birthDate))return showToast('已存在相同昵称和生日的宝宝');
        const id=children.length;
        const info={name,birthDate,growthPlan:readPlan(),gender:$('childGender').value,previewId:crypto.randomUUID()};
        children.push({profile:info,records:[],preferences:{...defaultPreferences},localStorage:previewStorage(),
            config:structuredClone(backupDefaults),order:[...defaultOrder],folded:new Set(['activity','growth']),relatives:[]});
        if(photo)children[id].localStorage.setItem(avatarKey,photo);
        if($('childCopy').checked){children[id].order=[...order];children[id].folded=new Set(folded);}
        const choice=$('childHome').value;
        milestones.addChild(id);
        closeSheet();
        if(choice==='all')switchChild(id);
        displayHome(choice==='new'?id:choice==='all'?'all':Number(choice));
        showToast('已添加 '+name);
    };
}
function initChildren(){
    $('addBaby').onclick=newBaby;
    children[0]=captureChild();
    sampleDiary=structuredClone(records);
    window.planPeers=()=>activeIds().filter(i=>i!==currentChild&&profile.birthDate&&children[i].profile.birthDate===profile.birthDate).map(i=>children[i].profile);
    $('archiveBaby').onclick=archiveBaby;
    $('pastBabies').onclick=e=>{
        const btn=e.target.closest('[data-profile]');
        if(!btn)return;
        const id=Number(btn.dataset.profile);
        if(!confirm('恢复「'+children[id].profile.name+'」？将重新出现在首页和成长中。'))return;
        delete children[id].profile.archived;
        displayHome(homeDefault);showToast('已恢复宝宝');
    };
    $('familyHome').onclick=()=>{
        sheet('首页默认显示','<div id="scenes">'+[...activeIds(),'all'].map(id=>'<button data-home="'+id+'" aria-pressed="'+(id===homeDefault)+'">'+(id==='all'?'全部宝宝':portraitFor(id)+childName(id))+icon('checked')+'</button>').join('')+'</div>');
        $('scenes').onclick=e=>{
            const id=e.target.closest('[data-home]')?.dataset.home;
            if(id!=null){closeSheet();displayHome(id==='all'?id:Number(id),true);}
        };
    };
    one('.baby').insertAdjacentHTML('afterbegin','<div id="childTabs" aria-label="切换宝宝"></div>');
    $('myBaby').insertAdjacentHTML('beforebegin','<div id="familyChildren"></div>');
    $('myBaby').parentElement.previousElementSibling.insertAdjacentHTML('beforeend','<button id="pickScene"></button>');
    $('sceneMenu').onclick=$('pickScene').onclick=scenePicker;
    $('familyChildren').onclick=e=>{
        const btn=e.target.closest('[data-profile]');
        if(btn){switchChild(Number(btn.dataset.profile));mine(babyInfo);}
    };
    $('childTabs').onclick=e=>{
        const btn=e.target.closest('[data-child]');
        if(!btn)return;
        const value=btn.dataset.child;
        selectChild(value==='all'?'all':Number(value));

        drawChildren();
        renderHistory();
    };
    window.refreshChildren=drawChildren;
    drawFamily();
    const requested=new URLSearchParams(location.search).get('scene');
    if(['twins','siblings'].includes(requested))changeScene(requested);
}
function entryOwner(k,previous){
    const group=one('.entryFields');
    const owner=document.createElement('button');
    owner.type='button';
    owner.id='entryOwner';
    const locked=$('eventTime')?.disabled||($('routineLog')&&!previous&&running(k));
    owner.disabled=!!locked;
    owner.innerHTML=portraitFor(currentChild)+'<b>'+childName(currentChild)+'</b>'+(locked?'':' ⌄');
    group.before(owner);
    owner.onclick=()=>{
        if($('ownerChoice'))return $('ownerChoice').remove();
        owner.insertAdjacentHTML('afterend','<div id="ownerChoice">'+activeIds().map(id=>id===currentChild?'':'<button type="button" data-to="'+id+'">'+portraitFor(id)+(previous?'将原记录转移给':'切换至')+childName(id)+' ›</button>').join('')+'</div>');
        $('ownerChoice').onclick=e=>{
            const targetButton=e.target.closest('[data-to]');
            if(!targetButton)return;
            const to=Number(targetButton.dataset.to);
            const target=children[to],item=target.config.items.find(x=>x.id===k);
            const day=previous?dateKey(previous.at):selectedDate;
            if($('routineLog')){
                if(!item||item.method!==routines.get(k)?.method||item.name!==routines.get(k)?.name||item.unit!==routines.get(k)?.unit||item.daily!==routines.get(k)?.daily)
                    return showToast('另一宝宝没有相同的事项设置');
                if(!previous&&target.localStorage.getItem('little-days-active-'+k))return showToast('另一宝宝正在计时');
                if(item.daily&&target.records.some(r=>r.routineId===k&&dateKey(r.at)===day))return showToast('另一宝宝当天已完成此项');
            }
            if(previous){
                if(previous.type==='measurement'&&target.records.some(r=>r.metric===k&&dateKey(r.at)===day))return showToast('另一宝宝当天已有测量值');
                if(!confirm('将 '+profile.name+' 的这条原记录转移给 '+target.profile.name+'？未保存的修改不会转移。'))return;
                const index=records.findIndex(r=>r.id===previous.id);
                if(index<0)return;
                const [record]=records.splice(index,1);
                if(target.records.some(r=>r.id===record.id))record.id=crypto.randomUUID();
                target.records.push(record);
                closeSheet();persist();switchChild(to);showToast('已转移给'+profile.name);
                return;
            }
            if($('measureForm')||$('multiForm')){
                const date=$('measureDay')?.value||$('multiDate').value;
                if(!confirm('切换宝宝会重新读取当天测量值，当前输入将清空。继续吗？'))return;
                switchChild(to);
                if($('multiForm'))multiMeasure(date);
                else showMeasurement(metrics.find(m=>m.key===k),date,true);
                return;
            }
            switchChild(to);
            $('ownerChoice').remove();
            owner.remove();
            one('.sheetBack')?.remove();
            entryOwner(k,null);
        };
    };
}

const tabPositions=new Map();
const scrollers=()=>[one('.diary-content'),...['dashboard','combinedCards','historyContent','dayScroll'].map($)];
for(const [id,key,text,page] of [['navRecords','home','首页','records'],['navMilestones','grow','成长','milestones'],['navSettings','me','我的','settings']]){
    $(id).innerHTML=icon(key)+text;
    $(id).onclick=()=>{
        const old=one('.page.active').id.replace('View','');
        const repeat=old===page;
        tabPositions.set(old,scrollers().map(el=>el.scrollTop));
        showPage(page);
        if(twins){
            if(page==='records'){
                if(viewChild!=='all')switchChild(viewChild);
                renderHistory();
            }
            drawChildren();
        }
        if(page==='settings')mine(personal);
        if(page==='milestones'&&repeat)fullList(false);
        const positions=tabPositions.get(page);
        scrollers().forEach((el,i)=>el.scrollTop=repeat?0:positions?.[i]||0);
    };
}
switchView(false);
showPage('records');
initChildren();
function backupChild(child,index){
    const store=child.localStorage;
    const timers={side:store.getItem(timerKey+'-side')||'',breastfeeding:store.getItem(breastfeedingKey)==='true'};
    for(const key of [...timed,...child.config.items.map(item=>item.id)]){
        const start=store.getItem('little-days-active-'+key);
        if(start||timed.includes(key))timers[key]=start;
    }
    return {profile:child.profile,records:child.records,avatar:store.getItem(avatarKey),timers,
        preferences:child.preferences||preferences,config:child.config,order:child.order,folded:[...child.folded],
        milestones:milestones.snapshot(index)};
}
function hydrate(d){
    const store=previewStorage();
    for(const [key,value] of Object.entries(d.timers)){
        if(value&&key!=='side'&&key!=='breastfeeding')store.setItem('little-days-active-'+key,value);
    }
    if(d.timers.feed){
        store.setItem(timerKey+'-side',d.timers.side);
        store.setItem(breastfeedingKey,d.timers.breastfeeding?'true':'false');
    }
    if(d.avatar)store.setItem(avatarKey,d.avatar);
    return {...d,localStorage:store,folded:new Set(d.folded),relatives:[]};
}
const openImport=diaryTransfer({
    sheet,symbols,canUseTwins:true,activeIndex:()=>currentChild,
    defaults:()=>({config:structuredClone(backupDefaults),order:defaultOrder,folded:['activity','growth'],milestones:[]}),
    read(){
        children[currentChild]=captureChild();
        const diaries=children;
        return {homeDefault,children:diaries.map(backupChild),appearance:$('appearance').value,size:$('textSize').value,nickname:$('nickname').textContent};
    },
    session:()=>({currentChild,viewChild,families:children.map(c=>c.relatives)}),
    apply(data,context){
        const diaries=data.children.map(hydrate);
        const offer=data.version===1&&!context&&!diaries[0].profile.growthPlan;
        if(context)diaries.forEach((d,i)=>d.relatives=context.families[i]);
        importedPreview=true;draftSpace=crypto.randomUUID();
        filter='all';
        trend.metric='overview';
        milestones.restore(data.children.map(d=>d.milestones));
        children.splice(0,children.length,...diaries);
        const ids=activeIds();
        twins=ids.length>1;
        homeDefault=ids.includes(data.homeDefault)?data.homeDefault:twins?'all':ids[0];
        viewChild=context?.viewChild??homeDefault;
        switchChild(context?.currentChild??(viewChild==='all'?ids[0]:viewChild),true);
        drawFamily();
        if(data.nickname)$('nickname').textContent=data.nickname;
        $('appearance').value=data.appearance||'auto';
        remember('appearance',$('appearance').value);setAppearance();
        applyTextSize(data.size||'standard');
        fillSettings();updateBabyIdentity();updateTimerLabel();
        selectDate(dayAt(0));switchView(false);
        if($('settingsView').classList.contains('active'))mine(prefs);
        else showPage('records');
        if(offer)setTimeout(()=>{
            if(profile===diaries[0].profile&&confirm('已保留旧日记。要按宝宝生日设置成长计划吗？也可稍后在「成长」里开启。'))milestones.planSettings();
        },100);
    }
});
if($('onboard')){
    const empty=info=>{
        importedPreview=true;
        draftSpace='intro';
        const config=structuredClone(backupDefaults);
        config.cards=[...(info.cards||['feed','sleep','stool','tummy']),...activities.map(a=>a[0])];
        const child={profile:{name:info.profile?.name||'宝宝',birthDate:info.profile?.birthDate||'',
            gender:info.profile?.gender||'',growthPlan:info.plan||birthdayPlan.defaults()},
            config,records:[],localStorage:previewStorage(),relatives:[],preferences:{...defaultPreferences},
            order:[...defaultOrder],folded:new Set(['activity','growth'])};
        children.splice(0,children.length,child);twins=false;homeDefault=viewChild=0;
        milestones.restore([[]]);
        switchChild(0,true);drawFamily();drawChildren();milestones.render();
        selectDate(dayAt(0));switchView(false);showPage('records');
        $('nickname').textContent='我';
    };
    empty({});sampleDiary=[];
    $('sceneMenu').hidden=$('pickScene').hidden=true;
    if(location.hash!=='#settings'&&new URLSearchParams(location.search).get('scene')!=='empty')
        startOnboarding({today:dayAt(0),picture,label,theme,finish:empty,openImport});
}
if(location.hash==='#settings')openPreferences();
if(location.hash==='#milestones')$('navMilestones').click();
if(location.hash==='#growth')showMeasurement(metrics[1],selectedDate);
if(location.hash==='#trends')$('week').click();
if(location.hash==='#custom')manageRoutines();
if(location.hash==='#family'){
    showPage('settings');
    familyList();
}
})();
