// Growth and health history share the same events. Pictures stay in the preview
// session and its explicit JSON export, never in the shared family sample.
function createGrowth({types,icon,check,calendar,when,countdown,missing,ordinal,target,edit,showPlan,chooseDate,add,remove,render,save,keep}){
    const $=id=>document.getElementById(id),esc=escapeHtml;
    const today=()=>dateKey(now());
    const album=icon('M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0');
    const archive=icon('M3 6h7l2 2h9v12H3z M9 14h6m-3-3v6');
    const health=m=>!m.story&&m.type!=='other';
    const photos=m=>m?.photos??(m?.sampleSmile?['./web/first-smile.jpg']:[]);
    const modes={all:'全部',story:'瞬间',health:'健康',other:'其他'};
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
    function draw(items){
        const hub=$('growthHub');
        if(!hub)return;
        $('growthTitle').textContent=(profile.name||'宝宝')+'的成长';
        $('growthAge').textContent=age(today())?age(today())+' · 出生第 '+(ordinal(today())-ordinal(profile.birthDate)+1)+' 天':'成长日记';
        const open=items.filter(m=>['pending','booked'].includes(m.status)).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
        const upcoming=open.find(m=>m.day>=today())||open.at(-1);
        const late=open.filter(m=>m.day<today()).length;
        const shortcuts=[['vaccine',icon(types.vaccine[2]),'疫苗接种'],['checkup',icon(types.checkup[2]),'儿童体检'],['health',archive,'健康档案']];
        $('allDays').textContent=late?'待核对 '+late+' · 全部 ›':'全部安排 ›';
        hub.innerHTML=(upcoming?appointment(upcoming):'<button id="emptyPlan">暂无近期安排，按生日选择参考计划 ›</button>')+
            '<div class="gLinks">'+shortcuts.map(([k,image,title])=>'<button data-link="'+k+'">'+image+title+'</button>').join('')+'</div>'+
            '<div class="gHeading"><h3>'+(mode==='health'?'健康档案':'成长足迹')+'</h3><button id="storyAdd">'+album+'记瞬间</button></div>'+
            '<div class="gModes">'+Object.entries(modes).map(([key,title])=>'<button data-mode="'+key+'" aria-pressed="'+(mode===key)+'">'+title+'</button>').join('')+'</div><div id="gFeed"></div>';
        if(upcoming){
            $('gDetails').onclick=()=>edit(upcoming);
            $('gPack').onclick=()=>edit(upcoming,true);
            $('gDone').onclick=()=>edit(upcoming,false,false,true);
        }else $('emptyPlan').onclick=showPlan;
        hub.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>{
            if(b.dataset.link==='health'){
                mode='health';render();$('growthHub').querySelector('.gHeading').scrollIntoView({block:'start'});
            }else window.openGrowthList(b.dataset.link);
        });
        $('storyAdd').onclick=()=>story();
        hub.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;render();});
        const events=items.filter(m=>m.status==='done'&&(mode==='all'||(mode==='health'?health(m):mode==='story'?m.story:!m.story&&m.type==='other')))
            .sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time));
        const feed=$('gFeed');
        for(const m of events){
            const row=document.createElement('article'),pics=photos(m);
            const stamp=when({day:m.day}).split('  ')[0];
            row.className=health(m)?'gHealth':'gLife';
            row.innerHTML='<button class="gText"><small>'+stamp+(age(m.day)?' · '+age(m.day):'')+
                '<em>'+(m.story?'瞬间':types[m.type][0])+' ›</em></small><b>'+esc(m.title)+'</b>'+
                (m.note?'<span>'+esc(m.note)+'</span>':'')+'</button>';
            row.firstChild.onclick=()=>m.story?story(m):edit(m);
            if(pics.length){
                const strip=document.createElement('div');
                strip.className='gImages';
                pics.forEach(src=>{
                    const b=document.createElement('button');
                    b.innerHTML='<img loading="lazy" alt="查看照片">';
                    b.firstChild.src=src;
                    b.onclick=()=>{$('photoViewer').querySelector('img').src=src;$('photoViewer').showModal();};
                    strip.append(b);
                });
                row.append(strip);
            }
            feed.append(row);
        }
        if(!events.length)feed.innerHTML='<p>'+(mode==='health'?'完成体检、接种或复诊后，会自动出现在这里。':'还没有这类足迹。')+'</p>';
    }
    function appointment(m){
        const pending=m.status==='pending',packed=m.pack.length-missing(m.pack).length;
        return '<div class="gNext"><button id="gDetails"><span>'+calendar+(pending?'待预约 · ':'')+countdown(m)+'<i>›</i></span>'+
            '<strong>'+esc(m.title)+'</strong><time>'+(pending?'参考日期 · ':'')+when(m)+'</time>'+
            (m.note?'<small>'+esc(m.note)+'</small>':'')+'</button>'+
            '<div><button id="gPack">'+(m.pack.length?'出门清单 '+packed+'/'+m.pack.length:'准备物品')+' ›</button><button id="gDone">'+check+'标记完成</button></div></div>';
    }
    $('photoViewer').onclick=()=>$('photoViewer').close();
    function photoPicker(host,item,saveButton){
        const draft=[...photos(item)];
        host.innerHTML='<div class="gThumbs"></div><label class="gPick">＋ 添加照片<input type="file" accept="image/*" multiple></label><p>最多 6 张。'+(keep()===null?'导入预览仅在本页有效，请先导出备份。':keep()?'已开启本机保留。':'刷新后清空，可在「全部安排」底部开启本机保留。')+'</p>';
        const input=host.querySelector('input'),strip=host.firstChild;
        function paint(){
            input.parentElement.hidden=draft.length>=6;
            strip.replaceChildren();
            draft.forEach((src,i)=>{
                const b=document.createElement('button');
                b.type='button';b.ariaLabel='移除第 '+(i+1)+' 张照片';
                b.innerHTML='<img alt=""><span>×</span>';b.firstChild.src=src;
                b.onclick=()=>{draft.splice(i,1);paint();};
                strip.append(b);
            });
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
        return draft;
    }
    function story(item){
        $('milestoneMenu').close();
        const dialog=$('storySheet'),title=$('storyTitle'),note=$('storyNote'),date=$('storyDate');
        const draft=photoPicker($('storyPhotos'),item,dialog.querySelector('[type=submit]'));
        $('storyHeading').textContent=item?'编辑成长瞬间':'记录成长瞬间';
        title.value=item?.title||'';note.value=item?.note||'';
        const pick=day=>{date.value=day;date.lastChild.textContent=day+(age(day)?' · '+age(day):'');};
        pick(item?.day||today());
        date.onclick=()=>chooseDate(date.value,pick,true);
        $('storyPrompts').replaceChildren();
        if(!item)for(const text of ['第一次微笑','第一次抬头','满月啦']){
            const b=document.createElement('button');b.type='button';b.textContent=text;
            b.onclick=()=>title.value=text;$('storyPrompts').append(b);
        }
        $('removeStory').hidden=!item;
        $('removeStory').onclick=()=>{if(confirm('删除这条成长瞬间和照片？')){remove(item);save();dialog.close();render();}};
        $('storyForm').onsubmit=e=>{
            e.preventDefault();
            if(!title.value.trim()){title.focus();return;}
            const m={title:title.value.trim(),note:note.value.trim(),day:date.value,photos:draft};
            if(item)Object.assign(item,m);
            else add({...m,id:crypto.randomUUID(),story:true,type:'other',status:'done',time:'',pack:[]});
            save();dialog.close();mode='all';render();showToast('已保存成长瞬间');
        };
        dialog.showModal();dialog.scrollTop=0;
    }
    $('writeStory').onclick=()=>story();
    return {draw,reset(){mode='all';},
        attach(item){healthDraft=photoPicker($('healthPhotos'),item,$('milestoneForm').querySelector('[type=submit]'));},
        healthPhotos:()=>healthDraft};
}
