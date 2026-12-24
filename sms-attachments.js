import { enqueueSms } from './sms-batch.js';
import { uploadPhoneMedia, isVideoMedia, isGifMedia, circleHtml, bindCircles } from './phone-media.js';
import { getMeta, isPhoneAppInstalled, phoneAppForThread } from './state.js';
import { getUserName, isImageGenAvailable, generatePostImage, generateCircle, generateGifCircle, circleReferences, currentVideoConfig, cancelImageGen } from './social.js';
import { openPhoneSheet, closePhoneSheet } from './phone-modal.js';
import { lang } from './i18n.js';
import { openStickerPicker } from './sticker-picker.js';
const drafts=new WeakMap();
const L=(ru,en)=>lang()==='en'?en:ru;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function getSmsAttachment(key){return drafts.get(getMeta())?.get(key)||null;}
export function setSmsAttachment(key,value){const owner=getMeta();if(!drafts.has(owner))drafts.set(owner,new Map());if(value)drafts.get(owner).set(key,value);else drafts.get(owner).delete(key);}

export function openSmsAttachments(host,thread,api) {
    const owner=getMeta(),phoneApp=phoneAppForThread(thread.key),view='thread:'+thread.key;
    const current=shade=>getMeta()===owner&&shade.isConnected&&isPhoneAppInstalled(phoneApp);
    const shade=openPhoneSheet(host,L('Прикрепить','Attach'),'<div class="gp-sms-photo-menu"><button type="button" data-photo-pick><i class="fa-solid fa-image"></i><span>'+L('Фото, видео или GIF','Photo, video or GIF')+'</span></button><button type="button" data-photo-create><i class="gp-event-sparkles"></i><span>'+L('Создать по описанию','Create from description')+'</span></button><button type="button" data-circle-pick><i class="fa-solid fa-circle-play"></i><span>'+L('Кружок из видео или GIF','Video or GIF as a circle')+'</span></button><button type="button" data-gif-create><i class="fa-solid fa-film"></i><span>'+L('GIF-кружок из одной картинки','GIF circle from one image')+'</span></button><button type="button" data-circle-create><i class="fa-solid fa-video"></i><span>'+L('Создать кружок по описанию','Generate a video circle')+'</span></button><input type="file" data-photo-file multiple accept="image/*,video/mp4,video/webm,video/quicktime" hidden><p role="status" data-photo-status></p></div>',view);
    const input=shade.querySelector('[data-photo-file]');
    const stickers=document.createElement('button');stickers.type='button';stickers.innerHTML='<i class="fa-regular fa-face-smile"></i><span>'+L('Стикеры','Stickers')+'</span>';shade.querySelector('.gp-sms-photo-menu').insertBefore(stickers,input);
    stickers.onclick=()=>{if(!current(shade))return;openStickerPicker(host,{phoneApp,view,selected:attachment=>{if(getMeta()!==owner)return;setSmsAttachment(thread.key,attachment);api.attached();}});};
    const allMedia=input.accept;
    let circle=false;
    function pick(round){
        circle=round;
        input.value='';
        input.accept=round?'image/gif,video/mp4,video/webm,video/quicktime':allMedia;
        input.click();
    }
    shade.querySelector('[data-photo-pick]').onclick=()=>pick(false);
    shade.querySelector('[data-circle-pick]').onclick=()=>pick(true);
    shade.querySelector('[data-gif-create]').onclick=()=>openSmsImageCreator(host,thread,api,'gif');
    shade.querySelector('[data-circle-create]').onclick=()=>openSmsImageCreator(host,thread,api,true);
    input.onchange=async()=>{
        const files=Array.from(input.files||[]);
        if(!files.length)return;
        const initial=getSmsAttachment(thread.key);
        shade.querySelectorAll('button:not([data-sheet-close])').forEach(b=>b.disabled=true);
        try{
            const selected=[];
            for(const file of files){
                if(circle&&!isVideoMedia(file.name)&&file.type!=='image/gif')throw new Error(L('Выбери GIF или видео','Choose a GIF or video'));
                const image=await uploadPhoneMedia(file,'sms');
                // The picker can disappear during upload. Keep the attachment in
                // its original conversation unless a newer selection replaced it.
                if(getMeta()!==owner||!isPhoneAppInstalled(phoneApp)||getSmsAttachment(thread.key)!==initial)return;
                if(circle&&!isVideoMedia(image)&&!isGifMedia(image))throw new Error(L('Нужен GIF или видео','Expected a GIF or video'));
                selected.push(circle?{image,mediaKind:'circle',description:isGifMedia(image)?'GIF':'Video'}:{image,description:''});
            }
            if(initial)enqueueSms(thread.key,{text:'',attachment:initial});
            for(const attachment of selected.slice(0,-1))enqueueSms(thread.key,{text:'',attachment});
            setSmsAttachment(thread.key,selected.at(-1));
            if(shade.isConnected)closePhoneSheet(shade);
            if(host.querySelector('#gp-msgs')?.dataset.threadKey===thread.key)api.attached();
        }
        catch(error){if(current(shade))shade.querySelector('[data-photo-status]').textContent=error.message;}
        finally{if(shade.isConnected)shade.querySelectorAll('button').forEach(b=>b.disabled=false);}
    };
    shade.querySelector('[data-photo-create]').onclick=()=>{
        if(!current(shade))return;
        openSmsImageCreator(host,thread,api);
    };
}

export function openSmsImageCreator(host,thread,api,circle=false) {
    const owner=getMeta(),phoneApp=phoneAppForThread(thread.key),key='sms-photo-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
    const gif=circle==='gif';
    const shade=openPhoneSheet(host,gif?L('GIF-кружок','GIF circle'):circle?L('Видеокружок','Video circle'):L('Фото по описанию','Photo from description'),'<form class="gp-group-composer gp-sms-photo-form"><label>'+L('Что должно быть на фото','What should be in the photo')+'<textarea name="description" maxlength="2000" rows="4" required placeholder="'+L('Например: чашка кофе у окна, вечерний свет','For example: a cup of coffee by the window, evening light')+'"></textarea></label><label>'+L('Формат','Format')+'<select name="aspect"><option value="1:1">1:1</option><option value="9:16">9:16</option><option value="16:9">16:9</option></select></label><p role="status" data-photo-status></p><div class="gp-sms-photo-preview" data-photo-preview hidden></div><div class="gp-sms-photo-actions"><button type="submit" class="gp-web-primary" data-photo-generate>'+L('Создать фото','Generate photo')+'</button><button type="button" class="gp-web-textbutton" data-photo-cancel hidden>'+L('Остановить','Stop')+'</button><button type="button" class="gp-web-primary" data-photo-attach hidden>'+L('Прикрепить','Attach')+'</button></div></form>','thread:'+thread.key);
    const form=shade.querySelector('form'),status=shade.querySelector('[data-photo-status]'),generate=shade.querySelector('[data-photo-generate]'),attach=shade.querySelector('[data-photo-attach]'),cancel=shade.querySelector('[data-photo-cancel]');
    const config=gif?{canReference:true}:circle?currentVideoConfig():null;
    let refs=[];
    const useRef=document.createElement('input');
    useRef.type='checkbox';
    useRef.checked=true;
    if(circle){
        bindCircles(form);
        form.elements.aspect.closest('label').style.display='none';
        form.elements.description.value=api.prompt||'';
        if(api.save)attach.textContent=L('Сохранить в сообщении','Save to message');

        form.elements.description.closest('label').firstChild.textContent=L('Что происходит в кружочке','Describe the action');
        form.elements.description.placeholder=L('Кот сонно моргает и тянется к камере','A sleepy cat blinks and reaches for the camera');
        generate.textContent=gif?L('Создать GIF','Create GIF'):L('Создать видео','Generate video');
        if(gif)status.textContent=L('Одна генерация изображения · 9 кадров · без звука.','One image generation · 9 frames · silent.');
        else if(config)status.textContent=[config.profile.label,config.model,config.seconds?config.seconds+L(' сек',' s'):'',L('Генерация может быть платной.','Charges may apply.')].filter(Boolean).join(' · ');
    }
    if(circle&&!config){
        generate.disabled=true;
        status.textContent=L('Выбери профиль в настройках телефона → Генерация видео.','Choose a profile under Phone settings → Video generation.');
    }
    let busy=false,result=null,revision=0;
    const current=()=>getMeta()===owner&&shade.isConnected&&isPhoneAppInstalled(phoneApp);
    if(config){
        const row=document.createElement('label');
        row.className='gp-circle-reference';
        const title=document.createElement('span');
        title.textContent=L('Ищу референс…','Looking for a reference…');
        row.append(title);
        status.before(row);
        generate.disabled=true;
        circleReferences(api.sender).then(found=>{
            if(!current())return;
            refs=found;
            if(!config.canReference){refs=[];useRef.checked=false;title.textContent=config.refHint;generate.textContent=L('Создать без референса','Generate without reference');return;}
            if(!refs.length){
                title.textContent=L('Нет референса или аватарки','No reference or avatar found');
                return;
            }
            row.prepend(useRef);
            if(config.refHint)status.textContent+=' · '+config.refHint;
            title.textContent=L('Референс · ','Reference · ')+(api.sender||getUserName());
            for(const ref of refs){
                const img=document.createElement('img');
                img.src=ref.image;img.alt='';
                row.append(img);
            }
        }).catch(()=>{title.textContent=L('Не удалось загрузить референс','Could not load reference');})
          .finally(()=>{if(current())generate.disabled=false;});
    }
    shade.cleanup=()=>{revision++;cancelImageGen(key);};
    cancel.onclick=()=>{revision++;cancelImageGen(key);status.textContent=L('Останавливаю…','Stopping…');};
    form.onsubmit=async event=>{
        event.preventDefault();if(busy||generate.disabled||!current())return;
        const description=form.elements.description.value.trim();if(!description)return;
        const request=++revision,active=()=>current()&&request===revision;
        if(circle&&!config)return;
        busy=true;useRef.disabled=true;generate.disabled=true;attach.disabled=true;cancel.hidden=false;form.elements.description.disabled=true;form.elements.aspect.disabled=true;status.textContent=gif?L('Собираю GIF…','Creating GIF…'):circle?L('Создаю видео…','Generating video…'):L('Готовлю изображение…','Preparing image…');
        try{
            if((!circle||gif)&&!await isImageGenAvailable())throw new Error(L('Настрой подключение для картинок в настройках телефона.','Configure the image connection in phone settings.'));
            if(!active())return;
            const image=circle?await (gif?generateGifCircle:generateCircle)(description,key,useRef.checked?refs:[]):await generatePostImage({ak:'user',author:getUserName(),kind:'ig',imgDesc:description,aspect:form.elements.aspect.value},text=>{if(active())status.textContent=text;},key,{phoneApp,regeneratePrompt:true,descriptionOnly:true});
            if(!active())return;
            result={image,description,...(circle?{mediaKind:"circle"}:{})};const preview=shade.querySelector('[data-photo-preview]');preview.innerHTML=circle?circleHtml(image):'<img src="'+esc(image)+'" alt="'+esc(description)+'">';preview.hidden=false;attach.hidden=false;generate.textContent=L('Другой вариант','Another version');status.textContent=circle?L('Кружок готов','Video ready'):L('Фото готово. Нажми «Прикрепить», чтобы добавить его к сообщению.','Photo ready. Attach it to your message.');
        }catch(error){if(current())status.textContent=error.name==='ImageGenCancelled'||error.name==='AbortError'?L('Генерация остановлена.','Generation stopped.'):String(error.message||error);}
        finally{busy=false;useRef.disabled=false;if(shade.isConnected){generate.disabled=false;attach.disabled=false;cancel.hidden=true;form.elements.description.disabled=false;form.elements.aspect.disabled=false;if(request!==revision)status.textContent=L('Генерация остановлена.','Generation stopped.');}}
    };
    attach.onclick=()=>{if(!current()||busy||!result)return;if(api.save){closePhoneSheet(shade);void api.save(result);return;}setSmsAttachment(thread.key,result);closePhoneSheet(shade);api.attached();};
}
