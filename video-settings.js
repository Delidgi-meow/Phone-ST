import { lang } from './i18n.js';

const L=(ru,en)=>lang()==='en'?en:ru;
const veo=['veo-3.1-fast-generate-preview','veo-3.1-generate-preview','veo-3.1-fast-generate-001','veo-3.1-generate-001'];
const naistera=['nano-banana-2','nano-banana-2-lite','grok','grok-pro'];

export function videoConfig(settings,profiles){
    const profile=settings.videoProfileId==null?profiles[0]:profiles.find(p=>p.id===settings.videoProfileId);
    if(!profile)return null;
    const models=profile.naistera?naistera:veo;
    const saved=settings.videoModel;
    const model=(models.includes(saved)||saved===profile.defaultModel?saved:'')||profile.defaultModel||models[0];
    const seconds=profile.naistera?null:[4,6,8].includes(settings.videoSeconds)?settings.videoSeconds:4;
    return {profile,models,model,seconds};
}

export function bindVideoSettings(panel,settings,profiles,save){
    const group=panel.querySelector('[data-video-settings]');
    const profile=group.querySelector('#gp-video-profile');
    const model=group.querySelector('#gp-video-model');
    const seconds=group.querySelector('#gp-video-seconds');
    const hint=group.querySelector('small[data-video-hint]');
    function refresh(){
        const options=profiles(),config=videoConfig(settings,options);
        profile.replaceChildren(...options.map(p=>new Option(p.label,p.id)));
        if(!config)profile.add(new Option(L('Выбери профиль','Choose a profile'),'missing'),0);
        profile.value=config?.profile.id??'missing';
        profile.disabled=!options.length;
        model.disabled=!config;
        model.replaceChildren(...(config?[...new Set([...config.models,config.model])]:[]).map(id=>new Option(id,id)));
        if(config)model.value=config.model;
        seconds.disabled=!config?.seconds;
        seconds.replaceChildren(...(config?.seconds?[4,6,8].map(n=>new Option(n+L(' сек',' s'),String(n))):[new Option(L('Авто','Auto'),'')]));
        seconds.value=String(config?.seconds??'');
        hint.textContent=!config?L('Нужен профиль Gemini или Naistera в картинко-расширении.','Choose a Gemini or Naistera image profile.'):
            config.profile.naistera?L('Длительность задаёт Naistera.','Naistera sets the duration.'):
            L('Доступность моделей Veo зависит от профиля.','Veo availability depends on your profile.');
    }
    profile.onchange=()=>{
        if(profile.value==='missing')return;
        settings.videoProfileId=profile.value;
        settings.videoModel='';
        save();refresh();
    };
    model.onchange=()=>{settings.videoProfileId=profile.value;settings.videoModel=model.value;save();};
    seconds.onchange=()=>{settings.videoProfileId=profile.value;settings.videoSeconds=Number(seconds.value);save();};
    group.ontoggle=()=>{if(group.open)refresh();};
    refresh();
    return refresh;
}
