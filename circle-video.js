import {videoClient,generateOtherVideo,mp4,pause} from './video-api.js';
import { saveBase64AsFile } from '../../../utils.js';
import { lang } from './i18n.js';
const L=(ru,en)=>lang()==='en'?en:ru;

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

async function veo({google:api,request},prompt,signal,config,references){
    const selected=String(config.model||'').replace(/^models\//,'');
    if(!/^([\w.-]+\/)?veo-[\w.-]+$/.test(selected))throw new Error('Invalid Veo model');
    const model=selected;
    const instance={prompt};
    const images=references.map(ref=>({mimeType:'image/jpeg',bytesBase64Encoded:ref.image.split(',')[1]}));
    if(images.length)instance.referenceImages=images.map(image=>({image,referenceType:'asset'}));
    const job=await (await request(api+'models/'+model+':predictLongRunning',{
        instances:[instance],parameters:{durationSeconds:config.seconds,aspectRatio:'9:16',sampleCount:1}
    })).json();
    if(typeof job.name!=='string'||!/^[a-zA-Z0-9_./-]+$/.test(job.name)||job.name.includes('..'))throw new Error(L('Профиль не вернул задачу Veo.','No Veo operation returned.'));
    for(let i=0;i<100;i++){
        await pause(signal);
        const status=await (await request(api+job.name)).json();
        if(!status.done&&!status.error)continue;
        const video=status.response?.generateVideoResponse?.generatedSamples?.[0]?.video||status.response?.videos?.[0];
        if(video?.bytesBase64Encoded)return video.bytesBase64Encoded;
        if(!video?.uri)throw new Error(L('Veo завершил задачу без видео. Попробуй другое описание.','Veo returned no video. Try a different prompt.'));
        const url=new URL(video.uri,api);
        return mp4(await request(url.href));
    }
    throw new Error(L('Время ожидания видео истекло.','Video generation timed out.'));
}

export async function makeCircle(mod,settings,description,signal,config,refs=[]){
    if(refs.length&&!config.canReference)throw Error(L('Для этого режима недоступны референсы.','References are unavailable in this mode.'));
    if(refs.length&&config.limits&&!config.limits.some(row=>refs.length>=row.min&&refs.length<=row.max))
        throw Error(L('Недопустимое количество референсов. Допустимо ','Invalid reference count. Allowed ')+config.limits.map(row=>row.min+'–'+row.max).join(', '));
    const references=await Promise.all(refs.map(ref=>prepareReference(ref,signal)));
    const prompt='Short video message. Keep the action centered inside the middle square for a circular crop. No borders or phone UI. '+(references.length?'Use the provided images only as identity references. Create a new opening shot, pose and composition. Preserve the same person’s face, hair, complexion and distinctive features from the supplied images throughout the clip. '+references.map(r=>r.description).filter(Boolean).join(' ')+' ':'')+description;
    let data;
    if(settings.apiType==='naistera'&&mod?.folder&&!mod.builtin){
        const {resolveActiveProvider}=await import('/scripts/extensions/third-party/'+mod.folder+'/src/providers.js');
        signal.throwIfAborted();
        const result=await resolveActiveProvider(settings).generate({prompt,style:'',references,options:{
            providerSettings:settings,model:config.model,videoTestMode:true,videoEveryN:1,aspectRatio:'9:16',signal
        }});
        data=/^data:video\/mp4;base64,(.+)$/.exec(result?.dataUrl||'')?.[1];
    }else{
        if(config.protocol==='naistera')throw Error('Naistera: provider unavailable');
        const client=videoClient(settings,signal);
        data=config.protocol==='veo'?await veo(client,prompt,signal,config,references):
            await generateOtherVideo(client,prompt,signal,config,references);
    }
    signal.throwIfAborted();
    if(typeof data!=='string'||!data||data.length>69905068)throw new Error(L('Провайдер не вернул MP4 до 50 МБ.','Provider did not return an MP4 up to 50 MB.'));
    const src=await saveBase64AsFile(data,'glassphone','circle_'+Date.now(),'mp4');
    if(!src)throw new Error(L('Не удалось сохранить видео.','Could not save video.'));
    return src;
}
