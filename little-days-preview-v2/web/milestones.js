// HTML prototype only. Keep sample appointments and edits in memory.
const milestones = (() => {
    const byId = id => document.getElementById(id);
    const types = {
        vaccine: ['疫苗', '乙肝疫苗第二针', 'M14 4l6 6m-3-3 4-4m-2-2 4 4M3 21l4-4M5 15l10-10 4 4L9 19zM10 10l2 2m-5 1 2 2'],
        visit: ['复诊', '门诊复查', 'M5 4H3v5a5 5 0 0 0 10 0V4h-2M8 14v1a6 6 0 0 0 12 0v-2m0 0a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5ZM5 3v2m6-2v2'],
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
    const templates=birthdayPlan.templates;
    const checklist = key => defaults[key].map(label=>({label,packed:false}));
    const missing = list => list.filter(row=>!row.packed).map(row=>row.label);
    let packing, previousBirthday = profile.birthDate;
    let planBirthday, draftPlan;
    let filter = 'all', stage='open', editing, type;
    let currentChild=0;
    let items = samples();
    const hub=createGrowth({types,icon,check,calendar,when,countdown,missing,ordinal,target,edit,showPlan:planSettings,chooseDate,
        add:m=>items.unshift(m),remove:deleteItem,render,save:saveLocal,keep:()=>imported||profile.previewId?null:kept.has(currentChild)});

    function samples(child=currentChild) {
        const today = now();
        return [
            ['checkup', '42 天体检', 2, '09:30', '妇幼保健院 · 儿保科'],
            ['vaccine', '乙肝疫苗第二针', -2, '10:00', '社区卫生服务中心',true],
            ['checkup', '听力复查', 6, '14:00', '儿童医院 · 听力中心'],
            ['vaccine', '疫苗接种预约', 10, '09:00', '携带预防接种证'],
            ['other', '拍全家福', 15, '15:30', '带上宝宝的小毯子'],
            ['checkup', '满月体检', -10, '10:30', '儿童保健手册', true],
            ['vaccine', '卡介苗接种', -39, '', '', true],
            ['other', '第一次拍照', -40, '', '欢迎你来到我们家。', true],
            ['other',child?'第一次抬头':'第一次对妈妈笑',child?-2:-1,'',child?'趴着玩的时候，抬起头看了我好久。':'午睡醒来，眼睛都笑弯了。',true]
        ].map(([type,title,offset,time,note,done=false],id) => {
            const day = new Date(today);
            day.setDate(day.getDate()+offset);
            const pack = type==='other' ? [{label:'小毯子',packed:false}] : checklist(type);
            if (id===0) pack[0].packed=true;
            return {id:String(id),story:id>=7,sampleSmile:id===8&&!child,type, title, day:dateKey(day), time, note:type==='other'||/携带|手册/.test(note)?note:'',place:type==='other'||/携带|手册/.test(note)?'':note, pack, reminder:'1',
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
        if (days < 0) return '待核对';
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
        if(months===-1)return birth;
        if(months===-99)return shift(birth,99);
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
            if (item.auto && Number.isInteger(item.months) && item.status==='pending') item.day=target(planBirthday,item.months);
        }
    }

    const savedItems=list=>list.filter(m=>!m.suggested);
    function refreshPlan(){
        syncBirthday();
        const keptItems=savedItems(items);
        const refs=birthdayPlan.project(profile.birthDate,profile.growthPlan,keptItems,target,checklist);
        items.splice(0,items.length,...keptItems,...refs);
    }
    function planSettings(){
        menu.close();
        const dlg=byId('planSettings'),host=byId('settingsPlan'),birth=byId('referenceBirth');
        byId('settingsHeading').textContent=(profile.name||'宝宝')+'的成长计划';
        birth.value=profile.birthDate;
        const read=birthdayPlan.fields(host,birth,profile.growthPlan||birthdayPlan.defaults());
        const peers=window.planPeers?.()||[];
        const both=document.createElement('input');
        both.type='checkbox';both.id='sameBirthday';
        if(peers.length){
            const label=document.createElement('label');
            label.append('同时应用到同生日的'+peers.map(p=>p.name).join('、'),both);
            host.insertBefore(label,host.lastElementChild);
        }
        function previewPlan(){
            if(peers.length){
                both.parentElement.hidden=birth.value!==profile.birthDate;
                if(both.parentElement.hidden)both.checked=false;
            }
            birth.querySelector('span').textContent=birth.value||'选择日期 ›';
            const nodes=birthdayPlan.project(birth.value,read(),savedItems(items),target,checklist);
            const future=nodes.filter(m=>m.day>=dateKey(now()));
            const past=nodes.length-future.length;
            const body=byId('previewNodes');
            body.innerHTML=nodes.length?'<div class="projected"><b>接下来的参考节点 · '+future.length+' 项</b>'+
                future.slice(0,3).map(m=>'<div><span>'+m.title+'</span><span>'+m.day+'</span></div>').join('')+
                (past?'<small>过去 '+past+' 项已收起，可在全部安排中补记</small>':'')+'</div>':'';
        }
        host.onchange=previewPlan;
        birth.onclick=()=>chooseDate(birth.value||dateKey(now()),day=>{
            birth.value=day;birth.dispatchEvent(new Event('input'));previewPlan();
        },true);
        byId('savePlanSettings').onclick=()=>{
            if(birth.value!==profile.birthDate&&!confirm('同时更新宝宝资料中的出生日期？已预约、已完成和手动改期的安排将保留。'))return;
            profile.birthDate=birth.value;
            profile.growthPlan=read();
            if(both.checked)for(const peer of peers){
                peer.growthPlan={...birthdayPlan.defaults(),...peer.growthPlan,enabled:profile.growthPlan.enabled,celebrate:profile.growthPlan.celebrate};
            }
            updateBabyIdentity();fillSettings();dlg.close();render();saveLocal();
            showToast('已更新成长计划');
        };
        previewPlan();dlg.showModal();watchEditor(dlg);dlg.scrollTop=0;
    }
    function render() {
        refreshPlan();
        choices(byId('milestoneFilters'),filter,key => { filter=key; render(); },true);
        const list = byId('milestoneList');
        const today = dateKey(now());
        byId('keepGrowth').checked=!imported&&kept.has(currentChild);
        byId('keepGrowth').disabled=imported||loading||!!profile.previewId;
        byId('keepGrowth').closest('footer').hidden=imported||!!profile.previewId;
        byId('keepGrowth').parentElement.title=imported?'导入预览仅在本页有效':'';
        hub.draw(items);
        const rows = items.filter(item => !item.story && (filter === 'all' || filter === item.type))
            .sort((a,b) => (a.day+a.time).localeCompare(b.day+b.time));
        const labels={open:'待处理',done:'已完成',skip:'已跳过'};
        byId('planStates').replaceChildren(...Object.entries(labels).map(([key,label])=>{
            const btn=document.createElement('button');
            btn.textContent=label;btn.dataset.stage=key;
            btn.setAttribute('aria-pressed',key===stage);
            btn.onclick=()=>{stage=key;render();};
            return btn;
        }));
        list.replaceChildren();
        if(stage==='open'){
            const week=shift(today,7);
            const booked=rows.filter(i=>i.status==='booked');
            group('待核对',booked.filter(i=>i.day<today),'overdue');
            group('未来 7 天',booked.filter(i=>i.day>=today&&i.day<=week),'upcoming');
            group('之后',booked.filter(i=>i.day>week),'later');
            group('待确认',rows.filter(i=>i.status==='pending'&&i.day>=today),'pending');
            const past=rows.filter(i=>i.status==='pending'&&i.day<today).reverse();
            if(past.length){
                const fold=document.createElement('details');
                fold.className='historyPlans';
                fold.innerHTML='<summary>过去的参考节点 · '+past.length+' 项　可补记</summary>';
                group('过去的参考节点',past,'pending');
                fold.append(list.lastElementChild);list.prepend(fold);
            }
        }else group(labels[stage],rows.filter(i=>i.status===stage).reverse(),stage);
        if(!list.childElementCount)list.innerHTML='<p class="ms-empty">暂无'+labels[stage]+'的安排</p>';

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
                    '<span class="ms-delta">'+(state==='done' ? check : item.status==='pending' ? (item.day<today?'补记':'待确认') : state==='skip' ? '已跳过' : countdown(item))+'</span>';
                button.onclick = () => hub.detail(item);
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
        if(!profile.birthDate)return planSettings();
        planBirthday = profile.birthDate;
        draftPlan = templates.map(([key,title,months,category]) => {
            const existing = items.find(i=>birthdayPlan.matches(i,[key,title,months,category]));
            const day = target(planBirthday,months);
            return {key,title,months,category,existing,day,auto:true,selected:false};
        });
        draftPlan.sort((a,b)=>a.day.localeCompare(b.day));
        renderPlan();
        plan.showModal();watchEditor(plan);
        plan.scrollTop=0;
    }

    function planCount() {
        const count=draftPlan.filter(row=>row.selected).length;
        byId('applyPlan').textContent=count?'添加 '+count+' 项安排':'选择要添加的安排';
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
            day.textContent=row.existing ? (row.existing.suggested?'自动计划':'已添加') : row.day;
            day.disabled=!!row.existing;
            day.setAttribute('aria-label',row.title+' '+day.textContent);
            day.onclick=()=>chooseDate(row.day,value=>{
                row.day=value;
                row.auto=false;
                row.selected=true;
                renderPlan();
            });
            line.append(label,day);
            line.dataset.past=String(row.day<dateKey(now()));
            return line;
        }));
        const past=[...byId('planRows').querySelectorAll('[data-past=true]')];
        if(past.length){
            const fold=document.createElement('details');
            fold.innerHTML='<summary>过去的参考节点 · '+past.length+' 项</summary>';
            fold.append(...past);byId('planRows').append(fold);
        }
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
            const key=row.category||'checkup';
            items.push({id:crypto.randomUUID(),type:key,title:row.title,day:row.day,status:'pending',
                template:row.key,auto:row.auto,months:row.months,pack:checklist(key),time:'',note:'',reminder:'7'});
        }
        saveLocal();plan.close();
        filter='all';
        render();
        window.openGrowthList('all');
        showToast('已添加 '+selected.length+' 项待确认计划');
    };

    function setDate(day) {
        date.value=day;
        updateMeasures();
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
        const content=(reference?'日期仅供参考，请核对实际安排。':'')+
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
    date.onclick=()=>chooseDate(date.value,setDate,status.value==='done');
    status.onchange=reminder.onchange=time.oninput=preview;
    name.oninput=()=>{
        name.setCustomValidity('');
        preview();
    };

    function selectType(key) {
        if (key!==type && type && !editing) {
            const extras=packing.filter(row=>row.packed || !defaults[type].includes(row.label));
            packing=extras.concat(checklist(key).filter(row=>!extras.some(e=>e.label===row.label)));
        }
        type=key;
        updateMeasures();
        name.placeholder=key==='other'?'填写事项名称':'例如 '+types[key][1];
        byId('doseField').hidden=type!=='vaccine'||['move','complete'].includes(byId('milestoneForm').dataset.action);
        byId('healthPhotos').querySelector('b').textContent=status.value!=='done'?'预约凭证':key==='checkup'?'体检报告':key==='vaccine'?'接种凭证':key==='visit'?'就诊资料':'照片';
        choices(byId('milestoneTypes'),type,selectType);
        drawPacking();
    }

    const readings=byId('checkReadings'),extras=byId('extraFields');
    function updateMeasures(){
        const enabled=type==='checkup'&&status.value==='done';
        readings.hidden=!enabled;
        readings.querySelectorAll('input').forEach(input=>{
            input.disabled=!enabled;
            const m=window.checkupReadings.metrics.find(m=>m.key===input.dataset.metric);
            const existing=window.checkupReadings.get(m,date.value);
            input.placeholder=existing==null?'选填':'已有 '+existing;
        });
    }
    function commitMeasures(){
        if(readings.hidden)return true;
        const api=window.checkupReadings,changes=[],conflicts=[];
        for(const m of api.metrics){
            const field=readings.querySelector('[data-metric="'+m.key+'"]');
            if(!field.value)continue;
            const old=api.get(m,date.value),value=field.valueAsNumber;
            if(old===value)continue;
            changes.push([m,value]);
            if(old!=null)conflicts.push(m.name+' '+old+' → '+value+' '+m.unit);
        }
        if(conflicts.length&&!confirm(date.value+' 已有测量，确认更新？\n'+conflicts.join('\n')))return false;
        if(changes.length)api.save(date.value,changes);
        return true;
    }
    let returnToDetail=false;
    function edit(item,action='edit',fromDetail=false){
        returnToDetail=fromDetail;
        menu.close();
        const form=byId('milestoneForm'),done=action==='complete'||action==='past'||item?.status==='done';
        form.reset();
        editing=item;
        form.dataset.action=action;
        const short=action==='complete'||action==='move';
        const heading={complete:'完成'+types[item?.type||'other'][0],move:item?.status==='pending'?'确认预约':'修改日期和时间',past:'补记已完成事项'};
        if(item?.type==='other'){heading.complete='完成安排';heading.move='确认日期';}
        byId('milestoneHeading').textContent=heading[action]||(item?(done?'编辑记录':'编辑安排'):'新增安排');
        form.querySelector('[type=submit]').textContent=action==='complete'?'确认完成':action==='move'?'确认日期':item?'保存修改':done?'保存记录':'保存安排';
        type=item?.type||(filter==='all'?(action==='past'?'checkup':'other'):filter);
        name.value=item?.title||'';
        name.setCustomValidity('');
        status.value=done?'done':action==='move'?'booked':item?.status||'booked';
        time.value=action==='complete'?'':item?.time||'';
        note.value=item?.note||'';
        byId('place').value=item?.place||'';
        byId('dose').value=item?.dose||'';
        byId('taskContext').textContent=[profile.name,short?item.title:''].filter(Boolean).join(' · ');
        form.classList.toggle('finished',done);
        byId('milestoneTypes').hidden=short;
        name.parentElement.hidden=short;
        time.parentElement.hidden=action==='complete';
        byId('placeField').hidden=short;
        byId('skipTask').hidden=!item||short||done||item.status==='skip';
        byId('deleteMilestone').hidden=!item||short;
        extras.hidden=action==='move';
        extras.open=done;
        extras.querySelector('summary').hidden=done;
        note.placeholder=done?'记录结果或下次复查时间（选填）':'备注（选填）';
        readings.open=false;
        readings.querySelector('div').innerHTML=window.checkupReadings.metrics.map(m=>
            '<label>'+m.name+'<input data-metric="'+m.key+'" type="number" inputmode="decimal" min="0.01" step="0.01">'+m.unit+'</label>').join('');
        hub.attach(item,done);
        reminder.value=action==='move'&&item.status!=='booked'&&item.reminder!=='off'?'1':item?.reminder||(status.value==='pending'?'7':'1');
        packName.value='';
        packing=(item?.pack||checklist(type)).map(row=>({...row}));
        setDate(action==='complete'?(item.day<dateKey(now())?item.day:dateKey(now())):item?.day||(done?dateKey(now()):shift(dateKey(now()),1)));
        selectType(type);
        sheet.showModal();watchEditor(sheet,fromDetail?()=>hub.detail(item):null);
        sheet.scrollTop=0;
    }
    byId('skipTask').onclick=()=>{
        if(!editing||!confirm('跳过这次安排？之后可从全部安排重新预约。'))return;
        stage='skip';delete editing.suggested;editing.status='skip';editing.auto=false;
        saveLocal();sheet.close();render();showToast('已跳过');
    };

    document.querySelectorAll('.ms-panel [data-close]').forEach(button=>{
        button.onclick=()=>button.closest('dialog').close();
    });
    byId('newMilestone').onclick=()=>menu.showModal();
    byId('planShortcut').onclick=byId('createPlan').onclick=planSettings;
    byId('manualPlan').onclick=showPlan;
    byId('logPast').onclick=()=>edit(null,'past');
    byId('writeMilestone').onclick=()=>edit();
    function deleteItem(item,dialog){
        const source=items,index=items.indexOf(item);
        if(index<0)return;
        const count=(item.photos?.length??(item.sampleSmile?1:0))+(item.reports?.length||0);
        const medical=item.status==='done'&&item.type!=='other';
        const title=item.title||(item.story?'成长瞬间':'安排');
        if(count||medical){
            const message=['删除「'+title+'」？'];
            if(medical)message.push('健康档案和成长足迹中的这条记录将一并删除。');
            if(count)message.push('同时删除 '+count+' 张照片或报告。');
            if(item.type==='checkup')message.push('首页已保存的测量数据会保留。');
            if(!confirm(message.join('\n')))return;
        }
        const excluded=profile.growthPlan?.excluded;
        const key=item.template||templates.find(row=>birthdayPlan.matches(item,row))?.[0];
        const excludedBefore=excluded?.includes(key);
        if(excluded&&key&&!excludedBefore)excluded.push(key);
        source.splice(index,1);
        dialog.close();saveLocal();render();
        if(count||medical)return showToast('已删除「'+title+'」');
        offerUndo(item.story?'足迹已删除':'安排已删除',()=>{
            if(source!==items)return showToast('当前日记已切换');
            if(!excludedBefore&&excluded?.includes(key))excluded.splice(excluded.indexOf(key),1);
            source.splice(index,0,item);saveLocal();render();showToast('已恢复「'+title+'」');
        });
    }
    byId('deleteMilestone').onclick=()=>deleteItem(editing,sheet);
    byId('milestoneForm').onsubmit=event=>{
        event.preventDefault();
        if (!name.value.trim()) {
            name.setCustomValidity('请填写事项名称');
            name.reportValidity();
            return;
        }
        if (packName.value.trim()) addPack();
        if(status.value==='done'&&date.value>dateKey(now())){alert('完成日期不能晚于今天，请修改日期。');return;}
        if(!commitMeasures())return;
        const original=editing;
        const item={id:original?.id || crypto.randomUUID(),title:name.value.trim(),type,
            day:date.value,time:time.value,note:note.value.trim(),status:status.value,
            place:byId('place').value.trim(),dose:type==='vaccine'?byId('dose').value.trim():'',
            ...(status.value==='done'?{reports:hub.healthPhotos()}:{photos:hub.healthPhotos()}),pack:packing,reminder:reminder.value,auto:!!original?.auto && original.day===date.value && status.value==='pending'};
        if(type==='checkup'&&status.value==='done'){
            const api=window.checkupReadings;
            item.readings=Object.fromEntries(api.metrics.map(m=>[m.key,api.get(m,item.day)??
                (original?.day===item.day?original.readings?.[m.key]:undefined)]));
        }
        if(original&&original.status!=='done'&&item.status==='done'){
            item.beforeDone={status:original.status,day:original.day,time:original.time,auto:!!original.auto};
        }
        if (original) {
            delete original.suggested;
            Object.assign(original,item);
        }
        else items.push(item);
        stage=['done','skip'].includes(item.status)?item.status:'open';
        if (filter!=='all') filter=type;
        saveLocal();sheet.close();
        if(!returnToDetail)hub.reset();
        render();
        if(returnToDetail&&original)return hub.detail(original);
        showToast(item.status==='done'?'已加入成长足迹':'已保存事项');
    };
    byId('resetMilestones').onclick=()=>{
        filter='all';
        planBirthday='';
        if(!confirm("恢复示例会清空当前宝宝的成长记录和照片，确定继续？"))return;
        items=profile.previewId?[]:samples();saveLocal();
        render();
        byId('milestoneTitle').scrollIntoView({block:'start'});
        showToast('已恢复示例');
    };
    // Only save explicitly opted-in growth data. Imported backups remain session-only.
    const diaries=new Map(),kept=new Set(),changed=new Set();
    let imported=false,loading=true;
    const local=new Promise((resolve,reject)=>{
        const request=indexedDB.open('yuandian-growth-preview',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('diaries');
        request.onsuccess=()=>resolve(request.result);
        request.onerror=()=>reject(request.error);
    });
    local.then(db=>{
        const store=db.transaction('diaries').objectStore('diaries');
        for(const id of [0,1]){
            const req=store.get(id);
            req.onsuccess=()=>{
                if(imported||changed.has(id)||!Array.isArray(req.result))return;
                kept.add(id);
                if(id===currentChild)items=req.result;
                else diaries.set(id,{items:req.result});
            };
        }
        store.transaction.oncomplete=()=>{loading=false;render();};
        store.transaction.onabort=()=>{loading=false;};
    }).catch(()=>{loading=false;});
    async function saveLocal(clear=false){
        if(imported)return;
        const id=currentChild,data=savedItems(items);
        changed.add(id);
        if(!clear&&!kept.has(id))return;
        try{
            const db=await local;
            const tx=db.transaction('diaries','readwrite'),store=tx.objectStore('diaries');
            await new Promise((resolve,reject)=>{
                tx.oncomplete=resolve;tx.onabort=reject;
                if(clear)store.delete(id);else store.put(data,id);
            });
            return true;
        }catch{
            if(clear)kept.add(id);else kept.delete(id);
            render();
            alert(clear?'未能删除本机副本，请检查浏览器存储。':'无法写入本机，记录仅在当前页有效，请导出备份。');
            return false;
        }
    }
    byId('keepGrowth').onchange=async e=>{
        const on=e.target.checked;
        if(!confirm(on?'将此宝宝的成长安排、足迹和照片保存在当前浏览器，刷新后仍可查看。演示请仅使用测试数据。':'删除此宝宝的本机成长副本？本页仍可查看，刷新后还原示例。')){
            e.target.checked=!on;return;
        }
        if(on)kept.add(currentChild);else kept.delete(currentChild);
        if(await saveLocal(!on))showToast(on?'已开启本机保留':'已删除本机副本');
    };
    function switchChild(id){
        if(id===currentChild)return;
        diaries.set(currentChild,{items,previousBirthday,planBirthday,draftPlan});
        currentChild=id;hub.reset();
        ({items,previousBirthday,planBirthday,draftPlan}=diaries.get(id)||{items:samples(id),previousBirthday:profile.birthDate});
        filter='all';
        render();
    }
    function snapshot(id){
        return savedItems(id===currentChild?items:diaries.get(id)?.items||samples(id));
    }
    function restore(lists){
        imported=true;diaries.clear();
        currentChild=0;items=lists[0];filter='all';
        previousBirthday=profile.birthDate;planBirthday=draftPlan=null;
        lists.forEach((items,id)=>{if(id)diaries.set(id,{items});});
        render();
    }
    function nextAppointment(){
        const next=items.filter(i=>i.status==='booked'&&i.day>=dateKey(now()))
            .sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))[0];
        return next&&{title:next.title,time:when(next)};
    }
    function familyState(){
        return {currentChild,items,previousBirthday,planBirthday,draftPlan,imported,others:new Map(diaries),saved:[...kept]};
    }
    function loadFamily(state,scene){
        hub.reset();diaries.clear();kept.clear();filter='all';stage='open';
        if(state){
            ({currentChild,items,previousBirthday,planBirthday,draftPlan,imported}=state);
            state.others.forEach((v,i)=>diaries.set(i,v));
            state.saved.forEach(id=>kept.add(id));
        }else{
            currentChild=0;previousBirthday=planBirthday=draftPlan=null;
            imported=scene==='siblings';
            items=samples(0);
            if(imported){
                items=[{...items[0],title:'3 岁体检',template:null}];
                const younger=samples(1);younger[0].day=dateKey(now());
                diaries.set(1,{items:younger});
            }
        }
    }
    return {render,planSettings,switchChild,snapshot,restore,nextAppointment,familyState,loadFamily,addChild(id){
        changed.add(id);kept.delete(id);diaries.set(id,{items:[]});
    },list(key){stage='open';filter=key;render();}};
})();
