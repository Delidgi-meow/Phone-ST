import { lang } from './i18n.js';
const L=(ru,en)=>lang()==='en'?en:ru;
const videoId=/(?:^|[/:_.-])(?:veo|sora|kling|wan|seedance|hailuo|runway|luma|pika|vidu|cogvideo|hunyuanvideo|jimeng|ltx|pixverse|video|t2v|i2v|r2v|grok-imagine-video|gemini-omni|dream-machine|minimax-video)(?:[0-9./:_-]|$)/i;
export const looksLikeVideo=id=>videoId.test(id||'');

function videoError(data,key){
    const error=data?.error??data;
    let message=[error?.code,error?.message,error?.detail,typeof error==='string'?error:'']
        .filter(value=>typeof value==='string').join(' ').trim();
    if(key)message=message.replaceAll(key,'***');
    return message.replace(/(?:Bearer\s+|https?:\/\/|data:|sk-)[^\s"]+|[\w+/=-]{60,}/gi,'***')
        .replace(/\s+/g,' ').slice(0,300);
}

export function videoClient(settings,signal){
    const endpoint=settings.endpoint;
    if(!endpoint||settings.rawEndpoint)throw Error(L('Укажи базовый адрес API в профиле.','Set an API base URL in the profile.'));
    const base=new URL(endpoint);
    const native=base.hostname==='generativelanguage.googleapis.com';
    if(base.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(base.hostname))throw Error('HTTPS required');
    const close=base.hostname==='api.closerouter.dev';
    const prefix=close?base.origin:base.origin+base.pathname.replace(/\/$/,'').replace(/\/v1(beta)?$/,'');
    const google=prefix+(/(^|\.)rout\.my$/.test(base.hostname)&&!prefix.endsWith('/compatible')?'/compatible':'')+'/v1beta/';
    const v1=prefix+'/v1/';
    async function request(url,body,stageName){
        const target=new URL(url,base);
        const local=target.origin===base.origin;
        if(!local&&(body||target.protocol!=='https:'))throw Error('Invalid video URL');
        const headers={};
        if(local&&settings.apiKey){
            if(native)headers['x-goog-api-key']=settings.apiKey;
            else headers.Authorization='Bearer '+settings.apiKey;
        }
        const json=body&&!(body instanceof FormData);
        if(json)headers['Content-Type']='application/json';
        const response=await fetch(target.href,{signal,credentials:'omit',redirect:local&&native?'error':'follow',headers,
            ...(body?{method:'POST',body:json?JSON.stringify(body):body}:{})});
        if(!response.ok){
            const detail=videoError(await response.json().catch(()=>null),settings.apiKey);
            const stage=stageName||(target.pathname.endsWith('/videos/quote')?L('Расчёт','Quote'):body?L('Запуск видео','Video submission'):L('Получение видео','Video fetch'));
            const error=Error(stage+' HTTP '+response.status+'. '+(detail||L('Сервис не указал причину.','No reason provided.')));
            error.status=response.status;
            throw error;
        }
        return response;
    }
    return {request,google,v1,native,close,describe:data=>videoError(data,settings.apiKey)};
}

function parseModel(item,dedicated){
    const id=String(typeof item==='string'?item:item?.id||item?.name||'').replace(/^models\//,'');
    if(!id||item.deprecated||item.visible===false||item.upscale_factor||item.required_input_modalities?.some?.(v=>v==='video'||v==='audio'))return;
    const output=item.output_modalities||item.architecture?.output_modalities||item.outputModalities||[];
    const video=Array.isArray(output)&&output.find(m=>(m.type||m)==='video');
    if(!dedicated&&!video&&!/video/i.test(item.type||item.task||'')&&!looksLikeVideo(id))return;
    const params=video?.supported_parameters||{};
    const times=item.supported_durations||params.duration?.values||[];
    const operations=item.closerouter?.operations;
    // Some catalogs group modes under generate or under individual routes.
    const references=[];
    const isReference=value=>typeof value==='string'&&/^(references?|input_references|references?[-_]to[-_]video|reference_2_video)$/i.test(value);
    function collectModes(value,parent={}){
        if(Array.isArray(value)){for(const entry of value)collectModes(entry,parent);return;}
        if(isReference(value)){references.push(parent);return;}
        if(!value||typeof value!=='object'||value.enabled===false||value.supported===false)return;
        const mode={...parent,...value};
        if([value.name,value.mode,value.type,value.operation,value.id].some(isReference))references.push(mode);
        for(const [key,child] of Object.entries(value)){
            if(isReference(key)&&child&&child.enabled!==false&&child.supported!==false){
                for(const entry of Array.isArray(child)?child:[child])references.push({...mode,...entry});
            }else if(['modes','operations','routes','options','generate','generationType','selectors','rates','supported_modes','providers','variants','parameters','supported_parameters','inputs'].includes(key)){
                collectModes(child,mode);
            }
        }
    }
    collectModes(operations);
    if(item.closerouter){
        collectModes(item.closerouter.routes);
        collectModes(item.closerouter.providers);
    }
    const limits=references.map(op=>({
        min:Number(op.min_images)||1,max:Number(op.max_images)||10,
        durations:[op.durations,op.supported_durations,op.duration?.values,op.duration].find(Array.isArray)?.map(Number)||[]
    }));
    // Frame roles describe frame_images, not the separate input_references API.
    const inputs=item.input_modalities??item.architecture?.input_modalities??item.inputModalities;
    const acceptsImages=inputs?.some?.(m=>/^image(s|_url)?$/i.test(m?.type||m));
    const explicit=item.supports_references??item.references;
    const refs=references.length?true:explicit??
        (acceptsImages===false||operations&&acceptsImages!==true?false:undefined);
    return {id,durations:Array.isArray(times)?times.map(Number).filter(n=>Number.isInteger(n)&&n>0&&n<=600):[],
        ...(explicit===false?{referenceDenied:true}:{}),...(typeof refs==='boolean'?{refs}:{}),...(limits.length?{limits}:{}),router:dedicated,aspects:item.supported_aspect_ratios||params.aspect_ratio?.values||[]};
}

export async function videoCatalog(settings,signal,probe){
    const {google,v1,native,close}=videoClient(settings,signal);
    const routes=native?[google+'models']:(close||settings.apiType==='openrouter')?[v1+'videos/models']:
        [v1+'videos/models',v1+'models',...(settings.apiType==='gemini'?[google+'models']:[])];
    const lists=await Promise.allSettled(routes.map(async route=>{
        const items=[],seen=new Set();
        let url=route;
        while(url&&!seen.has(url)&&seen.size<100){
            seen.add(url);
            const routeSignal=AbortSignal.any([signal,AbortSignal.timeout(12000)]);
            const data=await (await videoClient(settings,routeSignal).request(url)).json();
            const rows=Array.isArray(data)?data:data.data||data.models;
            if(!Array.isArray(rows))throw Error('Unknown model catalog');
            for(const row of rows){
                const model=parseModel(row,route.endsWith('/videos/models'));
                if(model)items.push(model);
            }
            url=data.nextPageToken?route+'?pageToken='+encodeURIComponent(data.nextPageToken):
                data.has_more&&rows.length?route+'?after='+encodeURIComponent(rows.at(-1).id):null;
        }
        return items;
    }));
    signal.throwIfAborted();
    const result=new Map();
    for(const list of lists)for(const item of list.value||[])if(!result.has(item.id))result.set(item.id,item);
    if(!result.size)throw Error(L('Каталог недоступен или не содержит видеомоделей. Можно ввести ID вручную.','Video catalog unavailable or empty. Enter a model ID manually.'));
    const rows=[...result.values()];
    if(close&&probe)await probeRoutes(settings,rows,signal,probe);
    return rows;
}

const videoAspect=info=>info?.aspects?.length&&!info.aspects.includes('9:16')?info.aspects[0]:'9:16';
const validQuote=cost=>['number','string'].includes(typeof cost)&&String(cost).trim()&&Number.isFinite(Number(cost))&&Number(cost)>=0;

// Use synthetic pixels only. This path must never call the submission endpoint.
async function probeRoutes(settings,rows,signal,{seconds,progress}){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#eee';ctx.fillRect(0,0,512,512);
    ctx.fillStyle='#2563eb';ctx.beginPath();ctx.arc(256,256,128,0,2*Math.PI);ctx.fill();
    const url=canvas.toDataURL('image/jpeg',.85);
    const deadline=AbortSignal.timeout(80000);
    let next=0,done=0,stop=false;
    for(const row of rows)row.probe={state:'unknown'};
    async function worker(){
        while(!stop&&!deadline.aborted&&next<rows.length){
            signal.throwIfAborted();
            const row=rows[next++];
            const limits=row.limits||[];
            const choices=row.durations.length?row.durations:[...new Set([seconds,8,6,4,5,...limits.flatMap(l=>l.durations)])].filter(Boolean);
            const times=choices.filter(n=>!limits.length||limits.some(l=>!l.durations.length||l.durations.includes(n)));
            const preferred=row.id==='google/veo-3.1'?8:seconds;
            const duration=times.includes(preferred)?preferred:times[0]||choices[0];
            const limit=limits.find(l=>!l.durations.length||l.durations.includes(duration));
            const count=Math.max(1,Math.min(10,Math.ceil(limit?.min||1)));
            const aspect=videoAspect(row);
            const body={model:row.id,prompt:'A blue circle rotating slowly.',duration,aspect_ratio:aspect,
                input_references:Array.from({length:count},()=>({type:'image_url',image_url:{url}}))};
            const probe=row.probe={state:'unknown',duration,aspect,count};
            try{
                const client=videoClient(settings,AbortSignal.any([signal,deadline,AbortSignal.timeout(9000)]));
                const quote=await (await client.request(client.v1+'videos/quote',body)).json();
                if(validQuote(quote?.max_cost_usd))probe.state='ok';
            }catch(error){
                signal.throwIfAborted();
                if([401,429].includes(error.status))stop=true;
                if([400,404,422].includes(error.status)&&/not support|unsupported|doesn.t support|не поддерж|no (matching |available )?route/i.test(error.message))probe.state='rejected';
            }
            progress?.(++done,rows.length);
        }
    }
    await Promise.all([worker(),worker(),worker()]);
    signal.throwIfAborted();
}

export function pause(signal){
    return new Promise((resolve,reject)=>{
        signal.throwIfAborted();
        const abort=()=>{clearTimeout(timer);reject(signal.reason);};
        const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},5000);
        signal.addEventListener('abort',abort,{once:true});
    });
}
export async function mp4(response){
    const blob=await response.blob();
    if(blob.size>50*1024*1024||!blob.size||!/^video\/mp4|^application\/octet-stream/.test(blob.type))throw Error(L('Ожидался MP4 до 50 МБ.','Expected an MP4 up to 50 MB.'));
    return new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

function explainUnsupported(error,config,body){
    if(error.status!==404||!body.input_references?.length||!/not support|unsupported|doesn.t support|не поддерж/i.test(error.message))return;
    const options=config.referenceModels.filter(id=>id!==body.model).slice(0,3);
    const hint=options.length?L('В каталоге с референсами есть ','Models listing reference support include ')+options.join(', '):
        L('Обнови список моделей и выбери вариант с пометкой «референсы» или смени маршрут в CloseRouter.','Refresh the model list and select a model marked “references” or change the CloseRouter route.');
    throw Error(L('Маршрут CloseRouter для ','The CloseRouter route for ')+body.model+
        L(' не поддерживает эту операцию с фото. ',' does not support this photo operation. ')+hint+' · '+error.message);
}

// Only the free quote may be retried. Never replace an identity reference with a frame.
async function quoteCloseVideo(client,body,config,signal){
    const candidates=[body];
    if(body.input_references?.length&&body.model==='google/veo-3.1'){
        const aspects=config.info?.aspects;
        const durations=config.durations||[];
        const add=(duration,aspect_ratio)=>{
            if(duration===body.duration&&aspect_ratio===body.aspect_ratio)return;
            if(aspects?.length&&!aspects.includes(aspect_ratio))return;
            if(durations.length&&!durations.includes(duration))return;
            if(config.info?.limits?.length&&!config.info.limits.some(row=>
                (!row.durations.length||row.durations.includes(duration))&&
                body.input_references.length>=row.min&&body.input_references.length<=row.max))return;
            candidates.push({...body,duration,aspect_ratio});
        };
        add(8,body.aspect_ratio);
        if(body.aspect_ratio!=='16:9')add(8,'16:9');
    }
    for(const candidate of candidates){
        signal.throwIfAborted();
        let quote;
        try{
            quote=await (await client.request(client.v1+'videos/quote',candidate)).json();
        }catch(error){
            explainUnsupported(error,config,body);
            if(error.status!==404||!body.input_references)throw error;
            if(candidate!==candidates.at(-1))continue;
            const tried=candidates.map(c=>c.duration+L(' с ',' s ')+c.aspect_ratio).join(', ');
            throw Error(error.message+' '+body.model+L(' · с референсом · ',' · with reference · ')+tried+
                L('. Расчёт не получен. Видео не запускалось.','. No quote. Video not submitted.'));
        }
        const cost=quote?.max_cost_usd;
        if(!validQuote(cost))
            throw Error(L('CloseRouter не вернул лимит стоимости. Запуск отменён.','No CloseRouter cost limit. Generation cancelled.'));
        signal.throwIfAborted();
        if(candidate!==body&&!window.confirm(body.model+' · '+candidate.duration+L(' с · ',' s · ')+candidate.aspect_ratio+
            L(' · до $',' · up to $')+cost+L('\nСоздать видео с референсом с этими параметрами?','\nGenerate with the reference and these settings?')))
            throw Error(L('Запуск отменён.','Generation cancelled.'));
        return {...candidate,max_cost_usd:cost};
    }
}

export async function generateOtherVideo(client,prompt,signal,config,refs){
    const {request,v1,google}=client;
    const {model,seconds,protocol,info}=config;
    const aspect=videoAspect(info);
    if(protocol==='omni'){
        const body={model,input:[...refs.map(r=>({type:'image',mime_type:'image/jpeg',data:r.image.split(',')[1]})),{type:'text',text:prompt}],
            response_format:{type:'video',duration:seconds+'s',aspect_ratio:aspect}};
        const result=await (await request(google+'interactions',body)).json();
        const output=result.steps?.filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).find(c=>c.type==='video')||result.output_video;
        if(!output?.data)throw Error(L('Omni не вернул видео. Проверь поддержку Interactions API.','No video returned. Check Interactions API support.'));
        return output.data;
    }
    const sora=protocol==='openai',grok=protocol==='grok';
    let body;
    if(sora){
        body=new FormData();
        for(const [key,value] of Object.entries({model,prompt,seconds,size:'720x1280'}))body.append(key,String(value));
    }else{
        body={model,prompt,duration:seconds,aspect_ratio:aspect};
        if(refs.length){
            if(grok)body.reference_images=refs.map(ref=>({url:ref.image}));
            else body.input_references=refs.map(ref=>({type:'image_url',image_url:{url:ref.image}}));
        }
    }
    if(client.close)body=await quoteCloseVideo(client,body,config,signal);
    let start;
    try{
        start=await request(v1+(grok?'videos/generations':'videos'),body);
    }catch(error){
        if(client.close)explainUnsupported(error,config,body);
        throw error;
    }
    if(start.headers.get('content-type')?.startsWith('video/'))return mp4(start);
    let job=await start.json();
    const id=job.id||job.request_id||job.task_id;
    const poll=job.polling_url|| (id&&v1+'videos/'+encodeURIComponent(id));
    for(let i=0;i<100;i++){
        if(['failed','error','cancelled','canceled','expired','rejected'].includes(job.status))throw Error('Video: '+job.status+' '+client.describe(job));
        const data=job.b64_json||job.data?.[0]?.b64_json;
        if(data)return data;
        const src=job.unsigned_urls?.[0]||job.video?.url||job.data?.[0]?.url||job.output?.url||job.url;
        if(src)return mp4(await request(src,null,L('Скачивание','Download')));
        if(['completed','succeeded','done'].includes(job.status)&&id)return mp4(await request(v1+'videos/'+encodeURIComponent(id)+'/content',null,L('Скачивание','Download')));
        if(!poll)throw Error(L('API не вернул видео или номер задачи.','API returned no video or job ID.'));
        await pause(signal);
        job=await (await request(poll,null,L('Статус задачи','Job status'))).json();
    }
    throw Error(L('Время ожидания видео истекло.','Video generation timed out.'));
}
