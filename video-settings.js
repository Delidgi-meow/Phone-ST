import { lang } from './i18n.js';
const L=(ru,en)=>lang()==='en'?en:ru;
const google=['veo-3.1-fast-generate-preview','gemini-omni-1.2-flash','veo-3.1-generate-preview','veo-3.1-fast-generate-001','veo-3.1-generate-001'];
const naistera=['nano-banana-2','nano-banana-2-lite','grok','grok-pro'];
const router=['google/gemini-omni-1.2-flash','google/veo-3.1','x-ai/grok-imagine-video'];
const sora=['sora-2','sora-2-pro'];
const grok=['grok-imagine-video','grok-imagine-video-1.5','grok-imagine-video-1.5-lite'];
const grokVideo='x-ai/grok-imagine-video';
const grokPreview='x-ai/grok-imagine-video-1-5-preview';
const profileKey=p=>JSON.stringify([p.api,p.host,p.id]);
function inferProtocol(p,id,info){
    if(p.naistera)return 'naistera';
    if(p.api==='openrouter'||p.host==='openrouter.ai'||info?.router)return 'router';
    if(/gemini-omni/i.test(id))return 'omni';
    if(/(^|\/)veo-/i.test(id))return 'veo';
    if(/grok-imagine-video/i.test(id))return 'grok';
    if(/sora/i.test(id)||p.host==='api.openai.com')return 'openai';
    return 'router';
}
export function videoConfig(settings,profiles){
    const profile=settings.videoProfileId==null?profiles[0]:profiles.find(p=>p.id===settings.videoProfileId);
    if(!profile)return null;
    const catalog=settings.videoCatalogs?.[profileKey(profile)]||[];
    const close=profile.host==='api.closerouter.dev';
    const fallback=close?['google/veo-3.1-lite','google/veo-3.1-fast','google/veo-3.1','google/gemini-omni-flash-preview',grokVideo,grokPreview]:profile.naistera?naistera:profile.api==='openrouter'?router:
        ['api.x.ai','api.grok.com'].includes(profile.host)?grok:profile.api==='gemini'?google:sora;
    const ordered=close?[...catalog].sort((a,b)=>Number(b.probe?.state==='ok')-Number(a.probe?.state==='ok')):catalog;
    const models=ordered.length?ordered.map(row=>row.id):fallback;
    const model=settings.videoModel||(models.includes(profile.defaultModel)?profile.defaultModel:'')||models[0];
    const info=catalog.find(row=>row.id===model);
    const protocol=close?'router':profile.naistera?'naistera':settings.videoProtocol||inferProtocol(profile,model,info);
    const durations=profile.naistera?[]:info?.durations?.length?info.durations:
        (protocol==='veo'||(close&&model.startsWith('google/veo-')))?[4,6,8]:protocol==='openai'?[4,8,12]:Array.from({length:13},(_,i)=>i+3);
    const seconds=durations.includes(settings.videoSeconds)?settings.videoSeconds:durations[0]??null;
    const limits=info?.limits?.filter(row=>!row.durations.length||row.durations.includes(seconds));
    // A cached missing capability isn't an explicit denial. Quote the actual route before submitting.
    const probe=close?info?.probe:null;
    const verified=probe?.state==='ok';
    const refused=probe?.state==='rejected'&&probe.duration===seconds;
    const preview=!verified&&close&&model===grokPreview&&info?.refs!==true;
    const uncertain=close&&!preview&&!info?.referenceDenied&&info?.refs!==true&&
        (info?.refs==null||model==='google/veo-3.1'||model===grokVideo);
    const canReference=!refused&&!preview&&(!limits||limits.length>0)&&(verified||uncertain||info?.refs!==false)&&protocol!=='openai'&&
        (protocol!=='veo'||(seconds===8&&model.split('/').at(-1)==='veo-3.1-generate-preview'));
    let refHint='';
    if(verified){
        refHint=(probe.duration===seconds?L('Расчёт с фото прошёл · ','Photo quote accepted · '):L('Для проверенного режима выбери ','For the tested mode choose '))+probe.duration+L(' с · ',' s · ')+probe.aspect+L(' · фото × ',' · photos × ')+probe.count;
    }else if(refused&&!preview){
        refHint=L('Маршрут отклонил референс для этих параметров. Выбери модель с ✓.','Route rejected references for these settings. Choose a model marked ✓.');
    }else if(preview){
        refHint=L('В описании Grok 1.5 Preview указан стартовый кадр. Для референса внешности выбери ','Grok 1.5 Preview lists a starting frame. For identity references choose ')+grokVideo+'.';
    }else if(limits&&!limits.length){
        const times=[...new Set(info.limits.flatMap(row=>row.durations))].filter(n=>durations.includes(n));
        refHint=times.length?L('Для референса выбери ','For references choose ')+times.join(', ')+L(' сек.',' s.'):
            L('Для этой длительности нет режима с референсом.','References unavailable for this duration.');
    }else if(uncertain){
        refHint=L('Поддержку референса проверит CloseRouter при расчёте.','CloseRouter will check reference support during the quote.');
    }else if(!canReference){
        refHint=close?L('В этом маршруте не заявлены референсы внешности.','This route does not list identity references.'):
            protocol==='veo'?L('Для референса выбери Veo 3.1 Generate Preview на 8 с или Gemini Omni.','For references choose Veo 3.1 Generate Preview at 8 s or Gemini Omni.'):
            L('Этот режим работает без фото. Первый кадр не задаётся.','This mode is text-only. No first frame will be set.');
    }
    const referenceModels=close?catalog.filter(row=>row.probe?row.probe.state==='ok':row.refs===true).map(row=>row.id):[];
    const labels=new Map();
    if(close)for(const row of catalog){
        const result=row.probe;
        const time=result?.duration?' · '+result.duration+L(' с',' s'):'';
        if(result?.state==='ok')labels.set(row.id,L(' · ✓ рефы',' · ✓ refs')+time);
        else if(result?.state==='rejected')labels.set(row.id,L(' · отказ',' · rejected')+time);
        else if(result)labels.set(row.id,L(' · ? не проверено',' · ? unverified'));
        else if(row.refs)labels.set(row.id,L(' · заявлены рефы',' · refs listed'));
    }
    return {profile,models,model,labels,referenceModels,seconds,durations,protocol,info,limits,canReference,refHint};
}

export function bindVideoSettings(panel,settings,profiles,save,load){
    const group=panel.querySelector('[data-video-settings]');
    const field=id=>group.querySelector('#gp-video-'+id);
    const profile=field('profile'),model=field('model'),seconds=field('seconds'),protocol=field('protocol');
    const button=field('refresh'),custom=field('custom'),hint=group.querySelector('small[data-video-hint]');
    let active;
    function refresh(){
        const options=profiles(),config=videoConfig(settings,options);
        profile.replaceChildren(...options.map(p=>new Option(p.label,p.id)));
        if(!config)profile.add(new Option(L('Выбери профиль','Choose a profile'),'missing'),0);
        profile.value=config?.profile.id??'missing';
        profile.disabled=!options.length;
        model.disabled=!config||!!active;
        button.disabled=!config||!!active;
        model.replaceChildren(...(config?[...new Set([...config.models,config.model])]:[]).map(id=>new Option(id+(config.labels.get(id)||''),id)));
        if(config)model.value=config.model;
        model.add(new Option(L('Другой ID…','Custom ID…'),'__custom'));
        custom.hidden=true;
        custom.value=config?.model||'';
        protocol.closest('label').hidden=!config||config.profile.naistera||config.profile.host==='api.closerouter.dev';
        protocol.value=settings.videoProtocol||'';
        seconds.disabled=!!active||!config?.seconds;
        seconds.replaceChildren(...(config?.seconds?config.durations.map(n=>new Option(n+L(' сек',' s'),String(n))):[new Option(L('Авто','Auto'),'')]));
        seconds.value=String(config?.seconds??'');
        hint.textContent=!config?L('Выбери профиль картинко-расширения.','Choose an image profile.'):
            config.refHint||(config.profile.naistera?L('Длительность задаёт Naistera.','Naistera sets the duration.'):
            L('Обнови список кнопкой ↻. Поддержка зависит от профиля.','Use ↻ to fetch models. Availability depends on your profile.'));
    }
    function reset(){
        active?.abort();active=null;
        settings.videoModel='';settings.videoProtocol='';
        save();refresh();
    }
    profile.onchange=()=>{
        if(profile.value==='missing')return;
        settings.videoProfileId=profile.value;
        reset();
    };
    function choose(id){
        if(id){settings.videoProfileId=profile.value;settings.videoModel=id;settings.videoProtocol='';save();}
        refresh();
    }
    model.onchange=()=>{
        if(model.value!=='__custom')return choose(model.value);
        custom.hidden=false;custom.focus();custom.select();
    };
    custom.onchange=()=>choose(custom.value.trim());
    protocol.onchange=()=>{settings.videoProfileId=profile.value;settings.videoProtocol=protocol.value;save();refresh();};
    seconds.onchange=()=>{settings.videoProfileId=profile.value;settings.videoSeconds=Number(seconds.value);save();refresh();};
    button.onclick=async()=>{
        const config=videoConfig(settings,profiles());
        if(active||!config)return;
        const controller=new AbortController(),key=profileKey(config.profile);
        active=controller;button.disabled=true;
        model.disabled=true;seconds.disabled=true;
        const close=config.profile.host==='api.closerouter.dev';
        const timer=setTimeout(()=>controller.abort(),close?105000:20000);
        hint.textContent=L('Загружаю видеомодели…','Loading video models…');
        try{
            const rows=await load(config.profile.id,controller.signal,close?{
                seconds:config.seconds,
                progress:(done,total)=>{
                    if(active===controller)hint.textContent=L('Проверяю референсы · ','Checking references · ')+done+'/'+total;
                }
            }:undefined);
            controller.signal.throwIfAborted();
            if(!rows.length)throw Error(L('Нет видеомоделей','No video models'));
            if(active!==controller||profileKey(videoConfig(settings,profiles()).profile)!==key)return;
            settings.videoCatalogs||={};
            settings.videoCatalogs[key]=rows;
            settings.videoProfileId=config.profile.id;
            if(!settings.videoModel||!rows.some(r=>r.id===settings.videoModel)){
                settings.videoModel=rows.some(r=>r.id===config.model)?config.model:rows[0].id;
                settings.videoProtocol='';
            }
            save();refresh();
            const passed=rows.filter(r=>r.probe?.state==='ok').length;
            hint.textContent=(close?L('✓ Расчёт с референсом прошёл у ','✓ Reference quotes accepted for ')+passed+'/'+rows.length:
                L('Загружено моделей — ','Models loaded — ')+rows.length)+'. '+videoConfig(settings,profiles()).refHint;
        }catch(error){
            if(active===controller)hint.textContent=error.name==='AbortError'?L('Время ожидания истекло','Timed out'):error.message;
        }finally{
            clearTimeout(timer);
            if(active===controller){active=null;button.disabled=false;model.disabled=false;seconds.disabled=!videoConfig(settings,profiles())?.seconds;}
        }
    };
    group.ontoggle=()=>{if(group.open&&!active)refresh();};
    refresh();
    return reset;
}
