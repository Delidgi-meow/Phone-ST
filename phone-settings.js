import { clearPhoneHistory } from './phone-cleanup.js';
import { clearPhoneCaches } from './state.js';
import { lang } from './i18n.js';
const L=(ru,en)=>lang()==='en'?en:ru;
const I=n=>'<i class="fa-solid '+n+'" aria-hidden="true"></i>';
let panel=null,settingsApi=null;
function mountDataTools(node){
    const host=node.querySelector('[data-settings-behavior] .gp-settings-group-body');if(!host||host.querySelector('.gp-phone-data-group'))return;
    const tools=document.createElement('div');tools.className='gp-phone-data-group';
    tools.innerHTML='<button type="button" class="gp-save-preset" data-phone-cache-clear>'+L('Обновить кэш телефона','Refresh phone cache')+'</button><button type="button" class="gp-save-preset gp-danger" data-phone-history-clear>'+L('Очистить историю телефона','Clear phone history')+'</button><small>'+L('СМС, ленты и сторис этого чата. Контакты, баланс, заметки, стикеры и текст РП сохранятся.','SMS, feeds and stories in this chat. Contacts, balance, notes, stickers and RP text are kept.')+'</small>';
    tools.querySelector('[data-phone-cache-clear]').onclick=()=>{clearPhoneCaches();settingsApi?.changed?.();};
    tools.querySelector('[data-phone-history-clear]').onclick=async event=>{if(!confirm(L('Очистить СМС, ленты, сторис и кэш телефона в этом чате? Текст РП, контакты, баланс, заметки и стикеры сохранятся.','Clear SMS, feeds, stories and phone cache in this chat? RP text, contacts, balance, notes and stickers will be kept.')))return;const button=event.currentTarget;button.disabled=true;try{await clearPhoneHistory();settingsApi?.home();}catch(error){button.disabled=false;alert(String(error.message||error));}};
    host.append(tools);
}

function storage(){
    let node=document.getElementById('gp-settings-storage');
    if(!node){node=document.createElement('div');node.id='gp-settings-storage';node.hidden=true;document.body.appendChild(node);}
    return node;
}
// Keep one set of bound controls alive between screens, including file pickers and drafts.
export function registerPhoneSettings(node){panel=node;mountDataTools(node);storage().appendChild(node);}
export function parkPhoneSettings(){
    if(!panel||panel.parentElement===storage())return;
    if(panel.contains(document.activeElement))document.activeElement.blur();
    storage().appendChild(panel);
}
export function renderPhoneSettings(screen,api){
    settingsApi=api;
    const mounted=screen.querySelector('.gp-phone-settings-mount');
    if(mounted){if(panel&&panel.parentElement!==mounted)mounted.appendChild(panel);return;}
    parkPhoneSettings();
    screen.innerHTML='<header class="gp-header"><button type="button" class="gp-iconbtn" id="gp-settings-back" aria-label="'+L('На главный экран','Home')+'">'+I('fa-chevron-left')+'</button><h2>'+L('Настройки','Settings')+'</h2><span class="gp-settings-header-space"></span></header>'+
        '<div class="gp-phone-settings"><div class="gp-phone-settings-links">'+
        [['appearance','fa-palette',L('Оформление телефона','Phone appearance'),L('Тема, иконки и главный экран','Theme, icons and home screen')],['lock','fa-lock',L('Экран блокировки','Lock screen'),L('Часы, дата и отдельные обои','Clock, date and wallpaper')],['chats','fa-comments',L('Оформление переписок','Chat appearance'),L('Общий стандарт обоев и пузырей','Default wallpaper and bubbles')]].map(([id,icon,title,subtitle])=>'<button type="button" data-settings-open="'+id+'"><i class="fa-solid '+icon+'" aria-hidden="true"></i><span><b>'+title+'</b><small>'+subtitle+'</small></span>'+I('fa-chevron-right')+'</button>').join('')+
        '</div><div class="gp-phone-settings-mount"></div></div>';
    screen.querySelector('#gp-settings-back').onclick=api.home;

    screen.querySelector('[data-settings-open="appearance"]').onclick=api.appearance;
    screen.querySelector('[data-settings-open="lock"]').onclick=api.lock;
    screen.querySelector('[data-settings-open="chats"]').onclick=api.chats;
    const values=document.createElement('button');values.type='button';values.innerHTML=I('fa-sliders')+'<span><b>'+L('Баланс и подписчики','Balance and followers')+'</b><small>'+L('Вручную или по сюжету: банк, Telegram, Instagram, Twitter и OnlyFans','Manual or story-based: bank, Telegram, Instagram, Twitter and OnlyFans')+'</small></span>'+I('fa-chevron-right');values.onclick=api.values;screen.querySelector('.gp-phone-settings-links').prepend(values);
    if(panel)screen.querySelector('.gp-phone-settings-mount').appendChild(panel);
}

