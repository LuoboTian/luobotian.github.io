// HTML prototype only. Keep sample appointments and edits in memory.
const milestones = (() => {
    const byId = id => document.getElementById(id);
    const types = {
        vaccine: ['疫苗', '乙肝疫苗第二针', 'M14 4l6 6m-3-3 4-4m-2-2 4 4M3 21l4-4M5 15l10-10 4 4L9 19zM10 10l2 2m-5 1 2 2'],
        visit: ['复诊', '42 天复诊', 'M5 4H3v5a5 5 0 0 0 10 0V4h-2M8 14v1a6 6 0 0 0 12 0v-2m0 0a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5ZM5 3v2m6-2v2'],
        checkup: ['体检', '儿童体检', 'M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 3h6v4H9zM12 11v7m-3.5-3.5h7'],
        other: ['其他', '自定义事项', 'M12 21S2 15 2 8.5C2 3 9 1.5 12 7c3-5.5 10-4 10 1.5C22 15 12 21 12 21Z']
    };
    const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
    const check = icon('M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-15 0 3.5 3.5L17 9');
    const calendar = icon('M4 5h16v16H4zM4 10h16M8 3v4m8-4v4');
    const sheet = byId('milestoneSheet');
    const name = byId('milestoneName');
    const time = byId('milestoneTime');
    const note = byId('milestoneNote');
    const date = byId('milestoneDate');
    const status = byId('milestoneStatus');
    const reminder = byId('reminderWhen');
    const packName = byId('packName');
    const menu = byId('milestoneMenu');
    const plan = byId('milestonePlan');
    const defaults = {
        visit:['儿童保健手册','就诊卡','上次检查报告'],
        checkup:['儿童保健手册','就诊卡','备用尿布'],
        vaccine:['预防接种证','就诊卡','备用尿布'],
        other:[]
    };
    const templates = [
        ['month1','满月体检',1], ['visit42','42 天复诊',0],
        ...[3,6,8,12,18,24,30,36].map(m=>['month'+m,m+' 月龄体检',m])
    ];
    const checklist = key => defaults[key].map(label=>({label,packed:false}));
    const missing = list => list.filter(row=>!row.packed).map(row=>row.label);
    let packing, match, scanning, previousBirthday = profile.birthDate;
    let planBirthday, draftPlan;
    let filter = 'all', editing, type;
    let items = samples();

    function samples() {
        const today = now();
        return [
            ['visit', '42 天复诊', 2, '09:30', '妇幼保健院 · 儿保科'],
            ['vaccine', '乙肝疫苗第二针', -2, '10:00', '社区卫生服务中心'],
            ['checkup', '听力复查', 6, '14:00', '儿童医院 · 听力中心'],
            ['vaccine', '疫苗接种预约', 10, '09:00', '携带预防接种证'],
            ['other', '拍全家福', 15, '15:30', '带上宝宝的小毯子'],
            ['checkup', '满月体检', -10, '10:30', '儿童保健手册', true],
            ['vaccine', '卡介苗接种', -39, '', '', true],
            ['other', '第一次拍照', -40, '', '', true]
        ].map(([type,title,offset,time,note,done=false],id) => {
            const day = new Date(today);
            day.setDate(day.getDate()+offset);
            const pack = type==='other' ? [{label:'小毯子',packed:false}] : checklist(type);
            if (id===0) pack[0].packed=true;
            return {id:String(id), type, title, day:dateKey(day), time, note, pack, reminder:'1',
                status:done?'done':'booked', template:id===0?'visit42':id===5?'month1':null};
        });
    }

    // Compare calendar dates rather than elapsed hours (including daylight saving changes).
    function ordinal(key) {
        const [y,m,d] = key.split('-').map(Number);
        return Date.UTC(y,m-1,d)/86400000;
    }

    function when(item, full=false) {
        const day = new Date(item.day+'T12:00:00');
        const year = full || day.getFullYear() !== now().getFullYear() ? 'numeric' : undefined;
        const stamp = day.toLocaleDateString('zh-CN', {year,month:'long',day:'numeric'});
        const week = day.toLocaleDateString('zh-CN',{weekday:'short'});
        return [stamp,week,item.time].filter(Boolean).join('  ');
    }

    function countdown(item) {
        const days = ordinal(item.day)-ordinal(dateKey(now()));
        if (days < 0) return '逾期 '+(-days)+' 天';
        return days === 0 ? '今天' : days === 1 ? '明天' : '还有 '+days+' 天';
    }

    function choices(container, selected, choose, all=false) {
        const keys = Object.keys(types);
        if (all) keys.unshift('all');
        container.replaceChildren(...keys.map(key => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = key === 'all' ? '全部' : types[key][0];
            button.setAttribute('aria-pressed', String(selected === key));
            button.onclick = () => choose(key);
            return button;
        }));
    }

    function shift(day, offset) {
        const value = new Date(day+'T12:00:00');
        value.setDate(value.getDate()+offset);
        return dateKey(value);
    }

    // Calculate each anniversary from birth, clamping Jan 31 to the last day of shorter months.
    function target(birth, months) {
        if (!months) return shift(birth,42);
        const d = new Date(birth+'T12:00:00');
        const last = new Date(d.getFullYear(),d.getMonth()+months+1,0,12);
        last.setDate(Math.min(d.getDate(),last.getDate()));
        return dateKey(last);
    }

    function syncBirthday() {
        if (profile.birthDate===previousBirthday) return;
        previousBirthday=profile.birthDate;
        if (!previousBirthday) return;
        planBirthday=previousBirthday;
        for (const item of items) {
            if (item.auto && item.status==='pending') item.day=target(planBirthday,item.months);
        }
    }

    function render() {
        syncBirthday();
        choices(byId('milestoneFilters'),filter,key => { filter=key; render(); },true);
        const list = byId('milestoneList');
        const today = dateKey(now());
        const rows = items.filter(item => filter === 'all' || filter === item.type)
            .sort((a,b) => (a.day+a.time).localeCompare(b.day+b.time));
        const upcoming = rows.filter(item => item.status==='booked' && item.day >= today);
        const next = upcoming.shift();
        list.replaceChildren();
        if (next) {
            const hero = document.createElement('button');
            hero.className = 'ms-next';
            hero.innerHTML = '<small>'+calendar+'下一件事 · '+countdown(next)+'</small>'+
                '<strong>'+escapeHtml(next.title)+'</strong><time>'+when(next)+'</time>'+
                (next.note ? '<span class="ms-note">'+escapeHtml(next.note)+'</span>' : '');
            hero.onclick = () => edit(next);
            list.append(hero);
            if (next.pack.length) {
                const pending = missing(next.pack);
                const bag = document.createElement('button');
                bag.className = 'ms-bag';
                bag.innerHTML = icon('M4 8h16l1 13H3L4 8Zm5 2V6a3 3 0 0 1 6 0v4')+
                    '<span>'+(pending.length ? '还需带：'+escapeHtml(pending.join('、')) : '物品已备齐')+'</span>'+
                    '<small>'+(next.pack.length-pending.length)+'/'+next.pack.length+'</small>';
                bag.onclick=()=>edit(next,true);
                list.append(bag);
            }
        }
        group('已逾期',rows.filter(item => item.status==='booked' && item.day < today),'overdue');
        group('接下来',upcoming,'upcoming');
        group('待预约',rows.filter(item => item.status==='pending'),'pending');
        group('已完成',rows.filter(item => item.status==='done').reverse(),'done');
        group('已跳过',rows.filter(item => item.status==='skip').reverse(),'skip');
        if (!rows.length) list.innerHTML = '<p class="ms-empty">还没有事项，点右上角添加</p>';

        function group(title, entries, state) {
            if (!entries.length) return;
            const section = document.createElement('section');
            section.className = 'ms-group '+state;
            section.innerHTML = '<h3>'+title+'<span>'+entries.length+'</span></h3><div class="ms-rows"></div>';
            for (const item of entries) {
                const button = document.createElement('button');
                button.className = 'ms-item';
                const [label,,path] = types[item.type];
                button.innerHTML = '<span class="ms-icon '+item.type+'" aria-label="'+label+'">'+icon(path)+'</span>'+
                    '<span class="ms-info"><b>'+escapeHtml(item.title)+'</b><time>'+when(item)+'</time></span>'+
                    '<span class="ms-delta">'+(state==='done' ? check : state==='pending' ? '参考日期' : state==='skip' ? '已跳过' : countdown(item))+'</span>';
                button.onclick = () => edit(item);
                section.lastElementChild.append(button);
            }
            list.append(section);
        }
    }

    function chooseDate(day,choose,birth=false) {
        openCalendar('milestoneDate',{day,choose,birth});
    }

    function showPlan() {
        menu.close();
        planBirthday ||= profile.birthDate || shift(dateKey(now()),-40);
        draftPlan = templates.map(([key,title,months]) => {
            const existing = items.find(i=>i.template===key || i.title===title);
            const day = target(planBirthday,months);
            return {key,title,months,existing,day,auto:true,selected:!existing && months>0 && day>=dateKey(now())};
        });
        renderPlan();
        plan.showModal();
        plan.scrollTop=0;
    }

    function planCount() {
        const count=draftPlan.filter(row=>row.selected).length;
        byId('applyPlan').textContent='添加 '+count;
        byId('applyPlan').disabled=!count;
    }

    function renderPlan() {
        byId('planBirthday').querySelector('span').textContent=when({day:planBirthday},true);
        byId('birthdaySource').textContent=(profile.birthDate===planBirthday?'已读取宝宝生日':'演示生日，仅用于本次预览')+'。已有事项会保留，可在列表中改期。';
        byId('planRows').replaceChildren(...draftPlan.map(row=>{
            const line=document.createElement('div');
            line.className='ms-plan-row';
            const label=document.createElement('label');
            const input=document.createElement('input');
            input.type='checkbox';
            input.checked=row.selected;
            input.disabled=!!row.existing;
            input.onchange=()=>{ row.selected=input.checked; planCount(); };
            label.append(input,row.title);
            const day=document.createElement('button');
            day.textContent=row.existing ? '已添加' : row.day;
            day.disabled=!!row.existing;
            day.setAttribute('aria-label',row.title+' '+day.textContent);
            day.onclick=()=>chooseDate(row.day,value=>{
                row.day=value;
                row.auto=false;
                row.selected=true;
                renderPlan();
            });
            line.append(label,day);
            return line;
        }));
        planCount();
    }

    byId('planBirthday').onclick=()=>chooseDate(planBirthday,value=>{
        planBirthday=value;
        for(const row of draftPlan) {
            if (!row.auto || row.existing) continue;
            row.day=target(value,row.months);
            if (row.day<dateKey(now())) row.selected=false;
        }
        renderPlan();
    },true);
    byId('applyPlan').onclick=()=>{
        const selected=draftPlan.filter(row=>row.selected && !row.existing);
        for(const row of selected) {
            const key=row.months?'checkup':'visit';
            items.push({id:crypto.randomUUID(),type:key,title:row.title,day:row.day,status:'pending',
                template:row.key,auto:row.auto,months:row.months,pack:checklist(key),time:'',note:'',reminder:'1'});
        }
        plan.close();
        filter='all';
        render();
        byId('milestoneList').querySelector('.pending')?.scrollIntoView({block:'center'});
        showToast('已添加 '+selected.length+' 项待预约计划');
    };

    function setDate(day) {
        date.value=day;
        date.querySelector('span').textContent=when({day},true);
        preview();
    }

    function preview() {
        const pending=missing(packing);
        byId('packCount').textContent=packing.length ? '已备 '+(packing.length-pending.length)+' / '+packing.length : '可选';
        const reference=status.value==='pending';
        date.querySelector('b').textContent=reference?'参考日期':status.value==='done'?'完成日期':'日期';
        byId('reminderFields').hidden=['done','skip'].includes(status.value);
        const panel=byId('reminderPreview');
        panel.hidden=reminder.value==='off';
        if (panel.hidden) return;
        const day=shift(date.value,-Number(reminder.value));
        const clock=reminder.value==='1'?'20:00':'08:00';
        const content=(reference?'记得预约，日期以医院通知为准。':'')+
            (pending.length?'记得带上'+pending.join('、')+'。':packing.length?'物品已备齐。':'');
        panel.innerHTML='<small>提醒预览 · '+when({day,time:clock})+'</small><div></div>';
        panel.lastChild.textContent=(name.value.trim()||'大日子')+' · '+when({day:date.value,time:time.value})+'。'+content;
        if (new Date(day+'T'+clock) < now()) {
            panel.lastChild.append(' 这个提醒时间已过。');
        } else if (reminder.value==='0' && time.value && time.value<'08:00') {
            panel.lastChild.append(' 提醒晚于预约，建议改为前一天。');
        }
    }

    function drawPacking() {
        byId('packRows').replaceChildren(...packing.map((row,index)=>{
            const line=document.createElement('div');
            const label=document.createElement('label');
            const box=document.createElement('input');
            box.type='checkbox';
            box.checked=row.packed;
            box.onchange=()=>{row.packed=box.checked; preview();};
            label.append(box,row.label);
            const remove=document.createElement('button');
            remove.type='button';
            remove.textContent='−';
            remove.setAttribute('aria-label','移除'+row.label);
            remove.onclick=()=>{ packing.splice(index,1); drawPacking(); };
            line.append(label,remove);
            return line;
        }));
        preview();
    }

    function addPack() {
        const label=packName.value.trim();
        if (label && !packing.some(item=>item.label===label)) packing.push({label,packed:false});
        packName.value='';
        drawPacking();
    }
    byId('addPack').onclick=addPack;
    packName.onkeydown=e=>{if (e.key==='Enter' && !e.isComposing) {e.preventDefault(); addPack();}};
    date.onclick=()=>chooseDate(date.value,setDate);
    status.onchange=reminder.onchange=time.oninput=preview;
    name.oninput=()=>{
        name.setCustomValidity('');
        if (scanning && match && name.value.trim()!==match.title) byId('matchExisting').checked=false;
        preview();
    };

    function selectType(key) {
        if (!editing && !scanning && (!name.value.trim() || name.value===types[type]?.[1])) {
            name.value=key==='other'?'':types[key][1];
        }
        if (key!==type && type && !editing && !scanning) {
            const extras=packing.filter(row=>row.packed || !defaults[type].includes(row.label));
            packing=extras.concat(checklist(key).filter(row=>!extras.some(e=>e.label===row.label)));
        }
        type=key;
        choices(byId('milestoneTypes'),type,selectType);
        drawPacking();
    }

    function edit(item,focusPack=false,scan=false) {
        menu.close();
        // Reset WebKit's time editor before switching from a timed appointment to a date-only entry.
        byId('milestoneForm').reset();
        scanning=scan;
        editing=scan?null:item;
        match=scan && items.find(i=>i.title===item.title && ['pending','booked'].includes(i.status));
        byId('scanNote').hidden=!scan;
        byId('scanNote').querySelector('p').textContent='模拟识别 · 请核对日期、地点和携带物品。未读取真实照片。';
        byId('scanMatch').hidden=!match;
        byId('matchExisting').checked=!!match;
        if (match) byId('scanMatch').lastChild.textContent='更新「'+match.title+'」的日期和时间，保留清单';
        byId('milestoneHeading').textContent=scan?'确认识别结果':item?'编辑大日子':'添加大日子';
        type=item?.type || (filter==='all'?'other':filter);
        name.value=item?.title || '';
        name.setCustomValidity('');
        time.value=item?.time || '';
        note.value=item?.note || '';
        status.value=item?.status || 'booked';
        reminder.value=match?.reminder || item?.reminder || '1';
        packName.value='';
        packing=(match?.pack || item?.pack || checklist(type)).map(row=>({...row}));
        setDate(item?.day || dateKey(now()));
        selectType(type);
        byId('deleteMilestone').hidden=!editing;
        sheet.showModal();
        sheet.scrollTop=0;
        if (focusPack && byId('packRows').getBoundingClientRect().bottom>sheet.getBoundingClientRect().bottom) {
            byId('packRows').scrollIntoView({block:'center'});
        }
    }

    function scanSample(camera) {
        const item=camera ? {type:'visit',title:'42 天复诊',time:'10:30',note:'妇幼保健院 · 儿保科'} :
            {type:'checkup',title:'3 月龄体检',time:'09:00',note:'社区卫生服务中心 · 儿保门诊'};
        item.day=shift(dateKey(now()),camera?3:14);
        edit(item,false,true);
    }

    document.querySelectorAll('.ms-panel [data-close]').forEach(button=>{
        button.onclick=()=>button.closest('dialog').close();
    });
    byId('newMilestone').onclick=()=>menu.showModal();
    byId('createPlan').onclick=showPlan;
    byId('scanCamera').onclick=()=>scanSample(true);
    byId('scanAlbum').onclick=()=>scanSample(false);
    byId('writeMilestone').onclick=()=>edit();
    byId('deleteMilestone').onclick=()=>{
        if (!editing || !confirm('删除「'+editing.title+'」？')) return;
        items=items.filter(item=>item!==editing);
        sheet.close();
        render();
        showToast('已删除事项');
    };
    byId('milestoneForm').onsubmit=event=>{
        event.preventDefault();
        if (!name.value.trim()) {
            name.setCustomValidity('请填写事项名称');
            name.reportValidity();
            return;
        }
        if (packName.value.trim()) addPack();
        const original=editing || (byId('matchExisting').checked && match);
        const item={id:original?.id || crypto.randomUUID(),title:name.value.trim(),type,
            day:date.value,time:time.value,note:note.value.trim(),status:status.value,
            pack:packing,reminder:reminder.value,auto:!!original?.auto && original.day===date.value && status.value==='pending'};
        if (original) Object.assign(original,item);
        else items.push(item);
        if (filter!=='all') filter=type;
        sheet.close();
        render();
        showToast(item.status==='done'?'已标记为完成':'已保存事项');
    };
    byId('resetMilestones').onclick=()=>{
        filter='all';
        planBirthday='';
        items=samples();
        render();
        byId('milestoneTitle').scrollIntoView({block:'start'});
        showToast('已恢复示例');
    };
    const diaries=new Map();
    let currentChild=0;
    function switchChild(id){
        if(id===currentChild)return;
        diaries.set(currentChild,{items,previousBirthday,planBirthday,draftPlan});
        currentChild=id;
        ({items,previousBirthday,planBirthday,draftPlan}=diaries.get(id)||{items:samples(),previousBirthday:profile.birthDate});
        filter='all';
        render();
    }
    function snapshot(id){
        return id===currentChild?items:diaries.get(id)?.items||samples();
    }
    function restore(lists){
        diaries.clear();
        currentChild=0;items=lists[0];filter='all';
        previousBirthday=profile.birthDate;planBirthday=draftPlan=null;
        if(lists[1])diaries.set(1,{items:lists[1]});
        render();
    }
    return {render,switchChild,snapshot,restore};
})();

if (location.hash === '#milestones') showPage('milestones');
