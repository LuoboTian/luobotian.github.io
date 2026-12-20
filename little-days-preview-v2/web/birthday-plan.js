// Reference dates are projections. Only a family decision turns one into an event.
const birthdayPlan=(()=>{
    const templates=[
        ['month1','满月体检',1],['visit42','42 天体检',0],
        ...[3,6,8,12,18,24,30,36,48,60,72].map(m=>['month'+m,(m>=36?m/12+' 岁':m+' 月龄')+'体检',m]),
        ['hep1','乙肝疫苗第 1 剂',-1,'vaccine'],['bcg','卡介苗接种',-1,'vaccine'],
        ['hep2','乙肝疫苗第二针',1,'vaccine'],['hep3','乙肝疫苗第三针',6,'vaccine'],
        ...[2,4,6,18,72].map((m,i)=>['dtp'+(i+1),'百白破疫苗第 '+(i+1)+' 剂',m,'vaccine']),
        ...[8,18].map((m,i)=>['mmr'+(i+1),'麻腮风疫苗第 '+(i+1)+' 剂',m,'vaccine']),
        ...[2,3,4,48].map((m,i)=>['polio'+(i+1),'脊灰疫苗第 '+(i+1)+' 剂',m,'vaccine']),
        ...[6,9].map((m,i)=>['menA'+(i+1),'A 群流脑多糖疫苗第 '+(i+1)+' 剂',m,'vaccine']),
        ...[36,72].map((m,i)=>['menAC'+(i+1),'A+C 群流脑多糖疫苗第 '+(i+1)+' 剂',m,'vaccine']),
        ...[8,24].map((m,i)=>['je'+(i+1),'乙脑减毒活疫苗第 '+(i+1)+' 剂',m,'vaccine']),
        ['hepA','甲肝减毒活疫苗',18,'vaccine'],
        ['firstMonth','满月纪念',1,'other'],['hundred','百天纪念',-99,'other'],
        ['halfYear','半岁纪念',6,'other'],['oneYear','周岁纪念',12,'other']
    ];
    const defaults=()=>({enabled:true,celebrate:false,excluded:[],version:1});
    function fields(host,birth,settings=defaults()){
        host.innerHTML='<label><span><b>自动生成成长计划</b><small>按生日估算疫苗和体检日期</small></span><input type="checkbox" data-auto></label>'+
            '<label><span>也加入成长纪念日<small>满月、百天、半岁、周岁</small></span><input type="checkbox" data-celebrate></label><p aria-live="polite"></p>';
        const auto=host.querySelector('[data-auto]'),extra=host.querySelector('[data-celebrate]');
        auto.checked=settings.enabled;extra.checked=settings.celebrate;
        const refresh=()=>{
            extra.parentElement.hidden=!auto.checked;
            host.querySelector('p').textContent=!auto.checked?'可稍后在「成长」中开启。':!birth.value?'补填生日后生成，日期可在成长页确认。':'提醒预览 · 参考日期提前 7 天，预约提前 1 天。';
        };
        auto.onchange=refresh;birth.addEventListener('input',refresh);refresh();
        return ()=>({...defaults(),...settings,enabled:auto.checked,celebrate:extra.checked});
    }
    const category=row=>row[3]||'checkup';
    const occasion=row=>category(row)==='other';
    function matches(item,row){
        if(item.story)return false;
        if(item.template===row[0])return true;
        if(item.type!==category(row))return false;
        const normalize=s=>s.replace(/\s/g,'').replace(/第二针/g,'第2剂').replace(/第三针/g,'第3剂');
        return normalize(item.title)===normalize(row[1]);
    }
    function project(birth,settings,events,target,checklist){
        if(!birth||!settings?.enabled)return [];
        return templates.filter(row=>(!occasion(row)||settings.celebrate)&&!settings.excluded.includes(row[0])&&
            !events.some(m=>matches(m,row))).map(([key,title,months,type='checkup'])=>({
                id:'ref-'+key,type,title,months,template:key,day:target(birth,months),status:'pending',
                auto:true,suggested:true,time:'',note:'',pack:checklist(type),reminder:'7'
            })).sort((a,b)=>a.day.localeCompare(b.day));
    }
    return {defaults,fields,templates,project,matches};
})();
