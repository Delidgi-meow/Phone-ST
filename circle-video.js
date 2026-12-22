import { saveBase64AsFile } from '../../../utils.js';
import { lang } from './i18n.js';
const L=(ru,en)=>lang()==='en'?en:ru;

export function useAssetReferences(config){
    return !config.profile.naistera&&config.seconds===8&&config.model.split('/').at(-1)==='veo-3.1-generate-preview';
}

async function prepareReference(ref,signal){
    const img=new Image();
    img.crossOrigin='anonymous';
    img.src=ref.image;
    try{await img.decode();}
    catch{throw new Error(L('Референс не загрузился. Проверь фото или отключи его.','Reference unavailable. Check the image or disable it.'));}
    signal.throwIfAborted();
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,1536/Math.max(img.naturalWidth,img.naturalHeight));
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    return {...ref,image:canvas.toDataURL('image/jpeg',.94)};
}

async function veo(settings,endpoint,prompt,signal,config,references){
    if(!settings.apiKey||!endpoint||settings.rawEndpoint)
        throw new Error(L('Для Veo нужен профиль Gemini с базовым адресом API и ключом.','Veo requires a Gemini API base URL and key.'));
    const base=new URL(endpoint);
    const native=base.hostname==='generativelanguage.googleapis.com';
    if(native&&base.protocol!=='https:')throw new Error('Gemini requires HTTPS');
    const prefix=base.origin+base.pathname.replace(/\/$/,'').replace(/\/v1(beta)?$/,'');
    const api=prefix+(/(^|\.)rout\.my$/.test(base.hostname)&&!prefix.endsWith('/compatible')?'/compatible':'')+'/v1beta/';
    const auth=native?{'x-goog-api-key':settings.apiKey}:{Authorization:'Bearer '+settings.apiKey};
    const request=async(url,body)=>{
        const local=new URL(url).origin===base.origin;
        const response=await fetch(url,{signal,credentials:'omit',redirect:local?'error':'follow',
            headers:{...(local?auth:{}),...(body?{'Content-Type':'application/json'}:{})},
            ...(body?{method:'POST',body:JSON.stringify(body)}:{})});
        if(!response.ok)throw new Error('Veo HTTP '+response.status+L('. Проверь поддержку видео и доступ к модели в профиле.','. Check video support and model access in your profile.'));
        return response;
    };
    const selected=String(config.model||'').replace(/^models\//,'');
    if(!/^([\w.-]+\/)?veo-[\w.-]+$/.test(selected))throw new Error('Invalid Veo model');
    const model=selected;
    const instance={prompt};
    const images=references.map(ref=>({mimeType:'image/jpeg',bytesBase64Encoded:ref.image.split(',')[1]}));
    if(images.length){
        if(useAssetReferences(config))instance.referenceImages=images.map(image=>({image,referenceType:'asset'}));
        else instance.image=images[0];
    }
    const job=await (await request(api+'models/'+model+':predictLongRunning',{
        instances:[instance],parameters:{durationSeconds:config.seconds,aspectRatio:'9:16',sampleCount:1}
    })).json();
    if(typeof job.name!=='string'||!/^[a-zA-Z0-9_./-]+$/.test(job.name)||job.name.includes('..'))throw new Error(L('Профиль не вернул задачу Veo.','No Veo operation returned.'));
    for(let i=0;i<100;i++){
        await new Promise((resolve,reject)=>{
            signal.throwIfAborted();
            const abort=()=>{clearTimeout(timer);reject(signal.reason);};
            const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},5000);
            signal.addEventListener('abort',abort,{once:true});
        });
        const status=await (await request(api+job.name)).json();
        if(!status.done&&!status.error)continue;
        const video=status.response?.generateVideoResponse?.generatedSamples?.[0]?.video||status.response?.videos?.[0];
        if(video?.bytesBase64Encoded)return video.bytesBase64Encoded;
        if(!video?.uri)throw new Error(L('Veo завершил задачу без видео. Попробуй другое описание.','Veo returned no video. Try a different prompt.'));
        const url=new URL(video.uri,api);
        if(url.protocol!=='https:'&&url.origin!==base.origin)throw new Error('Invalid video URL');
        const blob=await (await request(url.href)).blob();
        if(blob.size>50*1024*1024||!blob.size||!/^video\/mp4|^application\/octet-stream/.test(blob.type))throw new Error(L('Ожидался MP4 до 50 МБ.','Expected an MP4 up to 50 MB.'));
        return new Promise((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(reader.result.split(',')[1]);
            reader.onerror=()=>reject(reader.error);
            reader.readAsDataURL(blob);
        });
    }
    throw new Error(L('Время ожидания видео истекло.','Video generation timed out.'));
}

export async function makeCircle(mod,settings,description,signal,config,refs=[]){
    const references=await Promise.all(refs.map(ref=>prepareReference(ref,signal)));
    const prompt='Short video message. Keep the action centered inside the middle square for a circular crop. No borders or phone UI. '+(references.length?'Preserve the same person’s face, hair, complexion and distinctive features from the supplied images throughout the clip. '+references.map(r=>r.description).filter(Boolean).join(' ')+' ':'')+description;
    let data;
    if(settings.apiType==='naistera'&&mod?.folder&&!mod.builtin){
        const {resolveActiveProvider}=await import('/scripts/extensions/third-party/'+mod.folder+'/src/providers.js');
        signal.throwIfAborted();
        const result=await resolveActiveProvider(settings).generate({prompt,style:'',references,options:{
            providerSettings:settings,model:config.model,videoTestMode:true,videoEveryN:1,aspectRatio:'9:16',signal
        }});
        data=/^data:video\/mp4;base64,(.+)$/.exec(result?.dataUrl||'')?.[1];
    }else if(settings.apiType==='gemini'||(settings.apiType==='openai'&&/(gemini|veo-)/i.test(settings.model))){
        const endpoint=mod?.settings?.getEffectiveEndpoint?.(settings)||settings.endpoint;
        data=await veo(settings,endpoint,prompt,signal,config,references);
    }else throw new Error(L('Выбери профиль Gemini с поддержкой Veo или Naistera в картинко-расширении.','Select a Veo-compatible Gemini or Naistera image profile.'));
    signal.throwIfAborted();
    if(typeof data!=='string'||!data||data.length>69905068)throw new Error(L('Провайдер не вернул MP4 до 50 МБ.','Provider did not return an MP4 up to 50 MB.'));
    const src=await saveBase64AsFile(data,'glassphone','circle_'+Date.now(),'mp4');
    if(!src)throw new Error(L('Не удалось сохранить видео.','Could not save video.'));
    return src;
}
