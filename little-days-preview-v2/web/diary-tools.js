// Shared by both previews. The caller supplies its current diary and sheet renderer.
function timelineFilters({filter,select,sort,descending,choices,icon,sheet}){
    const tools=document.getElementById('axisTools');
    const quick=['all','feed','sleep'];
    const selected=filter==='feed'?['nursing','expressed','bottle']:filter==='all'?[]:filter.split('|');
    const active=!quick.includes(filter);
    const caption=!active?'更多':selected.length>1?'已选 '+selected.length+'项':choices.get(filter)?.name||'更多';
    tools.innerHTML=quick.map((k,i)=>`<button data-filter="${k}" aria-pressed="${filter===k}">${['全部','喂养','睡觉'][i]}</button>`).join('')+
        `<button id="axisMore" aria-haspopup="dialog" aria-pressed="${active}" aria-label="筛选记录，${escapeHtml(caption)}"><span>${escapeHtml(caption)}</span>${icon('back')}</button>
        <button id="axisOrder">${descending?'↓ 最新在前':'↑ 最早在前'}</button>`;
    tools.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>select(b.dataset.filter));
    tools.querySelector('#axisOrder').onclick=sort;
    tools.querySelector('#axisMore').onclick=()=>{
        const draft=new Set(selected.filter(k=>choices.has(k)));
        const sections=['喂养方式','日常记录','每日护理','日常活动','生长测量'].map(title=>{
            const entries=[...choices].filter(([,v])=>v.section===title);
            if(!entries.length)return '';
            return '<h3>'+title+'</h3><div class="pickOptions">'+entries.map(([k,v])=>
                `<button data-choice="${escapeHtml(k)}" style="${v.css}">${v.image}<span>${escapeHtml(v.name)}</span><i>✓</i></button>`).join('')+'</div>';
        }).join('');
        sheet('筛选记录',`<div id="filterSheet"><p class="hint">可多选，显示符合任一选项的记录</p>${sections}
          <div class="filterActions"><button id="resetFilter">重置</button><button class="save" id="applyFilter"></button></div></div>`);
        const panel=document.getElementById('filterSheet'),apply=panel.querySelector('#applyFilter');
        const buttons=panel.querySelectorAll('[data-choice]');
        function update(){
            buttons.forEach(b=>b.setAttribute('aria-pressed',draft.has(b.dataset.choice)));
            apply.textContent=draft.size?'确定（'+draft.size+'）':'查看全部';
        }
        buttons.forEach(b=>b.onclick=()=>{
            const k=b.dataset.choice;
            if(draft.has(k))draft.delete(k);else draft.add(k);
            update();
        });
        panel.querySelector('#resetFilter').onclick=()=>{draft.clear();update();};
        apply.onclick=()=>{
            const allFeed=['nursing','expressed','bottle'].every(k=>draft.has(k));
            closeSheet();
            select(allFeed&&draft.size===3?'feed':[...draft].join('|')||'all');
        };
        update();
    };
}

// v1 is the original single-child diary. v2 keeps one independent diary per child.
function diaryTransfer({sheet,read,apply,defaults,symbols,canUseTwins,activeIndex,session=()=>null}){
    const $=id=>document.getElementById(id);
    const esc=escapeHtml;
    const limit=16*1024*1024;
    const stamp=value=>localMinute(value).replace('T',' ');
    const name=d=>d.profile.name||'宝宝';
    const names=b=>b.children.map(name).join('、');
    const clone=value=>JSON.parse(JSON.stringify(value));
    const base=['feed','bottle','expressed','sleep','tummy','pee','stool'];
    const metrics=['height','weight','head'];
    const layouts=['common','care','activity','growth'];
    const text=v=>typeof v==='string';
    const day=v=>text(v)&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&dateKey(v+'T12:00:00')===v;
    const instant=v=>text(v)&&day(v.slice(0,10))&&v[10]==='T'&&Number.isFinite(Date.parse(v));
    const clock=v=>v==null||v===''||text(v)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
    const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
    const unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
    const id=v=>text(v)&&v.length<=180&&/^[a-zA-Z0-9_-]+$/.test(v)&&!(v in Object.prototype);
    const routineId=v=>id(v)&&![...base,...metrics,'all','measurement','nursing','diaper','routine','overview'].includes(v);
    const check=(ok,msg='文件内容不完整或格式有误')=>{if(!ok)throw new Error(msg);};
    function validateDiary(d,legacy){
        check(obj(d)&&obj(d.profile)&&text(d.profile.name)&&(!d.profile.birthDate||day(d.profile.birthDate))&&
            text(d.profile.birthDate)&&['男','女',''].includes(d.profile.gender));
        const plan=d.profile.growthPlan;
        if(plan!=null)check(obj(plan)&&typeof plan.enabled==='boolean'&&typeof plan.celebrate==='boolean'&&
            Array.isArray(plan.excluded)&&plan.excluded.every(id));
        check(d.profile.previewId==null||id(d.profile.previewId));
        check(d.avatar==null||text(d.avatar)&&/^data:image\/(png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(d.avatar));
        check(obj(d.timers)&&['','左侧','右侧'].includes(d.timers.side)&&obj(d.preferences)&&text(d.preferences.method)&&text(d.preferences.milk));
        check(d.timers.breastfeeding==null||typeof d.timers.breastfeeding==='boolean');
        for(const [key,value] of Object.entries(d.timers)){
            if(key==='side'||key==='breastfeeding')continue;
            check((['feed','sleep','tummy'].includes(key)||routineId(key))&&(value==null||instant(value)));
        }
        check(Array.isArray(d.records)&&unique(d.records.map(r=>r?.id)));
        const types=legacy?['feed','diaper','sleep','tummy']:['feed','diaper','sleep','tummy','routine','measurement'];
        for(const r of d.records){
            check(obj(r)&&text(r.id)&&r.id.length&&instant(r.at)&&types.includes(r.type));
            check(r.endedAt==null||instant(r.endedAt)&&Date.parse(r.endedAt)>=Date.parse(r.at));
            for(const k of ['minutes','amount','value'])check(r[k]==null||Number.isFinite(r[k]));
            check((r.minutes??0)>=0&&(r.amount??0)>=0&&(r.minutes??0)<=525600);
            check(r.endedAt==null||Date.parse(r.endedAt)-Date.parse(r.at)<=31536000000);
            for(const k of ['method','milk','side','detail','unit','note'])check(r[k]==null||text(r[k]));
            if(r.type==='measurement')check(metrics.includes(r.metric)&&r.value>0);
            if(r.type==='routine')check(routineId(r.routineId)&&text(r.detail));
            if(r.symbol!=null)check(text(r.symbol)&&Object.hasOwn(symbols,r.symbol));
            for(const k of ['segmentMs','continued','continues','originalStart'])delete r[k];
        }
        const c=d.config;
        check(obj(c)&&Array.isArray(c.items)&&unique(c.items.map(r=>r?.id))&&obj(c.styles));
        const keys=new Set(base);
        for(const item of c.items){
            check(routineId(item.id)&&text(item.name)&&item.name.trim()&&clock(item.time)&&text(item.symbol)&&Object.hasOwn(symbols,item.symbol));
            check(item.unit==null||text(item.unit));
            check(['count','timer','value'].includes(item.method||'count')&&['any','rare','daily'].includes(item.frequency||'any'));
            keys.add(item.id);
        }
        for(const [k,t] of Object.entries(c.styles)){
            check((base.includes(k)||routineId(k))&&obj(t)&&text(t.symbol)&&Object.hasOwn(symbols,t.symbol)&&Number.isInteger(t.color)&&t.color>=0&&t.color<12);
        }
        check(unique(c.cards)&&c.cards.every(k=>keys.has(k))&&unique(c.pinnedMetrics)&&c.pinnedMetrics.every(k=>metrics.includes(k)));
        check(unique(d.order)&&d.order.length===4&&d.order.every(k=>layouts.includes(k))&&unique(d.folded)&&d.folded.every(k=>layouts.includes(k)));
        check(Array.isArray(d.milestones)&&unique(d.milestones.map(x=>x?.id)));
        for(const m of d.milestones){
            check(m.suggested==null&&(!m.template||id(m.template)));
            check(text(m.id)&&text(m.title)&&day(m.day)&&clock(m.time)&&['visit','vaccine','checkup','other'].includes(m.type));
            check(['booked','done','pending','skip'].includes(m.status)&&Array.isArray(m.pack)&&m.pack.every(x=>text(x.label)));
            check(m.beforeDone==null||obj(m.beforeDone)&&day(m.beforeDone.day)&&clock(m.beforeDone.time)&&['pending','booked','skip'].includes(m.beforeDone.status)&&typeof m.beforeDone.auto==='boolean');
            check(m.story==null||typeof m.story==='boolean'&&(!m.story||m.type==='other'&&m.status==='done'));
            for(const pics of [m.photos,m.reports])check(pics==null||Array.isArray(pics)&&pics.length<=6&&pics.every(v=>v==='./web/first-smile.jpg'||text(v)&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(v)));
            check(m.readings==null||obj(m.readings)&&Object.values(m.readings).every(v=>Number.isFinite(v)&&v>0));
            check([m.place,m.dose].every(v=>v==null||text(v)));
            check(m.note==null||text(m.note));
            check(m.months==null||Number.isInteger(m.months));
        }
    }
    function decode(json){
        const raw=JSON.parse(json,(key,value)=>{
            check(!['__proto__','constructor','prototype'].includes(key));
            return value;
        });
        check(raw?.format==='little-days'&&[1,2].includes(raw.version)&&instant(raw.exportedAt),'请选择沅点导出的 JSON 备份');
        const legacy=raw.version===1;
        const data=legacy?{format:raw.format,version:1,exportedAt:raw.exportedAt,
            children:[{...defaults(),profile:raw.profile,avatar:raw.avatar,records:raw.records,timers:raw.timers,preferences:raw.preferences}]}:raw;
        check(Array.isArray(data.children)&&data.children.length>0);
        if(!legacy){
            check(['auto','light','dark'].includes(data.appearance)&&['small','standard','large','extraLarge','system'].includes(data.size));
            check(text(data.nickname));
        }
        data.children.forEach(d=>validateDiary(d,legacy));
        check(data.children.some(d=>!d.profile.archived));
        for(const d of data.children)check(d.profile.archived==null||typeof d.profile.archived==='boolean');
        if(legacy){
            const child=data.children[0];
            const bottles=child.records.filter(r=>r.type==='feed'&&r.method==='奶瓶');
            if(child.preferences.method==='奶瓶')bottles.push(child.preferences);
            const modes=new Set(bottles.map(r=>r.milk==='母乳'?'expressed':'bottle'));
            child.config.cards.splice(1,0,...modes);
        }
        return data;
    }
    function snapshot(){
        const doc={format:'little-days',version:2,exportedAt:now().toISOString(),...read()};
        return clone(doc);
    }
    function counts(data){
        const kids=data.children;
        const all=kids.flatMap(d=>d.records);
        const measured=all.filter(r=>r.type==='measurement').length;
        return [kids.length,all.length-measured,measured,kids.reduce((n,d)=>n+d.config.items.length,0),
            kids.reduce((n,d)=>n+d.milestones.length,0)];
    }
    function comparison(data,current){
        const before=current&&counts(current);
        const values=counts(data);
        return '<div class="dataGrid">'+(before?'<div><b>数据</b><b>当前</b><b>文件</b></div>':'')+
            ['宝宝','日常记录','生长测量','护理与自定义事项','成长大事'].map((key,i)=>
            '<div><span>'+key+'</span>'+(before?'<b>'+before[i]+'</b>':'')+'<b>'+values[i]+'</b></div>').join('')+'</div>';
    }
    const stampKey='yd-html-'+(canUseTwins?'b':'intro')+'-export';
    function lastExport(value){
        try{
            if(value)window.localStorage.setItem(stampKey,value);
            value=value||window.localStorage.getItem(stampKey);
        }catch{}
        if(value&&instant(value))$('backupStamp').textContent='上次发起导出 · '+stamp(value);
    }
    lastExport();
    $('backupOpen').onclick=()=>{
        const b=snapshot();
        sheet('数据备份',`<div class="dataPanel"><h3>${esc(names(b))}</h3>${comparison(b)}
          <p>包含宝宝资料、头像、进行中的计时、首页布局和显示偏好。文件为明文，请妥善保管。</p>
          <button class="save" id="downloadDiary">导出 JSON 备份</button>
          <small>仅供 HTML 演示，当前 iOS 1.0 无法读取新版文件。</small></div>`);
        $('downloadDiary').onclick=()=>{
            try{
                const json=JSON.stringify(snapshot(),null,2);
                const data=decode(json);
                const blob=new Blob([json],{type:'application/json'});
                check(blob.size<=limit,'备份超过 16 MB，无法导出');
                const a=document.createElement('a');
                a.href=URL.createObjectURL(blob);
                a.download='沅点备份-'+localMinute(now()).replace(':','-')+'.json';
                document.body.append(a);a.click();a.remove();
                setTimeout(()=>URL.revokeObjectURL(a.href),60000);
                lastExport(data.exportedAt);
                closeSheet();showToast('已发起导出，请确认文件已保存');
            }catch(e){showToast(e.message);}
        };
    };
    function merge(current,incoming,index){
        const result=clone(current);
        let added=0,skipped=0;
        const taken=new Set();
        const targets=[];
        for(const src of incoming.children){
            const target=incoming.children.length===1?index:current.children.findIndex(d=>d.profile.name===src.profile.name&&d.profile.birthDate===src.profile.birthDate);
            if(target<0||taken.has(target))return null;
            taken.add(target);
            const dest=result.children[target];
            targets.push(name(src)+' → '+name(dest));
            const ids=new Set(dest.records.map(r=>r.id));
            for(const k of ['feed','sleep','tummy'])if(dest.timers[k])ids.add(k+'-'+Date.parse(dest.timers[k]));
            const slot=r=>r.type==='measurement'?r.metric+dateKey(r.at):r.type==='routine'&&r.daily?r.routineId+dateKey(r.at):null;
            const seen=new Set(dest.records.map(slot).filter(Boolean));
            for(const r of src.records){
                if(ids.has(r.id)||seen.has(slot(r))){skipped++;continue;}
                if(slot(r))seen.add(slot(r));
                dest.records.push(r);added++;
            }
            for(const m of src.milestones){
                if(dest.milestones.some(x=>x.id===m.id||m.template&&x.template===m.template)){skipped++;continue;}
                dest.milestones.push(m);added++;
            }
            for(const item of src.config.items){
                if(dest.config.items.some(x=>x.id===item.id))continue;
                dest.config.items.push(item);
                if(src.config.cards.includes(item.id))dest.config.cards.push(item.id);
            }
        }
        return {result,added,skipped,targets};
    }
    let undo=null,fromIntro=false,revision=0;
    function install(data,merging){
        const old=snapshot();
        const context=session();
        try{apply(clone(data),merging?context:null);}
        catch(e){apply(old,context);throw e;}
        undo={old,context};
        $('rollbackOpen').hidden=false;
        fromIntro=false;
        closeSheet();
        showToast('已导入，可在设置中恢复导入前的数据');
    }
    $('rollbackOpen').onclick=()=>{
        if(!undo||!confirm('恢复到上次导入前？导入后的修改也会撤回。'))return;
        apply(undo.old,undo.context);undo=null;$('rollbackOpen').hidden=true;
        showToast('已恢复导入前的数据');
    };
    window.addEventListener('diary-close',()=>{
        revision++;
        if(fromIntro){fromIntro=false;$('onboard').showModal();}
    });
    function preview(file,filename){
        const current=snapshot();
        const chooseOne=!canUseTwins&&file.children.length>1;
        let target=activeIndex(),source=0;
        const options=kids=>kids.map((d,i)=>'<option value="'+i+'">'+esc(name(d))+'</option>').join('');
        sheet('导入预览',`<div class="dataPanel"><h3>${esc(filename)}</h3>
            <p>${stamp(file.exportedAt)} · ${esc(names(file))} · v${file.version}</p>
            ${chooseOne?'<label class="dataSelect">引导页仅恢复一位宝宝<select id="sourceChild">'+options(file.children)+'</select></label>':''}
            <div id="compareData"></div>
            <div class="importModes">
              ${fromIntro?'':'<label><input type="radio" name="importMode" value="merge" checked>合并数据</label>'}
              <label><input type="radio" name="importMode" value="replace" ${fromIntro?'checked':''}>${fromIntro?'恢复备份':'覆盖当前数据'}</label>
            </div>
            ${current.children.length>1&&file.children.length===1?'<label class="dataSelect" id="targetLabel">合并到<select id="targetChild">'+options(current.children)+'</select></label>':''}
            <p id="importImpact" role="status"></p>
            <button id="commitImport" class="save">确认导入</button>
            <small>只影响当前演示，刷新后重置。导入前的副本仅在本页有效。</small></div>`);
        if($('targetChild'))$('targetChild').value=String(target);
        function draw(){
            source=Number($('sourceChild')?.value||0);
            target=Number($('targetChild')?.value||0);
            const data=chooseOne?{...file,children:[file.children[source]]}:file;
            $('compareData').innerHTML=comparison(data,current);
            const isMerge=document.querySelector('input[name=importMode]:checked').value==='merge';
            if($('targetLabel'))$('targetLabel').hidden=!isMerge;
            const plan=isMerge?merge(current,data,target):null;
            const impact=$('importImpact');
            impact.classList.toggle('warn',!isMerge&&!fromIntro);
            impact.textContent=isMerge?(plan?plan.targets.join('，')+'。新增 '+plan.added+' 条记录和大事，跳过 '+plan.skipped+' 条重复或冲突项。同 ID、同日同项测量和每日护理保留当前值，资料和计时不变。':'无法逐一匹配宝宝，请核对昵称和生日。') :
                fromIntro?'将恢复 '+names(data)+' 的资料和日记。':'将替换当前全部 '+current.children.length+' 位宝宝的资料、记录、计时和设置。';
            $('commitImport').disabled=isMerge&&!plan;
            $('commitImport').onclick=()=>{
                if(!isMerge&&!fromIntro&&!confirm('确认覆盖 '+names(current)+' 的所有演示数据？将用文件中的 '+names(data)+' 替换。'))return;
                if(isMerge&&!plan)return;
                try{install(isMerge?merge(snapshot(),data,target).result:data,isMerge);}
                catch{showToast('导入失败，已保留原数据');}
            };
        }
        document.querySelector('.dataPanel').onchange=draw;
        draw();
    }
    function open(intro=false){
        fromIntro=intro;
        const token=++revision;
        sheet('数据导入',`<div class="dataPanel"><h3>选择沅点备份</h3>
            <p>支持旧版和新版 JSON 文件，最大 16 MB。仅在此浏览器内处理。演示请使用测试数据。</p>
            <label class="fileSelect">选择 JSON 文件<input type="file" accept=".json,application/json" id="diaryFile"></label>
            <p role="alert" id="importError"></p></div>`);
        $('diaryFile').onchange=async e=>{
            const input=e.target,file=input.files[0];
            if(!file)return;
            input.value='';input.disabled=true;
            try{
                check(file.size<=limit,'文件超过 16 MB，请重新选择');
                const json=await file.text();
                if(token===revision&&input.isConnected)preview(decode(json.replace(/^\uFEFF/,'')),file.name);
            }catch(error){
                if(token===revision&&$('importError'))$('importError').textContent=error instanceof SyntaxError?'无法读取 JSON 文件，请检查内容':error.message;
            }finally{input.disabled=false;}
        };
    }
    $('importOpen').onclick=()=>open();
    return open;
}
