// Isolated design review. Reuse the current diary, calendar, forms and milestones.
(() => {
const $ = id => document.getElementById(id);
const one = selector => document.querySelector(selector);
const paths = {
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
const label = {feed:'喂奶', sleep:'睡觉', stool:'大便', tummy:'练习趴', pee:'小便', bottle:'瓶喂'};
let cards = Object.keys(label).slice(0,4);
const dayAt = offset => { const d = now(); d.setDate(d.getDate()+offset); return dateKey(d); };
const ago = minutes => new Date(Date.now()-minutes*60000).toISOString();
profile = {name:'小沅', birthDate:dayAt(-40), gender:'女'};
updateBabyIdentity();
renderAvatar('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(picture('baby').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')));
one('.version').prepend('演示 · ');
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
for(let day=1;day<=6;day++) {
    for(let n=0;n<[0,7,6,8,7,8,6][day];n++){
        const at = new Date(dayAt(-day)+'T02:00');
        at.setHours(2+n*3);
        if(at>=new Date(ago(1360))) continue;
        records.push({id:'prev-'+day+'-'+n,type:'feed',method:'母乳',side:n%2?'左侧':'右侧',at:at.toISOString(),endedAt:new Date(+at+840000).toISOString()});
    }
}
function sheet(title,html){
    $('formTitle').textContent=title;
    $('formBody').innerHTML=html;
    $('backdrop').classList.add('show');
    one('.sheet').scrollTop=0;
}
function matches(k,r){
    if(k==='pee'||k==='stool') return r.type==='diaper' && [label[k],'都有'].includes(r.detail);
    if(k==='bottle') return r.type==='feed' && r.method==='奶瓶';
    return r.type===k;
}
const span = m => m>=60 ? Math.floor(m/60)+'小时'+(m%60?m%60+'分':'') : m+'分钟';
const duration = rows => Math.round(rows.reduce((s,r)=>s+r.duration,0)/60000);
const running = k => localStorage.getItem('little-days-active-'+k);
const timed = ['feed','sleep','tummy'];
let timeline = false;
one('.timer-tools').insertAdjacentHTML('afterend',`
    <div class="switcher"><button id="quick">记录</button><button id="history">时间轴</button></div>
    <div id="live"></div>
    <div id="dashboard">
        <div id="tiles"></div>
        <div class="tools"><button id="more">${icon('plus')}更多记录</button><button id="organize">${icon('edit')}自定义</button></div>
        <div class="routine-list" id="routines"></div>
        <button id="rest" class="panel"></button>
        <button id="week" class="panel">${icon('chart')}近 7 天喂奶趋势<span id="bars"></span><i>›</i></button>
    </div>`);
$('organize').onclick=manageRoutines;
$('quick').onclick=()=>switchView(false);
$('history').onclick=()=>switchView(true);
function switchView(value){
    timeline=value;
    $('recordsView').classList.toggle('inHistory',value);
    $('quick').setAttribute('aria-pressed',!value);
    $('history').setAttribute('aria-pressed',value);
    renderHistory();
}
function applyCard(k){
    if(routines.has(k))return logRoutine(routines.get(k));
    if(selectedDate!==dayAt(0)||k==='bottle'){
        if(k==='bottle'||k==='feed'){
            openForm('feed');
            setFeedMethod(k==='bottle'?'奶瓶':'母乳');
        } else if(timed.includes(k)) openForm(k);
        else {
            openForm('diaper');
            for(const button of document.querySelectorAll('[data-group="detail"]')){
                if(button.textContent===label[k])pick(button);
            }
        }
        return;
    }
    if(k==='feed'){
        if(!activeFeed()) toggleHomeFeed();
        else {
            const start=activeFeed();
            const end=now().toISOString();
            sheet('结束喂奶',`<p>本次喂奶 ${formatDuration(Date.parse(end)-Date.parse(start))}</p>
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
// Routine definitions are independent of the six shortcut slots and of historical entries.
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
function routineRow(item,manage=false){
    const entries=routineEntries(item);
    const latest=entries[0];
    const state=latest?(item.daily?'已完成':'已记 '+entries.length+' 次')+' · '+hm(latest.at):schedule(item);
    const caption=manage?schedule(item)+(cards.includes(item.id)?' · 已放到首页卡片':''):state;
    return `<div class="routine-row"><button data-config="${item.id}">${picture(item.symbol)}<span><b>${label[item.id]}</b><small>${caption}</small></span></button>
        ${manage?`<button data-config="${item.id}">编辑 ›</button>`:`<button data-log="${item.id}" class="${latest&&item.daily?'logged':''}">${latest&&item.daily?'✓ 已记':selectedDate===dayAt(0)?'记一次':'补记'}</button>`}</div>`;
}
function renderRoutines(){
    const unpinned=[...routines.values()].filter(item=>!cards.includes(item.id));
    $('routines').innerHTML=unpinned.map(item=>routineRow(item)).join('');
    $('routines').hidden=!unpinned.length;
}
function handleRoutine(e){
    const btn=e.target.closest('button');
    if(btn?.dataset.config)editRoutine(routines.get(btn.dataset.config));
    if(btn?.dataset.log)logRoutine(routines.get(btn.dataset.log));
}
$('routines').onclick=handleRoutine;
function manageRoutines(){
    sheet('自定义',`<button class="save" id="newRoutine">＋ 新建事项</button>
        <h3 class="routine-title">我的事项</h3>
        <div id="myRoutines" class="routine-list">${[...routines.values()].map(item=>routineRow(item,true)).join('')||'<p class="hint">还没有自定义事项</p>'}</div>
        <button id="sortCards" class="routine-link">${icon('edit')}首页卡片与排序 <span>${cards.length} / 6　›</span></button>
        <p class="hint">事项可以放到大卡片，也可以保留在下方列表。演示修改刷新后还原。</p>`);
    $('newRoutine').onclick=()=>editRoutine();
    $('myRoutines').onclick=handleRoutine;
    $('sortCards').onclick=customize;
}
function editRoutine(item){
    const pinned=item&&cards.includes(item.id);
    const full=cards.length>=6&&!pinned;
    sheet(item?'编辑事项':'新建事项',`<form id="routineForm">
        <div class="field"><label for="routineName">事项名称</label><input id="routineName" required maxlength="18" placeholder="例如，洗澡、晒太阳、做抚触"></div>
        <div class="routine-icons">${Object.entries({drop:'水滴',care:'护理',heart:'爱心',sun:'太阳'}).map(([key,title])=>`<label><input type="radio" name="symbol" value="${key}" aria-label="${title}" ${(item?.symbol||'heart')===key?'checked':''}>${picture(key)}</label>`).join('')}</div>
        <div class="routine-frequency"><label><input name="repeat" type="radio" value="daily" ${item?.daily!==false?'checked':''}>每天一次</label><label><input name="repeat" type="radio" value="any" ${item?.daily===false?'checked':''}>按需记录</label></div>
        <div id="routineSchedule"><label class="routine-option">计划时间（可选）<input type="time" id="routineTime" value="${item?.time||''}"></label>
        <p class="hint">计划时间仅在页面展示，不发送通知。完成时另记实际时间。</p></div>
        <label class="routine-option">放到首页大卡片<input id="routinePin" type="checkbox" ${pinned?'checked':''} ${full?'disabled':''}></label>
        ${full?'<p class="hint">6 个卡位已满，可先在「首页卡片与排序」移出一张。</p>':''}
        <button class="save">${item?'保存修改':'创建事项'}</button>
        ${item?'<button type="button" id="retireRoutine">停用事项</button>':''}
    </form>`);
    const form=$('routineForm'),name=$('routineName');
    name.value=item?.name||'';
    name.oninput=()=>name.setCustomValidity('');
    const toggleTime=()=>$('routineSchedule').hidden=form.elements.repeat.value==='any';
    form.onchange=toggleTime;toggleTime();
    form.onsubmit=e=>{
        e.preventDefault();
        const value=name.value.trim();
        if(!value||Object.keys(label).some(k=>k!==item?.id&&label[k]===escapeHtml(value))){
            name.setCustomValidity(value?'已有同名事项，请换一个名字':'请填写事项名称');name.reportValidity();return;
        }
        const id=item?.id||crypto.randomUUID(),daily=form.elements.repeat.value==='daily';
        storeRoutine({id,name:value,symbol:form.elements.symbol.value,daily,time:daily?$('routineTime').value:''});
        if($('routinePin').checked&&!pinned)cards.push(id);
        if(!$('routinePin').checked&&pinned)unpin(id);
        closeSheet();renderHistory();
        if(!timeline&&$('recordsView').classList.contains('active')){
            const target=one(`[data-log="${id}"]`)||one(`[data-k="${id}"]`);
            target?.scrollIntoView({block:'nearest'});
        }
        showToast(item?'已更新事项，历史记录保留原名称':'已创建事项');
    };
    if(item)$('retireRoutine').onclick=()=>{
        if(!confirm('停用「'+item.name+'」？将从首页移除，保留历史记录。'))return;
        unpin(item.id);routines.delete(item.id);delete label[item.id];delete art[item.id];
        renderHistory();manageRoutines();
    };
}
function unpin(id){
    cards=cards.filter(k=>k!==id);
    if(!cards.length)cards=['feed'];
}
function logRoutine(item,existing){
    const previous=existing||(item.daily?routineEntries(item)[0]:null);
    const start=previous?.at||entryDate();
    sheet(previous?'修改记录':'记录完成',`<form id="routineLog">
        <div class="routine-summary">${picture(item.symbol)}<b>${escapeHtml(previous?.detail||item.name)}</b></div>
        ${previous&&item.daily?'<p class="hint">这一天已记录过，保存只会修改原记录。</p>':''}
        ${timeField(start,'actualAt','实际完成时间')}
        <button class="save">${previous?'保存修改':'确认记录'}</button>
        ${previous?'<button type="button" id="deleteRoutineLog">删除这条记录</button>':''}
    </form>`);
    const time=$('actualAt');
    time.required=true;time.max=localMinute(now());
    time.oninput=()=>time.setCustomValidity('');
    $('routineLog').onsubmit=e=>{
        e.preventDefault();
        const at=new Date(time.value).toISOString();
        if(item.daily&&routineEntries(item,dateKey(at)).some(r=>r!==previous)){
            time.setCustomValidity('所选日期已有记录，请在时间轴修改');time.reportValidity();return;
        }
        if(previous)previous.at=at;
        else records.push({id:crypto.randomUUID(),type:'routine',routineId:item.id,detail:item.name,symbol:item.symbol,daily:item.daily,at});
        closeSheet();persist();selectDate(dateKey(at));showToast(previous?'已修改记录':'已记录完成');
    };
    if(previous)$('deleteRoutineLog').onclick=()=>{
        if(!confirm('删除这条完成记录？'))return;
        records=records.filter(r=>r!==previous);
        closeSheet();persist();showToast('已删除记录');
    };
}
window.editRoutineEntry=r=>logRoutine(routines.get(r.routineId)||{id:r.routineId,name:r.detail,symbol:r.symbol,daily:r.daily},r);
function routineMenu(){
    openMenu();
    const menu=one('.entry-menu');
    for(const item of routines.values()){
        const button=document.createElement('button');
        button.className='chip';
        button.textContent=item.name;
        button.onclick=()=>logRoutine(item);
        menu.insertBefore(button,menu.lastElementChild);
    }
}
$('more').onclick=one('.add-record').onclick=routineMenu;

function customize(){
    const draft=[...cards];
    function draw(){
        sheet('首页卡片',`<p class="hint">最多 6 张，按从左到右的顺序排列</p>
            ${draft.map((k,i)=>`<div class="sort">${picture(k)}${label[k]}
            <button aria-label="上移${label[k]}" ${i?'':'disabled'}>↑</button>
            <button aria-label="下移${label[k]}" ${i===draft.length-1?'disabled':''}>↓</button>
            <button aria-label="移除${label[k]}" ${draft.length===1?'disabled':''}>−</button></div>`).join('')}
            <div class="chips">${Object.keys(label).filter(k=>!draft.includes(k)).map(k=>`<button class="chip" data-add="${k}">＋ ${label[k]}</button>`).join('')}</div>
            <button id="applyCards" class="save">完成</button>`);
        document.querySelectorAll('.sort').forEach((row,i)=>{
            const [up,down,remove]=row.querySelectorAll('button');
            up.onclick=()=>{draft.splice(i-1,0,...draft.splice(i,1));draw();};
            down.onclick=()=>{draft.splice(i+1,0,...draft.splice(i,1));draw();};
            remove.onclick=()=>{draft.splice(i,1);draw();};
        });
        document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(draft.length>=6)return showToast('请先移出一张卡片');draft.push(b.dataset.add);draw();});
        $('applyCards').onclick=()=>{cards=draft;closeSheet();renderHistory();};
    }
    draw();
}
function week(){
    return Array.from({length:7},(_,i)=>{
        const day=dayAt(i-6);
        const rows=timelineRows(records.filter(r=>dateKey(r.at)===day).sort((a,b)=>a.at.localeCompare(b.at)));
        return {day,count:rows.some(x=>x.record.type!=='routine')?rows.filter(x=>x.record.type==='feed').length:null};
    });
}
$('week').onclick=()=>{
    const days=week(),max=Math.max(1,...days.map(d=>d.count));
    sheet('近 7 天喂奶次数',`<div class="chart">${days.map(d=>`<div>${d.count??'—'}<b style="height:${d.count/max*120}px"></b>${d.day.slice(5).replace('-','/')}</div>`).join('')}</div>
        <p class="hint">按开始日期统计，含瓶喂。— 表示当天没有记录。</p>`);
};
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
    $('rest').innerHTML=`<b>睡眠分布</b><span>白天 ${span(nap)}</span><span>夜间 ${span(total-nap)}</span><i>›</i>`;
    $('rest').onclick=()=>sheet('睡眠分布',`<p>${selectedDate} · 已记录 ${sleep.length} 次睡眠</p>
        <p>白天小睡　${span(nap)}</p><p>夜间睡眠　${span(total-nap)}</p>
        <p class="hint">演示按 06:00 至 18:00 划分白天，其余为夜间。已结束的睡眠归入开始日，跨时段拆分时长。</p>`);
}
function updateTimes(){
    document.querySelectorAll('[data-timer]').forEach(el=>{
        const seconds=Math.max(0,Math.floor((Date.now()-Date.parse(el.dataset.timer))/1000));
        el.textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    });
}
window.updatePreviewCards=rows=>{
    const today=selectedDate===dayAt(0);
    const live=timed.filter(k=>running(k)&&(timeline||!today||!cards.includes(k)));
    $('live').innerHTML=live.map(k=>`<button data-k="${k}">结束${label[k]} <span data-timer="${running(k)}"></span></button>`).join('');
    $('tiles').innerHTML=cards.map(k=>{
        if(routines.has(k)){
            const item=routines.get(k),logs=routineEntries(item);
            return `<button class="tile routine-tile" data-k="${k}"><span class="name">${picture(k)}${label[k]}</span>
                <strong>${logs.length?hm(logs[0].at):item.time||'未记录'}</strong>
                <small>${logs.length?'上次完成':item.time?'计划时间':'点击记录'}</small>
                <span class="sum">${item.daily?(logs.length?'✓ 已完成':'待记录'):logs.length+' 次'}</span></button>`;
        }
        const list=rows.filter(x=>matches(k,x.record));
        const last=(today?records:list.map(x=>x.record)).filter(r=>matches(k,r)&&Date.parse(r.at)<=Date.now()).sort((a,b)=>b.at.localeCompare(a.at))[0];
        const timer=today&&running(k);
        const minutes=last?Math.max(0,Math.floor((Date.now()-Date.parse(last.at)-(['sleep','tummy'].includes(k)?countedDuration(last):0))/60000)):0;
        const value=!last?'暂无记录':!today?hm(last.at):minutes?span(minutes):'刚刚';
        const caption=!today?'最后一次':k==='sleep'?'已清醒':k==='tummy'?'距上次结束':'距上次'+label[k];
        const sum=k==='sleep'||k==='tummy'?span(duration(list)).replace('小时','时'):k==='bottle'?list.reduce((s,x)=>s+(x.record.amount||0),0)+' ml':list.length+' 次';
        const extra=k==='feed'&&last?.side?' · '+last.side:k==='sleep'||k==='tummy'?' · '+list.length+'次':'';
        return `<button class="tile ${k} ${timer?'active':''}" data-k="${k}">
            <span class="name">${picture(k)}${label[k]}${timer?'中':''}</span>
            <strong ${timer?'data-timer="'+timer+'"':''}>${value.replace(/(小时|分钟|分)/g,'<em>$1</em>')}</strong>
            <small>${timer?'点击'+(k==='sleep'?'记录醒来':'结束计时'):last?caption+(k==='feed'?extra:''):today?'点击记录':'点击补记'}</small>
            <span class="sum">${today?'今日':'当日'} ${sum}${k==='feed'?'':extra}</span></button>`;
    }).join('');
    renderRoutines();
    sleepStats(rows);
    const days=week(),max=Math.max(1,...days.map(d=>d.count));
    $('bars').innerHTML=days.map(d=>`<b style="height:${Math.max(2,d.count/max*24)}px"></b>`).join('');
    updateTimes();
};
for(const container of [$('tiles'),$('live')]){
    container.onclick=e=>{
        const k=e.target.closest('[data-k]')?.dataset.k;
        if(!k)return;
        if(container===$('live'))selectDate(dayAt(0));
        applyCard(k);
    };
}
let lastMinute;
setInterval(()=>{
    const minute=Math.floor(Date.now()/60000);
    if(lastMinute!==minute){
        lastMinute=minute;
        if(!timeline || $('live').childElementCount) renderHistory();
    }
    else updateTimes();
},1000);

// Growth overview and the full existing appointment list share the same state.
const metrics=[['身长','cm',[49,50.2,51,52.7,53.5,55.2]],['体重','kg',[3.25,3.36,3.65,4.17,4.42,4.8]],['头围','cm',[34,34.3,35,35.8,36.2,37.1]]];
$('milestonesView').insertAdjacentHTML('afterbegin',`
    <div class="heading"><h2>成长</h2><button id="addDay">${icon('plus')}添加大日子</button></div>
    <button id="returnGrowth">${icon('back')}成长</button>
    <div id="appointments"><h3>大日子</h3><button id="allDays">全部事项 ›</button></div>`);
$('milestonesView').insertAdjacentHTML('beforeend',`
    <section id="development"><h3>生长发育 <small>最近测量 · ${dayAt(-1).slice(5).replace('-','/')}</small></h3>
    <div class="panel"><div id="metrics">${metrics.map(([name,unit,v])=>`<button>${name}<strong>${v.at(-1)}<small> ${unit}</small></strong></button>`).join('')}</div>
    <div id="curve"></div></div>
    <h3>成长瞬间</h3><div class="panel moments">${picture('baby')}<div><b>第一次对妈妈笑</b><small>${dayAt(-4)} · 午睡醒来，笑得眼睛都弯了。</small></div></div></section>`);
function plot(index){
    const [name,unit,values]=metrics[index];
    [...$('metrics').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    const points=values.map((v,i)=>[8+60*i,84-(v-values[0])/(values.at(-1)-values[0])*69]);
    $('curve').innerHTML=`<svg viewBox="0 0 316 98" role="img" aria-label="${name}变化，单位${unit}">
        <path d="M8 15H308M8 50H308M8 84H308" fill="none" stroke="#e6e9df" stroke-dasharray="4 4"/>
        <polyline points="${points.join(' ')}" fill="none" stroke="#528264" stroke-width="2.5"/>
        ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="#fffefa" stroke="#528264" stroke-width="2"><title>${values[i]} ${unit}</title></circle>`).join('')}</svg>
        <div><span>出生 · ${values[0]} ${unit}</span><span>第 40 天 · ${values.at(-1)} ${unit}</span></div>`;
}
[...$('metrics').children].forEach((b,i)=>b.onclick=()=>plot(i));
plot(1);
function fullList(on){
    $('milestonesView').classList.toggle('full',on);
    if(!on)one('#milestoneFilters button')?.click();
    one('.diary-content').scrollTop=0;window.scrollTo(0,0);
}
$('allDays').onclick=()=>fullList(true);
$('returnGrowth').onclick=()=>fullList(false);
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
        <button class="pref-row" id="family">${icon('family')}亲友<small></small><i>›</i></button>
    </div>
    <h3>帮助与反馈</h3><div class="pref-list" id="feedback"></div>
    <p class="hint">沅点 · V2 演示<br>仅使用示例数据，刷新后还原</p>`;
const feedback=one('a.pref-row').parentElement;
feedback.previousElementSibling.remove();
[...feedback.children].forEach((a,i)=>{
    a.insertAdjacentHTML('afterbegin',icon(i?'mail':'chat'));
    if(!i){a.firstChild.nextSibling.textContent='小红书反馈';a.querySelector('span').remove();}
    personal.querySelector('#feedback').append(a);
});
feedback.remove();
const prefs=document.createElement('div');
prefs.id='preferences';
prefs.append(...settings.children);
settings.append(personal,prefs);
prefs.querySelector('h2').outerHTML=`<button id="returnMe">${icon('back')}我的</button><h2>设置</h2>`;
const babyInfo=document.createElement('div');
babyInfo.id='babyInfo';
babyInfo.innerHTML=`<button id="fromBaby">${icon('back')}我的</button><h2>宝宝资料</h2>`;
for(const h of [...prefs.querySelectorAll('h3')]){
    if(['头像','宝宝资料'].includes(h.textContent))babyInfo.append(h,h.nextElementSibling);
    if(h.textContent==='本机数据'){
        h.nextElementSibling.hidden=true;
        h.hidden=true;
    }
}
settings.append(babyInfo);
prefs.querySelector('.pref-list').insertAdjacentHTML('afterbegin',`<button class="pref-row" id="manage">首页卡片<i>›</i></button>`);
$('manage').onclick=customize;
function mine(view){
    fillSettings();
    $('babyName').textContent=[profile.name,$('babyAge').textContent].filter(Boolean).join(' · ');
    one('#myBaby .avatar').replaceChildren(...[...one('.baby .avatar').childNodes].map(n=>n.cloneNode(true)));
    for(const el of [personal,prefs,babyInfo,familyPage])el.hidden=el!==view;
    one('.diary-content').scrollTop=0;window.scrollTo(0,0);
}
$('gear').onclick=()=>mine(prefs);
$('returnMe').onclick=$('fromBaby').onclick=()=>mine(personal);
$('myBaby').onclick=()=>mine(babyInfo);
// One simulated household, scoped to the current baby. No account or invitation leaves the page.
const familyPage=document.createElement('section');
familyPage.id='kin';
settings.append(familyPage);
const scopeNames={daily:'日常记录',plans:'大日子',growth:'生长数据',moments:'成长瞬间'};
const scopeHints={
    daily:'喂奶、睡眠、尿布和练习趴',
    plans:'只显示下次预约的名称与日期',
    growth:'最近一次身长、体重和头围',
    moments:'仅限标记为亲友可见的内容'
};
const presets={care:['daily','plans','growth','moments'],read:['moments']};
const relatives=[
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
            <button class="kin-primary" id="saveKin">${member?'保存权限':'预览邀请'}</button>
            ${member?`<button id="removeKin">${member.pending?'撤回邀请':'移除亲友'}</button>`:''}`);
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
        <button class="save" id="confirmRemove">确认${action}</button><button class="kin-cancel" id="cancelRemove">取消</button>`);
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
        const latest=records.filter(r=>r.type!=='routine'&&Date.parse(r.at)<=Date.now()).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,3);
        const daily=latest.map(r=>{
            const key=Object.keys(label).find(k=>matches(k,r));
            return `<div class="kin-event">${picture(key||'pee')}${label[key]||'尿布'}<small>${dateKey(r.at)===dayAt(0)?'今天':dateKey(r.at)} ${hm(r.at)}</small></div>`;
        }).join('');
        body+=`<h3>最近记录</h3><div class="kin-group">${daily||'<p>还没有记录</p>'}</div>
            ${care?'<p>可新增日常记录、接手计时，只能修改本人记录。</p>':''}`;
    }
    if(shared('plans')){
        milestones.render();
        const next=one('#milestoneList .ms-next');
        body+=`<h3>下一件大日子</h3><div class="kin-group kin-field">${next?escapeHtml(next.querySelector('strong').textContent)+'<small>'+escapeHtml(next.querySelector('time').textContent)+'</small>':'暂无已预约的日程'}</div>`;
    }
    if(shared('growth'))body+=`<h3>生长数据</h3><div class="kin-group kin-metrics">${metrics.map(([name,unit,v])=>`<div><small>${name}</small><b>${v.at(-1)} ${unit}</b></div>`).join('')}</div>`;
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
for(const [id,key,text,page] of [['navRecords','home','首页','records'],['navMilestones','grow','成长','milestones'],['navSettings','me','我的','settings']]){
    $(id).innerHTML=icon(key)+text;
    $(id).onclick=()=>{
        showPage(page);
        if(page==='settings')mine(personal);
        if(page==='milestones')fullList(false);
    };
}
switchView(false);
showPage('records');
if(location.hash==='#custom')manageRoutines();
if(location.hash==='#family'){
    showPage('settings');
    familyList();
}
})();
