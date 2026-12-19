// Compare the edited values, including custom pickers, instead of treating any tap as a change.
const editorStates=new WeakMap();
function editorValues(root){
    const state=[...root.querySelectorAll('input:not([type=file]),select,textarea,button[aria-pressed],button.ms-date,.chips .selected,#milestoneTypes button,#planRows button,#layoutRows button,#layoutRows b,#packRows label,.gThumbs img')].map(el=>{
        if(el.tagName==='IMG')return el.src;
        if(el.matches('input,select,textarea'))return [el.value,el.checked];
        return [el.value,el.getAttribute('aria-pressed'),el.textContent];
    });
    return JSON.stringify(state);
}
function watchEditor(root,back){
    // Synchronous builders finish filling default values before the next input event.
    queueMicrotask(()=>editorStates.set(root,{initial:editorValues(root),back}));
}
function canLeaveEditor(root){
    const entry=editorStates.get(root);
    return !entry||entry.initial===editorValues(root)||confirm('放弃本次修改？未保存的内容将丢失。');
}
function dismissEditor(root){
    if(!canLeaveEditor(root))return;
    const back=editorStates.get(root)?.back;
    root.close();
    back?.();
}
document.addEventListener('cancel',e=>{
    if(!editorStates.has(e.target))return;
    e.preventDefault();dismissEditor(e.target);
},true);
document.addEventListener('click',e=>{
    const trigger=e.target.closest('button');
    const dialog=trigger?.closest('dialog');
    if(dialog&&editorStates.has(dialog)&&trigger.matches('[data-close],#profileEditor .chip')){
        e.preventDefault();e.stopImmediatePropagation();dismissEditor(dialog);return;
    }
    if(e.target.id==='backdrop'||trigger?.matches('#backdrop .close,#backdrop .sheetBack')){
        const body=document.getElementById('formBody');
        if(body.querySelector('.editActions,#saveLayout,#saveFeeding,#saveName,#newChildForm')&&!canLeaveEditor(body)){
            e.preventDefault();e.stopImmediatePropagation();
        }
    }
    if(trigger?.id==='kinBack'&&document.getElementById('saveKin')&&!canLeaveEditor(document.getElementById('kin'))){
        e.preventDefault();e.stopImmediatePropagation();
    }
},true);
document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!document.querySelector('dialog[open]'))document.querySelector('#backdrop.show .close')?.click();
});
