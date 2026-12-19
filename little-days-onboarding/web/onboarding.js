// This module only collects a draft. The diary owns the final commit.
function startOnboarding({today, picture, label, theme, finish, backup}){
    const $=id=>document.getElementById(id);
    const dialog=$('onboard');
    const steps=['introProfile','introItems','introBackup'];
    const titles=['welcomeTitle','itemsTitle','backupTitle'];
    const progress=dialog.querySelector('.progress');
    function show(step){
        steps.forEach((id,i)=>$(id).hidden=i!==step);
        dialog.setAttribute('aria-labelledby',titles[step]);
        dialog.dataset.step=step;
        $('introBack').hidden=step===0;
        $('introSkip').hidden=step===2;
        progress.hidden=step===2;
        progress.setAttribute('aria-label','第 '+(step+1)+' 步，共 2 步');
        dialog.scrollTop=0;
        $(titles[step]).tabIndex=-1;
        $(titles[step]).focus({preventScroll:true});
    }
    const groups=[
        ['喂养方式',['feed','expressed','bottle']],
        ['常用记录',['sleep','stool','pee','tummy']],
        ['每日护理',['ad','navel']]
    ];
    const selected=new Set(['feed','sleep','stool','tummy']);
    $('itemChoices').innerHTML=groups.map(([title,keys])=>`<fieldset>
        <legend>${title}</legend><div class="pickGrid">${keys.map(key=>{
            const t=theme(key);
            return `<label style="${t.css}"><input type="checkbox" value="${key}" ${selected.has(key)?'checked':''}>
                ${picture(t.symbol)}<span>${label[key]}</span><i aria-hidden="true">✓</i></label>`;
        }).join('')}</div></fieldset>`).join('');
    const birth=$('introBirth');
    birth.max=today;
    birth.oninput=()=>$('birthDisplay').textContent=birth.value?birth.value.replaceAll('-',' / '):'选择日期 ›';
    function commit(data){
        dialog.close();
        finish(data);
    }
    $('introBack').onclick=$('cancelBackup').onclick=()=>show(0);
    $('introSkip').onclick=()=>commit({profile:dialog.dataset.step==='1'?draft:null});
    dialog.oncancel=e=>{e.preventDefault();if(dialog.dataset.step!=='0')show(0);};
    let draft;
    $('introProfile').onsubmit=e=>{
        e.preventDefault();
        draft={name:$('introName').value.trim(),birthDate:birth.value,gender:e.target.elements.gender.value};
        show(1);
    };
    $('introItems').onsubmit=e=>{
        e.preventDefault();
        const cards=[...e.target.querySelectorAll('input:checked')].map(el=>el.value);
        commit({profile:draft,cards});
    };
    $('introRestore').onclick=()=>{
        $('backupData').innerHTML='<p>宝宝昵称<b>'+backup.profile.name+'</b></p><p>出生日期<b>'+backup.profile.birthDate+'</b></p><p>日常记录<b>'+backup.records.length+' 条</b></p>';
        show(2);
    };
    $('tryBackup').onclick=()=>commit(backup);
    dialog.showModal();
    show(0);
}
