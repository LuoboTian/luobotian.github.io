// Growth and health history share the same events. Pictures stay in the preview
// session and its explicit JSON export, never in the shared family sample.
function createGrowth({types,icon,check,calendar,when,countdown,missing,ordinal,target,edit,showPlan,chooseDate,add,remove,render,save,keep}){
    const $=id=>document.getElementById(id),esc=escapeHtml;
    const today=()=>dateKey(now());
    const album=icon('M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0');
    const archive=icon('M3 6h7l2 2h9v12H3z M9 14h6m-3-3v6');
    const health=m=>!m.story&&m.type!=='other';
    const photos=m=>m?.photos??(m?.sampleSmile?['./web/first-smile.jpg']:[]);
    const modes={all:'全部',story:'成长瞬间',health:'健康记录'};
    let mode='all',healthDraft;
    function age(day){
        const birth=profile.birthDate;
        if(!birth||birth>day)return '';
        const [y,m]=day.split('-').map(Number),[by,bm]=birth.split('-').map(Number);
        let count=(y-by)*12+m-bm;
        if(count&&target(birth,count)>day)count--;
        const days=ordinal(day)-ordinal(count?target(birth,count):birth);
        return (count?count+'个月':'')+(days||!count?days+'天':'');
    }
    let archiveMode='all';
    const reportNames={checkup:'体检报告',visit:'就诊资料',vaccine:'接种凭证',other:'照片'};
    const titleFor=m=>m.title||'成长瞬间';
    function gallery(pics){
        const strip=document.createElement('div');
        strip.className='gImages';
        pics.forEach((src,i)=>{
            const b=document.createElement('button');
            b.innerHTML='<img loading="lazy" alt="查看照片">';
            const img=b.firstChild;
            img.onload=()=>b.classList.remove('imageError');
            img.onerror=()=>{b.classList.add('imageError');img.alt='轻点重试';};
            img.src=src;b.onclick=()=>{if(b.classList.contains("imageError"))img.src=src;else viewPhoto(pics,i);};
            strip.append(b);
        });
        return strip;
    }
    function viewPhoto(pics,index){
        const dialog=$('photoViewer'),strip=$('photoStrip'),counter=dialog.querySelector('output');
        strip.replaceChildren(...pics.map(src=>{
            const frame=document.createElement('div'),img=new Image();
            img.alt='点按放大或缩小照片';img.src=src;frame.append(img);
            img.onclick=()=>frame.classList.toggle('zoomed');
            return frame;
        }));
        dialog.showModal();
        strip.scrollLeft=index*strip.clientWidth;
        strip.onscroll=()=>counter.textContent=(1+Math.round(strip.scrollLeft/strip.clientWidth))+' / '+pics.length;
        strip.onscroll();
        dialog.querySelector('button').onclick=()=>dialog.close();
    }
    function detail(m){
        const dlg=$('growthDetail'),body=$('detailBody'),done=m.status==='done';
        const state={done:'已完成',skip:'已跳过',booked:'已预约',pending:'待确认'}[m.status];
        $('gDetailTitle').textContent=m.story?'成长瞬间':done?'记录详情':'安排详情';
        body.innerHTML='<small>'+esc(profile.name)+' · '+(m.story?age(m.day):state)+'</small><h2>'+esc(titleFor(m))+'</h2>';
        const field=(k,v)=>v?'<div><span>'+k+'</span><b>'+esc(v)+'</b></div>':'';
        body.innerHTML+='<section class="gFacts">'+field(done?'日期':m.status==='pending'?'参考日期':'预约日期',when(m,true))+
            field('地点',m.place)+field('剂次',m.dose)+
            (done||m.status==='skip'?'':field('提醒',m.reminder==='off'?'不提醒':m.reminder==='7'?'提前 7 天 08:00':m.reminder==='0'?'当天 08:00':'前一天 20:00'))+'</section>';
        if(m.status==='pending'||m.status==='booked'){
            const info=document.createElement('p');
            info.className='reminderNote';
            const d=new Date(m.day+'T12:00:00');
            const offset=['0','1','7'].includes(m.reminder)?m.reminder:'1';
            d.setDate(d.getDate()-Number(offset));
            d.setHours(offset==='1'?20:8,0,0,0);
            info.textContent=(m.status==='pending'?(m.day<today()?'已有记录？可按实际日期补记。':'日期仅供参考，确认后再按预约安排。'):'')+
                (m.reminder==='off'?'':(d>now()?'提醒预览 · '+when({day:dateKey(d),time:offset==='1'?'20:00':'08:00'},true):'提醒时间已过，不补发。'));
            body.append(info);
        }
        if(m.status==='pending'&&m.type==='vaccine'){
            const hint=document.createElement('p');
            hint.className='reminderNote';
            hint.textContent='请核对既往剂次、接种证及当地门诊通知。';
            body.append(hint);
        }
        if(m.note){const note=document.createElement('p');note.textContent=m.note;body.append(note);}
        function action(kind){dlg.close();if(m.story)story(m);else edit(m,kind,true);}
        $('editDetail').onclick=()=>action('edit');
        if(!done&&m.pack.length){
            const group=document.createElement('section');
            group.className='gChecklist';
            const heading=document.createElement('h3');
            const count=()=>heading.textContent='出门清单 · '+(m.pack.length-missing(m.pack).length)+' / '+m.pack.length;
            count();group.append(heading);
            m.pack.forEach(row=>{
                const label=document.createElement('label'),box=document.createElement('input');
                box.type='checkbox';box.checked=row.packed;
                box.onchange=()=>{delete m.suggested;row.packed=box.checked;count();save();render();};
                label.append(box,row.label);group.append(label);
            });
            body.append(group);
        }
        if(done&&m.type==='checkup'){
            const api=window.checkupReadings;
            const values=api.metrics.map(metric=>{
                const v=api.get(metric,m.day)??m.readings?.[metric.key];
                return v==null?'':field(metric.name,v+' '+metric.unit);
            }).join('');
            if(values)body.insertAdjacentHTML('beforeend','<b>当天测量</b><section class="gFacts">'+values+'</section>');
        }
        const reportName=reportNames[m.type];
        function files(label,pics,canAdd){
            if(!pics.length&&!canAdd)return;
            const header=document.createElement('div');
            header.className='fileHead';
            header.innerHTML='<b>'+label+'</b>';
            if(canAdd){
                const btn=document.createElement('button');
                btn.textContent=pics.length?'管理照片':'＋ 补传';
                btn.onclick=()=>{
                    const panel=$('manageFiles'),submit=$('saveFiles');
                    $('filesHeading').textContent=label;
                    $('filesContext').textContent=profile.name+' · '+m.title+' · '+m.day;
                    const draft=photoPicker($('fileDraft'),{photos:pics},submit);
                    submit.onclick=()=>{
                        delete m.suggested;if(label==='预约凭证')m.photos=draft;else m.reports=draft;
                        save();panel.close();dlg.close();render();detail(m);
                    };
                    panel.showModal();watchEditor(panel);
                };
                header.append(btn);
            }
            const grid=gallery(pics);
            grid.classList.add('documentThumbs');
            body.append(header,grid);
        }
        if(m.story)body.append(gallery(photos(m)));
        else{
            if(done)files(reportName,m.reports||[],true);
            files('预约凭证',photos(m),!done||photos(m).length>0);
        }
        if(done&&m.beforeDone){
            const undo=document.createElement('button');
            undo.id='undoDone';undo.textContent='撤回完成，恢复原安排';
            undo.onclick=()=>{
                if(!confirm('恢复「'+m.title+'」原来的日期和状态？保留已上传的报告、备注和首页测量。'))return;
                const {day,time,status,auto}=m.beforeDone;
                Object.assign(m,{day,time,status,auto});delete m.beforeDone;
                dlg.close();save();render();showToast('已恢复原安排');
            };
            body.append(undo);
        }
        if(!done){
            const actions=document.createElement('div');
            actions.className='gActions';
            actions.innerHTML='<button id="gMove">'+(m.status==='booked'?'改期':m.status==='skip'?'重新预约':'确认预约')+'</button><button id="gFinish">标记完成</button>';
            if(m.status==='pending'&&m.day<today())actions.lastChild.textContent='补记完成';
            if(m.type==='other'&&m.status==='pending')actions.firstChild.textContent='确认日期';
            actions.firstChild.onclick=()=>action('move');
            actions.lastChild.onclick=()=>action('complete');
            body.append(actions);
        }
        dlg.showModal();dlg.scrollTop=0;
    }
    function readingSummary(m){
        if(m.type!=='checkup')return '';
        const api=window.checkupReadings;
        return api.metrics.flatMap(metric=>{
            const value=api.get(metric,m.day)??m.readings?.[metric.key];
            return value==null?[]:[metric.name+' '+value+' '+metric.unit];
        }).join(' · ');
    }
    function drawArchive(items){
        const root=$('medicalArchive');
        const all=items.filter(m=>m.status==='done'&&health(m)).sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time));
        const labels={all:'全部',vaccine:'疫苗',checkup:'体检',visit:'复诊'};
        const filtered=k=>all.filter(m=>k==='all'||k===m.type);
        root.innerHTML='<small>'+esc(profile.name)+' · '+age(today())+'</small>'+
            '<div class="gModes">'+Object.entries(labels).map(([k,v])=>'<button data-kind="'+k+'" aria-pressed="'+(k===archiveMode)+'">'+v+' '+filtered(k).length+'</button>').join('')+'</div>';

        root.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{archiveMode=b.dataset.kind;drawArchive(items);});
        let month='';
        for(const m of filtered(archiveMode)){
            if(month!==m.day.slice(0,7)){
                month=m.day.slice(0,7);
                root.insertAdjacentHTML('beforeend','<h3>'+month.slice(0,4)+'年'+Number(month.slice(5))+'月</h3>');
            }
            const b=document.createElement('button');
            b.className='archiveRow';
            const n=m.reports?.length||0,summary=readingSummary(m);
            b.innerHTML=icon(types[m.type][2])+'<span><b>'+esc(m.title)+'</b><small>'+m.day.slice(5).replace('-','/')+
                (m.place?' · '+esc(m.place):'')+'</small>'+
                (n?'<em>'+reportNames[m.type]+' · '+n+' 张</em>':'')+
                (summary?'<small>'+esc(summary)+'</small>':'')+'</span><small>›</small>';
            b.onclick=()=>detail(m);root.append(b);
        }
        if(!month)root.insertAdjacentHTML('beforeend','<p>暂无记录，完成后会自动归档。</p>');
    }
    function draw(items){
        const hub=$('growthHub');
        if(!hub)return;
        if($('milestonesView').classList.contains('archive'))drawArchive(items);
        const multiple=document.querySelector('.baby').classList.contains('twins');
        $('growthTitle').textContent=multiple?'成长':(profile.name||'宝宝')+'的成长';
        $('growthAge').textContent=ageSummary(profile.birthDate);
        $('growthAvatar').replaceChildren(...[...document.querySelector('.baby .avatar').childNodes].map(n=>n.cloneNode(true)));
        const open=items.filter(m=>['pending','booked'].includes(m.status)).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
        const upcoming=open.find(m=>m.day>=today())||open.filter(m=>m.status==='booked').at(-1);
        const late=open.filter(m=>m.status==='booked'&&m.day<today()).length;
        const nearby=open.filter(m=>m!==upcoming&&m.day>=today()).slice(0,2);
        const done=items.filter(m=>m.status==='done'&&health(m));
        const stats=['vaccine','checkup','visit'].map(k=>[types[k][0],done.filter(m=>m.type===k).length])
            .filter(([,n])=>n).map(([label,n])=>label+' '+n+' 次').join(' · ');
        const hasPlans=items.some(m=>!m.story);
        const empty=hasPlans?'<button id="emptyPlan">暂无近期安排 <b>＋ 添加</b></button>':
            '<button id="emptyPlan">'+calendar+'<span>添加第一项安排</span><b>＋ 添加</b></button>';
        $('allDays').textContent=late?'待核对 '+late+' · 全部 ›':'全部安排 ›';
        hub.innerHTML=(upcoming?appointment(upcoming):empty)+
            nearby.map((m,i)=>'<button class="gSoon" data-soon="'+i+'">'+icon(types[m.type][2])+'<span>'+esc(m.title)+'</span><small>'+(m.status==='pending'?'预计 ':'')+when({day:m.day}).split('  ')[0]+' ›</small></button>').join('')+
            '<button id="planEntry"><span>成长计划</span><small>'+(profile.growthPlan?.enabled?(profile.birthDate?'按生日自动生成':'待补生日'):'设置参考日期')+' ›</small></button>'+
            '<button data-link="health" id="archiveLink">'+archive+'<b>健康档案</b><small>'+(stats||'查看报告和接种记录')+'</small><i>›</i></button>'+
            '<div class="gHeading"><h3>成长足迹</h3><button id="storyAdd">'+album+'记瞬间</button></div>'+
            '<div class="gModes">'+Object.entries(modes).map(([key,title])=>'<button data-mode="'+key+'" aria-pressed="'+(mode===key)+'">'+title+'</button>').join('')+'</div><div id="gFeed"></div>';
        hub.querySelectorAll('[data-soon]').forEach(b=>b.onclick=()=>detail(nearby[b.dataset.soon]));
        if(upcoming){
            $('gDetails').onclick=()=>detail(upcoming);
            $('gPack').onclick=()=>upcoming.status==='pending'?edit(upcoming,'move'):detail(upcoming);
            $('gDone').onclick=()=>edit(upcoming,'complete');
        }else $('emptyPlan').onclick=()=>edit();
        $('planEntry').onclick=showPlan;
        $('archiveLink').onclick=()=>{
            window.archiveNav();archiveMode='all';$('milestonesView').classList.add('archive');drawArchive(items);
            document.querySelector('.diary-content').scrollTop=0;window.scrollTo(0,0);
        };
        $('storyAdd').onclick=()=>story();
        hub.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;render();});
        const events=items.filter(m=>m.status==='done'&&(mode==='all'||(mode==='health'?health(m):!health(m))))
            .sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time));
        const feed=$('gFeed');
        for(const m of events){
            const row=document.createElement('article'),pics=m.story?photos(m):m.reports||[];
            const stamp=when({day:m.day}).split('  ')[0];
            row.className=health(m)?'gHealth':'gLife';
            const date=stamp+(age(m.day)?' · '+age(m.day):'');
            row.innerHTML='<button class="gText"><small>'+date+'<em>'+(m.story?'瞬间':types[m.type][0])+' ›</em></small></button>';
            const text=row.firstChild;
            text.onclick=()=>detail(m);
            if(health(m)){
                text.insertAdjacentHTML('beforeend','<span class="healthLine">'+icon(types[m.type][2])+'<b>'+esc(titleFor(m))+
                    '</b><small>'+(pics.length?reportNames[m.type]+' '+pics.length+' 张':'已完成')+'</small></span>');
            }else{
                text.insertAdjacentHTML('beforeend','<b>'+esc(titleFor(m))+'</b>'+(m.note?'<span>'+esc(m.note)+'</span>':''));
                if(pics.length)row.append(gallery(pics));
            }
            feed.append(row);
        }
        if(!events.length)feed.innerHTML='<p>'+(mode==='health'?'完成体检、接种或复诊后，会自动出现在这里。':'还没有这类足迹。')+'</p>';
    }
    function appointment(m){
        const pending=m.status==='pending',packed=m.pack.length-missing(m.pack).length;
        return '<div class="gNext"><button id="gDetails"><span>'+calendar+(pending?'待确认 · ':'')+countdown(m)+'<i>›</i></span>'+
            '<strong>'+esc(m.title)+'</strong><time>'+(pending?'预计 '+m.day.replaceAll('-',' / '):when(m))+'</time>'+
            (m.place||m.note?'<small>'+esc(m.place||m.note)+'</small>':'')+'</button>'+
            '<div><button id="gPack">'+(pending?(m.type==='other'?'确认日期':'确认预约'):m.pack.length?'出门清单 '+packed+'/'+m.pack.length:'准备物品')+' ›</button><button id="gDone">'+check+'标记完成</button></div></div>';
    }

    function photoPicker(host,item,saveButton,onChange){
        const draft=[...photos(item)];
        host.innerHTML=(host.id==='healthPhotos'?'<b></b>':'')+'<div class="gThumbs"></div><label class="gPick">＋ 添加照片<input type="file" accept="image/*" multiple></label><p>最多 6 张。'+(keep()===null?'演示仅在本页有效，请先导出备份。':keep()?'已开启本机保留。':'刷新后清空，可在「全部安排」底部开启本机保留。')+'</p>';
        const input=host.querySelector('input'),strip=host.querySelector('.gThumbs');
        function paint(){
            input.parentElement.hidden=draft.length>=6;
            strip.replaceChildren();
            draft.forEach((src,i)=>{
                const b=document.createElement('button');
                b.type='button';b.ariaLabel='移除第 '+(i+1)+' 张照片';
                b.innerHTML='<img alt=""><span>×</span>';b.firstChild.src=src;
                const swap=delta=>{const j=i+delta;[draft[i],draft[j]]=[draft[j],draft[i]];paint();};
                const tile=document.createElement('div');tile.append(b);
                for(const [delta,label] of [[-1,'前移'],[1,'后移']]){
                    if(!draft[i+delta])continue;
                    const move=document.createElement('button');move.type='button';move.textContent=label;move.onclick=()=>swap(delta);tile.append(move);
                }
                b.onclick=()=>{
                    if(photos(item).includes(src)&&!confirm('移除这张照片？保存后生效。'))return;
                    draft.splice(i,1);paint();
                };
                strip.append(tile);
            });
            if(input.isConnected&&input.dataset.ready)onChange?.();
        }
        saveButton.disabled=false;
        input.onchange=async()=>{
            const files=[...input.files];input.value='';
            if(files.length+draft.length>6){alert('每条记录最多添加 6 张照片');return;}
            saveButton.disabled=input.disabled=true;
            const msg=host.querySelector('p'),tip=msg.textContent;
            msg.textContent='正在处理照片…';
            try{
                for(const file of files){
                    const image=new Image(),url=URL.createObjectURL(file);
                    try{
                        image.src=url;await image.decode();
                        const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(image.naturalWidth,image.naturalHeight));
                        canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
                        canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
                        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
                        const data=canvas.toDataURL('image/jpeg',.8);
                        if(!data.startsWith('data:image/jpeg;base64,'))throw Error();
                        draft.push(data);
                    }finally{URL.revokeObjectURL(url);}
                }
            }catch{alert('有照片无法读取，请重新选择 JPG 或 PNG 图片。');}
            finally{if(input.isConnected){saveButton.disabled=input.disabled=false;msg.textContent=tip;paint();}}
        };
        paint();
        input.dataset.ready='yes';return draft;
    }
    // Unpublished photos stay in this tab. If the browser quota is full, preserve the in-memory copy.
    const drafts=new Map();
    function story(item){
        $('milestoneMenu').close();
        const dialog=$('storySheet'),title=$('storyTitle'),note=$('storyNote'),date=$('storyDate');
        const key='yd:story:'+window.diaryIdentity()+':'+(item?'edit:'+item.id:'new');
        const hint=$('draftHint'),label=hint.querySelector('span');
        let prior=drafts.get(key);
        try{prior??=JSON.parse(sessionStorage.getItem(key));}catch{}
        const base={title:item?.title||'',note:item?.note||'',day:item?.day||today(),photos:photos(item)};
        const initial=prior||base;
        title.value=initial.title;note.value=initial.note;
        const draft=photoPicker($('storyPhotos'),initial,dialog.querySelector('[type=submit]'),cache);
        $('storyHeading').textContent=item?'编辑成长瞬间':'记录成长瞬间';
        const pick=day=>{date.value=day;date.lastChild.textContent=day+(age(day)?' · '+age(day):'');};
        pick(initial.day);
        const values=()=>({title:title.value,note:note.value,day:date.value,photos:draft.slice()});
        function clear(){
            drafts.delete(key);hint.hidden=true;
            try{sessionStorage.removeItem(key);}catch{}
        }
        function cache(){
            if(!dialog.open||dialog.oninput!==cache)return;
            const data=values();
            if(data.title===base.title&&data.note===base.note&&data.day===base.day&&data.photos.length===base.photos.length&&data.photos.every((s,i)=>s===base.photos[i]))return clear();
            drafts.set(key,data);hint.hidden=false;
            label.textContent='草稿已暂存于此标签页';
            try{sessionStorage.setItem(key,JSON.stringify(data));}
            catch{try{sessionStorage.removeItem(key);}catch{}label.textContent='草稿仅本页有效，刷新后清空';}
        }
        dialog.oninput=cache;
        hint.hidden=!prior;
        label.textContent='已恢复上次草稿';
        hint.querySelector('button').onclick=()=>{
            if(!confirm('清除未保存的草稿？原记录不会改变。'))return;
            clear();dialog.close();story(item);
        };
        date.onclick=()=>chooseDate(date.value,day=>{pick(day);cache();},true);
        $('storyPrompts').replaceChildren();
        if(!item)for(const text of ['第一次微笑','第一次抬头','满月啦']){
            const b=document.createElement('button');b.type='button';b.textContent=text;
            b.onclick=()=>{title.value=text;cache();};$('storyPrompts').append(b);
        }
        $('removeStory').hidden=!item;
        $('removeStory').onclick=()=>{remove(item,dialog);if(!dialog.open)clear();};
        const submit=dialog.querySelector('[type=submit]');
        submit.textContent=item?'保存修改':'保存瞬间';
        function exit(){
            if(submit.disabled)return;
            cache();dialog.close();
            if(item)detail(item);
            else if(drafts.has(key))showToast('已保留草稿，下次记瞬间时继续');
        }
        dialog.querySelector('[data-close]').onclick=exit;
        dialog.oncancel=e=>{e.preventDefault();exit();};
        $('storyForm').onsubmit=e=>{
            e.preventDefault();
            if(submit.disabled)return;
            if(!title.value.trim()&&!note.value.trim()&&!draft.length){alert('请写下文字或添加一张照片');return;}
            const m={...values(),title:title.value.trim(),note:note.value.trim()};
            if(item)Object.assign(item,m);
            else add({...m,id:crypto.randomUUID(),story:true,type:'other',status:'done',time:'',pack:[]});
            clear();save();dialog.close();
            if(!item)mode='all';
            if($('milestonesView').classList.contains('full'))$('returnGrowth').click();
            else render();
            if(item)detail(item);else showToast('已保存成长瞬间');
        };
        dialog.showModal();dialog.scrollTop=0;
    }
    $('writeStory').onclick=()=>story();
    return {draw,detail,reset(){mode='all';},
        attach(item,done){healthDraft=photoPicker($('healthPhotos'),done?{photos:item?.reports||[]}:item,$('milestoneForm').querySelector('[type=submit]'));},
        healthPhotos:()=>healthDraft};
}
