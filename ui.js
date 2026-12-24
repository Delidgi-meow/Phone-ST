import { phoneStatusMarkup, refreshPhoneStatus, bindPhoneBattery } from './phone-status.js';
import { retryStoryReactions, storyReactionPending } from './story-retry.js';
import { mountCssPalette } from './theme-css-colors.js';
import { bindSmsReactions, disposeSmsReactions, smsReactionChips, rememberSmsScroll, restoreSmsScroll } from './sms-reaction-ui.js';
import { bindPhoneViewport } from './phone-viewport.js';
import { stampPhoneText, phoneEventTime, phoneTimeTag } from './phone-clock.js';
import { smsQueue, enqueueSms, takeSmsQueue } from './sms-batch.js';
import { smsReactions, preserveSmsMedia, appleReaction } from './sms-reactions.js';
import { circleHtml, bindCircles, uploadPhoneMedia, phoneMediaHtml, isGifMedia, isVideoMedia } from './phone-media.js';
import { chatMediaKey } from './chat-media.js';
import { getRpNow, realToRpDate, phoneRecordElapsedMs } from './state.js';
import { cancelPhoneImageGenerations } from './social.js';
import { saveSticker } from './chat-media.js';
import { renderAppStore } from './app-store.js';
import { syncAppNotifications, markAppNotificationsRead } from './app-notifications.js';
import { isPhoneAppInstalled, phoneAppForThread } from './state.js';
import { phoneAppId } from './phone-apps.js';
import { getCalls, endPhoneCall } from './calls.js';
import { clearPhoneNotifications } from './phone-notifications.js';
import { parsePhoneJson, normalizePhoneSpaces, normalizePhoneTextNodes } from './phone-text.js';
import { renderPhoneSettings, parkPhoneSettings } from './phone-settings.js';
import { applyLockAppearance, clearLockAppearance, editLockAppearance } from './lock-appearance.js';
import { openPhoneContactEditor } from './contact-editor.js';
import { openGroupComposer } from './group-composer.js';
import { decorateThreadHeader } from './thread-profile.js';
import { openGroupMembers, confirmThreadDeletion } from './thread-management.js';
import { applyThreadAppearance, editThreadAppearance, clearThreadAppearance } from './thread-appearance.js';
import { openPhoneSheet, closePhoneSheet } from './phone-modal.js';
import { renderBankApp } from './bank-ui.js';
import { renderChannelList } from './channel-list.js';
import { renderShopHome, shopCategoryIcon } from './shop-home.js';
import { notificationHost, showIncomingCallNotice, phoneNotificationPosition, refreshPhoneNotificationPosition } from './phone-notifications.js';
import { applyAppSurface } from './app-surface.js';
import { bankIcon } from './bank-icons.js';
import { instagramHeader, instagramNav, instagramProfile, bindInstagramNavigation, renderInstagramInbox, renderInstagramThread, renderInstagramActivity } from './instagram-ui.js';
import { ensureIgThread, canonicalIgThreadId, igThreads, igPerson, igUnread, getInstagram } from './instagram-state.js';
import { sendIgDm, receiveIgStoryReactions } from './instagram.js';
import { openPhoneSharePicker } from './share-sheet.js';
import { shopImagePost } from './shop-image.js';
import { shopPayerButton, openShopPayerPicker } from './shop-payer.js';
import { bankEvent } from './bank-protocol.js';
import { chooseImageRepeat } from './phone-image-actions.js';
import { messageForward, messageForwardHtml, forwardMessageSnapshot } from './message-forward.js';
import { bindMessageForwarding } from './message-forward-ui.js';
import { openBirthdayBook } from './birthday-ui.js';
import { openUserValues } from './user-values-ui.js';
import { pollHtml, openChannelPoll, bindChannelPolls } from './channel-polls.js';
import { storyQuestionHtml, openStoryQuestions } from './story-questions.js';
import { createPostingTasks, checkPostingTasks, dismissPostingTask, postingTaskBusy, postingPlatformName } from './posting-tasks.js';
import { preparePhotoUpload, persistPhoto } from './photo-upload.js';
import { getSmsAttachment, setSmsAttachment, openSmsImageCreator, openSmsAttachments } from './sms-attachments.js';

import { sendMessageAsUser, saveSettingsDebounced, saveChatConditional, user_avatar } from '../../../../script.js';
import { saveBase64AsFile } from '../../../utils.js';
import {
    getSettings, getThreadList, getThread, markRead, addManualContact,
    randomNumber, getTotalUnread, fmtTime, getRpDateTime, keyOf, getHiddenMessageIndexes, resolveContactKey, contactOriginalName,
    addGroup, renameContact, banAccount,
    isSmsBlocked, blockSmsContact, unblockSmsContact, saveMeta, invalidateChatCache, getMeta, getPhoneMessageText, phoneActivityAllowed,
} from './state.js';
import { phoneMessageSources, replacePhoneMessageTag } from './message-sources.js';
import { roleplaySmsKey } from './roleplay-sms.js';
import { updatePhoneInjection } from './prompts.js';
import { getBank, fmtMoney, addTransaction, getBankReminders, bankBadgeCount, harvestBankTags } from './bank.js';
import { getShop, catById, getCategory, generateCategory, buyItem, findShopItem, getOrders, deleteOrder, advanceOrders, orderLeft, fmtEta, findOrder } from './shop.js';
import {
    getTweets, getIgPosts, postTweet, likeTweet, rtTweet, delTweet, addTweetReply, delTweetReply,
    postIg, likeIg, delIg, addIgComment, delIgComment,
    getOfPosts, postOf, likeOf, delOf, addOfComment, delOfComment, generateOfComments, getSocial,
    migrateOfWallet, ofIsText,
    generateTweetFeed, generateTweetComments, generateAuthorReply, generateReplyToComment, generateIgFeed, generateIgComments, regenerateIgComment,
    regenerateTweet, regenerateIgPost, refreshFeed,
    compressImage, setContactAvatar, getContactAvatar, avatarForAuthor, setUserAvatar, getUserAvatar,
    timeAgo, makeHandle, getUserName, generatePostImage as requestPostImage, cancelImageGen, isImageGenAvailable, resolveAuthorKey,
    handleFor, setContactHandle, setUserHandle, getUserHandle, describePostImage, generatePrivateSmsReply, generateGroupPhotoReplies, logSocialToChat, getSocialJournalEntries, logIgPost, logFeedDigest,
    settleSocialPost, maybeGenerateStoryEvent, resolveStoryEvent, generateAdvertisingOffers,
    getStories, activeStories, addStory, deleteStory, bumpStoryViews, toggleStoryLike, generateContactStories, generateStoryReactions,
    generateRepLabel, generateGroupChats,
    generateChannels, generateChannelPosts, generateChannelComments, generateMyChannelFeedback, generatePersonChannel,
    generateAnonFeed, generateAnonComments, resolveAnonAuthor, generateTinderDeck,
} from './social.js';
import { getSystemsView, deferEvent, declineEvent, selectStoryEvent, acceptAdOffer, declineAdOffer, attachActiveAd, getReputationStatus } from './social-events.js';
import { maybeScamSms } from './scam.js';
import {
    getChannels, allChannels, findChannel, findChanPost, createMyChannel, deleteMyChannel,
    addFoundChannels, addPersonChannel, toggleSubscribe, deleteChannel, addChannelPosts, publishToMyChannel,
    deleteChanPost, toggleComments, toggleReact, addReacts, addComments, addMyComment,
    deleteComment, bumpViews, addSubs, matchPostByText, markChannelRead, unreadChannels,
    setChannelAvatar, clearChannelAvatar,
    CHAN_REACTS,
    ANON_ID, ANON_NAME, anonEnabled, getAnonChannel, markAnonOpened, anonPostToUser, addAnonPosts,
    postAnonAsUser, anonRevealPrice, canAffordAnonReveal,
    chargeAnonReveal, setAnonAuthor, anonAuthorNeedsLookup,
} from './channels.js';
import { casinoStats, spinSlots, spinRoulette, canBet } from './casino.js';
import { renderPhoneBrowser, renderPhoneMaps } from './web-ui.js';
import { enhancePhoneHome, homeInteractionBusy, disposePhoneHome } from './home-layout.js';
import { renderPhoneBook, callBadge, stopPhoneCallTimer, startPhoneCall } from './calls.js';
import { getDiscord, findDServer, findDChannel, refreshDiscordServers, createOwnDServer, refreshDChannel, postToDChannel, deleteDServer, addDMember, delDMember, markDChannelRead } from './discord.js';
import { getTwitch, findStream, refreshStreams, tickStream, donateToStream, startMyStream, tickMyStream, endMyStream, getTwitchNick, setTwitchNick } from './twitch.js';
import { renderNotesApp } from './notes-ui.js';
import {
    tinderEnabled, getTinder, getTinderMe, saveTinderMe, setTinderMePhoto,
    addTinderProfiles, currentCard, findProfile, swipeTinder, undoSwipe,
    getMatches, matchBadge, markMatchOpened, setMatchIrl, deleteMatch, setProfileImage,
    matchByContactKey, isInAppMatch, giveNumberTo, ensureMatchContact,
} from './tinder.js';
import {
    getPlans, getBirthdays, addPlan, togglePlan, deletePlan, groupedPlans, plansBadgeCount,
    fmtPlanDate, rpToday, PLAN_WHO, monthGrid, monthOf, shiftMonth, plansByDate, daysBetween, harvestPlanTags,
} from './plans.js';
import { tr, trDom, watchPhoneTranslations, lang, DAYS_I18N, MONTHS_I18N } from './i18n.js';
import { logAct, logOk, logFail } from './debug-log.js';

// Все confirm/prompt модуля идут через перевод (шэдоуинг браузерных диалогов)
const confirm = (msg) => window.confirm(tr(msg));
const prompt = (msg, def) => window.prompt(tr(msg), def);

// ── Локальное UI-состояние (не персистится) ──
let currentScreen = 'home';     // + 'of' | 'ofnew' | 'ofview'
let currentThreadKey = null;
let currentTweetId = null;
let currentPostId = null;
let phoneViewOwner = null;
let lastUnlockedScreen = 'home';
let typingKey = null;           // тред, в котором «печатает…»
let sending = false;
let _smsDraftVoice = false;     // режим голосового: текст уйдёт как расшифровка

// Черновики полей ввода. Живут ВНЕ DOM, поэтому переживают и перерисовку
// (генерация картинки, публикация, новое сообщение), и закрытие телефона.
const draftsByChat = new WeakMap();
const renderedDrafts = new WeakMap();
function chatDrafts(){
    const owner=getMeta();
    if(!draftsByChat.has(owner))draftsByChat.set(owner,new Map());
    return draftsByChat.get(owner);
}
let _lastFocusKey = null;       // автофокус — только при смене экрана

async function generatePostImage(post, onStatus = null, cancelKey = null) {
    const owner = getMeta();
    const phoneApp = currentScreen==='thread'?phoneAppForThread(currentThreadKey):phoneAppId(currentScreen);
    const options = await chooseImageRepeat(post, cancelKey, document.getElementById('gp-screen'),
        currentScreen === 'thread' ? 'thread:' + currentThreadKey : currentScreen);
    if (getMeta() !== owner) { const error = new Error('Генерация отменена'); error.name = 'ImageGenCancelled'; throw error; }
    // The generator saves the result on this exact object in chat metadata.
    // Routing belongs to the request options; copying the post loses the image.
    return requestPostImage(post, onStatus, cancelKey, {...options, phoneApp});
}

// Ключ привязан к экрану и объекту: черновик треда Вадима не подставится Алисе
function draftScope() {
    return `${currentScreen}:${currentThreadKey || currentPostId || currentTweetId || ''}`;
}

function captureDrafts(root) {
    if (!root) return;
    // Navigation has already changed currentScreen/currentThreadKey. Save to
    // the owner and scope of the form that is still in the DOM.
    const previous=renderedDrafts.get(root);
    if(!previous)return;
    const {scope,drafts}=previous;
    root.querySelectorAll('textarea[id], input[id]').forEach(el => {
        if (/^gp-(?:web|map|call|book|dial|widget)-/.test(el.id)) return;
        if (el.type === 'file' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'color') return;
        drafts.set(`${scope}:${el.id}`, el.value);
    });
}

function restoreDrafts(root) {
    if (!root) return;
    const scope = draftScope(),drafts=chatDrafts();
    renderedDrafts.set(root,{scope,drafts});
    root.querySelectorAll('textarea[id], input[id]').forEach(el => {
        if (/^gp-(?:web|map)-/.test(el.id)) return;
        if (el.type === 'file' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'color') return;
        const saved = drafts.get(`${scope}:${el.id}`);
        // Только в пустое поле: не затираем значения, выставленные рендером
        if (saved !== undefined && saved !== '' && !el.value) {
            el.value=saved;
            if(scope.startsWith('thread:')&&el.id==='gp-input')el.dispatchEvent(new Event('input'));
        }
    });
}

// Поле очищено осознанно (отправка/публикация) — забыть черновик
export function clearDraft(id) {
    chatDrafts().delete(`${draftScope()}:${id}`);
}
let _mmsGenBusy = new Set();    // ММС в процессе генерации фото (по eventId)
let genBusy = false;            // идёт генерация ленты/комментов
let selectedStoryEventId = null;
let clockTimer = null;
let prevIncomingCounts = new Map(); // для детекта новых входящих (тосты)

function ic(name) { return `<i class="fa-solid ${name}"></i>`; }


function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ── Градиент аватарки по имени ──
const PALETTES = [
    ['#6a8dff', '#8f6aff'], ['#ff6a9e', '#ff8f6a'], ['#3ec9a7', '#4a90d9'],
    ['#c66bff', '#ff6b9d'], ['#ffb347', '#ff6a6a'], ['#4facfe', '#00f2fe'],
    ['#a18cd1', '#fbc2eb'], ['#f77062', '#fe5196'],
];
function avatarStyle(name) {
    let h = 0;
    const s = String(name || '?');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    const p = PALETTES[Math.abs(h) % PALETTES.length];
    return `background:linear-gradient(135deg, ${p[0]}, ${p[1]})`;
}
// Персональный цвет ника (групповые чаты): тот же хэш, что и у аватара
function senderColor(name) {
    let h = 0;
    const s = String(name || '?');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return PALETTES[Math.abs(h) % PALETTES.length][0];
}
function initialOf(name) {
    const t = String(name || '?').trim();
    return esc(t.charAt(0).toUpperCase() || '?');
}

// Аватар: фото если загружено, иначе градиент с инициалом
function avatarHtml(name, avatarUrl, cls = 'gp-avatar') {
    if (avatarUrl) {
        return `<div class="${cls} gp-avatar-img"><img src="${esc(avatarUrl)}" alt=""></div>`;
    }
    return `<div class="${cls}" style="${avatarStyle(name)}">${initialOf(name)}</div>`;
}

function brand(name) { return `<i class="fa-brands ${name}"></i>`; }

// ═══ FAB ═══

// FAB. Позиционирование через left/top (fabPos={left,top}) — как в Asta,
// которая надёжно показывается на айфоне. Драг реализован раздельными
// touch- и mouse-обработчиками (pointer events на мобильном ST капризничают).
// Ключевой фикс невидимости на iOS: на тачскринах у кнопки СПЛОШНАЯ заливка
// без backdrop-filter (blur-поверхность Safari часто рендерит прозрачной).
function createFab() {
    if (document.getElementById('gp-fab')) return;
    const fab = document.createElement('div');
    fab.id = 'gp-fab';
    fab.innerHTML = `${ic('fa-mobile-screen-button')}<span id="gp-fab-badge" class="gp-hidden"></span>`;
    document.body.appendChild(fab);

    // Позиция: сохранённая ВСЕГДА зажимается в текущий вьюпорт (позиция с широкого
    // монитора не должна уносить кнопку за экран телефона). Дефолт — правый край.
    const FAB_SZ = 48;
    const applyFabPos = () => {
        const st = getSettings();
        const vw = window.innerWidth, vh = window.innerHeight;
        let left, top;
        const p = st.fabPos;
        if (p && typeof p.left === 'number' && typeof p.top === 'number') {
            left = p.left; top = p.top;
        } else if (p && typeof p.right === 'number') {
            // Миграция старого формата {right,bottom} → {left,top}
            left = vw - FAB_SZ - p.right;
            top = vh - FAB_SZ - (p.bottom ?? 190);
        } else {
            left = vw - FAB_SZ - 16;
            top = Math.round(vh * 0.55);
        }
        left = Math.max(2, Math.min(left, vw - FAB_SZ - 2));
        top = Math.max(2, Math.min(top, vh - FAB_SZ - 2));
        fab.style.left = `${left}px`;
        fab.style.top = `${top}px`;
        fab.style.right = 'auto';
        fab.style.bottom = 'auto';
    };
    applyFabPos();
    window.addEventListener('resize', applyFabPos);
    window.addEventListener('orientationchange', () => setTimeout(applyFabPos, 200));

    const s = getSettings();
    if (!s.showFab || !s.isEnabled) fab.classList.add('gp-hidden');

    // ── Драг (по образцу Asta) ──
    const THR = 8;
    let down = false, moved = false, sx = 0, sy = 0, sl = 0, st = 0, rafId = null;
    const clientXY = (e) => {
        if (e.touches?.[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        if (e.changedTouches?.[0]) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
        return { x: e.clientX, y: e.clientY };
    };
    const beginDrag = (x, y) => {
        down = true; moved = false; sx = x; sy = y;
        const r = fab.getBoundingClientRect();
        sl = r.left; st = r.top;
        fab.style.left = `${sl}px`; fab.style.top = `${st}px`;
        fab.style.right = 'auto'; fab.style.bottom = 'auto';
    };
    const applyMove = (nx, ny) => {
        const cx = Math.max(2, Math.min(nx, window.innerWidth - fab.offsetWidth - 2));
        const cy = Math.max(2, Math.min(ny, window.innerHeight - fab.offsetHeight - 2));
        fab.style.left = `${cx}px`; fab.style.top = `${cy}px`;
    };
    const persist = () => {
        const r = fab.getBoundingClientRect();
        getSettings().fabPos = { left: Math.round(r.left), top: Math.round(r.top) };
        saveSettingsDebounced();
    };

    fab.addEventListener('touchstart', (e) => {
        const c = clientXY(e); beginDrag(c.x, c.y);
    }, { passive: true });
    fab.addEventListener('touchmove', (e) => {
        if (!down) return;
        const c = clientXY(e), dx = c.x - sx, dy = c.y - sy;
        if (Math.abs(dx) > THR || Math.abs(dy) > THR) moved = true;
        if (!moved) return;
        e.preventDefault();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => applyMove(sl + dx, st + dy));
    }, { passive: false });
    fab.addEventListener('touchend', (e) => {
        if (!down) return;
        down = false;
        if (!moved) { e.preventDefault(); togglePhone(); }
        else persist();
        rafId = null;
    }, { passive: false });

    fab.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        beginDrag(e.clientX, e.clientY);
    });
    document.addEventListener('mousemove', (e) => {
        if (!down) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) > THR || Math.abs(dy) > THR) moved = true;
        if (!moved) return;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => applyMove(sl + dx, st + dy));
    });
    document.addEventListener('mouseup', () => {
        if (!down) return;
        down = false;
        if (moved) persist();
        else togglePhone();
        rafId = null;
    });
}

// Кнопка «Телефон» в wand-меню (палочка у поля ввода) — гарантированный вход
// на мобильных: FAB может быть не виден (позиция/прозрачность/чужой CSS),
// а меню расширений есть всегда.
function createWandButton() {
    try {
        const menu = document.getElementById('extensionsMenu');
        if (!menu || document.getElementById('gp-wand-open')) return;
        const item = document.createElement('div');
        item.id = 'gp-wand-open';
        item.className = 'list-group-item flex-container flexGap5 interactable';
        item.tabIndex = 0;
        item.innerHTML = `<i class="fa-solid fa-mobile-screen-button"></i><span>Телефон</span>`;
        item.addEventListener('click', () => {
            openPhone();
        });
        menu.appendChild(item);
    } catch (e) {
        console.warn('[GlassPhone] wand button failed:', e);
    }
}

// Напоминания банка: тост о новых наступивших/просроченных обязательных платежах
// (один раз на платёж в RP-месяц, чтобы не спамить)
let _bankReminded = new Set();
export function notifyBankReminders() {
    if (!isPhoneAppInstalled('bank') || !getSettings().isEnabled) return;
    try {
        const ym = (getRpDateTime() ? `${getRpDateTime().year}-${getRpDateTime().month}` : new Date().toISOString().slice(0, 7));
        for (const r of getBankReminders()) {
            const key = r.kind + r.id + ':' + ym;
            if (_bankReminded.has(key)) continue;
            _bankReminded.add(key);
            toast(`${r.overdue ? 'Просрочен платёж' : 'Пора оплатить'}: ${r.name} — ${fmtMoney(r.amount)}`, r.kind === 'loan' ? 'fa-landmark' : 'fa-file-invoice-dollar');
        }
    } catch (e) { /* ignore */ }
}

export function updateFabBadge() {
    // Самовосстановление: если FAB пропал из DOM (чужой скрипт/перестройка) — пересоздаём
    if (!document.getElementById('gp-fab')) {
        try { createFab(); } catch (e) { /* ignore */ }
    }
    const n = getTotalUnread() + bankBadgeCount();
    const badge = document.getElementById('gp-fab-badge');
    if (badge) {
        if (n > 0) {
            badge.textContent = n > 9 ? '9+' : String(n);
            badge.classList.remove('gp-hidden');
        } else {
            badge.classList.add('gp-hidden');
        }
    }
    const fab = document.getElementById('gp-fab');
    if (fab) {
        const s = getSettings();
        fab.classList.toggle('gp-hidden', !s.showFab || !s.isEnabled);
        fab.classList.toggle('gp-fab-alert', n > 0);
        fab.classList.toggle('gp-fab-idle', n === 0);
    }
}

// ═══ Скрытие смс-переписки из ленты чата ═══
// Сообщения остаются в chat[] и в контексте модели — прячем только DOM (.mes по mesid).
// Вызывается на всех событиях рендера + из MutationObserver (index.js).
export function applyChatHiding() {
    try {
        const s = getSettings();
        const enabled = s.isEnabled && s.hideSmsInChat !== false;
        const hidden=new Set(enabled?getHiddenMessageIndexes():[]);
        for(const el of document.querySelectorAll('#chat .mes[mesid]')){
            el.classList.toggle('gp-sms-hidden',hidden.has(Number(el.getAttribute('mesid'))));
        }
    } catch (e) {
        console.warn('[GlassPhone] applyChatHiding failed:', e);
    }
}

// ═══ Каркас телефона ═══

function createPhone() {
    if (document.getElementById('gp-overlay')) return;
    const ov = document.createElement('div');
    ov.id = 'gp-overlay';
    ov.innerHTML = `
        <div id="gp-phone">
            <button type="button" class="gp-island" id="gp-close" title="Закрыть телефон" aria-label="Закрыть телефон"><span class="gp-island-close" aria-hidden="true">×</span></button>
            <div class="gp-statusbar">${phoneStatusMarkup(getSettings())}</div>
            <div id="gp-screen"></div>
            <div class="gp-homebar" title="Закрыть"></div>
        </div>`;
    document.body.appendChild(ov);
    bindPhoneViewport(ov);
    bindPhoneBattery(ov.querySelector('#gp-phone'),getSettings);
    refreshPhoneStatus(ov.querySelector('#gp-phone'),getSettings());
    watchPhoneTranslations(ov);
    ov.addEventListener('pointerdown', (e) => {
        if (e.target === ov) closePhone();
    });
    // Закрытие: крестик в статус-баре и «хоумбар» (на мобильном фуллскрине фона нет)
    ov.querySelector('#gp-close')?.addEventListener('click', closePhone);
    ov.querySelector('#gp-quiet-indicator')?.addEventListener('click', () => goto('settings'));
    ov.querySelector('.gp-homebar')?.addEventListener('click', closePhone);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isPhoneOpen()) closePhone();
    });
}

// ═══ Скины и кастомный CSS ═══
const SKINS = ['liquid', 'indigo', 'quiet', 'sunset', 'zephyr', 'neon', 'noir', 'fern', 'lcd', 'void', 'porcelain', 'minimal'];

// Варианты уведомлений. Разметка у всех одна — отличается только оформление,
// поэтому переключение не трогает ни один из ~40 вызовов toast().
const TOAST_STYLES = [
    { id: 'aurora', name: 'Аврора' },
    { id: 'ring', name: 'Кольцо-таймер' },
    { id: 'avatar', name: 'Аватар' },
    { id: 'bubble', name: 'Пузырь' },
    { id: 'plain', name: 'Чистый текст' },
    { id: 'timed', name: 'Со временем' },
    { id: 'editorial', name: 'Редакторский' },
];
const LEGACY_SKINS = { rose: 'sunset', emerald: 'fern', mono: 'lcd' };
const THEME_INFO = [
    { id: 'liquid', name: 'Жидкое стекло', note: 'Блики, глубина и воздух', colors: ['#a8d7ff', '#b3eedc', '#e9f4ff'] },
    { id: 'indigo', name: 'Индиго', note: 'Синее сияние', colors: ['#6a8dff', '#9a6aff', '#4aaaff'] },
    { id: 'quiet', name: 'Тихий', note: 'Графит и роза', colors: ['#e79bb4', '#c9738f', '#2a2927'] },
    { id: 'sunset', name: 'Закат', note: 'Тёплое стекло', colors: ['#ff8a5f', '#ff5a8c', '#a04a45'] },
    { id: 'zephyr', name: 'Зефир', note: 'Мягкий kawaii', colors: ['#ff9ec7', '#b79bff', '#8dcfff'] },
    { id: 'neon', name: 'Neon City', note: 'Cyberpunk', colors: ['#ff2d78', '#00e5ff', '#8d42ff'] },
    { id: 'noir', name: "Noir d'Or", note: 'Чёрное золото', colors: ['#f0d49a', '#d9ab5e', '#6f5732'] },
    { id: 'fern', name: 'Fern', note: 'Глубокий лес', colors: ['#a3e08a', '#5cbf8a', '#d5aa55'] },
    { id: 'lcd', name: 'LCD 3310', note: 'Пиксельное ретро', colors: ['#242e12', '#56642c', '#a7bd5e'] },
    { id: 'void', name: 'Void', note: 'True AMOLED', colors: ['#00ff9d', '#00d984', '#303030'] },
    { id: 'porcelain', name: 'Porcelain', note: 'Светлый день', colors: ['#5a92ff', '#3a7bfd', '#a9c2ff'] },
    { id: 'minimal', name: 'Минимал', note: 'Строгие грани', colors: ['#8e8e93', '#c7c7cc', '#3a3a3c'] },
];

function hexRgb(hex) {
    const m = String(hex || '').trim().match(/^#([0-9a-f]{6})$/i);
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

// Шрифты для кастомизации (только системные — без загрузок)
const THEME_FONTS = {
    '': '',
    'serif': 'Georgia, "Times New Roman", serif',
    'mono': '"Cascadia Mono", "JetBrains Mono", Consolas, "Courier New", monospace',
    'rounded': '"Comic Sans MS", "Segoe UI", cursive',
    'condensed': '"Arial Narrow", "Segoe UI", sans-serif',
};

function normalizedThemeCustom(value = getSettings().themeCustom) {
    const v = value && typeof value === 'object' ? value : {};
    const hex = (x) => /^#[0-9a-f]{6}$/i.test(x || '') ? x : null;
    return {
        accentA: hex(v.accentA),
        accentB: hex(v.accentB),
        bg: hex(v.bg),           // цвет фона телефона (null = фон темы)
        text: hex(v.text),       // цвет текста (null = цвет темы)
        iconA: hex(v.iconA),     // градиент иконок приложений (null = как в теме)
        iconB: hex(v.iconB),
        font: (v.font in THEME_FONTS) ? v.font : '',
        radius: Math.max(2, Math.min(30, Number(v.radius) || 18)),
        transparency: Math.max(3, Math.min(28, Number(v.transparency) || 10)),
        messageSize: v.messageSize==null?null:Math.max(11,Math.min(22,Number(v.messageSize)||14)),
        bubbleRadius: v.bubbleRadius==null?null:Math.max(0,Math.min(32,Number(v.bubbleRadius)||0)),
        wallpaperDarkness: Math.max(0,Math.min(90,Number(v.wallpaperDarkness)||0)),
        iconScale: Math.max(80, Math.min(115, Number(v.iconScale) || 100)),
    };
}

// Затемнить/осветлить hex на delta (-255..255) — для градиента из одного цвета фона
function shadeHex(hex, delta) {
    const m = String(hex || '').match(/^#([0-9a-f]{6})$/i);
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const cl = (x) => Math.max(0, Math.min(255, x + delta));
    return '#' + [cl((n >> 16) & 255), cl((n >> 8) & 255), cl(n & 255)]
        .map(x => x.toString(16).padStart(2, '0')).join('');
}

export function applySkin() {
    const ph = document.getElementById('gp-phone');
    if (ph) {
        [...ph.classList].filter(c => c.startsWith('gp-skin-')).forEach(c => ph.classList.remove(c));
        const savedSkin = getSettings().skin || 'indigo';
        const skin = LEGACY_SKINS[savedSkin] || (SKINS.includes(savedSkin) ? savedSkin : 'indigo');
        if (savedSkin !== skin) { getSettings().skin = skin; saveSettingsDebounced(); }
        if (skin !== 'indigo') ph.classList.add(`gp-skin-${skin}`);
        if (document.body) document.body.classList.remove(...[...document.body.classList].filter(c => c.startsWith('gp-theme-')));
        document.body?.classList.add(`gp-theme-${skin}`);

        const c = normalizedThemeCustom();
        const theme = THEME_INFO.find(x => x.id === skin) || THEME_INFO[0];
        const accentA = c.accentA || theme.colors[0];
        const accentB = c.accentB || theme.colors[1];
        ph.style.setProperty('--gp-accent-a', accentA);
        ph.style.setProperty('--gp-accent-b', accentB);
        ph.style.setProperty('--gp-accent-a-rgb', hexRgb(accentA));
        ph.style.setProperty('--gp-accent-b-rgb', hexRgb(accentB));
        ph.style.setProperty('--gp-theme-card-radius', `${c.radius}px`);
        ph.style.setProperty('--gp-theme-icon-radius', `${Math.max(3, Math.round(c.radius * .95))}px`);
        ph.style.setProperty('--gp-theme-icon-scale', String(c.iconScale / 100));
        const alpha = c.transparency / 100;
        const light = skin === 'zephyr' || skin === 'porcelain';
        const lcd = skin === 'lcd';
        ph.style.setProperty('--gp-home-sheet-bg', skin==='liquid'&&!c.bg?'rgba(23,33,45,.76)':'color-mix(in srgb, '+(c.bg || (lcd ? '#c5d19c' : light ? '#f4f1f7' : '#26232a'))+' 93%, '+accentA+' 7%)');
        ph.style.setProperty('--gp-glass', lcd
            ? `rgba(255,255,230,${Math.min(.45, alpha + .12)})`
            : light ? `rgba(255,255,255,${Math.min(.9, alpha + .5)})` : `rgba(255,255,255,${alpha})`);
        ph.style.setProperty('--gp-glass-strong', lcd
            ? `rgba(255,255,230,${Math.min(.55, alpha + .22)})`
            : light ? `rgba(255,255,255,${Math.min(.96, alpha + .68)})` : `rgba(255,255,255,${Math.min(.4, alpha + .06)})`);

        // ── Глубокая кастомизация: фон / цвет текста / шрифт ──
        // Фон: свой цвет ПЕРЕКРЫВАЕТ фон темы (мягкий градиент из одного цвета)
        if (c.bg) {
            ph.style.background = `linear-gradient(165deg, ${shadeHex(c.bg, 22)}, ${c.bg} 45%, ${shadeHex(c.bg, -26)})`;
        } else {
            ph.style.background = '';
        }
        // Цвет текста: основной + приглушённый (55% прозрачности того же цвета)
        if (c.text) {
            ph.style.setProperty('--gp-text', c.text);
            ph.style.setProperty('--gp-text-dim', `rgba(${hexRgb(c.text)}, 0.55)`);
            ph.style.color = c.text;
        } else {
            ph.style.removeProperty('--gp-text');
            ph.style.removeProperty('--gp-text-dim');
            ph.style.color = '';
        }
        // Шрифт всего телефона
        ph.style.fontFamily = THEME_FONTS[c.font] || (skin==='liquid'?'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif':'');
        // Маркер-классы кастомизации: темы хардкодят цвета пузырей/кнопок в своих
        // классах — эти классы дают !important-оверрайды через переменные,
        // чтобы выбранный акцент/цвет текста РЕАЛЬНО перекрашивал интерфейс
        ph.classList.toggle('gp-custom-accent', !!(c.accentA || c.accentB));
        ph.classList.toggle('gp-custom-text', !!c.text);
        // Свои цвета иконок приложений (перекрывают тему)
        if (c.iconA || c.iconB) {
            ph.style.setProperty('--gp-icon-a', c.iconA || c.iconB);
            ph.style.setProperty('--gp-icon-b', c.iconB || c.iconA);
            ph.classList.add('gp-custom-icons');
        } else {
            ph.style.removeProperty('--gp-icon-a');
            ph.style.removeProperty('--gp-icon-b');
            ph.classList.remove('gp-custom-icons');
        }
    }
    // Кастомный CSS юзера
    let styleEl = document.getElementById('gp-custom-css');
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'gp-custom-css';
        document.head.appendChild(styleEl);
    }
    styleEl.textContent = getSettings().customCss || '';
    const custom=normalizedThemeCustom();
    if(custom.messageSize!==null)styleEl.textContent+='\n#gp-phone#gp-phone .gp-bubble{font-size:'+custom.messageSize+'px!important}';
    if(custom.bubbleRadius!==null)styleEl.textContent+='\n#gp-phone#gp-phone .gp-bubble{border-radius:'+custom.bubbleRadius+'px!important}';
    ph?.style.setProperty('--gp-wallpaper-darkness',String(custom.wallpaperDarkness/100));
    applyWallpaper();
    const screen=document.getElementById('gp-screen');
    if(screen&&isPhoneOpen())applyAppSurface(screen,currentScreen);
}

// ═══ Обои телефона ═══
// Картинка-обои кладётся отдельным слоем ПОД экраном (не через background
// самого #gp-phone, чтобы не конфликтовать со скинами). Класс gp-has-wall
// приглушает стеклянные градиенты, чтобы фото было видно.
export function applyWallpaper() {
    const ph = document.getElementById('gp-phone');
    if (!ph) return;
    const url = getSettings().wallpaper || '';
    let layer = ph.querySelector('.gp-wallpaper');
    if (url) {
        if (!layer) {
            layer = document.createElement('div');
            layer.className = 'gp-wallpaper';
            ph.insertBefore(layer, ph.firstChild);
        }
        const cssUrl = url.replace(/'/g, "\\'");
        layer.style.backgroundImage = `url('${cssUrl}')`;
        layer.classList.toggle('gp-wall-blur', !!getSettings().wallpaperBlur);
        ph.classList.add('gp-has-wall');
    } else {
        if (layer) layer.remove();
        ph.classList.remove('gp-has-wall');
    }
}

export function isPhoneOpen() {
    return document.getElementById('gp-overlay')?.classList.contains('gp-open') || false;
}

// Закрытие прячет телефон, а не завершает приложение. Возврат из блокировки
// сохраняет текущие IDs переписки/поста; экран другого RP-чата не переносим.
function syncPhoneViewOwner() {
    const owner = getMeta();
    if (phoneViewOwner === owner) return;
    phoneViewOwner = owner;
    currentScreen = 'home';
    lastUnlockedScreen = 'home';
    currentThreadKey = null;
    currentTweetId = null;
    currentPostId = null;
    currentIgDmThread = '';
    _lastFocusKey = null;
}

export function openPhone(threadKey = null) {
    syncPhoneViewOwner();
    createPhone();
    applySkin();
    const ov = document.getElementById('gp-overlay');
    ov.classList.add('gp-open');
    // Стадии заказов двигает время ролевой: пока телефон был закрыт, курьер мог
    // выехать. Догоняем при открытии, иначе заказ висел бы «в сборке».
    notifyDeliveries();
    if (String(threadKey || '').startsWith('call:')) {
        currentScreen = 'phone';
    } else if (threadKey) {
        // Пришли по тосту в конкретный тред — экран блокировки только мешает
        currentScreen = 'thread';
        currentThreadKey = threadKey;
    } else if (getSettings().lockScreen !== false) {
        if (currentScreen !== 'lock') lastUnlockedScreen = currentScreen;
        currentScreen = 'lock';
    } else if (currentScreen === 'lock') {
        currentScreen = lastUnlockedScreen;
    }
    render();
    tickClock();
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(tickClock, 20000);

    // Страховка от «белой полосы»: если корпус телефона схлопнулся
    // (старый Safari без inset/dvh, контейнер-квирки ST 1.18) —
    // принудительно растягиваем инлайн-стилями на весь экран.
    setTimeout(() => {
        try {
            const ph = document.getElementById('gp-phone');
            if (!ph) return;
            const r = ph.getBoundingClientRect();
            if (r.height < 200 || r.width < 200) {
                console.warn(`[GlassPhone] Phone collapsed (${Math.round(r.width)}x${Math.round(r.height)}) — forcing fullscreen fallback`);
                Object.assign(ov.style, {
                    position: 'fixed', top: '0', left: '0',
                    width: '100vw', height: '100vh', display: 'flex',
                });
                Object.assign(ph.style, {
                    width: '100vw', height: '100vh', maxHeight: 'none', borderRadius: '0',
                });
            }
        } catch (e) { /* ignore */ }
    }, 80);
}

export function closePhone() {
    if (currentScreen !== 'lock') lastUnlockedScreen = currentScreen;
    parkPhoneSettings();
    document.getElementById('gp-screen')?.querySelectorAll('.gp-phone-sheet-shade').forEach(closePhoneSheet);
    clearThreadAppearance();
    clearLockAppearance();
    disposePhoneHome(document.getElementById('gp-screen'));
    stopPhoneCallTimer();
    flushCasinoSession(); // если закрыли телефон прямо из казино — итог всё равно уходит в журнал
    flushOrderToast();    // и про срок доставки собранной корзины скажем сразу
    // Недописанный текст переживает закрытие телефона
    try { captureDrafts(document.getElementById('gp-screen')); } catch (e) { /* ignore */ }
    const ov = document.getElementById('gp-overlay');
    if (ov) ov.classList.remove('gp-open');
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
}

function togglePhone() {
    if (isPhoneOpen()) closePhone();
    else openPhone();
}

function tickClock() {
    refreshPhoneStatus(document.getElementById('gp-phone'),getSettings());
    const rpDt = getRpDateTime();
    const el = document.getElementById('gp-clock');
    if (el) {
        // RP-время если есть, иначе реальное
        const h = rpDt?.hours ?? new Date().getHours();
        const m = rpDt?.minutes ?? new Date().getMinutes();
        el.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
    const homeClock = document.querySelector('#gp-screen .gp-home-clock');
    document.querySelectorAll('#gp-screen .gp-lock-clock').forEach(clock=>{clock.textContent=String(rpDt?.hours??new Date().getHours()).padStart(2,'0')+':'+String(rpDt?.minutes??new Date().getMinutes()).padStart(2,'0');});
    if (homeClock) { const h = rpDt?.hours ?? new Date().getHours(); const m = rpDt?.minutes ?? new Date().getMinutes(); homeClock.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
    const rp = document.getElementById('gp-rpdate');
    if (rp) {
        rp.textContent = rpDt?.label || '';
    }
}

// ═══ Рендер экранов ═══

// Приложения со своим оформлением (дискорд, твич, сторис, экран блокировки)
// рисуют фон сами и должны доходить до краёв корпуса — общие поля экрана им
// только мешают.
const BLEED_SCREENS = new Set(['appstore','discord', 'dchannel', 'twitch', 'stream', 'mystream', 'igstory', 'ig', 'igview', 'ignew', 'ignewstory', 'igdms', 'igdm', 'igactivity', 'lock', 'browser', 'maps', 'phone', 'contacts', 'thread', 'bank', 'banktx', 'bankloan', 'bankmortgage', 'bankrec', 'chans', 'chan', 'chanpost', 'notes', 'shop', 'shopcat']);

let refreshFrame=0, refreshAfterInput=false;
export function requestPhoneRefresh(){
    if(refreshFrame)return;
    refreshFrame=requestAnimationFrame(()=>{
        refreshFrame=0;
        const screen=document.getElementById('gp-screen'),field=document.activeElement;
        if(screen?.contains(field)&&field.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]),textarea,[contenteditable=true]')){
            if(!refreshAfterInput){refreshAfterInput=true;field.addEventListener('blur',()=>{if(refreshAfterInput){refreshAfterInput=false;requestPhoneRefresh();}},{once:true});}
            return;
        }
        render();
    });
}
export function render() {
    if(refreshFrame){cancelAnimationFrame(refreshFrame);refreshFrame=0;}
    refreshAfterInput=false;
    const screen = document.getElementById('gp-screen');
    if (!screen || !isPhoneOpen()) return;
    syncPhoneViewOwner();
    const appNotices=appLockNotifications();
    const app = currentScreen === 'thread' ? phoneAppForThread(currentThreadKey) : phoneAppId(currentScreen);
    if (!isPhoneAppInstalled(app)) currentScreen = 'appstore';
    document.getElementById('gp-phone')?.classList.toggle('gp-home-active',currentScreen==='home');
    const quietIndicator = document.getElementById('gp-quiet-indicator');
    if (quietIndicator) quietIndicator.hidden = !getSettings().quietMode;
    screen.dataset.phoneView=currentScreen;
    const modal=screen.querySelector('.gp-phone-sheet-shade');
    if(modal&&modal.ownerRoot===getMeta()&&modal.dataset.phoneView===(currentScreen==='thread'?'thread:'+currentThreadKey:currentScreen))return;
    if(modal)closePhoneSheet(modal);
    if (currentScreen === 'home' && homeInteractionBusy()) return;
    if (currentScreen !== 'home') disposePhoneHome(screen);
    if(currentScreen!=='thread'){clearThreadAppearance();disposeSmsReactions(screen);}
    if(currentScreen!=='lock')clearLockAppearance();
    if(currentScreen!=='settings')parkPhoneSettings();
    if (!['phone', 'contacts'].includes(currentScreen)) stopPhoneCallTimer();
    bindStopGen(screen);
    bindZoom(screen);
    screen.classList.toggle('gp-screen-bleed', BLEED_SCREENS.has(currentScreen));
    // «Оформление» — экран настроек: ему нечего показывать из ролевой, а
    // перерисовка приходит на каждое сообщение и сбивает прокрутку каруселей
    // и ползунков. Свои изменения он рисует сам, вызывая renderAppearance.
    if (currentScreen === 'appearance' && screen.querySelector('.gp-appearance-scroll')) return;
    captureDrafts(screen);
    if (currentScreen === 'appstore') renderAppStore(screen,{home:()=>goto('home'),open:goto,changed:(id,installed)=>{
        if (!installed && id === 'phone') { for (const call of getCalls().history) if (['ringing','active','connecting'].includes(call.status)) endPhoneCall(call.id); stopPhoneCallTimer(); }
        cancelPhoneImageGenerations(); clearPhoneNotifications(); resetIncomingCounters(); updatePhoneInjection(); updateFabBadge();
    }});
    else if (currentScreen === 'lock') renderLock(screen);
    else if (currentScreen === 'thread' && currentThreadKey) renderThread(screen);
    else if (currentScreen === 'add') renderAdd(screen);
    else if (currentScreen === 'list') renderList(screen);
    else if (currentScreen === 'tw') renderTw(screen);
    else if (currentScreen === 'twthread' && currentTweetId) renderTwThread(screen);
    else if (currentScreen === 'ig') renderIg(screen);
    else if (currentScreen === 'igdms') renderInstagramInbox(screen,instagramApi());
    else if (currentScreen === 'igdm') {currentIgDmThread=canonicalIgThreadId(currentIgDmThread);renderInstagramThread(screen,currentIgDmThread,instagramApi());}
    else if (currentScreen === 'igactivity') renderInstagramActivity(screen,instagramApi());
    else if (currentScreen === 'igview' && currentPostId) renderIgView(screen);
    else if (currentScreen === 'ignew') renderIgNew(screen);
    else if (currentScreen === 'ignewstory') renderIgNewStory(screen);
    else if (currentScreen === 'igstory') renderIgStory(screen);
    else if (currentScreen === 'socialhub') renderSocialHub(screen);
    else if (currentScreen === 'storyevent') renderStoryEvent(screen);
    else if (currentScreen === 'storyresult') renderStoryResult(screen);
    else if (currentScreen === 'socialjournal') renderSocialJournal(screen);
    else if (currentScreen === 'of') renderOf(screen);
    else if (currentScreen === 'ofview' && currentPostId) renderOfView(screen);
    else if (currentScreen === 'ofnew') renderOfNew(screen);
    else if (['bank','banktx','bankloan','bankmortgage','bankrec'].includes(currentScreen)) renderBankApp(screen,{view:currentScreen,navigate:goto,render,toast,updateInjection:updatePhoneInjection});
    else if (currentScreen === 'shop') renderShop(screen);
    else if (currentScreen === 'shopcat') renderShopCat(screen);
    else if (currentScreen === 'shoporders') renderShopOrders(screen);
    else if (currentScreen === 'casino') renderCasino(screen);
    else if (currentScreen === 'browser') renderPhoneBrowser(screen, phoneWebApi());
    else if (currentScreen === 'maps') renderPhoneMaps(screen, phoneWebApi());
    else if (currentScreen === 'phone') renderPhoneBook(screen, phoneBookApi());
    else if (currentScreen === 'contacts') renderPhoneBook(screen, phoneBookApi(), true);
    else if (currentScreen === 'chans') renderChannels(screen);
    else if (currentScreen === 'chan') renderChannel(screen);
    else if (currentScreen === 'chanpost') renderChanPost(screen);
    else if (currentScreen === 'anonnew') renderAnonNew(screen);
    else if (currentScreen === 'tinder') renderTinder(screen);
    else if (currentScreen === 'tinprofile') renderTinProfile(screen);
    else if (currentScreen === 'tinmatches') renderTinMatches(screen);
    else if (currentScreen === 'tinme') renderTinMe(screen);
    else if (currentScreen === 'discord') renderDiscord(screen);
    else if (currentScreen === 'dchannel') renderDChannel(screen);
    else if (currentScreen === 'twitch') renderTwitch(screen);
    else if (currentScreen === 'stream') renderStream(screen);
    else if (currentScreen === 'mystream') renderMyStream(screen);
    else if (currentScreen === 'notes') renderNotes(screen);
    else if (currentScreen === 'calendar') renderPlans(screen);
    else if (currentScreen === 'settings') renderPhoneSettings(screen,{changed:()=>{updatePhoneInjection();render();},home:()=>goto('home'),appstore:()=>goto('appstore'),appearance:()=>goto('appearance'),lock:()=>editLockAppearance(screen,{render,toast}),values:()=>openUserValues(screen,{render,toast,changed:updatePhoneInjection}),chats:()=>editThreadAppearance(screen,null,{render,toast},{scope:'all'})});
    else if (currentScreen === 'appearance') renderAppearance(screen);
    else renderHome(screen);
    // Возвращаем набранный текст: перерисовка (генерация картинки, публикация,
    // новое сообщение) больше не стирает то, что юзер печатает
    if (currentScreen==='bank') {
        const header=screen.querySelector('.gp-wallet-header');
        if(header&&!header.querySelector('[data-user-values]')) {
            const button=document.createElement('button');button.type='button';button.className='gp-iconbtn';button.dataset.userValues='';button.title=lang()==='en'?'Edit balance':'Изменить баланс';button.setAttribute('aria-label',button.title);button.innerHTML=ic('fa-sliders');
            button.onclick=()=>openUserValues(screen,{render,toast,changed:updatePhoneInjection},{balanceOnly:true});header.appendChild(button);
        }
    }
    if (['chan','chanpost'].includes(currentScreen)) {
        const channel=findChannel(_chanId),api={render,toast,changed:updatePhoneInjection};
        if(channel?.mine){
            bindChannelPolls(screen,channel,api);
            const header=screen.querySelector('.gp-header');
            if(header&&!header.querySelector('[data-create-poll]')){const button=document.createElement('button');button.type='button';button.className='gp-iconbtn';button.dataset.createPoll='';button.title='Создать опрос';button.setAttribute('aria-label',button.title);button.innerHTML=ic('fa-square-poll-vertical');button.onclick=()=>openChannelPoll(screen,channel,api);header.appendChild(button);}
        }
    }
    if(currentScreen==='ignewstory') {
        const field=document.createElement('label');field.className='gp-field';field.innerHTML='<span>Анонимные вопросы · пусто — выключены</span><input id="gp-st-question-prompt" type="text" maxlength="200" placeholder="Например: Спроси меня о чём-нибудь">';screen.querySelector('#gp-st-publish')?.before(field);
    }
    if(currentScreen==='igstory') {
        const story=allStoriesOrdered()[_storyIdx];
        if(story){const holder=document.createElement('div');holder.className='gp-story-question-holder';holder.innerHTML=storyQuestionHtml(story,story.ak==='user');screen.querySelector('.gp-insta-story-footer')?.prepend(holder);holder.querySelector('[data-story-questions]')?.addEventListener('click',e=>{e.stopPropagation();openStoryQuestions(screen,story,{render,toast,changed:updatePhoneInjection});});}
    }
    screen.querySelectorAll('video').forEach(video=>video.addEventListener('click',event=>event.stopPropagation()));
    if(screen.querySelector('.gp-igst-media.gp-video'))screen.querySelector('.gp-igst-viewer')?.classList.add('gp-has-video');
    restoreDrafts(screen);
    applyAppSurface(screen,currentScreen);
    tickClock();
    acknowledgeVisibleAppNotifications(appNotices);
    // Перевод отрендеренного экрана (en) / восстановление оригиналов (ru)
    try { trDom(screen); } catch (e) { /* ignore */ }
    normalizePhoneTextNodes(document.getElementById('gp-phone'));
}

const SHOP_SCREENS = new Set(['shop', 'shopcat', 'shoporders']);

let appearanceReturn='home';
function goto(screenName) {
    if(screenName==='appearance'&&currentScreen!=='appearance')appearanceReturn=currentScreen==='settings'?'settings':'home';
    // Ушла из магазина — значит корзина собрана, пора сказать про доставку
    if (SHOP_SCREENS.has(currentScreen) && !SHOP_SCREENS.has(screenName)) flushOrderToast();
    currentScreen = screenName;
    render();
}

// Сохранение позиции скролла ленты при перерисовке (innerHTML сбрасывает scrollTop,
// из-за этого клик по «Нарисовать»/лайку дёргал экран наверх)
function setHtmlKeepScroll(screen, selector, html) {
    const prev = screen.querySelector(selector)?.scrollTop ?? null;
    screen.innerHTML = html;
    if (prev !== null) {
        const el = screen.querySelector(selector);
        if (el) el.scrollTop = prev;
    }
}

function compactNum(value) {
    const n = Number(value) || 0;
    if (n >= 1000000) return `${(n / 1000000).toFixed(n >= 10000000 ? 0 : 1)}м`;
    if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}к`;
    return String(n);
}

function performanceHtml(post) {
    const p = post?.performance;
    if (!p?.settled) return '';
    const delta = Number(p.followerDelta) || 0;
    return `<div class="gp-social-result">
        <div class="gp-social-result-head"><b>${esc(p.label)}</b><span>${ic('fa-eye')} ${compactNum(p.reach)} · <span class="${delta < 0 ? 'gp-social-down' : 'gp-social-up'}">${delta >= 0 ? '+' : ''}${delta}</span> ${ic('fa-user-plus')}</span></div>
        <div class="gp-sentiment" title="Позитивные ${p.positive}% · нейтральные ${p.neutral}% · негативные ${p.negative}%"><i class="gp-sent-pos" style="width:${p.positive}%"></i><i class="gp-sent-neu" style="width:${p.neutral}%"></i><i class="gp-sent-neg" style="width:${p.negative}%"></i></div>
        <div class="gp-sentiment-labels"><span>${p.positive}% позитив</span><span>${p.neutral}% нейтр.</span><span>${p.negative}% негатив</span></div>
    </div>`;
}


// Репутация: живые статусы генерятся моделью, кэш по тиру (перегенерация
// только когда репутация перешла в другой тир)
const _repBusy = new Set();
function ensureRepLabels(s) {
    for (const platform of ['twitter', 'instagram']) {
        const p = s.socialProfiles?.[platform];
        if (!p) continue;
        // Ключ кэша: тир + язык интерфейса (сменила язык → статус перегенерится)
        const tierKey = `${getReputationStatus(p.reputation)}|${lang()}`;
        if (p.repLabel && p.repTier === tierKey) continue;
        if (_repBusy.has(platform)) continue;
        _repBusy.add(platform);
        generateRepLabel(platform, p.reputation, p.followers, getReputationStatus(p.reputation)).then(label => {
            if (label) {
                p.repLabel = label;
                p.repTier = tierKey;
                saveMeta();
                if (isPhoneOpen() && currentScreen === 'socialhub') render();
            }
        }).catch(() => {}).finally(() => _repBusy.delete(platform));
    }
}
function repLabelOf(s, platform) {
    const p = s.socialProfiles?.[platform];
    if (!p) return '';
    const tierKey = `${getReputationStatus(p.reputation)}|${lang()}`;
    return (p.repTier === tierKey && p.repLabel) || getReputationStatus(p.reputation);
}

function socialImpactToast(platform, post, addedComments = 0, addedFeed = 0) {
    const p = post?.performance;
    if (!p) return;
    const contacts = (platform === 'twitter' ? post.replies : post.comments || [])
        .filter(r => typeof r.ak === 'string' && r.ak.startsWith('contact:'));
    const names = [...new Set(contacts.map(r => r.author).filter(Boolean))].slice(0, 2);
    const delta = Number(p.followerDelta) || 0;
    const reaction = names.length ? `${names.join(' и ')} отреагировали` : `${addedComments} новых реакций`;
    const feed = addedFeed > 0 ? ` · лента +${addedFeed}` : '';
    toast(`${p.label}: ${reaction} · охват ${compactNum(p.reach)} · ${delta >= 0 ? '+' : ''}${delta} подписчиков${feed}`,
        platform === 'twitter' ? 'fa-x-twitter' : 'fa-instagram');
}

// Соц-системы включены? Выключенные оставляют соцсети как есть, но без
// охватов, подписчиков, репутации, рекламы и сюжетных поворотов.
function systemsOn() { return getSettings().socialSystems !== false; }

function refreshPostingTaskProgress() {
    const owner=getMeta();
    checkPostingTasks().then(count=>{if(getMeta()!==owner||!count)return;toast('Прогресс заданий обновлён','fa-check');if(currentScreen==='socialhub')render();}).catch(error=>console.warn('[Phone] posting task check:',error));
}

async function finalizeSocialPost(platform, post, { addedComments = 0, addedFeed = 0 } = {}) {
    if (!post || post.ak !== 'user' || post.performance?.settled) return null;
    if (!systemsOn()) return null;
    const perf = settleSocialPost(platform, post);
    refreshPostingTaskProgress();
    updatePhoneInjection();
    if (perf) {
        socialImpactToast(platform, post, addedComments, addedFeed);
        const event = await maybeGenerateStoryEvent(platform, post);
        if (event) {
            updatePhoneInjection();
            toast('Новый сюжетный поворот', 'gp-event-sparkles');
            // Не прячем созданный ивент за отдельной иконкой: сразу показываем
            // три варианта ответа и поле собственного действия.
            goto('storyevent');
        }
    }
    return perf;
}

function bindSocialSystemLinks(root) {
    root.querySelectorAll('[data-open-social]').forEach(b => b.addEventListener('click', () => goto('socialhub')));
    root.querySelectorAll('[data-open-story]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); goto('storyevent'); }));
}

function findStoryEvent(id) {
    const systems = getSystemsView();
    if (systems.storyEvents.active?.id === id) return systems.storyEvents.active;
    return (systems.storyEvents.recent || []).find(e => e.id === id) || null;
}

function openStoryResult(id) {
    selectedStoryEventId = id;
    goto('storyresult');
}

function renderSocialHub(screen) {
    currentScreen = 'socialhub';
    // Системы выключены — экран сводится к одному переключателю. Данные при
    // этом никуда не деваются: включишь обратно и увидишь прежние цифры.
    if (!systemsOn()) {
        screen.innerHTML = `<div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app">Ивенты</div>
            <span style="width:32px"></span>
        </div>
        <div class="gp-feed gp-social-hub gp-events-hub">
            <div class="gp-empty">
                <div class="gp-empty-icon">${ic('gp-event-sparkles')}</div>
                <div class="gp-empty-text">Подписчики, охваты, репутация, реклама и сюжетные повороты выключены. Посты и комментарии работают как обычно.</div>
            </div>
            <button class="gp-save-preset" id="gp-systems-on" type="button">${ic('fa-power-off')} Включить</button>
        </div>`;
        screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
        screen.querySelector('#gp-systems-on')?.addEventListener('click', () => {
            getSettings().socialSystems = true;
            saveSettingsDebounced();
            updatePhoneInjection();
            toast('Системы включены', 'gp-event-sparkles');
            render();
        });
        return;
    }
    // Самовосстановление незавершённых рекламных интеграций. Это покрывает
    // сохранения, где пост уже получил реакции/результат, но активное предложение
    // осталось в состоянии published и деньги не были начислены.
    for (const post of getTweets()) {
        if (post.ak === 'user' && post.advertisement && post.performance?.settled) settleSocialPost('twitter', post);
    }
    for (const post of getIgPosts()) {
        if (post.ak === 'user' && post.advertisement && post.performance?.settled) settleSocialPost('instagram', post);
    }
    const s = getSystemsView();
    const tasks = s.postingTasks.active || [];
    ensureRepLabels(s); // живые статусы репутации (кэш по тиру)
    const event = s.storyEvents.active;
    const ads = s.advertising || { offers: [], active: null, history: [] };
    const recentEvents = s.storyEvents.recent || [];
    screen.innerHTML = `<div class="gp-header gp-thread-header">
        <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button><div class="gp-title gp-title-app">Ивенты</div>
        <button class="gp-iconbtn" id="gp-open-journal" title="Журнал памяти">${ic('fa-book-open')}</button>
        <button class="gp-iconbtn" id="gp-systems-off" title="Выключить системы">${ic('fa-power-off')}</button>
        ${event ? `<button class="gp-iconbtn gp-event-pulse" data-open-story title="Сюжетный поворот">${ic('gp-event-sparkles')}</button>` : ''}
    </div><div class="gp-feed gp-social-hub gp-events-hub">
        <div class="gp-events-intro"><span>ТВОЯ ИСТОРИЯ</span><h2>Что будет дальше?</h2><p>Аудитория, новые возможности и повороты сюжета.</p></div>
        <div class="gp-profile-grid">
            <div class="gp-profile-card"><div>${brand('fa-x-twitter')} Twitter</div><b>${compactNum(s.socialProfiles.twitter.followers)}</b><span>подписчиков · ${esc(repLabelOf(s, 'twitter'))}</span></div>
            <div class="gp-profile-card"><div>${brand('fa-instagram')} Instagram</div><b>${compactNum(s.socialProfiles.instagram.followers)}</b><span>подписчиков · ${esc(repLabelOf(s, 'instagram'))}</span></div>
        </div>
        <section class="gp-social-section gp-ad-section"><h3>Реклама</h3>
            ${ads.active
                ? `<div class="gp-ad-active"><b>${esc(ads.active.brand)} · ${ads.active.platform === 'twitter' ? 'Twitter' : 'Instagram'}</b><span>${esc(ads.active.product)}</span><small>${ads.active.state === 'published' ? `Публикация размещена · ожидается подсчёт реакции и выплата ${fmtMoney(ads.active.payment)}` : `Следующая публикация в этой соцсети станет рекламной · ${fmtMoney(ads.active.payment)}`}</small></div>`
                : `${(ads.offers || []).length
                    ? (ads.offers || []).map(a => `<div class="gp-ad-card gp-ad-${esc(a.risk)}"><div><b>${esc(a.title)}</b><span>${esc(a.product)}</span><small>${esc(a.brief)} · ${fmtMoney(a.payment)}</small></div><div class="gp-ad-actions"><button class="gp-ad-accept" data-ad-accept="${esc(a.id)}">${ic('fa-check')} Взять</button><button class="gp-ad-decline" data-ad-decline="${esc(a.id)}" title="Отклонить">${ic('fa-xmark')}</button></div></div>`).join('')
                    : `<div class="gp-event-empty"><b>Пока без предложений</b><span>Найди бренды и коллаборации, которые подходят твоей истории.</span></div>`}
                   <button class="gp-event-generate" id="gp-ad-generate" ${genBusy ? 'disabled' : ''}>${genBusy ? ic('fa-spinner fa-spin') : ic('fa-wand-magic-sparkles')} ${(ads.offers || []).length ? 'Обновить предложения' : 'Найти предложения'}</button>`}
        </section>
        <section class="gp-social-section gp-events-section">
            <h3>Сюжетные повороты</h3>
            ${event
                ? `<button class="gp-event-banner" data-open-story><span>${ic('gp-event-sparkles')}</span><div><b>${esc(event.title)}</b><small>${esc(event.hook)}</small></div>${ic('fa-chevron-right')}</button>`
                : `<div class="gp-event-empty"><b>У истории есть продолжение</b><span>Три возможных поворота — выбери тот, который хочется прожить.</span></div>
                   <button class="gp-event-generate" id="gp-event-generate" ${!genBusy ? '' : 'disabled'}>
                       ${genBusy ? ic('fa-spinner fa-spin') : ic('fa-wand-magic-sparkles')}
                       Найти сюжетный поворот
                   </button>`}
            ${recentEvents.length ? `<div class="gp-event-history"><small>Архив</small>${recentEvents.slice(0, 8).map(e => `<button data-story-result="${esc(e.id)}" ${e.state === 'declined' ? 'disabled' : ''}><i class="fa-solid ${e.state === 'declined' ? 'fa-ban' : 'fa-check'}"></i><span><b>${esc(e.title)}</b><small>${esc(e.state === 'declined' ? 'отклонён' : 'нажми, чтобы прочитать итог')}</small></span>${e.state === 'declined' ? '' : ic('fa-chevron-right')}</button>`).join('')}</div>` : ''}
        </section>
        <section class="gp-social-section gp-posting-section"><h3>Твои задания <small>${tasks.length}</small></h3><div class="gp-posting-actions"><button type="button" id="gp-tasks-generate" ${genBusy?'disabled':''}>${ic(genBusy?'fa-spinner fa-spin':'gp-event-sparkles')} ${tasks.length?'Новые идеи':'Подобрать по сюжету'}</button>${tasks.length?'<button type="button" id="gp-tasks-check" '+(postingTaskBusy()?'disabled':'')+'>'+ic(postingTaskBusy()?'fa-spinner fa-spin':'fa-check')+' Проверить</button>':''}</div>${tasks.length?'<p class="gp-events-no-tasks">Засчитываются новые публикации после создания задания.</p>':''}${tasks.map(t => `<div class="gp-task-card"><div><button type="button" class="gp-task-title" data-task-detail="${esc(t.id)}">${esc(t.title)}</button><small class="gp-task-platform">${esc(postingPlatformName(t.platform))}</small><span>${esc(t.text)}</span></div><div class="gp-task-count"><strong>${Math.min(t.progress, t.goal)}/${t.goal}</strong><button type="button" data-task-dismiss="${esc(t.id)}" aria-label="Убрать задание">×</button></div><i><em style="width:${Math.round(Math.min(1, t.progress / t.goal) * 100)}%"></em></i></div>`).join('')||'<p class="gp-events-no-tasks">Подберём идеи под события и интересы твоего персонажа.</p>'}${s.postingTasks.completed.length?'<details class="gp-tasks-completed"><summary>Выполнено · '+s.postingTasks.completed.length+'</summary>'+s.postingTasks.completed.slice(-5).reverse().map(t=>'<div>'+ic('fa-check')+' '+esc(t.title)+'</div>').join('')+'</details>':''}</section>
    </div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    screen.querySelector('#gp-tasks-generate')?.addEventListener('click',async()=>{
        if(genBusy)return;genBusy=true;render();const owner=getMeta();
        try{await createPostingTasks();if(getMeta()===owner)toast('Новые идеи готовы','gp-event-sparkles');}catch(error){if(getMeta()===owner)toast(error.message,'fa-circle-exclamation');}finally{genBusy=false;if(getMeta()===owner&&currentScreen==='socialhub')render();}
    });
    screen.querySelector('#gp-tasks-check')?.addEventListener('click',async()=>{
        if(postingTaskBusy())return;const owner=getMeta(),pending=checkPostingTasks();render();
        try{const count=await pending;if(getMeta()===owner)toast(count?'Прогресс заданий обновлён':'Подходящих новых публикаций пока нет',count?'fa-check':'fa-circle-info');}catch(error){if(getMeta()===owner)toast(error.message,'fa-circle-exclamation');}finally{if(getMeta()===owner&&currentScreen==='socialhub')render();}
    });
    screen.querySelectorAll('[data-task-dismiss]').forEach(b=>b.onclick=()=>{dismissPostingTask(b.dataset.taskDismiss);render();});
    screen.querySelectorAll('[data-task-detail]').forEach(b=>b.onclick=()=>{
        const task=tasks.find(t=>t.id===b.dataset.taskDetail);if(!task)return;
        openPhoneSheet(screen,task.title,'<div class="gp-group-composer"><p>'+esc(task.text)+'</p><b>Что засчитывается</b><p>'+esc(task.criterion)+'</p><small>'+esc(postingPlatformName(task.platform))+' · '+task.progress+'/'+task.goal+' новых публикаций</small>'+(task.matches||[]).map(m=>'<blockquote>'+esc(m.evidence)+'</blockquote>').join('')+'</div>','socialhub');
    });
    screen.querySelector('#gp-open-journal')?.addEventListener('click', () => goto('socialjournal'));
    screen.querySelector('#gp-systems-off')?.addEventListener('click', () => {
        getSettings().socialSystems = false;
        saveSettingsDebounced();
        updatePhoneInjection();
        toast('Системы выключены', 'fa-power-off');
        render();
    });
    screen.querySelectorAll('[data-ad-accept]').forEach(b => b.addEventListener('click', () => { acceptAdOffer(b.getAttribute('data-ad-accept')); toast('Рекламное задание принято', 'fa-star'); render(); }));
    screen.querySelectorAll('[data-ad-decline]').forEach(b => b.addEventListener('click', () => { declineAdOffer(b.getAttribute('data-ad-decline')); render(); }));
    screen.querySelector('#gp-ad-generate')?.addEventListener('click', async () => {
        if (genBusy) return;
        genBusy = true;
        render();
        try {
            const offers = await generateAdvertisingOffers();
            toast(offers.length ? `Новых предложений: ${offers.length}` : 'Модель не вернула подходящих предложений', offers.length ? 'fa-star' : 'fa-circle-exclamation');
        } catch (e) {
            console.error('[GlassPhone] advertising offers failed:', e);
            toast('Ошибка генерации рекламных предложений', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'socialhub') render();
        }
    });
    screen.querySelectorAll('[data-story-result]').forEach(b => b.addEventListener('click', () => openStoryResult(b.getAttribute('data-story-result'))));
    bindSocialSystemLinks(screen);
    screen.querySelector('#gp-event-generate')?.addEventListener('click', async () => {
        if (genBusy) return;
        genBusy = true;
        render();
        try {
            const created = await maybeGenerateStoryEvent('phone', null, { force: true });
            if (created) {
                updatePhoneInjection();
                toast('Сюжетный ивент создан', 'gp-event-sparkles');
                goto('storyevent');
                return;
            }
            toast('Не удалось собрать ивент из контекста', 'fa-circle-exclamation');
        } catch (e) {
            console.error('[GlassPhone] manual story event failed:', e);
            toast('Ошибка генерации ивента', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'socialhub') render();
        }
    });
}

function renderStoryEvent(screen) {
    currentScreen = 'storyevent';
    const event = getSystemsView().storyEvents.active;
    if (!event) { goto('socialhub'); return; }
    const waiting = !!event.appliedAt;
    const alternatives = Array.isArray(event.alternatives) && event.alternatives.length ? event.alternatives : [event];
    const choosingEvent = !waiting && alternatives.length > 1 && event.selectedAlternative == null;
    if (choosingEvent) {
        screen.innerHTML = `<div class="gp-header gp-thread-header"><button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button><div class="gp-title gp-title-app">Выбрать ивент</div></div><div class="gp-feed gp-story-screen"><div class="gp-story-card">
            <div class="gp-story-kicker">${ic('gp-event-sparkles')} Три возможных поворота</div><h2>Какую нить вплести в историю?</h2><p class="gp-story-hook">Выбери сам ивент. Следующим экраном появятся варианты реакции на него.</p>
            <div class="gp-story-choices">${alternatives.map((a, i) => `<button data-select-event="${i}"><b>${esc(a.title)}</b><span>${esc(a.hook)}</span></button>`).join('')}</div>
            <div class="gp-story-foot"><button id="gp-event-later">Не сейчас</button><button id="gp-event-decline">Отклонить все</button></div>
        </div></div>`;
        screen.querySelector('#gp-back')?.addEventListener('click', () => goto('socialhub'));
        screen.querySelectorAll('[data-select-event]').forEach(b => b.addEventListener('click', () => {
            if (selectStoryEvent(Number(b.getAttribute('data-select-event')))) render();
        }));
        screen.querySelector('#gp-event-later')?.addEventListener('click', () => { deferEvent(); goto('socialhub'); });
        screen.querySelector('#gp-event-decline')?.addEventListener('click', () => { if (confirm('Отклонить все предложенные сюжетные повороты?')) { declineEvent(); updatePhoneInjection(); goto('socialhub'); } });
        return;
    }
    screen.innerHTML = `<div class="gp-header gp-thread-header"><button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button><div class="gp-title gp-title-app">Сюжетный поворот</div></div><div class="gp-feed gp-story-screen"><div class="gp-story-card">
        <div class="gp-story-kicker">${ic('gp-event-sparkles')} ${esc(event.urgency === 'immediate' ? 'Срочно' : 'Новая нить истории')}</div><h2>${esc(event.title)}</h2><p class="gp-story-hook">${esc(event.hook)}</p>
        ${event.openingMessage ? `<blockquote>${esc(event.openingMessage)}</blockquote>` : ''}${event.involvedActors?.length ? `<div class="gp-story-actors">${event.involvedActors.map(a => `<span>${ic('fa-user')} ${esc(a)}</span>`).join('')}</div>` : ''}
        ${waiting ? `<div class="gp-story-result"><b>${ic('fa-circle-check')} Решение принято</b><p>${esc(event.immediateResult)}</p>${event.state === 'waiting_rp' ? '<small>Продолжение естественно появится в основном RP.</small>' : ''}</div>` : `<div class="gp-story-choices">${event.choices.map((c, i) => `<button data-event-choice="${i}"><b>${esc(c.label)}</b><span>${esc(c.text)}</span></button>`).join('')}<button id="gp-custom-toggle"><b>${ic('fa-pen')} Свой ответ</b><span>Написать собственное действие или реплику</span></button></div><div class="gp-story-custom" id="gp-story-custom" hidden><textarea id="gp-story-text" rows="4" maxlength="1000" placeholder="Что вы отвечаете или делаете?"></textarea><button class="gp-primary" id="gp-story-send">Продолжить</button></div><div class="gp-story-foot"><button id="gp-event-later">Не сейчас</button><button id="gp-event-decline">Отклонить</button></div>`}
    </div></div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('socialhub'));
    const resolve = async choice => {
        if (genBusy) return;
        genBusy = true;
        screen.querySelectorAll('button, textarea').forEach(el => { el.disabled = true; });
        const loading = document.createElement('div');
        loading.className = 'gp-story-loading';
        loading.innerHTML = `<div>${ic('fa-spinner fa-spin')}</div><b>История меняется…</b><span>Ждём итог и последствия выбранного ответа</span>`;
        screen.appendChild(loading);
        try { const outcome = await resolveStoryEvent(choice); if (outcome) { await logSocialToChat(`[Сюжетный поворот из соцсети] ${event.hook} ${getUserName()}: «${outcome.choice.text}». Результат: ${outcome.event.immediateResult}`); updatePhoneInjection(); toast('Выбор изменил историю', 'gp-event-sparkles'); selectedStoryEventId = outcome.event.id; currentScreen = 'storyresult'; } }
        catch (e) { console.error('[GlassPhone] story event failed:', e); toast('Не удалось продолжить событие', 'fa-circle-exclamation'); }
        finally { genBusy = false; render(); }
    };
    screen.querySelectorAll('[data-event-choice]').forEach(b => b.addEventListener('click', () => resolve(event.choices[Number(b.getAttribute('data-event-choice'))])));
    screen.querySelector('#gp-custom-toggle')?.addEventListener('click', () => { const el = screen.querySelector('#gp-story-custom'); el.hidden = !el.hidden; screen.querySelector('#gp-story-text')?.focus(); });
    screen.querySelector('#gp-story-send')?.addEventListener('click', () => { const text = screen.querySelector('#gp-story-text')?.value.trim(); if (text) resolve({ label: 'Свой ответ', intent: 'custom', text, custom: true }); });
    screen.querySelector('#gp-event-later')?.addEventListener('click', () => { deferEvent(); goto('socialhub'); });
    screen.querySelector('#gp-event-decline')?.addEventListener('click', () => { if (confirm('Отклонить этот сюжетный поворот?')) { declineEvent(); updatePhoneInjection(); goto('socialhub'); } });
}

function renderStoryResult(screen) {
    currentScreen = 'storyresult';
    const event = findStoryEvent(selectedStoryEventId);
    if (!event) { goto('socialhub'); return; }
    const decision = event.decisions?.[event.decisions.length - 1];
    const shift = event.audienceShift || {};
    const reactions = event.botReactions || [];
    const relations = event.relationshipSignals || [];
    screen.innerHTML = `<div class="gp-header gp-thread-header"><button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button><div class="gp-title gp-title-app">Итог ивента</div></div>
    <div class="gp-feed gp-story-screen"><article class="gp-story-card gp-story-summary">
        <div class="gp-story-kicker">${ic(event.state === 'failed' ? 'fa-triangle-exclamation' : 'fa-circle-check')} ${event.state === 'failed' ? 'Неудачный исход' : 'Ивент завершён'}</div>
        <h2>${esc(event.title)}</h2><p class="gp-story-hook">${esc(event.hook)}</p>
        ${decision ? `<section><h3>Твой выбор</h3><blockquote><b>${esc(decision.label)}</b><br>${esc(decision.text)}</blockquote></section>` : ''}
        <section><h3>Итог</h3><p>${esc(event.immediateResult || event.recap || 'Ивент завершён.')}</p></section>
        ${reactions.length ? `<section><h3>Реакции</h3><div class="gp-result-reactions">${reactions.map(r => `<div class="gp-result-reaction gp-sent-${esc(r.sentiment)}"><b>${esc(r.author || 'Аккаунт')}</b><small>${esc(r.channel)}</small><p>${esc(r.text)}</p></div>`).join('')}</div></section>` : ''}
        ${(shift.positive || shift.neutral || shift.negative) ? `<section><h3>Сдвиг аудитории</h3><div class="gp-result-stats"><span class="gp-social-up">+${Number(shift.positive) || 0} позитив</span><span>+${Number(shift.neutral) || 0} нейтр.</span><span class="gp-social-down">+${Number(shift.negative) || 0} негатив</span></div>${event.followerModifier && event.followerModifier !== 1 ? `<small>Модификатор подписчиков: ×${esc(event.followerModifier)}</small>` : ''}</section>` : ''}
        ${relations.length ? `<section><h3>Отношения</h3>${relations.map(r => `<div class="gp-result-note"><b>${esc(r.actor)}</b><small>${esc(r.direction)}</small><p>${esc(r.reason)}</p></div>`).join('')}</section>` : ''}
        ${event.rpConsequence ? `<section><h3>Последствие в RP</h3><div class="gp-result-note"><b>${esc(event.rpConsequence.actors?.join(', ') || 'Следующая сцена')}</b><small>${esc(event.rpConsequence.urgency)}</small><p>${esc(event.rpConsequence.summary)}</p></div></section>` : ''}
        ${event.nextHook ? `<section><h3>Следующий крючок</h3><p>${esc(event.nextHook)}</p></section>` : ''}
        <div class="gp-story-foot"><button id="gp-result-archive">Вернуться в архив</button></div>
    </article></div>`;
    const back = () => goto('socialhub');
    screen.querySelector('#gp-back')?.addEventListener('click', back);
    screen.querySelector('#gp-result-archive')?.addEventListener('click', back);
}

function renderSocialJournal(screen) {
    currentScreen = 'socialjournal';
    const entries = getSocialJournalEntries();
    screen.innerHTML = `<div class="gp-header gp-thread-header"><button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button><div class="gp-title gp-title-app">Журнал памяти</div></div>
    <div class="gp-feed gp-journal-screen"><div class="gp-journal-info">${ic('fa-brain')} Здесь показаны скрытые записи, которые действительно добавлены в историю чата и доступны боту и саммарайзеру.</div>
    ${entries.length ? entries.map(e => `<article class="gp-journal-entry"><div><b>Запись #${e.index + 1}</b><small>${esc(e.time)}</small></div>${e.image ? `<img src="${esc(e.image)}" alt="Фото из записи" data-zoom>` : ''}<p>${esc(e.text)}</p></article>`).join('') : `<div class="gp-event-empty"><b>Журнал пока пуст</b><span>Новые посты, комментарии, ответы и итоги ивентов появятся здесь после записи в чат.</span></div>`}</div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('socialhub'));
}

// ── Экран блокировки ──
// Часы по времени ролевой и всё непрочитанное одним списком. Отметки
// прочтения приложений держим per-chat по ID событий.

function feedSeen() {
    const m = getMeta();
    if (!m.feedSeen || typeof m.feedSeen !== 'object') m.feedSeen = {};
    return m.feedSeen;
}

// Совместимость с прежними отметками лент; уведомления используют ID событий.
export function markFeedSeen(kind, count) {
    const s = feedSeen();
    if (s[kind] === count) return;      // без лишнего saveMeta: он сбрасывает кэш чата
    s[kind] = count;
    saveMeta();
}

function appLockNotifications(){
    const root=getMeta(),d=new Date();
    const result=syncAppNotifications(root,getSettings(),{user:getUserName(),english:lang()==='en',
        date:getRpDateTime()||{year:d.getFullYear(),month:d.getMonth()+1,day:d.getDate(),hours:d.getHours(),minutes:d.getMinutes()}});
    if(result.changed)saveMeta();
    return result.notifications;
}

function openAppLockNotification(note){
    if(!isPhoneAppInstalled(note.app))return;
    if(markAppNotificationsRead(getMeta(),note.ids))saveMeta();
    const route=note.route;
    if(route.screen==='twthread')currentTweetId=route.postId;
    if(['igview','ofview'].includes(route.screen))currentPostId=route.postId;
    if(route.channelId)_chanId=route.channelId;
    if(route.screen==='chanpost')_chanPostId=route.postId;
    if(route.streamId)_twStreamId=route.streamId;
    if(route.screen==='igstory'){_storyAuthor=route.author;_storyIdx=0;}
    if(route.screen==='calendar'&&route.date){_planRoot=getMeta();_planDay=route.date;_planMonth=route.date.slice(0,7);}
    goto(route.screen);
}

function acknowledgeVisibleAppNotifications(notes){
    if(!isPhoneOpen()||currentScreen==='lock')return;
    const visible=notes.filter(note=>{
        const r=note.route;
        if(note.app==='bank')return ['bank','banktx','bankloan','bankmortgage','bankrec'].includes(currentScreen);
        if(r.screen==='twthread')return currentScreen==='twthread'&&currentTweetId===r.postId;
        if(['igview','ofview'].includes(r.screen))return currentScreen===r.screen&&currentPostId===r.postId;
        if(r.screen==='chanpost')return currentScreen==='chanpost'&&_chanId===r.channelId&&_chanPostId===r.postId;
        if(note.app==='twitch'&&note.kind==='live'&&currentScreen==='twitch')return true;
        if(r.screen==='stream')return currentScreen==='stream'&&_twStreamId===r.streamId;
        if(r.screen==='igstory')return currentScreen==='igstory'&&activeStories()[_storyIdx]?.id===r.storyId;
        if(r.screen==='calendar')return currentScreen==='calendar'&&_planDay===r.date;
        return currentScreen===r.screen;
    });
    if(visible.length&&markAppNotificationsRead(getMeta(),visible.flatMap(note=>note.ids)))saveMeta();
}

// Всё непрочитанное для локскрина: {icon, title, text, time, go}
function lockNotifications() {
    const out = [];
    if (getSettings().quietMode) return out;
    try{
        for(const call of isPhoneAppInstalled('phone')?getCalls().history:[]){
            if(call.direction!=='in'||!['ringing','missed','declined'].includes(call.status)||(!call.unread&&call.status!=='ringing'))continue;
            out.push({icon:'fa-phone',time:call.id,title:call.status==='ringing'?'Входящий звонок':'Пропущенный звонок',
                text:(getThread(call.key)?.name||call.name)+(call.reason?' · '+call.reason:''),go:()=>openPhone('call:'+call.id)});
        }
        for(const match of tinderEnabled()?getMatches():[])if(!match.opened)
            out.push({icon:'fa-fire',time:match.id,title:'Tinder',text:'Новый мэтч · '+match.name,go:()=>{markMatchOpened(match.id);_tinProfileId=match.id;goto('tinprofile');}});
    }catch(_error){/* Optional calls / matches. */}
    try {
        for (const thread of isPhoneAppInstalled('ig') ? igThreads() : []) {
            const count = igUnread(thread);
            if (!count) continue;
            const last = thread.messages.filter(message => message.dir === 'in' && !message.read).at(-1);
            out.push({ icon: 'fa-instagram', time:last?.id||last?.at, title: 'Instagram · ' + igPerson(thread).name,
                text: last?.text || (last?.share?.app === 'msg' ? 'Пересланные сообщения' : last?.share?.text || 'Публикация'), count,
                go: () => { currentIgDmThread = canonicalIgThreadId(thread.id); goto('igdm'); } });
        }
        const activity = (isPhoneAppInstalled('ig') ? getInstagram().activity : []).filter(event => !event.read && event.kind !== 'dm');
        if (activity.length) out.push({ icon: 'fa-instagram', time:activity[0].id, title: 'Instagram', count: activity.length,
            text: activity[0].author + (activity[0].text ? ': ' + activity[0].text : ''), go: () => goto('igactivity') });
    } catch (_error) { /* Optional messenger. */ }
    try {
        for (const channel of isPhoneAppInstalled('chans') ? allChannels() : []) {
            if (channel.mine || !channel.unread) continue;
            out.push({ icon: 'fa-paper-plane', time:channel.posts?.[0]?.id, title: channel.name, text: channel.posts?.[0]?.text || '', count: channel.unread,
                go: () => { _chanId = channel.id; goto('chan'); } });
        }
    } catch (_error) { /* Optional channels. */ }
    try {
        for (const server of isPhoneAppInstalled('discord') ? getDiscord().servers : []) for (const channel of server.channels || []) {
            const unread = (channel.messages || []).filter(message => !message.user && message.read === false);
            if (!unread.length) continue;
            const last = unread.at(-1);
            out.push({ icon: 'fa-discord', time:last.id||last.ts, title: 'Discord · ' + server.name + ' / #' + channel.name,
                text: last.author + ': ' + last.text, count: unread.length,
                go: () => { _dServerId = server.id; _dChannelId = channel.id; goto('dchannel'); } });
        }
    } catch (_error) { /* Optional messenger. */ }
    try {
        for (const t of getThreadList()) {
            if (!isPhoneAppInstalled(phoneAppForThread(t.key)) || !t.unread || !t.last) continue;
            out.push({
                icon: phoneAppForThread(t.key)==='tinder'?'fa-fire':t.isGroup ? 'fa-user-group' : 'fa-comment-dots',
                title: phoneAppForThread(t.key)==='tinder'?'Tinder · '+t.name:t.name,
                text: t.last.photoDesc && !t.last.text ? 'Фото' : (t.last.text || ''),
                count: t.unread, time:t.last.eventId||`${t.last.idx}:${t.last.tagStart||0}`,
                go: () => { currentThreadKey = t.key; goto('thread'); },
            });
        }
    } catch (e) { /* ignore */ }
    try {
        for (const r of getBankReminders()) {
            out.push({
                icon: r.kind === 'loan' ? 'fa-landmark' : 'fa-file-invoice-dollar',
                title: 'Банк · '+(r.overdue ? 'Просрочен платёж' : 'Пора оплатить'),
                text: `${r.name} — ${fmtMoney(r.amount)}`,
                go: () => goto('bank'),
            });
        }
    } catch (e) { /* ignore */ }
    try {
        for(const note of appLockNotifications())out.push({...note,title:note.appTitle+' · '+note.title,go:()=>openAppLockNotification(note)});
    } catch (e) { /* ignore */ }
    try {
        if (isPhoneAppInstalled('events') && getSystemsView().storyEvents.active) {
            out.push({ icon: 'gp-event-sparkles', title: 'Ивент', text: 'Ждёт твоего решения', go: () => goto('storyevent') });
        }
    } catch (e) { /* ignore */ }
    const dismissed=new Set(getMeta().lockDismissed||[]);
    return out.map(note=>({...note,dismissKey:JSON.stringify([note.title,note.text,note.count,note.time,note.ids])})).filter(note=>!dismissed.has(note.dismissKey));
}

export function lockUnreadCount() {
    try { return lockNotifications().reduce((s, n) => s + (n.count || 1), 0); } catch (e) { return 0; }
}

function renderLock(screen) {
    currentScreen = 'lock';
    const notificationScroll=screen.querySelector('.gp-lock-notes')?.scrollTop||0;
    const rpDt = getRpDateTime();
    const d = new Date();
    const DAYS = DAYS_I18N[lang()];
    const MONTHS = MONTHS_I18N[lang()];
    const h = rpDt?.hours ?? d.getHours();
    const mi = rpDt?.minutes ?? d.getMinutes();
    const dateStr = rpDt
        ? `${DAYS[new Date(rpDt.year, rpDt.month - 1, rpDt.day).getDay()]}, ${rpDt.day} ${MONTHS[rpDt.month - 1]}`
        : `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    const notes = lockNotifications();

    screen.innerHTML = `
        <div class="gp-lock" id="gp-lock">
            <div class="gp-lock-top">
                <div class="gp-lock-clock">${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}</div>
                <div class="gp-lock-date">${esc(dateStr)}</div>
            </div>
            ${notes.length ? '<button type="button" id="gp-lock-clear" title="'+(lang()==='en'?'Clear all notifications':'Убрать все уведомления')+'" aria-label="'+(lang()==='en'?'Clear all notifications':'Убрать все уведомления')+'"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>' : ''}
            <div class="gp-lock-notes">
                ${notes.map((n, i) => `
                    <div class="gp-lock-note" data-lock-note="${i}" style="animation-delay:${Math.min(i * 60, 300)}ms">
                        <span class="gp-lock-note-icon">${/^fa-(x-twitter|instagram|discord|twitch)$/.test(n.icon) ? brand(n.icon) : ic(n.icon)}</span>
                        <span class="gp-lock-note-body">
                            <span class="gp-lock-note-title">${esc(n.title)}${n.count > 1 ? ` <b>${n.count}</b>` : ''}</span>
                            ${n.text ? `<span class="gp-lock-note-text">${esc(String(n.text).slice(0, 90))}</span>` : ''}
                        </span>
                    </div>`).join('')}
            </div>
            <div class="gp-lock-bottom">
                <div class="gp-lock-hint">${ic('fa-chevron-up')} Смахни вверх</div>
            </div>
        </div>`;

    applyLockAppearance(screen);
    screen.querySelector('#gp-lock-clear')?.addEventListener('click',event=>{
        event.stopPropagation();const root=getMeta();root.lockDismissed=[...new Set([...(root.lockDismissed||[]),...notes.map(n=>n.dismissKey)])].slice(-500);saveMeta();clearPhoneNotifications();render();updateFabBadge();
    });
    const notificationList=screen.querySelector('.gp-lock-notes');
    if(notificationList)notificationList.scrollTop=notificationScroll;
    const unlock = () => { goto(lastUnlockedScreen); };
    screen.querySelectorAll('[data-lock-note]').forEach(el => el.addEventListener('click', () => {
        const n = notes[parseInt(el.getAttribute('data-lock-note'))];
        if(n){const root=getMeta();root.lockDismissed=[...new Set([...(root.lockDismissed||[]),n.dismissKey])].slice(-500);saveMeta();el.remove();updateFabBadge();n.go();}else unlock();
    }));
    screen.querySelector('.gp-lock-hint')?.addEventListener('click', unlock);

    // Empty notification space belongs to the unlock area, including mid-screen.
    // Only a scrollable notification list keeps a gesture for browsing its cards.
    const lock = screen.querySelector('#gp-lock');
    let swipe = null;
    const scrollsNotifications = target => {
        const list = target.closest('.gp-lock-notes');
        return list && list.scrollHeight > list.clientHeight + 1
            && (target.closest('.gp-lock-note') || list.scrollTop > 0);
    };
    const onDown = (point, target) => { swipe = scrollsNotifications(target) ? null : { x: point.clientX, y: point.clientY }; };
    const onUp = point => {
        const start = swipe; swipe = null;
        if (!start || !point) return false;
        const dy = start.y - point.clientY, dx = Math.abs(start.x - point.clientX);
        if (dy < 40 || dy < dx * 1.2) return false;
        unlock(); return true;
    };
    lock?.addEventListener('touchstart', e => {
        if (e.touches.length === 1) onDown(e.touches[0], e.target);
        else swipe = null;
    }, { passive: true });
    lock?.addEventListener('touchmove', e => {
        if (!swipe || e.touches.length !== 1) { swipe = null; return; }
        const point = e.touches[0], dy = swipe.y - point.clientY;
        if (dy > 8 && dy > Math.abs(swipe.x - point.clientX) * 1.2 && e.cancelable) e.preventDefault();
    }, { passive: false });
    lock?.addEventListener('touchend', e => {
        if (onUp(e.changedTouches[0]) && e.cancelable) e.preventDefault();
    }, { passive: false });
    lock?.addEventListener('touchcancel', () => { swipe = null; });
    lock?.addEventListener('mousedown', e => { if (e.button === 0) onDown(e, e.target); });
    lock?.addEventListener('mouseup', e => onUp(e));
    lock?.addEventListener('mouseleave', () => { swipe = null; });
    lock?.addEventListener('wheel', e => { if (e.deltaY > 0 && !scrollsNotifications(e.target)) unlock(); }, { passive: true });
}

// ── Домашний экран ──
function renderHome(screen) {
    currentScreen = 'home';
    const unread = getTotalUnread();
    const activeStoryEvent = systemsOn() ? getSystemsView().storyEvents.active : null;
    const rpDt = getRpDateTime();
    const d = new Date();
    const DAYS = DAYS_I18N[lang()];
    const MONTHS = MONTHS_I18N[lang()];

    // RP-дата/время если доступно, иначе реальные
    const clockH = rpDt?.hours ?? d.getHours();
    const clockM = rpDt?.minutes ?? d.getMinutes();
    let dateStr;
    if (rpDt) {
        // Для RP-даты вычисляем день недели через Date
        const rpDate = new Date(rpDt.year, rpDt.month - 1, rpDt.day);
        dateStr = `${DAYS[rpDate.getDay()]}, ${rpDt.day} ${MONTHS[rpDt.month - 1]}`;
    } else {
        dateStr = `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    }

    screen.innerHTML = `
        <div class="gp-home">
            <div class="gp-home-clock">${String(clockH).padStart(2, '0')}:${String(clockM).padStart(2, '0')}</div>
            <div class="gp-home-date">${dateStr}</div>
            <div class="gp-home-grid">
                <div class="gp-app" data-app="list">
                    <div class="gp-app-icon gp-app-msg">${ic('fa-comment-dots')}${unread > 0 ? `<span class="gp-app-badge">${unread > 9 ? '9+' : unread}</span>` : ''}</div>
                    <div class="gp-app-name">Сообщения</div>
                </div>
                <div class="gp-app" data-app="phone">
                    <div class="gp-app-icon gp-app-phone">${ic('fa-phone')}${callBadge() ? `<span class="gp-app-badge">${callBadge()}</span>` : ''}</div>
                    <div class="gp-app-name">Телефон</div>
                </div>
                <div class="gp-app" data-app="contacts">
                    <div class="gp-app-icon gp-app-contacts">${ic('fa-address-book')}</div>
                    <div class="gp-app-name">Контакты</div>
                </div>
                <div class="gp-app" data-app="tw">
                    <div class="gp-app-icon gp-app-tw">${brand('fa-x-twitter')}</div>
                    <div class="gp-app-name">Twitter</div>
                </div>
                <div class="gp-app" data-app="ig">
                    <div class="gp-app-icon gp-app-ig">${brand('fa-instagram')}</div>
                    <div class="gp-app-name">Instagram</div>
                </div>
                <div class="gp-app" data-app="${activeStoryEvent ? 'storyevent' : 'socialhub'}">
                    <div class="gp-app-icon gp-app-events${activeStoryEvent ? ' gp-event-pulse' : ''}">${ic('gp-event-sparkles')}${activeStoryEvent ? '<span class="gp-app-badge">!</span>' : ''}</div>
                    <div class="gp-app-name">Ивенты</div>
                </div>
                <div class="gp-app" data-app="of">
                    <div class="gp-app-icon gp-app-of">${ic('fa-heart')}</div>
                    <div class="gp-app-name">OnlyFans</div>
                </div>
                <div class="gp-app" data-app="bank">
                    <div class="gp-app-icon gp-app-bank">${bankIcon('WalletCards')}${bankBadgeCount() > 0 ? `<span class="gp-app-badge">${bankBadgeCount()}</span>` : ''}</div>
                    <div class="gp-app-name">Банк</div>
                </div>
                <div class="gp-app" data-app="shop">
                    <div class="gp-app-icon gp-app-shop">${ic('fa-bag-shopping')}${pendingOrders() > 0 ? `<span class="gp-app-badge">${pendingOrders()}</span>` : ''}</div>
                    <div class="gp-app-name">Магазин</div>
                </div>
                <div class="gp-app" data-app="chans">
                    <div class="gp-app-icon gp-app-chans">${ic('fa-paper-plane')}${unreadChannels() > 0 ? `<span class="gp-app-badge">${unreadChannels()}</span>` : ''}</div>
                    <div class="gp-app-name">Каналы</div>
                </div>
                <div class="gp-app" data-app="casino">
                    <div class="gp-app-icon gp-app-casino">${ic('fa-dice')}</div>
                    <div class="gp-app-name">Казино</div>
                </div>
                <div class="gp-app" data-app="browser">
                    <div class="gp-app-icon gp-app-browser">${ic('fa-compass')}</div>
                    <div class="gp-app-name">Браузер</div>
                </div>
                <div class="gp-app" data-app="maps">
                    <div class="gp-app-icon gp-app-maps">${ic('fa-map-location-dot')}</div>
                    <div class="gp-app-name">Карты</div>
                </div>
                <div class="gp-app" data-app="discord">
                    <div class="gp-app-icon gp-app-discord">${brand('fa-discord')}</div>
                    <div class="gp-app-name">Discord</div>
                </div>
                <div class="gp-app" data-app="twitch">
                    <div class="gp-app-icon gp-app-twitch">${brand('fa-twitch')}${getTwitch().myStream ? '<span class="gp-app-badge gp-live-badge">LIVE</span>' : ''}</div>
                    <div class="gp-app-name">Twitch</div>
                </div>
                <div class="gp-app" data-app="notes"><div class="gp-app-icon gp-app-notes">${ic('fa-note-sticky')}</div><div class="gp-app-name">Заметки</div></div>
                <div class="gp-app" data-app="calendar"><div class="gp-app-icon gp-app-calendar">${ic('fa-calendar-days')}${plansBadgeCount()>0 ? `<span class="gp-app-badge">${plansBadgeCount()}</span>` : ''}</div><div class="gp-app-name">Календарь</div></div>
                ${tinderEnabled() ? `
                <div class="gp-app" data-app="tinder">
                    <div class="gp-app-icon gp-app-tinder">${ic('fa-fire')}${matchBadge() > 0 ? `<span class="gp-app-badge">${matchBadge()}</span>` : ''}</div>
                    <div class="gp-app-name">Tinder</div>
                </div>` : ''}
                <div class="gp-app" data-app="appstore"><div class="gp-app-icon gp-app-appstore"><i class="fa-solid fa-store"></i></div><div class="gp-app-name">App Store</div></div>
                <div class="gp-app" data-app="settings"><div class="gp-app-icon gp-app-settings">${ic('fa-gear')}</div><div class="gp-app-name">Настройки</div></div>
                <div class="gp-app" data-app="appearance">
                    <div class="gp-app-icon gp-app-appearance">${ic('fa-palette')}</div>
                    <div class="gp-app-name">Оформление</div>
                </div>
            </div>
        </div>`;

    screen.querySelectorAll('.gp-app[data-app]').forEach(node=>{if(!isPhoneAppInstalled(phoneAppId(node.dataset.app)))node.remove();});
    enhancePhoneHome(screen, { open: goto, render, toast, refreshAfterGesture: render });
}

// ── Экран «Оформление» ──
// Режим «Свой CSS» — последний слайд карусели тем (редактор показывается
// ТОЛЬКО когда выбран этот слайд, у обычных тем его нет)
let _appearanceCssMode = false;
// Разовый флаг: после выбора темы карусель центрируется на ней, а не
// сохраняет прежнюю прокрутку
let _centerActiveTheme = false;

function renderAppearance(screen) {
    currentScreen = 'appearance';
    const s = getSettings();
    const skin = LEGACY_SKINS[s.skin] || (SKINS.includes(s.skin) ? s.skin : 'indigo');
    const custom = normalizedThemeCustom();
    const presets = Array.isArray(s.themePresets) ? s.themePresets : [];
    const cssMode = _appearanceCssMode;
    const cards = THEME_INFO.map(t => `
        <button class="gp-theme-card${(!cssMode && t.id === skin) ? ' gp-active' : ''}" data-skin="${t.id}" type="button">
            <span class="gp-theme-preview gp-preview-${t.id}">
                <span class="gp-preview-island"></span>
                <span class="gp-preview-lines"><i></i><i></i><i></i></span>
                <span class="gp-preview-dock">${t.colors.map(c => `<i style="background:${c}"></i>`).join('')}</span>
            </span>
            <strong>${esc(t.name)}</strong>
            <small>${esc(t.note)}</small>
            <b>${(!cssMode && t.id === skin) ? 'АКТИВНА' : 'ВЫБРАТЬ'}</b>
        </button>`).join('')
        // Последний слайд — «Свой CSS»: полный контроль руками
        + `
        <button class="gp-theme-card gp-theme-card-css${cssMode ? ' gp-active' : ''}" id="gp-css-card" type="button">
            <span class="gp-theme-preview gp-preview-csscard">
                <span class="gp-preview-code">&lt;/&gt;</span>
            </span>
            <strong>Свой CSS</strong>
            <small>Полный контроль</small>
            <b>${cssMode ? 'АКТИВНА' : 'ВЫБРАТЬ'}</b>
        </button>`;
    const dots = THEME_INFO.map(t => `<button class="gp-theme-dot${(!cssMode && t.id === skin) ? ' gp-active' : ''}" data-skin="${t.id}" aria-label="${esc(t.name)}"></button>`).join('')
        + `<button class="gp-theme-dot${cssMode ? ' gp-active' : ''}" id="gp-css-dot" aria-label="Свой CSS"></button>`;
    const chips = presets.length ? presets.map(p => `
        <button class="gp-preset-chip" data-preset="${esc(p.id)}" type="button">
            <span>${esc(p.name || 'Мой пресет')}</span><i class="fa-solid fa-xmark" data-delete-preset="${esc(p.id)}"></i>
        </button>`).join('') : '<div class="gp-presets-empty">Здесь появятся ваши варианты оформления</div>';

    // CSS editor and shared appearance controls are available together.
    const cssEditorHtml = `
            <section class="gp-theme-section">
                <h3>Свой CSS</h3>
                <textarea id="gp-app-css" class="gp-theme-css" rows="10" spellcheck="false" placeholder="/* #gp-phone, .gp-bubble, .gp-tw-card, .gp-app-icon ... */"></textarea>
                <button class="gp-save-preset" id="gp-app-css-apply" type="button">${ic('fa-check')} Применить CSS</button>
                <div id="gp-css-palette" data-gp-content></div>
            </section>`;

    // Карусель тем живёт своей прокруткой: её позицию тоже надо перенести,
    // иначе любая перерисовка утаскивает обратно к активной теме и до дальних
    // слайдов не долистать
    const prevCarousel = screen.querySelector('#gp-theme-carousel')?.scrollLeft ?? null;
    // Через setHtmlKeepScroll: выбор темы/стиля перерисовывает весь экран,
    // и без этого список каждый раз отскакивал к самому верху
    setHtmlKeepScroll(screen, '.gp-appearance-scroll', `
        <div class="gp-header gp-appearance-header">
            <button class="gp-iconbtn" id="gp-home-btn">${ic('fa-chevron-left')}</button>
            <div class="gp-title">Оформление</div>
            <button class="gp-iconbtn" id="gp-theme-reset" title="Сбросить настройки">${ic('fa-rotate-left')}</button>
        </div>
        <div class="gp-appearance-scroll">
            <div class="gp-theme-carousel" id="gp-theme-carousel">${cards}</div>
            <div class="gp-theme-dots">${dots}</div>
            ${cssMode ? cssEditorHtml : ''}
            <section class="gp-theme-section">
                <h3>Мои пресеты</h3>
                <div class="gp-presets">${chips}</div>
                <button class="gp-save-preset" id="gp-save-preset" type="button">${ic('fa-plus')} Сохранить текущую</button>
            </section>

            <section class="gp-theme-section gp-theme-editor">
                <h3>Настроить</h3>
                <label class="gp-theme-control"><span>Затемнение обоев <output id="gp-wall-dark-out">${custom.wallpaperDarkness}%</output></span><input id="gp-wall-dark" type="range" min="0" max="90" value="${custom.wallpaperDarkness}"></label>
                <label class="gp-theme-control"><span>Размер текста сообщений <output id="gp-message-size-out">${custom.messageSize??14}px</output></span><input id="gp-message-size" type="range" min="11" max="22" value="${custom.messageSize??14}"></label>
                <label class="gp-theme-control"><span>Скругление пузырей <output id="gp-bubble-radius-out">${custom.bubbleRadius??19}px</output></span><input id="gp-bubble-radius" type="range" min="0" max="32" value="${custom.bubbleRadius??19}"></label>
                <label class="gp-theme-control gp-color-control">
                    <span>Акцент</span>
                    <span class="gp-color-pickers">
                        <input id="gp-accent-a" type="color" value="${custom.accentA || (THEME_INFO.find(x => x.id === skin)?.colors[0] || '#6a8dff')}">
                        <input id="gp-accent-b" type="color" value="${custom.accentB || (THEME_INFO.find(x => x.id === skin)?.colors[1] || '#9a6aff')}">
                    </span>
                </label>
                <label class="gp-theme-control gp-color-control" ${s.wallpaper ? 'style="opacity:.45"' : ''}>
                    <span>Цвет фона${s.wallpaper ? ' <output class="gp-ctl-note">под обоями</output>' : ''}</span>
                    <span class="gp-color-pickers">
                        <input id="gp-theme-bg" type="color" value="${custom.bg || '#1a2430'}">
                        <button class="gp-color-clear" id="gp-theme-bg-clear" title="Вернуть фон темы" type="button">${ic('fa-xmark')}</button>
                    </span>
                </label>
                <label class="gp-theme-control gp-color-control">
                    <span>Цвет текста</span>
                    <span class="gp-color-pickers">
                        <input id="gp-theme-text" type="color" value="${custom.text || '#eef2f8'}">
                        <button class="gp-color-clear" id="gp-theme-text-clear" title="Вернуть цвет темы" type="button">${ic('fa-xmark')}</button>
                    </span>
                </label>
                <label class="gp-theme-control gp-color-control">
                    <span>Цвет иконок</span>
                    <span class="gp-color-pickers">
                        <input id="gp-theme-icon-a" type="color" value="${custom.iconA || custom.accentA || (THEME_INFO.find(x => x.id === skin)?.colors[0] || '#6a8dff')}">
                        <input id="gp-theme-icon-b" type="color" value="${custom.iconB || custom.accentB || (THEME_INFO.find(x => x.id === skin)?.colors[1] || '#9a6aff')}">
                        <button class="gp-color-clear" id="gp-theme-icons-clear" title="Вернуть иконки темы" type="button">${ic('fa-xmark')}</button>
                    </span>
                </label>
                <label class="gp-theme-control">
                    <span>Шрифт</span>
                    <select id="gp-theme-font" class="gp-theme-select">
                        <option value="" ${!custom.font ? 'selected' : ''}>Как в теме</option>
                        <option value="serif" ${custom.font === 'serif' ? 'selected' : ''}>С засечками</option>
                        <option value="mono" ${custom.font === 'mono' ? 'selected' : ''}>Моноширинный</option>
                        <option value="rounded" ${custom.font === 'rounded' ? 'selected' : ''}>Округлый</option>
                        <option value="condensed" ${custom.font === 'condensed' ? 'selected' : ''}>Узкий</option>
                    </select>
                </label>
                <label class="gp-theme-control">
                    <span>Скругление <output id="gp-radius-out">${custom.radius}px</output></span>
                    <input id="gp-theme-radius" type="range" min="2" max="30" value="${custom.radius}">
                </label>
                <label class="gp-theme-control">
                    <span>Прозрачность <output id="gp-alpha-out">${custom.transparency}%</output></span>
                    <input id="gp-theme-alpha" type="range" min="3" max="28" value="${custom.transparency}">
                </label>
                <label class="gp-theme-control">
                    <span>Размер иконок <output id="gp-icons-out">${custom.iconScale}%</output></span>
                    <input id="gp-theme-icons" type="range" min="80" max="115" value="${custom.iconScale}">
                </label>
            </section>

            <section class="gp-theme-section">
                <h3>Уведомления</h3>
                <div class="gp-toast-placement">
                    <span>Положение на экране</span>
                    <div class="gp-toast-position-options" role="group" aria-label="Положение уведомлений">
                        ${[['top','Сверху'],['center','По центру'],['bottom','Снизу']].map(([id,label])=>`<button type="button" data-toast-position="${id}" aria-pressed="${phoneNotificationPosition()===id}"><i aria-hidden="true"></i>${label}</button>`).join('')}
                    </div>
                    <small>Сверху — чуть ниже стандартных уведомлений</small>
                </div>
                <div class="gp-toast-styles">
                    ${TOAST_STYLES.map(t => `
                        <button class="gp-toast-style${toastStyleId() === t.id ? ' gp-active' : ''}" data-toaststyle="${t.id}" type="button">
                            <span class="gp-toast-style-demo gp-tsd-${t.id}"><i></i><b></b></span>
                            <span>${esc(t.name)}</span>
                        </button>`).join('')}
                </div>
                
                <label class="gp-theme-control">
                    <span>Метка времени в ответах</span>
                    <input id="gp-set-timetag" type="checkbox" ${s.timeTag !== false ? 'checked' : ''}>
                </label>
            </section>

            <section class="gp-theme-section">
                <h3>Экран блокировки</h3>
                <label class="gp-theme-control">
                    <span>Показывать при открытии</span>
                    <input id="gp-set-lock" type="checkbox" ${s.lockScreen !== false ? 'checked' : ''}>
                </label>
                <button class="gp-chat-defaults-entry" id="gp-lock-appearance" type="button">${ic('fa-lock')} <span>Часы и обои</span>${ic('fa-chevron-right')}</button>
            </section>

            <section class="gp-theme-section">
                <h3>Переписки</h3>
                <button class="gp-chat-defaults-entry" id="gp-chat-defaults" type="button">${ic('fa-comments')} <span>Обои и пузыри для всех чатов</span>${ic('fa-chevron-right')}</button>
            </section>

            <section class="gp-theme-section">
                <h3>Мой аватар</h3>
                <div class="gp-theme-wall-row">
                    <span class="gp-me-ava">${avatarHtml(getUserName(), avatarForAuthor('user'), 'gp-avatar gp-avatar-sm')}</span>
                    <button class="gp-save-preset" id="gp-me-ava-pick" type="button">${ic('fa-image')} ${getUserAvatar() ? 'Сменить фото' : 'Загрузить фото'}</button>
                    ${getUserAvatar() ? `<button class="gp-iconbtn gp-danger" id="gp-me-ava-clear" title="Убрать аватар" type="button">${ic('fa-xmark')}</button>` : ''}
                    <input type="file" id="gp-me-ava-file" accept="image/*" style="display:none">
                </div>
            </section>

            <section class="gp-theme-section">
                <h3>Обои</h3>
                <div class="gp-theme-wall-row">
                    <button class="gp-save-preset" id="gp-app-wall-pick" type="button">${ic('fa-image')} ${s.wallpaper ? 'Сменить фото' : 'Загрузить фото'}</button>
                    <button class="gp-iconbtn ${s.wallpaperBlur ? 'gp-btn-on' : ''}" id="gp-app-wall-blur" title="Размыть обои" type="button">${ic('fa-droplet')}</button>
                    ${s.wallpaper ? `<button class="gp-iconbtn gp-danger" id="gp-app-wall-clear" title="Убрать обои" type="button">${ic('fa-xmark')}</button>` : ''}
                    <input type="file" id="gp-app-wall-file" accept="image/*" style="display:none">
                </div>
            </section>
        </div>`);

    screen.querySelector('#gp-home-btn')?.addEventListener('click', () => goto(appearanceReturn));
    const carousel = screen.querySelector('#gp-theme-carousel');
    const activeCard = carousel?.querySelector('.gp-theme-card.gp-active');
    // Двигаем карусель вручную: scrollIntoView тащит за собой и вертикальный
    // скролл, поэтому клик по стилю уведомлений отбрасывал экран наверх.
    // Центрируем ТОЛЬКО при первом заходе — дальше листает она сама.
    requestAnimationFrame(() => {
        if (!carousel) return;
        const center = _centerActiveTheme;
        _centerActiveTheme = false;
        // Прокрутку переносим как есть — кроме первого захода и момента
        // выбора: тогда активная карточка встаёт по центру
        if (!center && prevCarousel !== null) { carousel.scrollLeft = prevCarousel; return; }
        if (!activeCard) return;
        carousel.scrollLeft = Math.max(0, activeCard.offsetLeft - (carousel.clientWidth - activeCard.clientWidth) / 2);
    });

    const chooseSkin = (nextSkin) => {
        if (!SKINS.includes(nextSkin)) return;
        _centerActiveTheme = true;   // выбранная карточка встаёт по центру
        _appearanceCssMode = false; // выбор обычной темы выходит из CSS-режима
        getSettings().skin = nextSkin;
        saveSettingsDebounced();
        applySkin();
        const select = document.getElementById('gp-set-skin');
        if (select) select.value = nextSkin;
        renderAppearance(screen);
    };
    screen.querySelectorAll('[data-skin]').forEach(el => el.addEventListener('click', () => chooseSkin(el.dataset.skin)));
    // Последний слайд «Свой CSS»: тема не меняется, снизу открывается редактор
    const enterCssMode = () => { _appearanceCssMode = true; _centerActiveTheme = true; renderAppearance(screen); };
    screen.querySelector('#gp-css-card')?.addEventListener('click', enterCssMode);
    screen.querySelector('#gp-css-dot')?.addEventListener('click', enterCssMode);

    const updateCustom = (patch, rerender = false) => {
        const st = getSettings();
        st.themeCustom = { ...normalizedThemeCustom(st.themeCustom), ...patch };
        saveSettingsDebounced();
        applySkin();
        if (rerender) renderAppearance(screen);
    };
    const bindRange = (id, key, outId, suffix) => {
        const el = screen.querySelector(id);
        el?.addEventListener('input', () => {
            screen.querySelector(outId).textContent = `${el.value}${suffix}`;
            updateCustom({ [key]: Number(el.value) });
        });
    };
    bindRange('#gp-wall-dark','wallpaperDarkness','#gp-wall-dark-out','%');
    bindRange('#gp-message-size','messageSize','#gp-message-size-out','px');
    bindRange('#gp-bubble-radius','bubbleRadius','#gp-bubble-radius-out','px');
    bindRange('#gp-theme-radius', 'radius', '#gp-radius-out', 'px');
    bindRange('#gp-theme-alpha', 'transparency', '#gp-alpha-out', '%');
    bindRange('#gp-theme-icons', 'iconScale', '#gp-icons-out', '%');
    screen.querySelector('#gp-accent-a')?.addEventListener('input', e => updateCustom({ accentA: e.target.value }));
    screen.querySelector('#gp-accent-b')?.addEventListener('input', e => updateCustom({ accentB: e.target.value }));
    screen.querySelector('#gp-theme-bg')?.addEventListener('input', e => updateCustom({ bg: e.target.value }));
    screen.querySelector('#gp-theme-bg-clear')?.addEventListener('click', () => updateCustom({ bg: null }, true));
    screen.querySelector('#gp-theme-text')?.addEventListener('input', e => updateCustom({ text: e.target.value }));
    screen.querySelector('#gp-theme-text-clear')?.addEventListener('click', () => updateCustom({ text: null }, true));
    screen.querySelector('#gp-theme-icon-a')?.addEventListener('input', e => updateCustom({ iconA: e.target.value }));
    screen.querySelector('#gp-theme-icon-b')?.addEventListener('input', e => updateCustom({ iconB: e.target.value }));
    screen.querySelector('#gp-theme-icons-clear')?.addEventListener('click', () => updateCustom({ iconA: null, iconB: null }, true));
    screen.querySelector('#gp-theme-font')?.addEventListener('change', e => updateCustom({ font: e.target.value }));

    // ── Стиль уведомлений: выбрала — сразу показываем, как выглядит ──
    screen.querySelectorAll('[data-toaststyle]').forEach(b => b.addEventListener('click', () => {
        getSettings().toastStyle = b.getAttribute('data-toaststyle');
        saveSettingsDebounced();
        renderAppearance(screen);
        showPhoneNotificationPreview();
    }));
    screen.querySelectorAll('[data-toast-position]').forEach(button=>button.addEventListener('click',()=>{
        getSettings().toastPosition=button.dataset.toastPosition;
        saveSettingsDebounced();
        screen.querySelectorAll('[data-toast-position]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
        refreshPhoneNotificationPosition();
        showPhoneNotificationPreview();
    }));
    screen.querySelector('#gp-set-lock')?.addEventListener('change', function () {
        getSettings().lockScreen = this.checked;
        saveSettingsDebounced();
    });
    screen.querySelector('#gp-set-timetag')?.addEventListener('change', function () {
        getSettings().timeTag = this.checked;
        saveSettingsDebounced();
        updatePhoneInjection();
    });

    // ── Свой аватар (иначе тянется из персоны ST) ──
    const meAvaFile = screen.querySelector('#gp-me-ava-file');
    screen.querySelector('#gp-me-ava-pick')?.addEventListener('click', () => meAvaFile?.click());
    meAvaFile?.addEventListener('change', async function () {
        const f = this.files?.[0];
        if (!f) return;
        try {
            setUserAvatar(await compressImage(f, 256, 0.85));
            renderAppearance(screen);
            toast('Аватар обновлён', 'fa-user');
        } catch (e) {
            toast('Не удалось загрузить фото', 'fa-circle-exclamation');
        } finally { this.value = ''; }
    });
    screen.querySelector('#gp-me-ava-clear')?.addEventListener('click', () => {
        setUserAvatar('');
        renderAppearance(screen);
        toast('Аватар убран', 'fa-check');
    });

    screen.querySelector('#gp-lock-appearance')?.addEventListener('click', () => editLockAppearance(screen,{render:()=>renderAppearance(screen),toast}));

    screen.querySelector('#gp-chat-defaults')?.addEventListener('click', () => editThreadAppearance(screen,null,{render:()=>renderAppearance(screen),toast},{scope:'all'}));

    // ── Обои (перенесены из панели расширения) ──
    const wallFile = screen.querySelector('#gp-app-wall-file');
    screen.querySelector('#gp-app-wall-pick')?.addEventListener('click', () => wallFile?.click());
    wallFile?.addEventListener('change', async function () {
        const f = this.files?.[0];
        if (!f) return;
        try {
            const dataUrl = await compressImage(f, 1080, 0.85);
            let src = dataUrl;
            try {
                const base64 = dataUrl.replace(/^data:image\/[a-z]+;base64,/i, '');
                src = await saveBase64AsFile(base64, 'glassphone', `wallpaper_${Date.now()}`, 'jpeg');
            } catch (e) { /* dataURL фолбэк */ }
            getSettings().wallpaper = src;
            saveSettingsDebounced();
            applyWallpaper();
            renderAppearance(screen);
            toast('Обои установлены', 'fa-image');
        } catch (e) {
            toast('Не удалось загрузить обои', 'fa-circle-exclamation');
        } finally { this.value = ''; }
    });
    screen.querySelector('#gp-app-wall-blur')?.addEventListener('click', () => {
        getSettings().wallpaperBlur = !getSettings().wallpaperBlur;
        saveSettingsDebounced();
        applyWallpaper();
        renderAppearance(screen);
    });
    screen.querySelector('#gp-app-wall-clear')?.addEventListener('click', () => {
        getSettings().wallpaper = '';
        saveSettingsDebounced();
        applyWallpaper();
        renderAppearance(screen);
        toast('Обои убраны', 'fa-check');
    });

    // ── Свой CSS (перенесён из панели расширения) ──
    const cssArea = screen.querySelector('#gp-app-css');
    if (cssArea) cssArea.value = s.customCss || '';
    const palette=screen.querySelector('#gp-css-palette');
    const saveCss=()=>{getSettings().customCss=cssArea?.value||'';saveSettingsDebounced();applySkin();};
    const refreshPalette=()=>{if(palette&&cssArea)mountCssPalette(palette,cssArea,saveCss,getSettings().lang==='en');};
    refreshPalette();
    screen.querySelector('#gp-app-css-apply')?.addEventListener('click', () => {
        getSettings().customCss = cssArea?.value || '';
        saveSettingsDebounced();
        applySkin();
        refreshPalette();
        toast('CSS применён', 'fa-check');
    });

    screen.querySelector('#gp-theme-reset')?.addEventListener('click', () => {
        getSettings().themeCustom = { accentA: null, accentB: null, bg: null, text: null, iconA: null, iconB: null, font: '', radius: 18, transparency: 10, iconScale: 100 };
        saveSettingsDebounced();
        applySkin();
        renderAppearance(screen);
        toast('Настройки темы сброшены', 'fa-rotate-left');
    });
    screen.querySelector('#gp-save-preset')?.addEventListener('click', () => {
        const name = prompt('Название пресета:', `Мой ${THEME_INFO.find(x => x.id === skin)?.name || 'стиль'}`)?.trim();
        if (!name) return;
        const st = getSettings();
        st.themePresets.push({
            id: `theme_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: name.slice(0, 32), skin: st.skin, custom: { ...normalizedThemeCustom(st.themeCustom) },
        });
        saveSettingsDebounced();
        renderAppearance(screen);
        toast(`Пресет «${name.slice(0, 32)}» сохранён`, 'fa-bookmark');
    });
    screen.querySelectorAll('[data-preset]').forEach(el => el.addEventListener('click', e => {
        if (e.target.closest('[data-delete-preset]')) return;
        const p = getSettings().themePresets.find(x => x.id === el.dataset.preset);
        if (!p) return;
        const presetSkin = LEGACY_SKINS[p.skin] || p.skin;
        getSettings().skin = SKINS.includes(presetSkin) ? presetSkin : 'indigo';
        getSettings().themeCustom = { ...normalizedThemeCustom(p.custom) };
        saveSettingsDebounced();
        applySkin();
        renderAppearance(screen);
        toast(`Пресет «${p.name}» применён`, 'fa-wand-magic-sparkles');
    }));
    screen.querySelectorAll('[data-delete-preset]').forEach(el => el.addEventListener('click', e => {
        e.stopPropagation();
        const st = getSettings();
        st.themePresets = st.themePresets.filter(x => x.id !== el.dataset.deletePreset);
        saveSettingsDebounced();
        renderAppearance(screen);
    }));

    // Экран перерисовывает СЕБЯ (мимо render()) — перевод надо накатить тут,
    // иначе после клика/пролистывания текст возвращался к русскому
    try { trDom(screen); } catch (e) { /* ignore */ }
}

// ── Экран «Сообщения» ──
// Генерация групп-чатов (как ТГ): модель придумывает чаты + участников +
// стартовую переписку. Группа создаётся через addGroup, а сообщения засеваются
// ОДНИМ призраком с tel:sms-тегами (chat-поле) — они попадают в треды как обычные
// групповые смс и в контекст модели по месту истории.
let _chatsGenBusy = false;
async function genGroupChats() {
    if (_chatsGenBusy) return;
    _chatsGenBusy = true;
    render();
    try {
        const existing = getThreadList().filter(t => t.isGroup).map(t => t.name);
        const arr = await generateGroupChats(existing);
        if (!Array.isArray(arr) || !arr.length) throw new Error('Чаты не сгенерировались — попробуй ещё раз');
        let seedTags = '';
        let created = 0;
        for (const g of arr.slice(0, 3)) {
            if (!g || !g.name) continue;
            const members = (Array.isArray(g.members) ? g.members : []).map(x => String(x).trim()).filter(Boolean).slice(0, 6);
            if (!members.length) continue;
            addGroup(String(g.name).slice(0, 40), members);
            created++;
            for (const msg of (Array.isArray(g.messages) ? g.messages : []).slice(0, 6)) {
                if (!msg || !msg.author || !msg.text) continue;
                seedTags += `<!--tel:sms:${JSON.stringify({ from: String(msg.author).slice(0, 40), chat: String(g.name).slice(0, 40), text: String(msg.text).slice(0, 400) })}-->\n`;
            }
        }
        if (!created) throw new Error('Чаты не сгенерировались — попробуй ещё раз');
        if (seedTags.trim()) await insertGhostReply('GlassPhone', seedTags.trim());
        updatePhoneInjection();
        applyChatHiding();
        toast(`Новых чатов: ${created}`, 'fa-comments');
    } catch (e) {
        console.error('[GlassPhone] genGroupChats failed:', e);
        toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
    } finally {
        _chatsGenBusy = false;
        if (currentScreen === 'list') render();
        updateFabBadge();
    }
}

function renderList(screen) {
    currentScreen = 'list';
    // Мэтчи из Тиндера сюда не попадают, пока не обменялись номерами: их
    // переписка живёт в самом приложении
    const list = getThreadList().filter(t => t.isGroup || !isInAppMatch(t.key));

    let rows = '';
    for (const t of list) {
        const lastText = t.last ? (t.last.voice ? 'Голосовое сообщение' : (t.last.text || (t.last.shot ? (t.last.shot.app==='st'?'История':'Пересланная публикация') : t.last.img || t.last.photoDesc ? 'Фото' : ''))) : '';
        const senderPrefix = t.last
            ? (t.last.dir === 'out' ? '<span class="gp-prev-you">Ты:</span> '
                : (t.isGroup && t.last.from ? `<span class="gp-prev-you">${esc(t.last.from)}:</span> ` : ''))
            : '';
        const preview = t.last
            ? `${senderPrefix}${esc(lastText.slice(0, 60))}`
            : '<span class="gp-prev-empty">Нет сообщений — напиши первым</span>';
        const time = t.last && t.last.time ? fmtTime(t.last.time) : '';
        const ava = t.isGroup
            ? (getContactAvatar(t.key) ? avatarHtml(t.name, getContactAvatar(t.key), 'gp-avatar gp-avatar-group') : `<div class="gp-avatar gp-avatar-group">${ic('fa-users')}</div>`)
            : avatarHtml(t.name, getContactAvatar(t.key));
        rows += `
        <div class="gp-row" data-key="${esc(t.key)}">
            ${ava}
            <div class="gp-row-mid">
                <div class="gp-row-name">${esc(t.name)}</div>
                <div class="gp-row-preview">${preview}</div>
            </div>
            <div class="gp-row-side">
                <div class="gp-row-time">${esc(time)}</div>
                ${t.unread > 0 ? `<div class="gp-unread">${t.unread > 9 ? '9+' : t.unread}</div>` : ''}
            </div>
        </div>`;
    }

    setHtmlKeepScroll(screen, '.gp-list', `
        <div class="gp-header">
            <button class="gp-iconbtn" id="gp-home-btn">${ic('fa-chevron-left')}</button>
            <div class="gp-list-header-space"></div>
            <button class="gp-iconbtn" id="gp-group-btn" title="Создать группу">${ic('fa-users')}</button>
            <button class="gp-iconbtn" id="gp-add-btn" title="Добавить контакт">${ic('fa-user-plus')}</button>
        </div>
        <div class="gp-list gp-message-list-flat">
            ${rows || `
            <div class="gp-empty">
                <div class="gp-empty-icon">${ic('fa-comment-slash')}</div>
                <div class="gp-empty-title">Пусто</div>
                <div class="gp-empty-text">Пока никто не дал тебе номер.<br>Получи номер в ролевой — контакт появится сам.<br>Или добавь вручную по кнопке&nbsp;${ic('fa-plus')}</div>
            </div>`}
        </div>`);

    screen.querySelector('#gp-home-btn')?.addEventListener('click', () => goto('home'));
    const contactApi={render,toast,changed:()=>{updatePhoneInjection();applyChatHiding();},open:key=>{currentThreadKey=key;goto('thread');},generate:()=>genGroupChats()};
    screen.querySelector('#gp-add-btn')?.addEventListener('click',()=>openPhoneContactEditor(screen,contactApi,{onSave:key=>contactApi.open(key)}));
    screen.querySelector('#gp-group-btn')?.addEventListener('click',()=>openGroupComposer(screen,contactApi));
    screen.querySelectorAll('.gp-row').forEach(row => {
        row.addEventListener('click', () => {
            currentThreadKey = row.getAttribute('data-key');
            currentScreen = 'thread';
            render();
        });
    });
}

// ── Экран треда ──

// Перезапись JSON-тега сообщения по позиции (tel:sms или tel:out маркер юзера).
// После записи позиции соседних тегов устаревают — но render() пересканирует чат.
async function rewriteSmsTag(m, t, mutate) {
    try {
        const ctx = SillyTavern.getContext();
        const chatMsg = ctx?.chat?.[m.idx];
        if (!chatMsg) { logFail('перезапись тега', `нет сообщения #${m.idx}`); return false; }
        // Позиция тега: сначала по точному тексту (индексы из scanChat посчитаны
        // по stripThink-версии и смещены, если модель писала в <think>),
        // затем — по сохранённым индексам как запасной вариант
        let start = -1, end = -1;
        let sourceText = String(chatMsg.mes || '');
        if (m.tagText) {
            const source = phoneMessageSources(chatMsg).find(item => item.text.includes(m.tagText));
            if (source) {
                sourceText = source.text;
                start = sourceText.indexOf(m.tagText);
                end = start + m.tagText.length;
            }
        }
        if (start === -1 && !m.tagText && Number.isInteger(m.tagStart) && Number.isInteger(m.tagEnd)) {
            start = m.tagStart; end = m.tagEnd;
        }
        if (start === -1) { logFail('перезапись тега', 'тег не найден в сообщении (правка/свайп?)'); return false; }
        const tag = sourceText.slice(start, end);
        const re = m.dir === 'out'
            ? /<!--\s*tel:out:(\{[\s\S]*?\})\s*-->/i
            : /<!--\s*tel:sms:(\{[\s\S]*?\})\s*-->/i;
        const jm = tag.match(re);
        if (!jm) { logFail('перезапись тега', `по позиции не тег: «${String(tag).slice(0, 40)}»`); return false; }
        let j = null;
        try { j = parsePhoneJson(jm[1]); } catch (e) { /* битый JSON от модели — соберём заново */ }
        if (!j) {
            if (m.dir === 'out') { logFail('перезапись тега', 'битый JSON в своём маркере'); return false; }
            j = { from: m.from, text: m.text || '' };
            if (t?.isGroup) j.chat = t.name;
            if (m.photoDesc) j.photo = m.photoDesc;
            if (m.voice) j.voice = true;
            if (m.img) j.img = m.img;
            if (m.shot) j.shot = m.shot;
        }
        const originalPhoto=j.photo;
        preserveSmsMedia(j,m);
        mutate(j);
        const kind = m.dir === 'out' ? 'out' : 'sms';
        if (!replacePhoneMessageTag(chatMsg, tag, `<!--tel:${kind}:${JSON.stringify(j)}-->`)) return false;
        m.tagText=`<!--tel:${kind}:${JSON.stringify(j)}-->`;m.tagStart=start;m.tagEnd=start+m.tagText.length;
        if(kind==='out'&&j.mediaKind==='circle'&&j.photo&&j.photo!==originalPhoto){
            const prefix=sourceText.slice(end).match(/^\n\[[^\n]+?\] \*(кружок|video message)(?=[:*])/i)?.[0];
            if(prefix){
                const previous=smsMediaDescription(originalPhoto);
                const before=previous&&!/^(gif|video)$/i.test(previous)?': '+previous+'*':'*';
                const next=m.tagText+prefix+': '+smsMediaDescription(j.photo)+'*';
                if(replacePhoneMessageTag(chatMsg,m.tagText+prefix+before,next)||replacePhoneMessageTag(chatMsg,m.tagText+prefix+'*',next))
                    ctx.updateMessageBlock?.(m.idx,chatMsg);
            }
        }
        const cached=getMeta().generatedChatMedia;
        const oldKey=chatMediaKey(m.idx,tag),newKey=chatMediaKey(m.idx,`<!--tel:${kind}:${JSON.stringify(j)}-->`);
        if(cached?.[oldKey]&&oldKey!==newKey){cached[newKey]={...cached[oldKey],...(j.img?{img:j.img}:{})};delete cached[oldKey];saveMeta();}
        // Подпись чата считается по длине и хвосту последнего сообщения:
        // правка в середине её не меняет, и кэш отдал бы дорисованное фото
        // как «ещё не готово». Сбрасываем явно.
        invalidateChatCache();
        await saveChatConditional();
        logOk('перезапись тега', `${kind} #${m.idx}`);
        return true;
    } catch (e) {
        console.warn('[GlassPhone] rewriteSmsTag failed:', e);
        logFail('перезапись тега', String(e?.message || e));
        return false;
    }
}

// ── Голосовые: дорожка детерминирована текстом (стабильна между рендерами),
// длительность оценивается по числу слов (~2.4 слова/сек, 0:02–3:00)
function voiceBars(seed, n = 27) {
    let h = 2166136261;
    for (const ch of String(seed)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    const bars = [];
    for (let i = 0; i < n; i++) {
        h = Math.imul(h ^ (h >>> 13), 1103515245) + 12345;
        bars.push(22 + (Math.abs(h) % 78));
    }
    return bars;
}
function voiceDurationSec(text) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.min(180, Math.max(2, Math.round(words / 2.4)));
}
function fmtVoiceDur(sec) {
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}
function voiceBubbleHtml(m) {
    const dur = voiceDurationSec(m.text);
    const bars = voiceBars((m.from || '') + m.text)
        .map(h => `<span style="height:${h}%"></span>`).join('');
    // ВАЖНО: одной строкой, без переносов — .gp-bubble имеет white-space:pre-wrap,
    // и литеральные \n из шаблона рендерятся пустыми строками (жирный пузырь)
    return `<div class="gp-voice" style="--gp-voice-dur:${dur}s"><button class="gp-voice-play" data-voiceplay aria-label="Воспроизвести">${ic('fa-play')}</button><div class="gp-voice-wave">${bars}</div><span class="gp-voice-dur">${fmtVoiceDur(dur)}</span></div>${m.text ? `<div class="gp-voice-tr">${esc(m.text)}</div>` : ''}`;
}

function pendingSmsHtml({attachment,text},index){
    const circle=attachment?.mediaKind==='circle';
    const media=circle?circleHtml(attachment.image):attachment?.image
        ? `<div class="gp-bubble-img${attachment.mediaKind==='sticker'?' gp-chat-sticker':''}">${phoneMediaHtml(attachment.image,{zoom:false})}</div>`:'';
    const separate=circle&&text.trim();
    return `<div class="gp-bubble-wrap gp-out gp-pending-message">
        ${separate?media:''}
        <div class="gp-bubble">${separate?'':media}${esc(text)}<button type="button" class="gp-sms-del" data-queue-remove="${index}" aria-label="Убрать из серии">×</button></div>
        <div class="gp-bubble-time">В серии · не отправлено</div></div>`;
}

function appendPendingSms(key,input){
    const msgs=document.getElementById('gp-msgs'),queue=smsQueue(key);
    if(!msgs||!input||currentThreadKey!==key)return render();
    msgs.querySelector('.gp-empty-thread')?.remove();
    document.querySelector('#gp-screen .gp-sms-attach')?.remove();
    msgs.insertAdjacentHTML('beforeend',pendingSmsHtml(queue.at(-1),queue.length-1));
    document.getElementById('gp-voice-toggle')?.classList.remove('gp-voice-armed');
    input.placeholder=lang()==='en'?'Another SMS or send the batch':'Ещё СМС или стрелка — отправить';
    input.dispatchEvent(new Event('input'));
    msgs.scrollTop=msgs.scrollHeight;
}

function renderThread(screen) {
    const t = getThread(currentThreadKey);
    if (!t) { currentScreen = 'list'; renderList(screen); return; }
    const previousList=screen.querySelector('#gp-msgs');
    const scrollState=previousList?.dataset.threadKey===t.key?rememberSmsScroll(previousList):null;
    const reactionAvatar=avatarForAuthor('user');
    const reactionBotAvatar=name=>getContactAvatar(name)||(!t.isGroup?getContactAvatar(t.key):'');
    const _smsDraftImage=getSmsAttachment(t.key)?.image;
    const queued=smsQueue(t.key);
    markRead(t.key);
    updateFabBadge();

    let bubbles = '';
    let lastDay = '';
    const photoEvents = t.isGroup ? getMeta().groupPhotoEvents?.[t.key] || [] : [];
    let nextPhoto = 0;
    for (let mi = 0; mi <= t.messages.length;) {
        const message = t.messages[mi];
        const nextEvent = photoEvents[nextPhoto];
        const photo = nextEvent && (!message || nextEvent.beforeIndex <= message.idx) ? nextEvent : null;
        if (!message && !photo) break;
        if (photo) nextPhoto++;
        const m = photo ? {time:new Date(photo.rpAt)} : message;
        if (m.time) {
            const day = `${m.time.getDate()}.${m.time.getMonth()}.${m.time.getFullYear()}`;
            if (day !== lastDay) {
                lastDay = day;
                // m.time уже в RP-шкале — сравниваем с RP «сейчас»
                const rpDt = getRpDateTime();
                const now = rpDt
                    ? new Date(rpDt.year, rpDt.month - 1, rpDt.day)
                    : new Date();
                const isToday = now.getFullYear() === m.time.getFullYear() && now.getMonth() === m.time.getMonth() && now.getDate() === m.time.getDate();
                const label = isToday ? 'Сегодня' : `${String(m.time.getDate()).padStart(2, '0')}.${String(m.time.getMonth() + 1).padStart(2, '0')}`;
                bubbles += `<div class="gp-day"><span>${label}</span></div>`;
            }
        }
        if (photo) {
            const caption = photo.actor + (lang()==='en' ? ' updated the group photo' : ' обновил(а) фотографию группы');
            bubbles += `<div class="gp-group-photo-event" data-gp-content><span>${esc(caption)}</span><img src="${esc(photo.image)}" alt="" loading="lazy" data-zoom></div>`;
            continue;
        }
        const tm = m.time ? fmtTime(m.time) : '';
        // Фото в смс: реальное (юзер приложила) или заглушка с описанием (ММС от персонажа)
        let media = '';
        const circle=m.mediaKind==='circle';
        if(circle&&m.img){
            media=circleHtml(m.img);
        } else if (m.img) {
            // Переген доступен только для ММС с описанием (без описания нечего рисовать)
            const genKey = m.eventId || `${m.idx}:${m.tagStart}`;
            const busy = _mmsGenBusy.has(genKey);
            const regenBtn = m.photoDesc && !isVideoMedia(m.img)
                ? `<button class="gp-mms-gen" data-mmsgen="${mi}" title="Перегенерировать фото" ${busy ? 'disabled' : ''}>${ic(busy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}</button>` : '';
            media = `<div class="gp-bubble-img">${phoneMediaHtml(m.img)}${regenBtn}</div>`;
        } else if (m.photoDesc) {
            const genKey = m.eventId || `${m.idx}:${m.tagStart}`;
            const busy = _mmsGenBusy.has(genKey);
            media = circle ? `<div class="gp-video-circle gp-circle-prompt"><button type="button" data-mmsgen="${mi}" ${busy?'disabled':''}>${ic(busy?'fa-spinner fa-spin':'fa-video')} ${lang()==='en'?'Generate video':'Создать кружок'}</button><small>${esc(m.photoDesc)}</small>${busy?stopGenBtn(genKey):''}</div>` : `<div class="gp-bubble-img gp-bubble-img-gen" style="${avatarStyle((m.from || t.name) + m.photoDesc)}"><span>${ic('fa-image')}</span><i data-mmsdesc="${esc(genKey)}">${esc(m.photoDesc)}</i><button class="gp-mms-gen" data-mmsgen="${mi}" title="Сгенерировать фото" ${busy ? 'disabled' : ''}>${ic(busy ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles')}</button>${busy ? stopGenBtn(genKey) : ''}</div>`;
        }
        // В группе подписываем отправителя входящих — КАЖДОМУ свой цвет
        // (тот же хэш, что у аватара-градиента → цвет ника совпадает с аватаром)
        const senderLabel = t.isGroup && m.dir === 'in' && m.from
            ? `<div class="gp-bubble-sender" style="color:${senderColor(m.from)}">${esc(m.from)}</div>` : '';
        if(m.mediaKind==='sticker')media=media.replace('gp-bubble-img','gp-bubble-img gp-chat-sticker');
        const separateMedia=(circle||m.mediaKind==='sticker'&&m.img)&&!!m.text?.trim();
        const body = (m.actor?`<small class="gp-device-actor">С телефона отправил(а): ${esc(m.actor)}</small>`:'')+(m.voice ? voiceBubbleHtml(m) : esc(m.text));
        const reactions = smsReactions(m);
        const reactChip=smsReactionChips(m,reactionAvatar,getUserName().slice(0,1),reactionBotAvatar);
        bubbles += `
        <div class="gp-bubble-wrap ${m.dir === 'out' ? 'gp-out' : 'gp-in'}${reactions.length ? ' gp-has-react' : ''}">
            ${separateMedia?media:''}
            <div class="gp-bubble${circle&&!separateMedia?' gp-circle-bubble':''}${!circle&&m.img&&m.mediaKind!=='sticker'?' gp-photo-bubble':''}${m.voice ? ' gp-bubble-voice' : ''}${m.mediaKind==='sticker'&&m.img&&!m.text?.trim()?' gp-sticker-bubble':''}${m.text?.trim()?' gp-has-message-text':''}" data-bmi="${mi}">${senderLabel}${separateMedia?'':media}${shotHtml(m)}${!circle&&m.img&&m.mediaKind!=='sticker'?`<div class="gp-photo-caption">${body}</div>`:body}<button class="gp-sms-del" data-smsdel="${mi}" title="Удалить">${ic('fa-xmark')}</button>${reactChip}</div>
            ${tm || mi===t.messages.length-1 ? `<div class="gp-bubble-time gp-sms-message-foot">${tm?`<span>${esc(tm)}</span>`:''}${mi===t.messages.length-1?`<button type="button" class="gp-sms-inline-regen" id="gp-regen" title="${m.dir==='in'?'Другой ответ':'Получить ответ'}" aria-label="${m.dir==='in'?'Другой ответ':'Получить ответ'}" ${sending?'disabled':''}>${ic('fa-rotate-right')}</button>`:''}</div>` : ''}
        </div>`;
        mi++;
    }

    const typing = typingKey === t.key
        ? `<div class="gp-bubble-wrap gp-in gp-typing-wrap"><div class="gp-bubble gp-typing"><span></span><span></span><span></span></div></div>`
        : '';
    const pendingBubbles=queued.map(pendingSmsHtml).join('');

    const headerAva = t.isGroup
        ? `<div class="gp-avatar gp-avatar-sm gp-avatar-group">${ic('fa-users')}</div>`
        : `<span id="gp-ava-btn" title="Клик — загрузить фото контакта" style="cursor:pointer">${avatarHtml(t.name, getContactAvatar(t.key), 'gp-avatar gp-avatar-sm')}</span>`;
    const blocked = !t.isGroup && isSmsBlocked(t.key);
    // Человек из Тиндера: показываем это прямо в шапке и даём вернуться к анкете —
    // иначе всё, что модель про него знает, для юзера невидимо
    const tinMatch = t.isGroup ? null : matchByContactKey(t.key);
    const subLine = t.isGroup
        ? (t.members?.length ? t.members.join(', ') : 'групповой чат')
        : tinMatch
            ? `${blocked ? 'заблокирован · ' : ''}${tinMatch.inApp ? 'чат в Тиндере' : 'из Тиндера'} · ${tinMatch.age}`
            : `${blocked ? 'заблокирован · ' : ''}${t.number || 'номер неизвестен'} · ${handleFor(`contact:${t.key}`, t.name)}`;

    screen.innerHTML = `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            ${headerAva}
            <input type="file" id="gp-ava-file" accept="image/*" style="display:none">
            <div class="gp-thread-title">
                <div class="gp-row-name" id="gp-rename" title="Нажми, чтобы переименовать" style="cursor:pointer"><span>${esc(t.name)}</span><i class="fa-solid fa-pen gp-rename-pen"></i></div>
                <div class="gp-thread-number">${esc(subLine)}</div>
            </div>
            ${tinMatch ? `<button class="gp-iconbtn gp-tin-openbtn" id="gp-tin-open" title="Анкета в Тиндере">${ic('fa-fire')}</button>` : ''}

            ${!t.isGroup && !tinMatch?.inApp ? `<button class="gp-iconbtn" id="gp-nick" title="Ник для соцсетей">${ic('fa-at')}</button>` : ''}
            ${!t.isGroup ? `<button class="gp-iconbtn${blocked ? ' gp-danger' : ''}" id="gp-sms-block" title="${blocked ? 'Разблокировать SMS' : 'Заблокировать SMS'}">${ic(blocked ? 'fa-lock-open' : 'fa-ban')}</button>` : ''}
            ${t.isGroup ? `<button class="gp-iconbtn" id="gp-add-member" title="Добавить участника">${ic('fa-user-plus')}</button>` : ''}
            ${t.isGroup && (t.members || []).length ? `<button class="gp-iconbtn" id="gp-kick-member" title="Убрать участника">${ic('fa-user-minus')}</button>` : ''}
            <button class="gp-iconbtn" id="gp-thread-style" title="Обои переписки">${ic('fa-image')}</button>
            <button class="gp-iconbtn gp-danger" id="gp-del" title="Удалить ${t.isGroup ? 'чат' : 'контакт'}">${ic('fa-trash-can')}</button>
        </div>
        <div class="gp-msgs" id="gp-msgs">
            ${bubbles || pendingBubbles ? bubbles+pendingBubbles : `<div class="gp-empty gp-empty-thread"><div class="gp-empty-icon">${ic('fa-message')}</div><div class="gp-empty-text">Начни переписку — сообщение попадёт<br>прямо в ролевую</div></div>`}
            ${typing}
        </div>
        ${_smsDraftImage ? `<div class="gp-sms-attach">${getSmsAttachment(t.key)?.mediaKind==='circle'?circleHtml(_smsDraftImage):phoneMediaHtml(_smsDraftImage,{zoom:false})}<span>Медиа приложено</span><button class="gp-iconbtn gp-danger" id="gp-attach-clear">${ic('fa-xmark')}</button></div>` : ''}
        <div class="gp-inputbar">
            <button class="gp-iconbtn" id="gp-attach" title="Приложить фото">${ic('fa-paperclip')}</button>
            <button class="gp-iconbtn${_smsDraftVoice ? ' gp-voice-armed' : ''}" id="gp-voice-toggle" title="Голосовое сообщение">${ic('fa-microphone')}</button>
            <textarea id="gp-input" rows="1" placeholder="${_smsDraftVoice ? 'Расшифровка голосового...' : queued.length ? 'Ещё СМС или стрелка — отправить' : 'Сообщение...'}"></textarea>
            <button class="gp-send" id="gp-send" aria-label="${queued.length?'Отправить всю серию':'Отправить'}" title="${queued.length?'Отправить всю серию':'Отправить'}" ${sending ? 'disabled' : ''}>${ic('fa-paper-plane')}</button>
        </div>`;

    const threadApi = {render,toast,deleted:()=>{currentScreen='list';currentThreadKey=null;render();updateFabBadge();},changed:()=>{updatePhoneInjection();applyChatHiding();},call:contact=>{const pending=startPhoneCall(contact);goto('phone');pending.finally(()=>render()).catch(e=>toast(e.message,'fa-circle-exclamation'));}};
    threadApi.groupPhoto = updateGroupPhoto;
    threadApi.shareContactName = (key,text) => {
        if (sending || batchSending) { toast('Дождись текущего ответа'); return; }
        void doSend(key,{text});
    };
    decorateThreadHeader(screen,t,threadApi);
    bindMessageForwarding(screen, {
        view: 'sms:' + t.key, header: screen.querySelector('.gp-thread-header'), composer: screen.querySelector('.gp-inputbar'),
        contextMenu:false,
        rows: screen.querySelectorAll('[data-bmi]'), messages: t.messages,
        key: (message, index) => message.eventId || String(message.idx) + ':' + index,
        snapshot: message => forwardMessageSnapshot(message, { user: getUserName(), peer: t.originalName || t.name }),
        sourceApp: 'sms', peer: t.name, forward: openShareSheet,
    });
    applyThreadAppearance(screen,t.key);
    screen.querySelector('#gp-thread-style')?.addEventListener('click',()=>editThreadAppearance(screen,t.key,{render,toast}));
    const msgs = screen.querySelector('#gp-msgs');
    bindCircles(msgs);
    msgs.addEventListener('click',event=>{
        const remove=event.target.closest('[data-queue-remove]');
        if(!remove||batchSending)return;
        smsQueue(t.key).splice(Number(remove.dataset.queueRemove),1);
        render();
    });
    if(msgs){msgs.dataset.threadKey=t.key;if(scrollState)msgs.classList.add('gp-preserve-scroll');restoreSmsScroll(msgs,scrollState);}

    screen.querySelector('#gp-back')?.addEventListener('click', () => {
        currentScreen = 'list';
        currentThreadKey = null;
        render();
    });
    // Аватар контакта: клик → загрузка фото (сжимается до 128px)
    const avaBtn = screen.querySelector('#gp-ava-btn');
    const avaFile = screen.querySelector('#gp-ava-file');
    avaBtn?.addEventListener('click', () => avaFile?.click());
    avaFile?.addEventListener('change', async () => {
        const file = avaFile.files?.[0];
        if (!file) return;
        try {
            const dataUrl = await compressImage(file, 128, 0.85);
            setContactAvatar(t.key, dataUrl);
            render();
        } catch (e) {
            toast('Не удалось загрузить фото', 'fa-circle-exclamation');
        }
    });
    // Переименование контакта (отображаемое имя; матч смс по исходному имени сохраняется)
    screen.querySelector('#gp-rename')?.addEventListener('click', () => {
        const nn = prompt('Новое имя контакта:', t.name);
        if (nn === null) return;
        renameContact(t.key, nn.trim());
        updatePhoneInjection();
        render();
    });
    // Ник контакта для соцсетей (@handle)
    screen.querySelector('#gp-tin-open')?.addEventListener('click', () => {
        if (!tinMatch) return;
        _tinProfileId = tinMatch.id;
        _tinFromThread = t.key;
        goto('tinprofile');
    });
    screen.querySelector('#gp-nick')?.addEventListener('click', () => {
        const cur = handleFor(`contact:${t.key}`, t.name);
        const nick = prompt(`Ник для ${t.name} в соцсетях (без @):`, cur.replace(/^@/, ''));
        if (nick === null) return;
        setContactHandle(t.key, nick);
        updatePhoneInjection();
        render();
    });
    screen.querySelector('#gp-sms-block')?.addEventListener('click', () => {
        if (blocked) {
            if (!confirm(`Разблокировать SMS от «${t.name}»?`)) return;
            unblockSmsContact(t.key);
            toast(`SMS от «${t.name}» разблокированы`, 'fa-lock-open');
        } else {
            if (!confirm(`Заблокировать SMS от «${t.name}»? Новые сообщения не будут попадать в телефон.`)) return;
            blockSmsContact(t.key);
            toast(`SMS от «${t.name}» заблокированы`, 'fa-ban');
        }
        updatePhoneInjection();
        render();
        updateFabBadge();
    });

    // Скрепка: приложить фото к смс
    const preview=screen.querySelector('.gp-sms-attach');if(preview)bindCircles(preview);
    const attachBtn = screen.querySelector('#gp-attach');
    attachBtn?.addEventListener('click', () => openSmsAttachments(screen,t,{attached:render}));
    screen.querySelector('#gp-attach-clear')?.addEventListener('click', () => {
        setSmsAttachment(t.key,null);
        render();
    });

    // Микрофон: следующее сообщение уйдёт голосовым (текст = расшифровка).
    // Сохраняем черновик текста через перерисовку.
    screen.querySelector('#gp-voice-toggle')?.addEventListener('click', () => {
        _smsDraftVoice = !_smsDraftVoice;
        const draft = screen.querySelector('#gp-input')?.value || '';
        render();
        const inp = document.getElementById('gp-input');
        if (inp) { inp.value = draft; inp.focus(); }
    });

    // «Проигрывание» голосового: подсветка бежит по дорожке ровно длительность
    screen.querySelectorAll('[data-voiceplay]').forEach(btn => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const box = btn.closest('.gp-voice');
        if (!box) return;
        const playing = box.classList.toggle('gp-playing');
        btn.innerHTML = ic(playing ? 'fa-pause' : 'fa-play');
        clearTimeout(box._gpVoiceTimer);
        if (playing) {
            const dur = parseFloat(box.style.getPropertyValue('--gp-voice-dur')) || 3;
            box._gpVoiceTimer = setTimeout(() => {
                box.classList.remove('gp-playing');
                btn.innerHTML = ic('fa-play');
            }, dur * 1000);
        }
    }));

    screen.querySelector('#gp-kick-member')?.addEventListener('click', () => openGroupMembers(screen,t,threadApi,true));
    screen.querySelector('#gp-add-member')?.addEventListener('click', () => openGroupMembers(screen,t,threadApi));
    screen.querySelector('#gp-del')?.addEventListener('click', () => confirmThreadDeletion(screen,t,threadApi));

    const input = screen.querySelector('#gp-input');
    const sendBtn = screen.querySelector('#gp-send');
    let growFrame=0;
    const autoGrow = () => {
        if(growFrame)return;
        growFrame=requestAnimationFrame(()=>{
            growFrame=0;if(!input.isConnected)return;
            input.style.height='auto';input.style.height=Math.min(110,input.scrollHeight)+'px';
        });
    };
    input?.addEventListener('input', autoGrow);
    const updateSendLabel=()=>{const label=input.value.trim()||getSmsAttachment(t.key)?.image?'Добавить сообщение в серию':smsQueue(t.key).length?'Отправить всю серию и получить ответ':'Отправить';if(sendBtn.title!==label)sendBtn.title=label;if(sendBtn.getAttribute('aria-label')!==label)sendBtn.setAttribute('aria-label',label);};
    input?.addEventListener('input',updateSendLabel);
    updateSendLabel();
    input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            doSend(t.key);
        }
    });
    sendBtn?.addEventListener('click', () => doSend(t.key));
    screen.querySelector('#gp-regen')?.addEventListener('click', () => doRegen(t.key));
    bindSmsReactions(screen,t,{
        avatar:reactionAvatar,initial:getUserName().slice(0,1),avatarForBot:reactionBotAvatar,
        persist:(message,values)=>rewriteSmsTag(message,t,j=>{delete j.react;j.reactions=values;}),
        saved:({message,reaction,removing})=>{
            if(!removing&&message.dir==='in')logSocialToChat(getUserName()+' ставит реакцию «'+reaction.ru+'» на сообщение '+(message.from||t.name)+': «'+String(message.text||message.photoDesc||'').slice(0,80)+'»',{priv:true});
            applyChatHiding();
        },failed:()=>toast('Не получилось','fa-circle-exclamation'),
    });

    // Генерация фото по описанию ММС (заглушка → реальная картинка).
    // Результат пишем в img прямо в tel:sms тег — переживает пересканирование.
    screen.querySelectorAll('[data-mmsgen]').forEach(b => b.addEventListener('click', async (e) => {
        e.stopPropagation();
        const mi = parseInt(b.getAttribute('data-mmsgen'));
        const m = t.messages[mi];
        if (!m || !m.photoDesc) return;
        const genKey = m.eventId || `${m.idx}:${m.tagStart}`;
        if (_mmsGenBusy.has(genKey)) return;
        if (m.mediaKind==='circle'){
            const owner=getMeta();
            openSmsImageCreator(screen,t,{sender:m.dir==='in'?(m.from||t.originalName||t.name):null,prompt:m.photoDesc,save:async({image,description})=>{
                if(getMeta()!==owner)return;
                const saved=await rewriteSmsTag(m,t,j=>{j.img=image;j.photo=description;});
                if(!saved)toast('Сообщение не найдено');
                render();
            }},isGifMedia(m.img)?'gif':true);
            return;
        }
        if (!_imgGenReady) {
            const ready = await isImageGenAvailable();
            if (!ready) {
                toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation');
                return;
            }
            _imgGenReady = true;
        }
        _mmsGenBusy.add(genKey);
        render();
        try {
            // Своё отправленное фото снимала она сама, чужое — собеседник:
            // от этого зависит и реф, и кто в кадре
            const mine = m.dir === 'out';
            const author = mine ? getUserName() : (m.from || t.name);
            const src = await generatePostImage(
                { imgDesc: m.photoDesc, author, ak: mine ? 'user' : `contact:${keyOf(author)}`, kind: 'ig', mms: !mine,mediaKind:m.mediaKind,stickerCaption:m.stickerCaption||'',framing:m.mediaKind==='sticker'?'Single chibi sticker, expressive gesture, plain background, no photo framing, no phone UI':undefined,aspect:m.mediaKind==='sticker'?'1:1':undefined },
                (status) => {
                    const el = document.querySelector(`[data-mmsdesc="${CSS.escape(genKey)}"]`);
                    if (el) el.textContent = status;
                },
                genKey,
            );
            // Персистим через общий rewriteSmsTag: он ищет тег по его ТЕКСТУ.
            // (Раньше здесь была своя копия логики, резавшая по индексам —
            // а они посчитаны по stripThink-версии и съезжают, если модель
            // писала в <think>: картинка генерилась, но молча терялась.)
            const sticker=m.mediaKind==='sticker'?saveSticker(getMeta(),{image:src,description:m.photoDesc,caption:m.stickerCaption||''}):null;if(sticker)saveMeta();
            const saved = await rewriteSmsTag(m, t, (j) => { j.img = src;if(sticker){j.mediaKind='sticker';j.stickerId=sticker.id;j.stickerCaption=sticker.caption;} });
            if (saved) {
                m.img = src;              // мгновенно, до пересканирования
                toast('Фото готово', 'fa-image');
            } else {
                logFail('ММС-фото', 'тег не найден — картинка не сохранена');
                toast('Фото сгенерилось, но не привязалось к сообщению', 'fa-circle-exclamation');
            }
        } catch (err) {
            if (err?.name === 'ImageGenCancelled' || err?.name === 'AbortError') {
                toast('Генерация остановлена', 'fa-circle-stop');
            } else {
                console.error('[GlassPhone] MMS image gen failed:', err);
                toast(`Не получилось: ${String(err?.message || err).slice(0, 60)}`, 'fa-circle-exclamation');
            }
        } finally {
            _mmsGenBusy.delete(genKey);
            render();
        }
    }));

    // Скрин поста: тап открывает исходный пост в его приложении
    screen.querySelectorAll('[data-shot]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        openShot(b.getAttribute('data-shot'));
    }));

    // Удаление одного сообщения — и из телефона, и из истории чата
    screen.querySelectorAll('[data-smsdel]').forEach(b => b.addEventListener('click', async (e) => {
        e.stopPropagation();
        const mi = parseInt(b.getAttribute('data-smsdel'));
        const msg = t.messages[mi];
        if (!msg) return;
        if (!confirm('Удалить это сообщение? Оно уйдёт и из истории чата.')) return;
        logAct('удаление смс', `${msg.dir === 'in' ? 'входящее' : 'своё'} #${msg.idx}`);
        const ok = await deleteSmsFromChat(msg);
        if (!ok) { render(); return; }
        render();
        updatePhoneInjection();
        applyChatHiding();
        updateFabBadge();
        toast('Сообщение удалено', 'fa-trash-can');
    }));
    // Фокус только при первом входе в тред: при перерисовке (реакция, тап по
    // фото, новое сообщение) экран больше не прыгает к полю ввода
    const focusKey = draftScope();
    if (_lastFocusKey !== focusKey) {
        _lastFocusKey = focusKey;
        input?.focus();
    }
}

// ── Перегенерация последнего ответа персонажа (замена свайпа для скрытых смс) ──
async function doRegen(key) {
    if (sending || !phoneActivityAllowed()) return;
    const owner = getMeta(), version = getSettings().phoneActivityVersion;
    const thread = getThread(key), last = thread?.messages.at(-1);
    if (!last) return;
    const ctx = SillyTavern.getContext(), source = ctx.chat?.[last.idx];
    const batch = last.dir === 'in' ? thread.messages.filter(message => message.dir === 'in' && message.idx === last.idx) : [];
    const messages = thread.messages.filter(message => !batch.includes(message));
    sending = true;
    typingKey = key;
    render();
    try {
        const images=[],circles=[];
        const lastBatch=messages.at(-1)?.batchId;
        for(let i=messages.length-1;i>=0&&messages[i].dir==='out'&&messages[i].batchId===lastBatch;i--){
            if(messages[i].img)images.unshift(messages[i].img);
            if(messages[i].mediaKind==='circle'&&messages[i].img)circles.unshift(messages[i].img);
        }
        const reply = await generatePrivateSmsReply({ circles,image:images.length?images:null, threadKey:key, contactName:thread.originalName || thread.name,
            isGroup:thread.isGroup, members:thread.members || [], messages, regenerate:batch.length > 0 });
        if (getMeta() !== owner || !phoneActivityAllowed(version)) return;
        const tags = privateSmsReplyTags(thread, reply);
        if (batch.length) {
            // Replace only this thread's SMS tags; keep story prose, other
            // recipients, and already applied financial/calendar events intact.
            if (ctx.chat?.[last.idx] !== source || batch.some(message => !getPhoneMessageText(source).includes(message.tagText))) return;
            batch.forEach((message, index) => replacePhoneMessageTag(source, message.tagText, index ? '' : tags));
            invalidateChatCache();
            await saveChatConditional();
            ctx.printMessages?.();
        } else {
            await insertGhostReply(thread.originalName || thread.name, tags);
        }
        updatePhoneInjection();
    } catch (e) {
        if (e.name === 'AbortError') return;
        console.error('[GlassPhone] regen failed:', e);
        toast('Не удалось перегенерировать', 'fa-circle-exclamation');
    } finally {
        sending = false;
        typingKey = null;
        render();
        updateFabBadge();
        applyChatHiding();
    }
}

// ── Compatibility route for callers that open the old add-contact screen. ──
function renderAdd(screen){renderList(screen);const api={render,toast,changed:()=>{updatePhoneInjection();applyChatHiding();}};openPhoneContactEditor(screen,api,{onSave:key=>{currentThreadKey=key;goto('thread');}});}

// ═══ TWITTER ═══

// Отображаемый ник: для юзера/контактов — кастомный из настроек, иначе сохранённый
function dispHandle(item) {
    if (item.ak === 'user' || (typeof item.ak === 'string' && item.ak.startsWith('contact:'))) {
        return handleFor(item.ak, item.author);
    }
    return item.handle || makeHandle(item.author);
}

function twCard(t, { clickable = true } = {}) {
    const isUser = t.ak === 'user';
    const replyCount = t.replies?.length || 0;
    
    // Вложенная цитата
    let quoteHtml = '';
    if (t.quotedTweet) {
        quoteHtml = `
        <div class="gp-tw-quote">
            <div class="gp-tw-meta">
                <span class="gp-tw-name">${esc(t.quotedTweet.author)}</span>
                <span class="gp-tw-handle">${esc(t.quotedTweet.handle)}</span>
            </div>
            <div class="gp-tw-text">${esc(t.quotedTweet.text)}</div>
        </div>`;
    }

    return `
    <div class="gp-tw-card${clickable ? ' gp-clickable' : ''}" data-tweet="${esc(t.id)}">
        ${avatarHtml(t.author, avatarForAuthor(t.ak), 'gp-avatar gp-avatar-sm')}
        <div class="gp-tw-body">
            <div class="gp-tw-meta">
                <span class="gp-tw-name">${esc(t.author)}</span>
                <span class="gp-tw-handle">${esc(dispHandle(t))}</span>
                <span class="gp-tw-time">· ${esc(timeAgo(t.time,t.rpAt))}</span>
                ${isUser
                    ? `<button class="gp-tw-del" data-del="${esc(t.id)}" title="Удалить">${ic('fa-xmark')}</button>`
                    : `<button class="gp-tw-del" data-regen-tw="${esc(t.id)}" title="Перегенерировать пост">${ic('fa-rotate-right')}</button>
                       <button class="gp-tw-del gp-ban-btn" data-ban-tw="${esc(t.id)}" title="Заблокировать аккаунт">${ic('fa-ban')}</button>`}
            </div>
            <div class="gp-tw-text">${esc(t.text)}</div>
            ${quoteHtml}
            <div class="gp-tw-actions">
                <button class="gp-tw-act" data-open="${esc(t.id)}">${ic('fa-comment')}<span>${replyCount || ''}</span></button>
                <button class="gp-tw-act${t.rted ? ' gp-tw-on-rt' : ''}" data-rt="${esc(t.id)}">${ic('fa-retweet')}<span>${t.rts || ''}</span></button>
                <button class="gp-tw-act${t.liked ? ' gp-tw-on' : ''}" data-like="${esc(t.id)}">${appleReaction('heart')}<span>${t.likes || ''}</span></button>
                <button class="gp-tw-act" data-share-tw="${esc(t.id)}" title="Отправить в лс">${ic('fa-share')}</button>
            </div>
            ${performanceHtml(t)}
        </div>
    </div>`;
}

function bindTwCardActions(root, rerender) {
    bindSocialSystemLinks(root);
    root.querySelectorAll('[data-like]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation(); likeTweet(b.getAttribute('data-like')); rerender();
    }));
    root.querySelectorAll('[data-rt]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation(); rtTweet(b.getAttribute('data-rt')); rerender();
    }));
    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Удалить твит?')) { delTweet(b.getAttribute('data-del')); rerender(); }
    }));
    root.querySelectorAll('[data-regen-tw]').forEach(b => b.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (genBusy) return;
        genBusy = true; render();
        try {
            const ok = await regenerateTweet(b.getAttribute('data-regen-tw'));
            toast(ok ? 'Пост переписан' : 'Не получилось переписать пост', ok ? 'fa-x-twitter' : 'fa-circle-exclamation');
        } catch (err) {
            toast(`Не получилось: ${String(err?.message || err).slice(0, 60)}`, 'fa-circle-exclamation');
        } finally { genBusy = false; render(); }
    }));
    root.querySelectorAll('[data-ban-tw]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const tw = getTweets().find(x => x.id === b.getAttribute('data-ban-tw'));
        if (!tw) return;
        if (!confirm(`Заблокировать «${tw.author}»? Он больше не появится в ленте.`)) return;
        banAccount(tw.author);
        delTweet(tw.id);
        rerender();
        toast(`«${tw.author}» заблокирован`, 'fa-ban');
    }));
    root.querySelectorAll('[data-share-tw]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const tw = getTweets().find(x => x.id === b.getAttribute('data-share-tw'));
        if (tw) openShareSheet({ app: 'tw', id: tw.id, author: tw.author, text: String(tw.text || '').slice(0, 200) });
    }));
    root.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation(); currentTweetId = b.getAttribute('data-open'); goto('twthread');
    }));
    root.querySelectorAll('.gp-tw-card.gp-clickable').forEach(el => el.addEventListener('click', () => {
        currentTweetId = el.getAttribute('data-tweet'); goto('twthread');
    }));
}

function renderTw(screen) {
    currentScreen = 'tw';
    const tweets = getTweets();
    markFeedSeen('tw', tweets.length);

    setHtmlKeepScroll(screen, '.gp-feed', `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app">${brand('fa-x-twitter')}</div>
            <button class="gp-iconbtn" data-open-social title="Профиль и задания">${ic('fa-chart-line')}</button>
            <button class="gp-iconbtn" id="gp-tw-refresh" title="Пересобрать ленту заново" ${genBusy ? 'disabled' : ''}>${ic('fa-rotate')}</button>
            <button class="gp-iconbtn" id="gp-tw-gen" title="Дописать в ленту" ${genBusy ? 'disabled' : ''}>${genBusy ? ic('fa-spinner fa-spin') : ic('fa-wand-magic-sparkles')}</button>
        </div>
        <div class="gp-tw-compose">
            ${avatarHtml(getUserName(), avatarForAuthor('user'), 'gp-avatar gp-avatar-sm')}
            <input type="text" id="gp-tw-input" maxlength="280" placeholder="Что происходит?">
            <button class="gp-tw-handle-edit" id="gp-tw-handle" title="Изменить @ник">${esc(getUserHandle())}</button>
            <button class="gp-send gp-send-sm" id="gp-tw-post" disabled>${ic('fa-feather')}</button>
        </div>
        <div class="gp-feed" id="gp-tw-feed">
            ${tweets.length === 0
                ? `<div class="gp-empty"><div class="gp-empty-icon">${brand('fa-x-twitter')}</div><div class="gp-empty-title">Лента пуста</div><div class="gp-empty-text">Нажми ${ic('fa-wand-magic-sparkles')} — лента сгенерируется<br>по событиям твоей ролевой</div></div>`
                : tweets.map(t => twCard(t)).join('')}
        </div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    bindSocialSystemLinks(screen);

    const input = screen.querySelector('#gp-tw-input');
    const postBtn = screen.querySelector('#gp-tw-post');
    screen.querySelector('#gp-tw-handle')?.addEventListener('click', () => {
        const value = prompt('Твой @ник в Twitter', getUserHandle());
        if (value === null) return;
        setUserHandle(value);
        render();
    });
    input?.addEventListener('input', () => { postBtn.disabled = !input.value.trim(); });
    const doPost = async () => {
        const v = input?.value.trim();
        if (!v || genBusy) return;
        clearDraft('gp-tw-input');
        const userPost = postTweet(v);
        const ad = attachActiveAd('twitter', userPost);
        if (ad) toast(`Реклама ${ad.brand} опубликована`, 'fa-star');
        logSocialToChat(`${getUserName()} публикует твит: «${v}»`); // в историю чата (память/саммарайз)
        updatePhoneInjection(); // персонажи «видят» твит юзера
        
        genBusy = true;
        render();
        try {
            const before = (userPost.replies || []).length;
            const addedFeed = await generateTweetFeed();
            const addedComments = await generateTweetComments(userPost);
            updatePhoneInjection();
            logNewReplies('твитом', userPost.text, userPost.replies, before);
            await finalizeSocialPost('twitter', userPost, { addedComments, addedFeed });
        } catch (e) {
            console.error('[GlassPhone] tw feed auto-gen failed:', e);
            toast('Твит отправлен, но лента не обновилась', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'tw') render();
        }
    };
    postBtn?.addEventListener('click', doPost);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doPost(); } });

    screen.querySelector('#gp-tw-gen')?.addEventListener('click', async () => {
        if (genBusy) return;
        genBusy = true; render();
        try {
            const n = await generateTweetFeed();
            logFeedDigest('лента твиттера', getTweets().filter(t => t.ak !== 'user').slice(0, n));
            toast(n > 0 ? `Новых твитов: ${n}` : 'Не получилось — попробуй ещё раз', n > 0 ? 'fa-x-twitter' : 'fa-circle-exclamation');
        } catch (e) {
            console.error('[GlassPhone] tw feed failed:', e);
            toast('Ошибка генерации', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'tw') render();
        }
    });

    screen.querySelector('#gp-tw-refresh')?.addEventListener('click', async () => {
        if (genBusy) return;
        // Свои твиты остаются: пересобирается только то, что придумала модель
        if (!confirm('Пересобрать ленту заново?\n\nЧужие твиты заменятся новыми, твои останутся.')) return;
        genBusy = true; render();
        try {
            const n = await refreshFeed('tw');
            toast(n > 0 ? `Лента пересобрана: ${n}` : 'Не получилось — попробуй ещё раз', n > 0 ? 'fa-x-twitter' : 'fa-circle-exclamation');
        } catch (e) {
            toast(`Не получилось: ${String(e?.message || e).slice(0, 60)}`, 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'tw') render();
        }
    });

    bindTwCardActions(screen, () => render());
}

function renderTwThread(screen) {
    const t = getTweets().find(x => x.id === currentTweetId);
    if (!t) { goto('tw'); return; }
    const replies = t.replies || [];
    const canAuthorReply = typeof t.ak === 'string' && t.ak.startsWith('contact:');

    // Локальное состояние: на какой коммент отвечаем прямо сейчас
    let replyTargetId = null;

    setHtmlKeepScroll(screen, '.gp-feed', `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app">Тред</div>
            <button class="gp-iconbtn" id="gp-tw-comments" title="Сгенерировать обсуждение" ${genBusy ? 'disabled' : ''}>${genBusy ? ic('fa-spinner fa-spin') : ic('fa-comments')}</button>
        </div>
        <div class="gp-feed">
            ${twCard(t, { clickable: false })}
            <div class="gp-replies">
                ${replies.length === 0
                    ? `<div class="gp-empty-text gp-replies-empty">Комментариев нет — нажми ${ic('fa-comments')}</div>`
                    : replies.map(r => `
                    <div class="gp-reply">
                        ${avatarHtml(r.author, r.avatar || avatarForAuthor(r.ak), 'gp-avatar gp-avatar-xs')}
                        <div class="gp-reply-body">
                            <div class="gp-tw-meta">
                                <span class="gp-tw-name">${esc(r.author)}</span>
                                <span class="gp-tw-handle">${esc(dispHandle(r))}</span>
                                <span class="gp-tw-time">· ${esc(timeAgo(r.time,r.rpAt))}</span>
                                <button class="gp-reply-btn" data-replyto-tw="${esc(r.id)}" title="Ответить">${ic('fa-reply')}</button>
                                <button class="gp-reply-del" data-del-reply="${esc(r.id)}" title="Удалить">${ic('fa-xmark')}</button>
                            </div>
                            ${r.replyTo ? `<div class="gp-reply-to">${ic('fa-reply')} ${esc(r.replyTo.author)}</div>` : ''}
                            <div class="gp-tw-text">${esc(r.text)}</div>
                        </div>
                    </div>`).join('')}
            </div>
        </div>
        <div class="gp-inputbar">
            <textarea id="gp-input" rows="1" placeholder="Ответить..."></textarea>
            <button class="gp-send" id="gp-tw-reply" ${sending ? 'disabled' : ''}>${ic('fa-paper-plane')}</button>
        </div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('tw'));
    bindTwCardActions(screen, () => render());

    const input = screen.querySelector('#gp-input');

    // Клик на "Ответить" у конкретного коммента
    screen.querySelectorAll('[data-replyto-tw]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const rid = b.getAttribute('data-replyto-tw');
        const r = replies.find(x => x.id === rid);
        if (r && input) {
            replyTargetId = rid;
            input.value = `${r.handle} `;
            input.focus();
        }
    }));

    // Удаление реплаев
    screen.querySelectorAll('[data-del-reply]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        delTweetReply(t.id, b.getAttribute('data-del-reply'));
        render();
    }));

    screen.querySelector('#gp-tw-comments')?.addEventListener('click', async () => {
        if (genBusy) return;
        genBusy = true; render();
        try {
            const before = (t.replies || []).length;
            const n = await generateTweetComments(t);
            if (t.ak === 'user') await finalizeSocialPost('twitter', t);
            if (!n) toast('Не получилось — попробуй ещё раз', 'fa-circle-exclamation');
            if (t.ak === 'user') logNewReplies('твитом', t.text, t.replies, before);
        } catch (e) {
            console.error('[GlassPhone] tw comments failed:', e);
            toast('Ошибка генерации', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'twthread') render();
        }
    });

    const doReply = async () => {
        const v = input?.value.trim();
        if (!v || sending) return;
        
        let targetComment = null;
        if (replyTargetId) {
            targetComment = replies.find(x => x.id === replyTargetId);
        }
        
        // Добавляем реплай юзера (с указанием кому он отвечает)
        addTweetReply(t.id, v, null, 'user', targetComment);
        input.value = '';
        replyTargetId = null;
        render();

        sending = true;
        genBusy = true;
        render();
        try {
            const beforeGen = (t.replies || []).length;
            if (targetComment) {
                // Если ответили на конкретный коммент — генерим ответ его автора (если он контакт)
                await generateReplyToComment('tw', t, targetComment, v);
            } else if (canAuthorReply) {
                // Иначе генерим ответ автора треда (если он контакт)
                await generateAuthorReply('tw', t, v);
            }
            // После ответа юзера — генерим дополнительные реакции от других
            await generateTweetComments(t);
            // Журнал: её ответ + значимые ответы одной строкой
            const added = (t.replies || []).slice(beforeGen).filter(r => r.ak !== 'user');
            const cparts = added.map(r => `${r.author || 'Аккаунт'}: «${String(r.text || '').slice(0, 120)}»`);
            let line = `${getUserName()} отвечает под твитом ${t.author} («${String(t.text).slice(0, 50)}»): «${v}»`;
            if (cparts.length) line += ` — ответы: ${cparts.join('; ')}`;
            logSocialToChat(line);
        } catch (e) {
            console.error('[GlassPhone] author reply failed:', e);
        } finally {
            sending = false;
            genBusy = false;
            if (currentScreen === 'twthread') render();
        }
    };
    screen.querySelector('#gp-tw-reply')?.addEventListener('click', doReply);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doReply(); } });
}

// ═══ INSTAGRAM ═══

// Посты, для которых прямо сейчас генерится картинка (спиннер)
const _imgGenBusy = new Set();
// Посты, для которых прямо сейчас идёт вижн-описание фото
const _descBusy = new Set();

// Плашка под постом: описание фото — опциональный текст-дубль (для не-vision
// моделей и саммарайза; само фото и так уходит в чат с журнальной записью).
// Клик: вписать вручную; пустой ввод при пустом описании — описать вижном.
function imgDescNoteHtml(p) {
    if (!p.image) return '';
    if (_descBusy.has(p.id)) {
        return `<div class="gp-imgdesc-note">${ic('fa-spinner fa-spin')} <span>Смотрю на фото...</span></div>`;
    }
    return p.imgDesc
        ? `<div class="gp-imgdesc-note gp-clickable" data-editdesc="${esc(p.id)}" title="Клик — изменить">${ic('fa-eye')} <span>${esc(p.imgDesc)}</span></div>`
        : `<div class="gp-imgdesc-note gp-clickable" data-editdesc="${esc(p.id)}">${ic('fa-image')} <span>Фото ушло в чат вместе с постом. Текст-описание (для саммари) не задано — клик: вписать, или оставь пусто для вижна.</span></div>`;
}

function bindDescEdit(screen, p) {
    screen.querySelectorAll('[data-editdesc]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const v = prompt('Что на фото (текст для саммари и не-vision моделей).\nОставь пусто и нажми ОК — опишу вижном:', p.imgDesc || '');
        if (v === null) return;
        if (!v.trim() && !p.imgDesc) {
            _descBusy.add(p.id);
            render();
            describePostImage(p).then(() => {
                _descBusy.delete(p.id);
                updatePhoneInjection();
                render();
            }).catch(() => { _descBusy.delete(p.id); render(); });
            return;
        }
        p.imgDesc = v.trim().slice(0, 200);
        import('./state.js').then(m => m.saveMeta());
        updatePhoneInjection();
        render();
    }));
}

// Журнал веток: все новые реплики под постом/тредом юзера → одной скрытой строкой в чат.
function logNewReplies(kindLabel, postText, arr, beforeLen) {
    const added = (arr || []).slice(beforeLen).filter(r => r.ak !== 'user');
    if (!added.length) return;
    let line = `под её ${kindLabel}${postText ? ` («${String(postText).slice(0, 80)}»)` : ''}`;
    const parts = added.map(c => `${c.author || 'Аккаунт'}: «${String(c.text || '').trim()}»`);
    line += ` прокомментировали: ${parts.join('; ')}`;
    logSocialToChat(line);
}
// Доступна ли генерация картинок (кэш; уточняется асинхронно при первом рендере инсты)
let _imgGenReady = false;
isImageGenAvailable().then(v => { _imgGenReady = v; }).catch(() => {});

// key — тот же, по которому генерация зарегистрирована в social.js
// Кнопки «стоп» живут на разных экранах и перерисовываются — вешаем один
// делегат на контейнер, а не слушатель на каждую кнопку
function bindStopGen(screen) {
    if (screen.dataset.stopGenBound) return;
    screen.dataset.stopGenBound = '1';
    screen.addEventListener('click', (e) => {
        const btn = e.target.closest?.('[data-genstop]');
        if (!btn) return;
        e.stopPropagation();
        e.preventDefault();
        cancelImageGen(btn.getAttribute('data-genstop'));
    });
}

function stopGenBtn(key) {
    return `<button class="gp-gen-stop" data-genstop="${esc(key)}" title="Остановить генерацию" aria-label="Остановить">${ic('fa-xmark')}</button>`;
}

function igImageHtml(p) {
    if (p.image) {
        const busy = _imgGenBusy.has(p.id);
        // Cache-busting: если URL не data:, добавляем ?t= для принудительной перезагрузки
        const src = p.image.startsWith('data:') ? p.image : p.image + (p.image.includes('?') ? '&' : '?') + 't=' + (p._imgTs || '0');
        return `<div class="gp-ig-img gp-ig-img-has">
            ${phoneMediaHtml(src)}
            ${isVideoMedia(p.image) ? '' : busy
                ? `<div class="gp-ig-regen-overlay">${ic('fa-spinner fa-spin')}<div class="gp-ig-genstatus" data-genstatus="${esc(p.id)}">Перегенерация...</div>${stopGenBtn(p.id)}</div>`
                : `<button class="gp-ig-regenbtn" data-regenimg="${esc(p.id)}" title="Перегенерировать">${ic('fa-rotate-right')}</button>`}
        </div>`;
    }
    const busy = _imgGenBusy.has(p.id);
    // Сгенерированный «снимок»: стеклянная заглушка с описанием кадра.
    // Кнопка «нарисовать» всегда видна — доступность проверяется при клике.
    return `<div class="gp-ig-img gp-ig-img-gen" style="${avatarStyle(p.author + (p.imgDesc || ''))}">
        <div class="gp-ig-img-inner">
            ${busy ? ic('fa-spinner fa-spin') : ic('fa-image')}
            ${p.imgDesc ? `<div class="gp-ig-img-desc">${esc(p.imgDesc)}</div>` : ''}
            ${busy ? `<div class="gp-ig-genstatus" data-genstatus="${esc(p.id)}">Генерация...</div>${stopGenBtn(p.id)}` : ''}
            ${!busy ? `<button class="gp-ig-genbtn" data-genimg="${esc(p.id)}">${ic('fa-wand-magic-sparkles')} Нарисовать</button>` : ''}
        </div>
    </div>`;
}

function igCard(p, { clickable = true } = {}) {
    const isUser = p.ak === 'user';
    const handle = handleFor(p.ak, p.author);
    return `
    <div class="gp-ig-card" data-post="${esc(p.id)}">
        <div class="gp-ig-head">
            ${avatarHtml(p.author, avatarForAuthor(p.ak), 'gp-avatar gp-avatar-xs')}
            <span class="gp-ig-nameblock">
                <span class="gp-ig-name">${esc(p.author)}</span>
                <span class="gp-ig-handle">${esc(handle)}</span>
            </span>
            <span class="gp-tw-time">· ${esc(timeAgo(p.time,p.rpAt))}</span>
            <button type="button" class="gp-insta-post-menu" data-ig-menu="${esc(p.id)}" aria-label="Действия с публикацией">${bankIcon('Ellipsis')}</button><span hidden>
            ${isUser
                ? `<button class="gp-tw-del" data-del-ig="${esc(p.id)}" title="Удалить">${ic('fa-xmark')}</button>`
                : `<button class="gp-tw-del" data-regen-ig="${esc(p.id)}" title="Перегенерировать пост">${ic('fa-rotate-right')}</button>
                   <button class="gp-tw-del gp-ban-btn" data-ban-ig="${esc(p.id)}" title="Заблокировать аккаунт">${ic('fa-ban')}</button>`}</span>
        </div>
        <div class="${clickable ? 'gp-clickable' : ''}" data-open-ig="${esc(p.id)}">${igImageHtml(p)}</div>
        <div class="gp-ig-actions">
            <button class="gp-tw-act${p.liked ? ' gp-tw-on' : ''}" data-like-ig="${esc(p.id)}" aria-label="Нравится">${ic('fa-heart')}</button>
            <button class="gp-tw-act" data-open-ig2="${esc(p.id)}" aria-label="Комментарии">${bankIcon('MessageCircle')}</button>
            <button class="gp-tw-act" data-share-ig="${esc(p.id)}" aria-label="Поделиться публикацией">${bankIcon('Send')}</button>
            <button class="gp-tw-act gp-insta-save${p.saved?' is-saved':''}" data-ig-save="${esc(p.id)}" aria-label="Сохранить публикацию">${bankIcon('Bookmark')}</button>
        </div>
        <div class="gp-insta-likes">${p.likes||0} отметок «Нравится»</div>
        ${p.caption ? `<div class="gp-ig-caption"><b>${esc(p.author)}</b> ${esc(p.caption)}</div>` : ''}
        ${clickable&&p.comments?.length?`<button type="button" class="gp-insta-comments-link" data-open-ig2="${esc(p.id)}">Посмотреть комментарии (${p.comments.length})</button>`:''}
    </div>`;
}

function bindIgCardActions(root) {
    bindSocialSystemLinks(root);
    root.querySelectorAll('[data-ig-save]').forEach(button=>button.onclick=()=>{const post=getIgPosts().find(item=>item.id===button.dataset.igSave);if(post){post.saved=!post.saved;saveMeta();render();}});
    root.querySelectorAll('[data-ig-menu]').forEach(button=>button.onclick=()=>{
        const post=getIgPosts().find(item=>item.id===button.dataset.igMenu);if(!post)return;
        const own=post.ak==='user',shade=openPhoneSheet(root,'Публикация',`<div class="gp-insta-menu">${own?'':`<button type="button" data-post-dm>${bankIcon('Send')}Написать автору</button>`}<button type="button" data-post-action>${bankIcon(own?'Trash2':'RotateCw')}${own?'Удалить публикацию':'Переписать публикацию'}</button><button type="button" data-post-image-pick>${bankIcon('Image')}${tr('Выбрать готовое фото')}</button><input type="file" data-post-image-file accept="image/*,video/mp4,video/webm,video/quicktime" hidden>${own?'':`<button type="button" data-post-ban>${bankIcon('Ban')}Заблокировать аккаунт</button>`}</div>`,currentScreen);shade.classList.add('gp-insta-sheet');
        const imageOwner=getMeta(),imageInput=shade.querySelector('[data-post-image-file]'),imageButton=shade.querySelector('[data-post-image-pick]');
        imageButton.onclick=()=>imageInput.click();
        imageInput.onchange=async()=>{
            const file=imageInput.files?.[0];if(!file)return;
            imageButton.disabled=true;
            const current=()=>getMeta()===imageOwner&&isPhoneAppInstalled('ig')&&getIgPosts().includes(post);
            try{
                const data=await uploadPhoneMedia(file,'igpost');
                if(!current())return;
                const src=data;
                if(!current())return;
                if(typeof src!=='string'||!src)throw new Error('Не удалось сохранить фото');
                post.image=src;post._imgTs=Date.now();saveMeta();
                closePhoneSheet(shade);render();toast('Фото добавлено','fa-instagram');
            }catch(error){if(current())toast(String(error.message||error),'fa-circle-exclamation');}
            finally{imageButton.disabled=false;imageInput.value='';}
        };
        shade.querySelector('[data-post-dm]')?.addEventListener('click',()=>{const thread=ensureIgThread({name:post.author,ak:post.ak,handle:post.handle});closePhoneSheet(shade);currentIgDmThread=thread.id;goto('igdm');});
        shade.querySelector('[data-post-action]').onclick=()=>{closePhoneSheet(shade);root.querySelector(own?'[data-del-ig="'+CSS.escape(post.id)+'"]':'[data-regen-ig="'+CSS.escape(post.id)+'"]')?.click();};
        shade.querySelector('[data-post-ban]')?.addEventListener('click',()=>{closePhoneSheet(shade);root.querySelector('[data-ban-ig="'+CSS.escape(post.id)+'"]')?.click();});
    });
    root.querySelectorAll('[data-share-ig]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = b.getAttribute('data-share-ig');
        const post = getIgPosts().find(x => x.id === id) || getOfPosts().find(x => x.id === id);
        if (post) openShareSheet({ app: post.price !== undefined ? 'of' : 'ig', id: post.id, author: post.author, text: String(post.caption || post.imgDesc || '').slice(0, 200) });
    }));
    root.querySelectorAll('[data-like-ig]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation(); likeIg(b.getAttribute('data-like-ig')); render();
    }));
    // Генерация/перегенерация картинки через картинко-расширение
    const doGenImage = async (id) => {
        const post = getIgPosts().find(x => x.id === id) || getOfPosts().find(x => x.id === id);
        if (!post || _imgGenBusy.has(id)) return;
        // Проверяем доступность при клике, а не при рендере
        if (!_imgGenReady) {
            const ready = await isImageGenAvailable();
            if (!ready) {
                toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation');
                return;
            }
            _imgGenReady = true;
        }
        _imgGenBusy.add(id);
        render();
        try {
            post.image = await generatePostImage(post, (status) => {
                const el = document.querySelector(`[data-genstatus="${CSS.escape(id)}"]`);
                if (el) el.textContent = status;
            }, id);
            post._imgTs = Date.now(); // cache-busting для перезагрузки нового фото
            saveMeta();
            toast('Фото готово', 'fa-instagram');
        } catch (err) {
            // Отмена — не ошибка: молча снимаем индикатор
            if (err?.name === 'ImageGenCancelled' || err?.name === 'AbortError') {
                toast('Генерация остановлена', 'fa-circle-stop');
            } else {
                console.error('[GlassPhone] image gen failed:', err);
                toast(`Не получилось: ${String(err?.message || err).slice(0, 60)}`, 'fa-circle-exclamation');
            }
        } finally {
            _imgGenBusy.delete(id);
            render();
        }
    };
    root.querySelectorAll('[data-genimg]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        doGenImage(b.getAttribute('data-genimg'));
    }));
    root.querySelectorAll('[data-regenimg]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        doGenImage(b.getAttribute('data-regenimg'));
    }));
    root.querySelectorAll('[data-del-ig]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Удалить пост?')) { delIg(b.getAttribute('data-del-ig')); render(); }
    }));
    // Бан аккаунта: блокируем автора и удаляем его пост (в лентах он больше не появится)
    root.querySelectorAll('[data-ban-ig]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = b.getAttribute('data-ban-ig');
        const post = getIgPosts().find(x => x.id === id) || getOfPosts().find(x => x.id === id);
        if (!post) return;
        if (!confirm(`Заблокировать «${post.author}»? Он больше не будет появляться в ленте.`)) return;
        banAccount(post.author);
        if (getIgPosts().some(x => x.id === id)) delIg(id); else delOf(id);
        if (currentScreen === 'igview' || currentScreen === 'ofview') goto(currentScreen === 'ofview' ? 'of' : 'ig');
        else render();
        toast(`«${post.author}» заблокирован`, 'fa-ban');
    }));
    root.querySelectorAll('[data-regen-ig]').forEach(b => b.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (genBusy) return;
        genBusy = true; render();
        try {
            const ok = await regenerateIgPost(b.getAttribute('data-regen-ig'));
            toast(ok ? 'Пост переписан' : 'Не получилось переписать пост', ok ? 'fa-instagram' : 'fa-circle-exclamation');
        } catch (err) {
            toast(`Не получилось: ${String(err?.message || err).slice(0, 60)}`, 'fa-circle-exclamation');
        } finally { genBusy = false; render(); }
    }));
    const open = (id) => { currentPostId = id; goto('igview'); };
    root.querySelectorAll('[data-open-ig]').forEach(b => b.addEventListener('click', () => open(b.getAttribute('data-open-ig'))));
    root.querySelectorAll('[data-open-ig2]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation(); open(b.getAttribute('data-open-ig2'));
    }));
}

let currentIgDmThread = '';
let _igProfile = false;
function instagramApi(){
    return {render,toast,home:()=>goto('home'),feed:()=>{_igProfile=false;goto('ig');},profile:()=>{_igProfile=true;goto('ig');},inbox:()=>goto('igdms'),activity:()=>goto('igactivity'),
        back:()=>goto(currentScreen==='igdm'?'igdms':'ig'),thread:id=>{currentIgDmThread=canonicalIgThreadId(id);goto('igdm');},
        post:id=>{if(!getIgPosts().some(post=>post.id===id)){toast('Публикация удалена','fa-instagram');return;}currentPostId=id;goto('igview');},
        story:id=>openShot(JSON.stringify({app:'st',id})),openShare:shot=>openShot(JSON.stringify(shot)),forward:openShareSheet};
}
export function openInstagram(event=null){
    openPhone();
    if(event?.target==='dm'){currentIgDmThread=canonicalIgThreadId(event.targetId);currentScreen='igdm';}
    else currentScreen='igactivity';
    render();
}
export function instagramEventVisible(event){return isPhoneOpen()&&((currentScreen==='igdm'&&event.target==='dm'&&canonicalIgThreadId(currentIgDmThread)===canonicalIgThreadId(event.targetId))||currentScreen==='igactivity');}
function renderIg(screen) {
    currentScreen = 'ig';
    const posts = getIgPosts();
    markFeedSeen('ig', posts.length);

    setHtmlKeepScroll(screen, '.gp-feed', `
        <div class="gp-instagram-shell">${instagramHeader()}
        <div class="gp-feed gp-insta-feed" id="gp-ig-feed">
            ${_igProfile?instagramProfile(posts):`${igStoriesRow()}
            ${posts.length === 0
                ? `<div class="gp-insta-empty">${bankIcon('Camera')}<b>Первые моменты</b><p>Открой новые публикации через компас<br>или поделись своим фото через плюс.</p></div>`
                : posts.map(p => igCard(p)).join('')}`}
        </div>${instagramNav(_igProfile)}</div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    bindSocialSystemLinks(screen);
    screen.querySelector('#gp-ig-new')?.addEventListener('click', () => goto('ignew'));
    screen.querySelector('#gp-ig-story-me')?.addEventListener('click', () => {
        _storyAuthor = null; // свои
        if (activeStories().some(s => s.ak === 'user')) { _storyIdx = 0; goto('igstory'); }
        else goto('ignewstory');
    });
    screen.querySelector('#gp-ig-story-add')?.addEventListener('click', () => goto('ignewstory'));
    screen.querySelectorAll('[data-storyauthor]').forEach(b => b.addEventListener('click', () => {
        _storyAuthor = b.getAttribute('data-storyauthor');
        _storyIdx = 0;
        goto('igstory');
    }));
    screen.querySelector('#gp-ig-gen')?.addEventListener('click', async () => {
        if (genBusy) return;
        genBusy = true; render();
        try {
            const n = await generateIgFeed();
            logFeedDigest('лента Instagram', getIgPosts().filter(p => p.ak !== 'user').slice(0, n));
            toast(n > 0 ? `Новых постов: ${n}` : 'Не получилось — попробуй ещё раз', n > 0 ? 'fa-instagram' : 'fa-circle-exclamation');
        } catch (e) {
            console.error('[GlassPhone] ig feed failed:', e);
            toast('Ошибка генерации', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'ig') render();
        }
    });
    const refreshInstagram = async () => {
        if (genBusy) return;
        // Свои посты остаются: пересобирается только то, что придумала модель
        if (!confirm('Пересобрать ленту заново?\n\nЧужие посты заменятся новыми, твои останутся.')) return;
        genBusy = true; render();
        try {
            const n = await refreshFeed('ig');
            toast(n > 0 ? `Лента пересобрана: ${n}` : 'Не получилось — попробуй ещё раз', n > 0 ? 'fa-instagram' : 'fa-circle-exclamation');
        } catch (e) {
            toast(`Не получилось: ${String(e?.message || e).slice(0, 60)}`, 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'ig') render();
        }
    };
    bindInstagramNavigation(screen,{...instagramApi(),refresh:refreshInstagram,social:()=>goto('socialhub'),story:()=>goto('ignewstory')});
    const generateButton=screen.querySelector('#gp-ig-gen');if(generateButton)generateButton.disabled=genBusy;
    bindIgCardActions(screen);
}

function renderIgView(screen) {
    const owner=getMeta();
    const p = getIgPosts().find(x => x.id === currentPostId);
    if (!p) { goto('ig'); return; }
    const comments = p.comments || [];
    const canAuthorReply = typeof p.ak === 'string' && p.ak.startsWith('contact:');

    // Локальное состояние: на какой коммент отвечаем прямо сейчас
    let replyTargetId = null;

    setHtmlKeepScroll(screen, '.gp-feed', `
        <div class="gp-instagram-shell gp-insta-post-detail"><header class="gp-insta-subheader">
            <button type="button" id="gp-back" aria-label="Назад">${bankIcon('ChevronLeft')}</button>
            <h2>Публикация</h2>
        </header>
        <div class="gp-feed gp-insta-feed">
            ${igCard(p, { clickable: false })}
            <div class="gp-replies">
                ${comments.length === 0
                    ? `<div class="gp-empty-text gp-replies-empty">Пока нет комментариев</div>`
                    : comments.map(c => `
                    <div class="gp-reply">
                        ${avatarHtml(c.author, c.avatar || avatarForAuthor(c.ak), 'gp-avatar gp-avatar-xs')}
                        <div class="gp-reply-body">
                            <div class="gp-tw-meta">
                                <span class="gp-tw-name">${esc(c.author)}</span>
                                <span class="gp-tw-time">· ${esc(timeAgo(c.time,c.rpAt))}</span>
                                <button class="gp-reply-btn" data-replyto-ig="${esc(c.id)}" title="Ответить">${ic('fa-reply')}</button>
                                ${c.ak!=='user'?`<button type="button" class="gp-reply-btn" data-reroll-igcomment="${esc(c.id)}" aria-label="Переписать комментарий" title="Переписать комментарий" ${genBusy?'disabled':''}>${bankIcon('RotateCw')}</button>`:''}
                                <button class="gp-reply-del" data-del-igcomment="${esc(c.id)}" title="Удалить">${ic('fa-xmark')}</button>
                            </div>
                            ${c.replyTo ? `<div class="gp-reply-to">${ic('fa-reply')} ${esc(c.replyTo.author)}</div>` : ''}
                            <div class="gp-tw-text">${esc(c.text)}</div>
                        </div>
                    </div>`).join('')}
            </div>
        </div>
        <div class="gp-insta-comment-footer">
        <button type="button" id="gp-ig-comments" class="gp-insta-generate-comments" ${genBusy ? 'disabled' : ''}>${bankIcon(genBusy?'LoaderCircle':'Sparkles')}<span>${genBusy?'Генерирую комментарии…':'Сгенерировать комментарии'}</span></button>
        <div class="gp-inputbar">
            <textarea id="gp-input" rows="1" placeholder="Комментировать..."></textarea>
            <button class="gp-send" id="gp-ig-reply" ${sending ? 'disabled' : ''}>${ic('fa-paper-plane')}</button>
        </div></div></div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('ig'));
    bindIgCardActions(screen);

    const input = screen.querySelector('#gp-input');

    // Клик на "Ответить" у конкретного коммента
    screen.querySelectorAll('[data-replyto-ig]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const cid = b.getAttribute('data-replyto-ig');
        const c = comments.find(x => x.id === cid);
        if (c && input) {
            replyTargetId = cid;
            input.value = `@${c.author.replace(/\s+/g, '')} `;
            input.focus();
        }
    }));

    screen.querySelectorAll('[data-reroll-igcomment]').forEach(button=>button.onclick=async()=>{
        const comment=comments.find(item=>item.id===button.dataset.rerollIgcomment);if(!comment||genBusy)return;
        genBusy=true;render();
        try{await regenerateIgComment(p,comment);}catch(error){if(getMeta()===owner)toast(String(error.message||error),'fa-circle-exclamation');}
        finally{genBusy=false;if(currentScreen==='igview'&&getMeta()===owner)render();}
    });

    // Удаление комментариев
    screen.querySelectorAll('[data-del-igcomment]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        delIgComment(p.id, b.getAttribute('data-del-igcomment'));
        render();
    }));

    screen.querySelector('#gp-ig-comments')?.addEventListener('click', async () => {
        if (genBusy) return;
        genBusy = true; render();
        try {
            const before = (p.comments || []).length;
            const n = await generateIgComments(p);
            if(getMeta()!==owner)return;
            if (p.ak === 'user') await finalizeSocialPost('instagram', p);
            if (!n) toast('Новые комментарии не получены — можно повторить', 'fa-circle-exclamation');
            if (p.ak === 'user') logNewReplies('фото в Instagram', p.caption || p.imgDesc, p.comments, before);
        } catch (e) {
            console.error('[GlassPhone] ig comments failed:', e);
            toast('Ошибка генерации', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'igview') render();
        }
    });

    const doComment = async () => {
        const v = input?.value.trim();
        if (!v || sending) return;

        let targetComment = null;
        if (replyTargetId) {
            targetComment = comments.find(x => x.id === replyTargetId);
        }

        addIgComment(p.id, v, null, 'user', targetComment);
        input.value = '';
        clearDraft('gp-input');
        replyTargetId = null;
        render();

        sending = true;
        genBusy = true;
        render();
        try {
            const beforeGen = (p.comments || []).length;
            try{
                if (targetComment) await generateReplyToComment('ig', p, targetComment, v);
                else if (canAuthorReply) await generateAuthorReply('ig', p, v);
            }catch(error){if(getMeta()===owner)toast('Не получен ответ автора; загружаю остальные комментарии','fa-circle-exclamation');}
            if(getMeta()!==owner)return;
            // После ответа юзера — генерим дополнительные реакции от других
            await generateIgComments(p);
            if(getMeta()!==owner)return;
            // Журнал: её коммент + значимые ответы
            const added = (p.comments || []).slice(beforeGen).filter(c => c.ak !== 'user');
            const cparts = added.map(c => `${c.author || 'Аккаунт'}: «${String(c.text || '').slice(0, 120)}»`);
            let line = `${getUserName()} прокомментировала пост ${p.author} в Instagram: «${v}»`;
            if (cparts.length) line += ` — ответы: ${cparts.join('; ')}`;
            logSocialToChat(line);
        } catch (e) {
            console.error('[GlassPhone] ig author reply failed:', e);
            if(getMeta()===owner)toast('Не удалось загрузить комментарии — нажми «Сгенерировать комментарии»','fa-circle-exclamation');
        } finally {
            sending = false;
            genBusy = false;
            if (currentScreen === 'igview') render();
        }
    };
    screen.querySelector('#gp-ig-reply')?.addEventListener('click', doComment);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doComment(); } });
}

// Новый пост юзера с загрузкой фото
let _igDraftImage = null;
// ═══ ИНСТА-СТОРИС ═══

let _storyDraftImage = null;
let _storyGenBusy = false;
let _storyIdx = 0;
let _storyAuthor = null;   // выставляется при входе с аватарки: на чью сторис встать

// Все активные сторис в порядке листания: свои первыми, дальше чужие —
// сгруппированы по автору (как в инсте) и отсортированы по свежести
function allStoriesOrdered() {
    const all = activeStories();
    const mine = all.filter(s => s.ak === 'user').sort((a, b) => a.time - b.time);
    const others = all.filter(s => s.ak !== 'user');
    const byAuthor = new Map();
    for (const s of others) {
        const k = s.author || '?';
        if (!byAuthor.has(k)) byAuthor.set(k, []);
        byAuthor.get(k).push(s);
    }
    const groups = [...byAuthor.values()].map(g => g.sort((a, b) => a.time - b.time));
    groups.sort((a, b) => b[0].time - a[0].time); // свежий автор выше
    return [...mine, ...groups.flat()];
}
let _othersStoriesBusy = false;

function igStoriesRow() {
    const all = activeStories();
    const mine = all.filter(s => s.ak === 'user');
    // Чужие сторис группируются по автору — один кружок на человека
    const others = [];
    const seen = new Set();
    for (const s of all) {
        if (s.ak === 'user' || !s.author || seen.has(s.author)) continue;
        seen.add(s.author);
        others.push(s);
    }
    const ava = avatarHtml(getUserName(), avatarForAuthor('user'), 'gp-avatar');
    return `
        <div class="gp-igst-row">
            <div class="gp-igst-own">
            <button class="gp-igst-bubble${mine.length ? ' gp-igst-has' : ''}" id="gp-ig-story-me">
                <span class="gp-igst-ring">${ava}</span>
                <i>${mine.length ? 'Твоя сторис' : 'Добавить'}</i>
            </button>
            <button type="button" class="gp-igst-add-small" id="gp-ig-story-add" aria-label="Добавить историю">${bankIcon('Plus')}</button></div>
            ${others.map(o => `
            <button class="gp-igst-bubble gp-igst-has" data-storyauthor="${esc(o.author)}">
                <span class="gp-igst-ring">${avatarHtml(o.author, avatarForAuthor(o.ak), 'gp-avatar')}</span>
                <i>${esc(o.author)}</i>
            </button>`).join('')}
        </div>`;
}

function renderIgNewStory(screen) {
    currentScreen = 'ignewstory';
    screen.innerHTML = `
        <div class="gp-instagram-shell"><div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app">Новая сторис</div>
        </div>
        <div class="gp-add-form">
            <div class="gp-ig-pick gp-igst-pick${_storyDraftImage ? ' gp-ig-pick-has' : ''}" id="gp-st-pick">
                ${_storyDraftImage ? `${phoneMediaHtml(_storyDraftImage,{zoom:false})}` : `${ic('fa-camera')}<span>Выбрать фото</span>`}
            </div>
            <input type="file" id="gp-st-file" accept="image/*,video/mp4,video/webm,video/quicktime" style="display:none">
            <label class="gp-field">
                <span>Что на фото</span>
                <input type="text" id="gp-st-desc" maxlength="300" placeholder="Для генерации и реакций в ролевой">
            </label>
            <button class="gp-secondary" id="gp-st-draw" ${_storyGenBusy ? 'disabled' : ''}>${ic(_storyGenBusy ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles')} Нарисовать по описанию</button>
            <label class="gp-field">
                <span>Текст на сторис <i style="opacity:0.5;text-transform:none;letter-spacing:0">(необязательно)</i></span>
                <input type="text" id="gp-st-caption" maxlength="300" placeholder="Подпись поверх фото">
            </label>
            <button class="gp-primary" id="gp-st-publish">${ic('fa-check')} Опубликовать</button>
        </div></div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => { _storyDraftImage = null; goto('ig'); });
    const pick = screen.querySelector('#gp-st-pick');
    const file = screen.querySelector('#gp-st-file');
    pick?.addEventListener('click', () => file?.click());
    file?.addEventListener('change', async () => {
        const f = file.files?.[0];
        if (!f) return;
        const owner=getMeta();
        try {
            const prepared=await uploadPhoneMedia(f,'story');
            if(getMeta()!==owner||currentScreen!=='ignewstory'||!isPhoneAppInstalled('ig'))return;
            const image=prepared;
            if(getMeta()!==owner||currentScreen!=='ignewstory'||!isPhoneAppInstalled('ig'))return;
            _storyDraftImage = image;
            render();
        } catch (e) {
            toast('Не удалось загрузить фото', 'fa-circle-exclamation');
        }
    });
    screen.querySelector('#gp-st-draw')?.addEventListener('click', async () => {
        if (_storyGenBusy) return;
        const desc = screen.querySelector('#gp-st-desc')?.value.trim() || '';
        if (!desc) { toast('Опиши, что на фото — по этому и рисуем', 'fa-circle-exclamation'); return; }
        if (!_imgGenReady) {
            const ready = await isImageGenAvailable();
            if (!ready) { toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation'); return; }
            _imgGenReady = true;
        }
        _storyGenBusy = true;
        const caption = screen.querySelector('#gp-st-caption')?.value.trim() || '';
        render();
        try {
            const src2 = await generatePostImage({ ak: 'user', kind: 'ig', author: getUserName(), imgDesc: desc, caption, aspect: '9:16' }, null, 'story-draft');
            _storyDraftImage = src2;
            toast('Фото готово', 'fa-image');
        } catch (e) {
            if (e?.name === 'ImageGenCancelled' || e?.name === 'AbortError') toast('Генерация остановлена', 'fa-circle-stop');
            else toast(`Не получилось: ${String(e?.message || e).slice(0, 60)}`, 'fa-circle-exclamation');
        } finally {
            _storyGenBusy = false;
            const d = document.getElementById('gp-st-desc')?.value;
            const c = document.getElementById('gp-st-caption')?.value;
            render();
            const d2 = document.getElementById('gp-st-desc'); if (d2 && d) d2.value = d;
            const c2 = document.getElementById('gp-st-caption'); if (c2 && c) c2.value = c;
        }
    });
    screen.querySelector('#gp-st-publish')?.addEventListener('click', () => {
        const desc = screen.querySelector('#gp-st-desc')?.value.trim() || '';
        const caption = screen.querySelector('#gp-st-caption')?.value.trim() || '';
        if (!_storyDraftImage && !desc) {
            toast('Выбери фото или опиши, что на нём', 'fa-circle-exclamation');
            return;
        }
        const questionPrompt=screen.querySelector('#gp-st-question-prompt')?.value.trim()||'';
        clearDraft('gp-st-desc'); clearDraft('gp-st-caption');clearDraft('gp-st-question-prompt');
        const story = addStory({ image: _storyDraftImage, imgDesc: desc, caption, questionPrompt });
        refreshPostingTaskProgress();
        const owner=getMeta();
        _storyDraftImage = null;
        // Журнал: в чат уходит описание, а не сам снимок. Если фото выбрано,
        // а описания нет — ждём его от vision-запроса с реакциями ниже
        const logStory = (d) => logSocialToChat(
            `${getUserName()} выкладывает сторис в Instagram${d ? ` (на фото: ${d})` : ''}${caption ? `, текст: «${caption}»` : ''} — исчезнет через 24 часа`,
        );
        const waitDesc = !!story.image && !desc;
        if (!waitDesc) logStory(desc);
        applyChatHiding();
        toast('Сторис опубликована', 'fa-instagram');
        _storyAuthor = null;
        _storyIdx = 0;
        goto('igstory');
        // Story reactions and Direct replies stay inside Instagram.
        if (!_othersStoriesBusy) {
            _othersStoriesBusy = true;
            (async () => {
                try {
                    await requestStoryReactions(story);
                    if(getMeta()===owner){
                        if (waitDesc) { logStory(story.imgDesc || ''); applyChatHiding(); }

                        if (currentScreen.startsWith('ig')) render();
                    }
                } catch (e) {
                    console.warn('[GlassPhone] story reactions failed:', e);
                    if (waitDesc&&getMeta()===owner) { logStory(''); applyChatHiding(); }
                }
                try {
                    const n = getMeta()===owner ? await generateContactStories() : 0;
                    if (n > 0) toast('Появились сторис знакомых', 'fa-instagram');
                } catch (e) { /* ignore */ }
                _othersStoriesBusy = false;
                if (getMeta()===owner&&currentScreen.startsWith('ig')) render();
            })();
        } else if (waitDesc) {
            // Цепочка занята соседней сторис — описания не дождёмся, но запись нужна
            logStory('');
            applyChatHiding();
        }
    });
}

function requestStoryReactions(story){
    return retryStoryReactions(story,{owner:getMeta,exists:s=>getStories().some(item=>item.id===s.id),generate:generateStoryReactions,receive:receiveIgStoryReactions,emptyError:getSettings().lang==='en'?'No story reactions received. Try again.':'Реакции на сторис не получены. Попробуй ещё раз.'});
}

function renderIgStory(screen) {
    currentScreen = 'igstory';
    // Листаем ВСЕ активные сторис подряд (свои первыми, затем чужие по свежести):
    // правая стрелка ведёт к сторис следующего автора, а не закрывает просмотр
    const stories = allStoriesOrdered();
    if (_storyAuthor) {
        // Вход с аватарки автора — встаём на его первую сторис
        const at = stories.findIndex(s => s.author === _storyAuthor);
        if (at !== -1) { _storyIdx = at; }
        _storyAuthor = null;
    }
    if (!stories.length) { goto('ig'); return; }
    if (_storyIdx >= stories.length) _storyIdx = stories.length - 1;
    const st = stories[_storyIdx];
    const isMine = st.ak === 'user';
    const authorName = isMine ? getUserName() : (st.author || '?');
    const authorAva = avatarHtml(authorName, avatarForAuthor(isMine ? 'user' : st.ak), 'gp-avatar gp-avatar-sm');
    const views = isMine ? bumpStoryViews(st) : 0;
    const ageMin = Math.max(1, Math.round(phoneRecordElapsedMs(st) / 60000));
    const ageLabel = ageMin < 60 ? `${ageMin} м` : `${Math.round(ageMin / 60)} ч`;
    const media = st.image
        ? `${phoneMediaHtml(st.image,{className:"gp-igst-media"})}`
        : `<div class="gp-igst-media gp-igst-media-gen" style="${avatarStyle('story' + st.imgDesc)}"><span>${ic('fa-image')}</span><i>${esc(st.imgDesc)}</i></div>`;
    screen.innerHTML = `
        <div class="gp-igst-viewer">
            <div class="gp-igst-segments">${stories.map((_, i2) => `<span class="${i2 < _storyIdx ? 'gp-done' : i2 === _storyIdx ? 'gp-cur' : ''}"></span>`).join('')}</div>
            <div class="gp-igst-top">
                ${authorAva}
                <b>${esc(authorName)}</b>
                <span>${esc(ageLabel)}</span>
                ${st.imgDesc ? `<button class="gp-iconbtn" id="gp-st-draw2" title="${st.image ? 'Перегенерировать фото' : 'Нарисовать'}" ${_storyGenBusy ? 'disabled' : ''}>${ic(_storyGenBusy ? 'fa-spinner fa-spin' : (st.image ? 'fa-rotate-right' : 'fa-wand-magic-sparkles'))}</button>` : ''}
                ${isMine ? `<button class="gp-iconbtn gp-danger" id="gp-st-del" title="Удалить сторис">${ic('fa-trash-can')}</button>` : ''}
                <button class="gp-iconbtn" id="gp-st-close">${ic('fa-xmark')}</button>
            </div>
            ${media}
            <div class="gp-insta-story-footer">
            ${st.caption ? `<div class="gp-igst-caption">${esc(st.caption)}</div>` : ''}
            ${isMine
                ? `<div class="gp-igst-bottom">${ic('fa-eye')} ${views}<button type="button" class="gp-story-reactions-retry" id="gp-st-reactions-retry" title="Повторить реакции на сторис" aria-label="Повторить реакции на сторис" ${storyReactionPending(st)?'disabled':''}>${ic(storyReactionPending(st)?'fa-spinner fa-spin':'fa-rotate-right')}</button>${(st.reacts || []).length ? `<span class="gp-igst-reacts">${st.reacts.map(r => `<span class="gp-igst-react">${appleReaction(r.icon || 'heart')} ${esc(r.author)}</span>`).join('')}</span>` : ''}`
                : `<div class="gp-igst-bottom gp-igst-bottom-other"><form class="gp-insta-story-reply"><input aria-label="Ответить на историю" placeholder="Ответить…" maxlength="1000"><button type="submit" aria-label="Отправить в Direct">Отправить</button></form><button class="gp-igst-like${st.liked ? ' gp-on' : ''}" id="gp-st-like" title="Нравится" aria-label="Нравится">${ic('fa-heart')}</button>`}
            <button type="button" class="gp-insta-story-share" id="gp-st-share" aria-label="Поделиться историей">${bankIcon('Send')}</button></div></div>
            <div class="gp-igst-nav gp-igst-nav-left" id="gp-st-prev"></div>
            <div class="gp-igst-nav gp-igst-nav-right" id="gp-st-next"></div>
            <button class="gp-igst-arrow gp-igst-arrow-left${_storyIdx <= 0 ? ' gp-off' : ''}" id="gp-st-arrow-prev" title="Назад">${ic('fa-chevron-left')}</button>
            <button class="gp-igst-arrow gp-igst-arrow-right${_storyIdx >= stories.length - 1 ? ' gp-off' : ''}" id="gp-st-arrow-next" title="Вперёд">${ic('fa-chevron-right')}</button>
        </div>`;
    screen.querySelector('#gp-st-reactions-retry')?.addEventListener('click',async event=>{
        event.stopPropagation();if(storyReactionPending(st))return;
        const owner=getMeta(),pending=requestStoryReactions(st);render();
        try{await pending;}catch(error){if(getMeta()===owner)toast(String(error.message||error),'fa-circle-exclamation');}
        finally{if(getMeta()===owner&&currentScreen==='igstory')render();}
    });
    screen.querySelector('#gp-st-close')?.addEventListener('click', () => goto('ig'));
    screen.querySelector('#gp-st-share').onclick=event=>{event.stopPropagation();openShareSheet({app:'st',id:st.id,author:st.author,text:st.caption||st.imgDesc,image:st.image});};
    screen.querySelector('.gp-insta-story-reply')?.addEventListener('submit',async event=>{
        event.preventDefault();event.stopPropagation();const text=event.target.querySelector('input').value.trim();if(!text)return;
        const owner=getMeta(),thread=ensureIgThread({name:st.author,ak:st.ak,handle:st.handle});
        const pending=sendIgDm(thread.id,text,{app:'st',id:st.id,author:st.author,text:st.caption||st.imgDesc,image:st.image,replyTo:true});
        currentIgDmThread=thread.id;goto('igdm');
        try{await pending;}catch(error){if(getMeta()===owner)toast(String(error.message||error),'fa-circle-exclamation');}finally{if(getMeta()===owner)render();}
    });
    screen.querySelector('#gp-st-draw2')?.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (_storyGenBusy) return;
        if (!_imgGenReady) {
            const ready = await isImageGenAvailable();
            if (!ready) { toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation'); return; }
            _imgGenReady = true;
        }
        _storyGenBusy = true;
        render();
        try {
            const src2 = await generatePostImage({
                ak: isMine ? 'user' : st.ak,
                author: authorName,
                imgDesc: st.imgDesc,
                caption: st.caption,
                kind: 'ig',
                aspect: '9:16',
                stream: !isMine, // частичный неймматч с карточкой для НПС
            }, null, `story-${st.id || _storyIdx}`);
            st.image = src2;
            saveMeta();
            toast('Фото готово', 'fa-image');
        } catch (err) {
            if (err?.name === 'ImageGenCancelled' || err?.name === 'AbortError') toast('Генерация остановлена', 'fa-circle-stop');
            else toast(`Не получилось: ${String(err?.message || err).slice(0, 60)}`, 'fa-circle-exclamation');
        } finally {
            _storyGenBusy = false;
            if (currentScreen === 'igstory') render();
        }
    });
    screen.querySelector('#gp-st-del')?.addEventListener('click', () => {
        if (!confirm('Удалить эту сторис?')) return;
        deleteStory(st.id);
        if (_storyIdx > 0) _storyIdx--;
        if (!allStoriesOrdered().length) goto('ig');
        else render();
    });
    const goPrev = (e) => { e?.stopPropagation(); if (_storyIdx > 0) { _storyIdx--; render(); } };
    const goNext = (e) => {
        e?.stopPropagation();
        if (_storyIdx < stories.length - 1) { _storyIdx++; render(); }
        else goto('ig');
    };
    screen.querySelector('#gp-st-prev')?.addEventListener('click', goPrev);
    screen.querySelector('#gp-st-next')?.addEventListener('click', goNext);
    screen.querySelector('#gp-st-arrow-prev')?.addEventListener('click', goPrev);
    screen.querySelector('#gp-st-arrow-next')?.addEventListener('click', goNext);
    // Лайк чужой сторис (первый лайк уходит строкой в журнал для ролевой)
    screen.querySelector('#gp-st-like')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const on = toggleStoryLike(st);
        render();
        if (on) toast(`Нравится: сторис ${authorName}`, 'fa-heart');
    });
}

function renderIgNew(screen) {
    screen.innerHTML = `
        <div class="gp-instagram-shell"><div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app">Новый пост</div>
        </div>
        <div class="gp-add-form">
            <div class="gp-ig-pick${_igDraftImage ? ' gp-ig-pick-has' : ''}" id="gp-ig-pick">
                ${_igDraftImage ? `${phoneMediaHtml(_igDraftImage,{zoom:false})}` : `${ic('fa-camera')}<span>Выбрать фото</span>`}
            </div>
            <input type="file" id="gp-ig-file" accept="image/*,video/mp4,video/webm,video/quicktime" style="display:none">
            <label class="gp-field">
                <span>Что на фото <i style="opacity:0.5;text-transform:none;letter-spacing:0">(необязательно)</i></span>
                <input type="text" id="gp-ig-desc" maxlength="200" placeholder="Модели с виженом увидят фото сами">
            </label>
            <label class="gp-field">
                <span>Подпись</span>
                <input type="text" id="gp-ig-caption" maxlength="400" placeholder="Подпись к посту">
            </label>
            <button class="gp-primary" id="gp-ig-publish">${ic('fa-check')} Опубликовать</button>
            <div class="gp-add-hint">Вижн-модель увидит фото или несколько кадров видео/GIF. Звук не передаётся. Описание поможет модели без вижна.</div>
        </div></div>`;

    screen.querySelector('#gp-back')?.addEventListener('click', () => { _igDraftImage = null; goto('ig'); });

    const pick = screen.querySelector('#gp-ig-pick');
    const file = screen.querySelector('#gp-ig-file');
    pick?.addEventListener('click', () => file?.click());
    file?.addEventListener('change', async () => {
        const f = file.files?.[0];
        if (!f) return;
        try {
            const owner=getMeta(),image=await uploadPhoneMedia(f,'igpost');
            if(getMeta()!==owner||currentScreen!=='ignew'||!isPhoneAppInstalled('ig'))return;
            _igDraftImage = image;
            render();
        } catch (e) {
            toast('Не удалось загрузить фото', 'fa-circle-exclamation');
        }
    });

    screen.querySelector('#gp-ig-publish')?.addEventListener('click', async () => {
        const desc = screen.querySelector('#gp-ig-desc')?.value.trim() || '';
        const caption = screen.querySelector('#gp-ig-caption')?.value.trim() || '';
        if (!_igDraftImage && !desc) {
            toast('Выбери фото или опиши, что на нём', 'fa-circle-exclamation');
            return;
        }
        clearDraft('gp-ig-desc'); clearDraft('gp-ig-caption');
        const post = postIg({ image: _igDraftImage, imgDesc: desc, caption });
        const ad = attachActiveAd('instagram', post);
        if (ad) toast(`Реклама ${ad.brand} опубликована`, 'fa-star');
        _igDraftImage = null;
        updatePhoneInjection(); // персонажи «видят» пост юзера
        currentPostId = post.id;
        goto('igview');
        toast('Опубликовано', 'fa-instagram');

        // Журнал ждёт авто-комментов: тот же vision-запрос заполняет imgDesc,
        // а в историю чата уходит описание снимка, а не сам снимок.
        if (!genBusy) {
            genBusy = true;
            render();
            try {
                // Комбо: комменты + описание фото ОДНИМ vision-запросом
                // (generateIgComments заполнит post.imgDesc, если его нет)
                const before = (post.comments || []).length;
                await generateIgComments(post);
                updatePhoneInjection();
                render();
                // Строку писал сам postIg; теперь, когда vision дорисовал
                // описание кадра, переписываем её с ним
                logIgPost(post);
                applyChatHiding();
                logNewReplies('фото в Instagram', post.caption || post.imgDesc, post.comments, before);
                await finalizeSocialPost('instagram', post);
            } catch (e) {
                console.error('[GlassPhone] auto-comments failed:', e);
                toast(`Реакции не сгенерились: ${String(e?.message || e).slice(0, 80)}`, 'fa-circle-exclamation');
            } finally {
                genBusy = false;
                if (currentScreen === 'igview') render();
            }
        }
    });
}

// ═══ ONLYFANS ═══

function ofCard(p, { clickable = true } = {}) {
    return `
    <div class="gp-ig-card gp-of-card" data-post="${esc(p.id)}">
        <div class="gp-ig-head">
            ${avatarHtml(p.author, avatarForAuthor(p.ak), 'gp-avatar gp-avatar-xs')}
            <span class="gp-ig-name">${esc(p.author)}</span>
            <span class="gp-of-badge">${ic('fa-lock')}${p.price > 0 ? ` $${p.price}` : ' подписка'}</span>
            <span class="gp-tw-time">· ${esc(timeAgo(p.time,p.rpAt))}</span>
            <button class="gp-tw-del" data-del-of="${esc(p.id)}" title="Удалить">${ic('fa-xmark')}</button>
        </div>
        <div class="${clickable ? 'gp-clickable' : ''}" data-open-of="${esc(p.id)}">${ofIsText(p)
            ? `<div class="gp-of-text">${esc(p.caption || '')}</div>`
            : igImageHtml(p)}</div>
        <div class="gp-ig-actions">
            <button class="gp-tw-act${p.liked ? ' gp-tw-on' : ''}" data-like-of="${esc(p.id)}">${appleReaction('heart')}<span>${p.likes || ''}</span></button>
            <button class="gp-tw-act" data-open-of2="${esc(p.id)}">${ic('fa-comment')}<span>${p.comments?.length || ''}</span></button>
            ${p.tips > 0 ? `<span class="gp-of-tips">${ic('fa-sack-dollar')} $${p.tips}</span>` : ''}
        </div>
        ${p.caption && !ofIsText(p) ? `<div class="gp-ig-caption"><b>${esc(p.author)}</b> ${esc(p.caption)}</div>` : ''}
    </div>`;
}

function bindOfCardActions(root) {
    root.querySelectorAll('[data-like-of]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation(); likeOf(b.getAttribute('data-like-of')); render();
    }));
    root.querySelectorAll('[data-del-of]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Удалить пост?')) { delOf(b.getAttribute('data-del-of')); render(); }
    }));
    const open = (id) => { currentPostId = id; goto('ofview'); };
    root.querySelectorAll('[data-open-of]').forEach(b => b.addEventListener('click', () => open(b.getAttribute('data-open-of'))));
    root.querySelectorAll('[data-open-of2]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation(); open(b.getAttribute('data-open-of2'));
    }));
    // Кнопки генерации картинок (те же data-genimg/data-regenimg — doGenImage ищет и в OF)
    bindIgCardActions(root);
}

function renderOf(screen) {
    currentScreen = 'of';
    // Накопленное на прежней «карте» не должно пропасть при обновлении
    try { migrateOfWallet(); } catch (e) { /* ignore */ }
    const posts = getOfPosts();
    markFeedSeen('of', posts.length);
    const s = getSocial();

    setHtmlKeepScroll(screen, '.gp-feed', `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app gp-of-title">${ic('fa-heart')} OnlyFans</div>
            <button class="gp-iconbtn" id="gp-of-new" title="Новый пост">${ic('fa-plus')}</button>
        </div>
        <div class="gp-of-stats">
            <div class="gp-of-stat"><b>${s.ofSubs}</b><span>подписчиков</span></div>
            <div class="gp-of-stat"><b>$${s.ofEarned}</b><span>заработано</span></div>
            <div class="gp-of-stat gp-of-stat-btn" id="gp-of-bank" title="Открыть банк"><b>${esc(fmtMoney(getBank().balance))}</b><span>на счету →</span></div>
        </div>
        <div class="gp-feed" id="gp-of-feed">
            ${posts.length === 0
                ? `<div class="gp-empty"><div class="gp-empty-icon gp-of-title">${ic('fa-heart')}</div><div class="gp-empty-title">Твоя страничка пуста</div><div class="gp-empty-text">${ic('fa-plus')} — выложить контент для подписчиков.<br>Фанаты отреагируют и накидают чаевых.</div></div>`
                : posts.map(p => ofCard(p)).join('')}
        </div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    screen.querySelector('#gp-of-new')?.addEventListener('click', () => goto('ofnew'));
    // Деньги со страницы падают прямо на счёт, отдельного кошелька нет —
    // плитка ведёт в банк, где их и видно вместе с остальными
    screen.querySelector('#gp-of-bank')?.addEventListener('click', () => goto('bank'));
    bindOfCardActions(screen);
}

function renderOfView(screen) {
    const p = getOfPosts().find(x => x.id === currentPostId);
    if (!p) { goto('of'); return; }
    const comments = p.comments || [];

    setHtmlKeepScroll(screen, '.gp-feed', `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app">Пост</div>
            <button class="gp-iconbtn" id="gp-of-comments" title="Реакции фанатов" ${genBusy ? 'disabled' : ''}>${genBusy ? ic('fa-spinner fa-spin') : ic('fa-comments')}</button>
        </div>
        <div class="gp-feed">
            ${ofCard(p, { clickable: false })}
            ${imgDescNoteHtml(p)}
            <div class="gp-replies">
                ${comments.length === 0
                    ? `<div class="gp-empty-text gp-replies-empty">Реакций нет — нажми ${ic('fa-comments')}, фанаты налетят</div>`
                    : comments.map(c => `
                    <div class="gp-reply">
                        ${avatarHtml(c.author, avatarForAuthor(c.ak), 'gp-avatar gp-avatar-xs')}
                        <div class="gp-reply-body">
                            <div class="gp-tw-meta">
                                <span class="gp-tw-name">${esc(c.author)}</span>
                                ${c.tip ? `<span class="gp-of-tip-badge">${ic('fa-sack-dollar')} $${c.tip}</span>` : ''}
                                <span class="gp-tw-time">· ${esc(timeAgo(c.time,c.rpAt))}</span>
                                <button class="gp-reply-del" data-del-ofcomment="${esc(c.id)}" title="Удалить">${ic('fa-xmark')}</button>
                            </div>
                            <div class="gp-tw-text">${esc(c.text)}</div>
                        </div>
                    </div>`).join('')}
            </div>
        </div>
        <div class="gp-inputbar">
            <textarea id="gp-input" rows="1" placeholder="Ответить фанатам..."></textarea>
            <button class="gp-send" id="gp-of-reply" ${sending ? 'disabled' : ''}>${ic('fa-paper-plane')}</button>
        </div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('of'));
    bindOfCardActions(screen);
    bindDescEdit(screen, p);

    screen.querySelectorAll('[data-del-ofcomment]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        delOfComment(p.id, b.getAttribute('data-del-ofcomment'));
        render();
    }));

    screen.querySelector('#gp-of-comments')?.addEventListener('click', async () => {
        if (genBusy) return;
        genBusy = true; render();
        try {
            const before = (p.comments || []).length;
            const n = await generateOfComments(p);
            if (!n) toast('Не получилось — попробуй ещё раз', 'fa-circle-exclamation');
            logNewReplies('приватным OnlyFans-постом', p.caption || p.imgDesc, p.comments, before);
        } catch (e) {
            console.error('[GlassPhone] of comments failed:', e);
            toast('Ошибка генерации', 'fa-circle-exclamation');
        } finally {
            genBusy = false;
            if (currentScreen === 'ofview') render();
        }
    });

    const input = screen.querySelector('#gp-input');
    const doComment = async () => {
        const v = input?.value.trim();
        if (!v || sending) return;
        addOfComment(p.id, v);
        input.value = '';
        render();
        // Фанаты реагируют на её ответ
        if (!genBusy) {
            genBusy = true; render();
            try { await generateOfComments(p); }
            catch (e) { console.error('[GlassPhone] of fan reply failed:', e); }
            finally { genBusy = false; if (currentScreen === 'ofview') render(); }
        }
    };
    screen.querySelector('#gp-of-reply')?.addEventListener('click', doComment);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doComment(); } });
}

let _ofDraftImage = null;
function renderOfNew(screen) {
    screen.innerHTML = `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app gp-of-title">Новый пост</div>
        </div>
        <div class="gp-add-form">
            <div class="gp-ig-pick${_ofDraftImage ? ' gp-ig-pick-has' : ''}" id="gp-of-pick">
                ${_ofDraftImage ? `${phoneMediaHtml(_ofDraftImage,{zoom:false})}` : `${ic('fa-camera')}<span>Выбрать фото</span>`}
            </div>
            <input type="file" id="gp-of-file" accept="image/*,video/mp4,video/webm,video/quicktime" style="display:none">
            <label class="gp-field">
                <span>Что на фото <i style="opacity:0.5;text-transform:none;letter-spacing:0">(необязательно)</i></span>
                <input type="text" id="gp-of-desc" maxlength="200" placeholder="Или нажми «Нарисовать» после публикации">
            </label>
            <label class="gp-field">
                <span>Текст поста</span>
                <textarea id="gp-of-caption" rows="3" maxlength="400" placeholder="Подпись к фото — или просто запись без фото"></textarea>
            </label>
            <label class="gp-field">
                <span>Цена PPV, $ <i style="opacity:0.5;text-transform:none;letter-spacing:0">(0 = по подписке)</i></span>
                <input type="number" id="gp-of-price" min="0" max="500" value="0">
            </label>
            <button class="gp-primary gp-of-primary" id="gp-of-publish">${ic('fa-check')} Опубликовать</button>
            <div class="gp-add-hint">Без фото выйдет текстовая запись. Пост приватный: персонажи в ролевой узнают о нём, только если по сюжету тайно подписаны.</div>
        </div>`;

    screen.querySelector('#gp-back')?.addEventListener('click', () => { _ofDraftImage = null; goto('of'); });

    const pick = screen.querySelector('#gp-of-pick');
    const file = screen.querySelector('#gp-of-file');
    pick?.addEventListener('click', () => file?.click());
    file?.addEventListener('change', async () => {
        const f = file.files?.[0];
        if (!f) return;
        try {
            const owner=getMeta(),image=await uploadPhoneMedia(f,'ofpost');
            if(getMeta()!==owner||currentScreen!=='ofnew'||!isPhoneAppInstalled('of'))return;
            _ofDraftImage = image;
            render();
        } catch (e) {
            toast('Не удалось загрузить фото', 'fa-circle-exclamation');
        }
    });

    screen.querySelector('#gp-of-publish')?.addEventListener('click', async () => {
        const desc = screen.querySelector('#gp-of-desc')?.value.trim() || '';
        const caption = screen.querySelector('#gp-of-caption')?.value.trim() || '';
        const price = parseInt(screen.querySelector('#gp-of-price')?.value) || 0;
        // Пост без фото — обычная текстовая запись, так что хватает и текста
        if (!_ofDraftImage && !desc && !caption) {
            toast('Нужно фото или текст', 'fa-circle-exclamation');
            return;
        }
        clearDraft('gp-of-desc'); clearDraft('gp-of-caption'); clearDraft('gp-of-price');
        const post = postOf({ image: _ofDraftImage, imgDesc: desc, caption, price });
        _ofDraftImage = null;
        updatePhoneInjection();
        currentPostId = post.id;
        goto('ofview');
        applyChatHiding();
        toast('Опубликовано для подписчиков', 'fa-heart');

        if (!genBusy) {
            genBusy = true;
            render();
            try {
                // Комбо: реакции фанатов + описание фото одним vision-запросом
                const before = (post.comments || []).length;
                await generateOfComments(post);
                updatePhoneInjection();
                render();
                // Сам пост в журнал пишет postOf — с меткой, чтобы строка
                // ушла вместе с постом. Здесь остаются только отклики фанатов.
                applyChatHiding();
                logNewReplies('приватным OnlyFans-постом', post.caption || post.imgDesc, post.comments, before);
            } catch (e) {
                console.error('[GlassPhone] of auto-comments failed:', e);
                toast(`Реакции не сгенерились: ${String(e?.message || e).slice(0, 80)}`, 'fa-circle-exclamation');
            } finally {
                genBusy = false;
                if (currentScreen === 'ofview') render();
            }
        }
    });
}

let currentShopCat = null;
let _shopFocusItem = '';
const _shopBusy = new Set(); // категории в процессе генерации

function renderShop(screen) {
    currentScreen = 'shop';
    renderShopHome(screen, {
        render, toast, home: () => goto('home'),
        orders: () => { notifyDeliveries(); goto('shoporders'); },
        open: (catId, itemId = '') => { currentShopCat = catId; _shopFocusItem = itemId; goto('shopcat'); },
    });
}

async function doShopGen(catId) {
    if (_shopBusy.has(catId)) return;
    const owner = getMeta();
    _shopBusy.add(catId);
    render();
    try {
        await generateCategory(catId, (s) => {
            if (getMeta() !== owner || currentShopCat !== catId) return;
            const el = document.querySelector('[data-shop-status]');
            if (el) el.textContent = s;
        });
    } catch (e) {
        if (getMeta() === owner) toast(`Не получилось: ${String(e?.message || e).slice(0, 70)}`, 'fa-circle-exclamation');
    } finally {
        _shopBusy.delete(catId);
        render();
    }
}

function renderShopCat(screen) {
    currentScreen = 'shopcat';
    const cat = catById(currentShopCat);
    if (!cat) { goto('shop'); return; }
    const data = getCategory(cat.id);
    const busy = _shopBusy.has(cat.id);
    const b = getBank();

    let body;
    if (busy) {
        body = `<div class="gp-empty"><div class="gp-empty-icon">${ic('fa-spinner fa-spin')}</div><div class="gp-empty-title" data-shop-status>Загружаю каталог...</div><div class="gp-empty-text">Магазины и товары подбираются под твою ролевую</div></div>`;
    } else if (!data || !data.stores?.length) {
        body = `<div class="gp-empty"><div class="gp-empty-icon">${shopCategoryIcon(cat.id)}</div><div class="gp-empty-title">${esc(cat.name)}</div><div class="gp-empty-text">Подберём магазины и товары для твоей ролевой.</div><button class="gp-market-find" id="gp-shop-gen">${bankIcon('Sparkles')} Открыть каталог</button></div>`;
    } else {
        body = data.stores.map(st => `
            <div class="gp-shop-store">
                <div class="gp-shop-store-name">${bankIcon('Store')} ${esc(st.name)}</div>
                ${st.items.map(it => `
                    <div class="gp-shop-item" data-shop-item-id="${esc(it.id)}">
                        ${shopItemImage(it, st.id)}
                        <div class="gp-shop-item-body">
                            <div class="gp-shop-item-name">${esc(it.name)}</div>
                            ${it.desc ? `<div class="gp-shop-item-desc">${esc(it.desc)}</div>` : ''}
                        </div>
                        <div class="gp-shop-item-buy">
                            <span class="gp-shop-item-price">${esc(fmtMoney(it.price))}</span>
                            <button class="gp-shop-buy" data-buy="${esc(st.id)}|${esc(it.id)}" aria-label="Купить ${esc(it.name)}">${bankIcon('ShoppingBag')}</button>
                        </div>
                    </div>`).join('')}
            </div>`).join('');
    }

    setHtmlKeepScroll(screen, '.gp-shop-scroll', `
        <div class="gp-shop-catalog"><header class="gp-market-header">
            <button type="button" id="gp-back" aria-label="Назад">${bankIcon('ChevronLeft')}</button>
            <h2>${esc(cat.name)}</h2>
            ${data && data.stores?.length ? `<button type="button" id="gp-shop-refresh" aria-label="Обновить каталог" ${busy ? 'disabled' : ''}>${bankIcon(busy ? 'LoaderCircle' : 'RotateCw')}</button>` : '<span></span>'}
        </header>
        <div class="gp-market-balance"><span>На счёте</span><b>${esc(fmtMoney(b.balance))}</b></div>
        ${shopPayerButton()}
        ${cat.id==='clothes'?`<label class="gp-shop-tryon"><span><b>Референс персоны</b><small>Примерять одежду на себя · для новых картинок</small></span><input type="checkbox" id="gp-shop-tryon" ${getShop().tryOnPersona?'checked':''}></label>`:''}
        <div class="gp-shop-scroll">${body}</div>
        </div>
        `);

    if (_shopFocusItem) {
        const target = [...screen.querySelectorAll('[data-shop-item-id]')].find(el => el.dataset.shopItemId === _shopFocusItem);
        if (target) { target.classList.add('gp-shop-focused'); target.scrollIntoView({ block: 'center' }); }
        _shopFocusItem = '';
    }

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('shop'));
    screen.querySelector('[data-shop-payer]')?.addEventListener('click', () => openShopPayerPicker(screen, render));
    screen.querySelector('#gp-shop-tryon')?.addEventListener('change',event=>{getShop().tryOnPersona=event.target.checked;saveMeta();render();});
    // Картинка товара: витрина оживает, но рисуем только по просьбе —
    // каталог на десятки позиций разорил бы на генерациях
    screen.querySelectorAll('[data-shopimg]').forEach(b => b.addEventListener('click', async (e) => {
        e.stopPropagation();
        const [storeId, itemId] = b.getAttribute('data-shopimg').split('|');
        const item = findShopItem(cat.id, storeId, itemId);
        if (!item || _imgGenBusy.has(itemId)) return;
        const owner = getMeta();
        const tryOn=cat.id==='clothes'&&getShop().tryOnPersona===true,personaKey=String(user_avatar||getUserName());
        if (!(await isImageGenAvailable())) {
            toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation');
            return;
        }
        if(getMeta()!==owner)return;
        _imgGenBusy.add(itemId);
        render();
        try {
            const src = await generatePostImage(shopImagePost(item,{tryOn,personaName:getUserName(),personaAvatarId:String(user_avatar||'')}), null, itemId);
            if (getMeta() !== owner) return;
            if(tryOn){if(!item.tryOnImages||typeof item.tryOnImages!=='object')item.tryOnImages={};Object.defineProperty(item.tryOnImages,personaKey,{value:src,writable:true,configurable:true,enumerable:true});}
            else item.image = src;
            saveMeta();
            toast(tryOn?'Примерка готова':'Фото товара готово', 'fa-image');
        } catch (err) {
            if (getMeta() === owner) {
                if (err?.name === 'ImageGenCancelled' || err?.name === 'AbortError') toast('Генерация остановлена', 'fa-circle-stop');
                else toast(`Не получилось: ${String(err?.message || err).slice(0, 60)}`, 'fa-circle-exclamation');
            }
        } finally {
            _imgGenBusy.delete(itemId);
            render();
        }
    }));
    screen.querySelector('#gp-shop-gen')?.addEventListener('click', () => doShopGen(cat.id));
    screen.querySelector('#gp-shop-refresh')?.addEventListener('click', () => doShopGen(cat.id));
    screen.querySelectorAll('[data-buy]').forEach(btn => btn.addEventListener('click', () => {
        const [storeId, itemId] = btn.getAttribute('data-buy').split('|');
        const owner=getMeta();
        const recipients=getThreadList().filter(contact=>!contact.isGroup);
        const deliveryField=['hotels','travel'].includes(cat.id)?'':'<label>'+ (lang()==='en'?'Deliver to':'Доставка на адрес к:')+'<select name="recipient"><option value="">'+(lang()==='en'?'Myself':'Себе')+'</option>'+recipients.map((contact,index)=>'<option value="'+index+'">'+esc(contact.name)+'</option>').join('')+'</select></label>';
        const shade=openPhoneSheet(screen,'Оформление заказа','<form class="gp-group-composer">'+deliveryField+'<label>Доставить через<select name="eta"><option value="30">30 минут</option><option value="60" selected>1 час</option><option value="120">2 часа</option><option value="1440">1 день</option><option value="4320">3 дня</option><option value="10080">7 дней</option></select></label><button type="submit" class="gp-web-primary">Оформить заказ</button></form>',currentScreen);
        shade.querySelector('form').onsubmit=event=>{event.preventDefault();if(getMeta()!==owner)return;const minutes=Number(event.target.elements.eta.value);
        const recipientIndex=event.target.elements.recipient?.value;
        const recipient=recipientIndex!==undefined&&recipientIndex!==''?recipients[Number(recipientIndex)]:null;
        const order = buyItem(cat.id, storeId, itemId, minutes,recipient?{key:recipient.key,name:recipient.originalName||recipient.name}:null);closePhoneSheet(shade);
        if (order) {
            updatePhoneInjection();
            render();
            const bought = order.merged ? orderItems(order).slice(-1)[0] : order;
            toast(`Куплено: ${bought.name || bought.item} — ${fmtMoney(bought.price)}`, 'fa-bag-shopping');
            // Про срок скажем одним тостом, когда корзина собрана
            // (у брони отелей/туров доставки нет — и тоста тоже)
            if (order.eta) scheduleOrderToast(order.id);
        }
        };
    }));
}

// ── Отложенное уведомление о доставке ──
// Пока она набирает корзину, срок называть рано: на каждый товар прилетал бы
// свой тост. Ждём, когда она выйдет из магазина (или просто перестанет
// докладывать в корзину), и говорим один раз — про весь заказ.
let _orderToast = null;      // id заказа, о котором ещё не сказали
let _orderToastTimer = null;
const ORDER_TOAST_DELAY = 9000;

function scheduleOrderToast(orderId) {
    _orderToast = orderId;
    if (_orderToastTimer) clearTimeout(_orderToastTimer);
    _orderToastTimer = setTimeout(flushOrderToast, ORDER_TOAST_DELAY);
}

function flushOrderToast() {
    if (_orderToastTimer) { clearTimeout(_orderToastTimer); _orderToastTimer = null; }
    const id = _orderToast;
    _orderToast = null;
    if (!id) return;
    const o = findOrder(id);
    if (!o || !o.eta) return;
    const n = orderItems(o).length;
    const what = n > 1 ? `Заказ принят: ${n} ${plural(n, 'позиция', 'позиции', 'позиций')} · доставка` : 'Заказ принят, доставка';
    toast(`${what} ${fmtEta(orderLeft(o))}`, 'fa-truck');
}

function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
}

// Позиции заказа. У заказов до появления корзины списка нет — там одна позиция.
function orderItems(o) {
    return Array.isArray(o.items) && o.items.length ? o.items : [{ name: o.item, price: o.price }];
}

// Сколько заказов ещё едет — бейдж на иконке магазина
function pendingOrders() {
    try { return getOrders().filter(o => o.stage === 'placed' || o.stage === 'way').length; } catch (e) { return 0; }
}

// Строка состояния заказа. Старые заказы (без stage) статуса не имеют —
// они оформлялись до появления доставки.
function orderStatusHtml(o) {
    if (o.stage === 'booked') return `<span class="gp-order-stage gp-stage-done">${ic('fa-calendar-check')} Забронировано</span>`;
    if (o.stage === 'done') return `<span class="gp-order-stage gp-stage-done">${ic('fa-box-open')} Доставлен</span>`;
    if (o.stage === 'way') {
        const who = '';
        return `<span class="gp-order-stage gp-stage-way">${ic('fa-truck-fast')} В пути · ${who}${esc(fmtEta(orderLeft(o)))}</span>`;
    }
    if (o.stage === 'placed') return `<span class="gp-order-stage">${ic('fa-clock')} В сборке · ${esc(fmtEta(orderLeft(o)))}</span>`;
    return '';
}

// Уведомления о доставке — по событию ролевой (как напоминания банка)
export function notifyDeliveries() {
    if (!isPhoneAppInstalled('shop') || !getSettings().isEnabled) return;
    try {
        for (const { order, stage } of advanceOrders()) {
            if (getSettings().quietMode) continue;
            if (stage === 'way') {
                toast(`Заказ в пути: ${order.item} · ${fmtEta(orderLeft(order))}`, 'fa-truck-fast');
            } else if (stage === 'done') {
                toast(`Заказ доставлен: ${order.item}`, 'fa-box-open');

            }
        }
    } catch (e) { /* ignore */ }
}

// Превью товара: фото, если нарисовано, иначе кнопка генерации
function shopItemImage(it, storeId) {
    const busy = _imgGenBusy.has(it.id);
    const tryOn=currentShopCat==='clothes'&&getShop().tryOnPersona===true;
    const preview=tryOn?it.tryOnImages?.[String(user_avatar||getUserName())]:it.image;
    if (preview) {
        return `<div class="gp-shop-item-img"><img src="${esc(preview)}" alt="" data-zoom>
            <button class="gp-img-regen gp-img-regen-sm" data-shopimg="${esc(storeId)}|${esc(it.id)}" title="Перерисовать товар" ${busy ? 'disabled' : ''}>${ic(busy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}</button>
            ${busy ? `<div class="gp-shop-item-imgbusy">${ic('fa-spinner fa-spin')}${stopGenBtn(it.id)}</div>` : ''}</div>`;
    }
    return `<div class="gp-shop-item-img gp-shop-item-img-empty"><button type="button" class="gp-market-image-button" data-shopimg="${esc(storeId)}|${esc(it.id)}" title="Нарисовать товар" ${busy ? 'disabled' : ''}>
        ${bankIcon(busy ? 'LoaderCircle' : 'Image')}
    </button>${busy ? stopGenBtn(it.id) : ''}</div>`;
}

function renderShopOrders(screen) {
    currentScreen = 'shoporders';
    const orders = getOrders();
    setHtmlKeepScroll(screen, '.gp-shop-scroll', `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app gp-shop-title">Мои заказы</div>
            <span style="width:32px"></span>
        </div>
        <div class="gp-shop-scroll">
            ${orders.length === 0
                ? `<div class="gp-empty-text" style="padding:16px 8px">Заказов пока нет</div>`
                : orders.map(o => `
                    <div class="gp-shop-order">
                        <span class="gp-bank-tx-i">${ic((catById(o.cat) || {}).icon || 'fa-bag-shopping')}</span>
                        <span class="gp-bank-tx-body">
                            <span class="gp-bank-tx-label" title="${esc(orderItems(o).map(x => x.name).join(', '))}">${esc(o.item)}${orderItems(o).length > 1 ? ` <b class="gp-order-more">+${orderItems(o).length - 1}</b>` : ''}</span>
                            ${orderItems(o).length > 1
                                ? `<span class="gp-bank-tx-cat">${esc(orderItems(o).slice(1).map(x => x.name).join(', '))}</span>` : ''}
                            <span class="gp-bank-tx-cat">${esc(o.store)} · ${esc(timeAgo(o.time,o.rpAt))}</span>
                            ${o.payer && o.payer !== 'user' ? `<span class="gp-bank-tx-cat">${esc(lang() === 'en' ? 'Paid by: ' : 'Плательщик: ')}${esc(o.payer)}</span>` : ''}
                            ${o.eta ? '<span class="gp-bank-tx-cat">'+esc(lang()==='en'?'Delivery to: ':'Доставка к: ')+esc(o.recipient&&o.recipient!=='user'?o.recipient:(lang()==='en'?'Myself':'Себе'))+'</span>' : ''}
                            ${orderStatusHtml(o)}
                        </span>
                        <span class="gp-bank-tx-amt ${!o.payer || o.payer === 'user' ? 'gp-neg' : ''}">${esc(fmtMoney(o.price))}</span>
                        <button class="gp-bank-tx-del" data-del-order="${esc(o.id)}" title="Убрать из истории">${ic('fa-xmark')}</button>
                    </div>`).join('')}
        </div>`);
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('shop'));
    screen.querySelectorAll('[data-del-order]').forEach(btn => btn.addEventListener('click', () => {
        deleteOrder(btn.getAttribute('data-del-order')); render();
    }));
}

// ═══ КАЗИНО ═══

let _casinoBet = 100;
let _casinoLast = null;
let _casinoMode = 'slots';
// Сессия казино: копим спины и пишем ИТОГ одной строкой в журнал при выходе
// (каждый спин отдельно — спам в чате; крупный куш логируется сразу)
let _casinoSession = null;

function casinoTrack(bet, win) {
    if (!_casinoSession) _casinoSession = { spins: 0, wagered: 0, won: 0 };
    _casinoSession.spins++;
    _casinoSession.wagered += bet;
    _casinoSession.won += win;
}

function flushCasinoSession() {
    const s = _casinoSession;
    _casinoSession = null;
    if (!s || !s.spins) return;
    const net = s.won - s.wagered;
    const outcome = net > 0 ? `в плюсе на ${fmtMoney(net)}` : net < 0 ? `в минусе на ${fmtMoney(-net)}` : 'вышла в ноль';
    logSocialToChat(`${getUserName()} играет в онлайн-казино с телефона: ставок на ${fmtMoney(s.wagered)} (${s.spins} раунд.), итог — ${outcome}.`);
    applyChatHiding();
}
let _casinoBusy = false;
let _casinoReels = ['fa-gem', 'fa-star', 'fa-crown'];
let _casinoRouletteBet = { type: 'num', number: 17 };
let _casinoWheelRotation = 0;
let _casinoRouletteHistory = [32, 15, 19, 4, 21];

const CASINO_WHEEL_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const CASINO_RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

function casinoNumberColor(n) {
    return n === 0 ? 'green' : (CASINO_RED_NUMBERS.has(n) ? 'red' : 'black');
}

function casinoWheelGradient() {
    const step = 360 / CASINO_WHEEL_ORDER.length;
    return CASINO_WHEEL_ORDER.map((n, i) => {
        const color = n === 0 ? '#23865f' : (CASINO_RED_NUMBERS.has(n) ? '#a93449' : '#1d1a22');
        return `${color} ${i * step}deg ${(i + 1) * step}deg`;
    }).join(',');
}

function casinoWheelNumbers() {
    const step = 360 / CASINO_WHEEL_ORDER.length;
    return CASINO_WHEEL_ORDER.map((n, i) => {
        const angle = i * step;
        return `<span class="gp-casino-wheel-number gp-casino-wheel-number-${casinoNumberColor(n)}" style="transform:rotate(${angle}deg) translateY(-88px) rotate(${-angle}deg)">${n}</span>`;
    }).join('');
}

function casinoNumberGrid() {
    let html = `<button class="gp-casino-number gp-casino-number-green ${_casinoRouletteBet.type === 'num' && _casinoRouletteBet.number === 0 ? 'gp-selected' : ''}" data-casino-number="0">0</button>`;
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 12; col++) {
            const n = col * 3 + (3 - row);
            html += `<button class="gp-casino-number gp-casino-number-${casinoNumberColor(n)} ${_casinoRouletteBet.type === 'num' && _casinoRouletteBet.number === n ? 'gp-selected' : ''}" data-casino-number="${n}">${n}</button>`;
        }
    }
    return html;
}

function renderCasino(screen) {
    currentScreen = 'casino';
    const b = getBank();
    const st = casinoStats();
    const last = _casinoLast;
    const slotResult = last?.kind === 'slots'
        ? (last.win > 0 ? `Выигрыш ${fmtMoney(last.win)}` : 'Комбинация не сыграла')
        : 'Собери три одинаковых символа';
    const rouletteResult = last?.kind === 'roulette'
        ? `Выпало ${last.result} · ${last.win > 0 ? `выигрыш ${fmtMoney(last.win)}` : 'ставка не сыграла'}`
        : 'Выбери ставку и запусти колесо';
    const rouletteBetLabel = _casinoRouletteBet.type === 'num'
        ? `Число ${_casinoRouletteBet.number} · ×36`
        : `${_casinoRouletteBet.type === 'red' ? 'Красное' : 'Чёрное'} · ×2`;

    setHtmlKeepScroll(screen, '.gp-casino-scroll', `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app gp-casino-title">Игровой зал</div>
            <span style="width:32px"></span>
        </div>
        <div class="gp-casino-balance"><span>Баланс</span><b>${esc(fmtMoney(b.balance))}</b></div>
        <div class="gp-casino-scroll">
            <div class="gp-casino-tabs" role="tablist" aria-label="Игры">
                <button class="gp-casino-tab ${_casinoMode === 'slots' ? 'gp-active' : ''}" data-casino-mode="slots">Слоты</button>
                <button class="gp-casino-tab ${_casinoMode === 'roulette' ? 'gp-active' : ''}" data-casino-mode="roulette">Рулетка</button>
            </div>
            ${_casinoMode === 'slots' ? `
                <section class="gp-casino-game gp-casino-slots">
                    <div class="gp-casino-game-head"><b>Лунный клуб</b><span>3 барабана</span></div>
                    <div class="gp-casino-machine ${_casinoBusy ? 'gp-spinning' : ''}">
                        ${_casinoReels.map((symbol, i) => `<div class="gp-casino-reel"><div class="gp-casino-reel-strip" style="--reel-delay:${i * 90}ms"><span>${ic(symbol)}</span><span>${ic('fa-star')}</span><span>${ic('fa-gem')}</span><span>${ic('fa-crown')}</span></div></div>`).join('')}
                    </div>
                    <div class="gp-casino-paytable"><span><b>×200</b> три короны</span><span><b>×50</b> три камня</span><span><b>×4–20</b> другие тройки</span></div>
                    <div class="gp-casino-quickbets">
                        ${[50, 100, 250].map(v => `<button data-casino-bet="${v}" class="${_casinoBet === v ? 'gp-selected' : ''}">${esc(fmtMoney(v))}</button>`).join('')}
                    </div>
                    <div class="gp-casino-actionrow">
                        <input type="number" id="gp-casino-bet" class="gp-casino-bet" inputmode="numeric" min="1" value="${_casinoBet}" aria-label="Ставка">
                        <button class="gp-casino-spin" id="gp-slots-spin" ${_casinoBusy ? 'disabled' : ''}>Крутить</button>
                    </div>
                    <div class="gp-casino-status ${last?.kind === 'slots' && last.win > 0 ? 'gp-win' : ''}">${esc(slotResult)}</div>
                </section>` : `
                <section class="gp-casino-game gp-casino-roulette">
                    <div class="gp-casino-game-head"><b>Европейская рулетка</b><span>0–36</span></div>
                    <div class="gp-casino-wheel-stage">
                        <span class="gp-casino-pointer" aria-hidden="true"></span>
                        <div class="gp-casino-wheel" id="gp-casino-wheel" style="background:conic-gradient(from -4.865deg,${casinoWheelGradient()});transform:rotate(${_casinoWheelRotation}deg)">
                            ${casinoWheelNumbers()}
                            <span class="gp-casino-wheel-center">${last?.kind === 'roulette' ? last.result : ''}</span>
                        </div>
                    </div>
                    <div class="gp-casino-lastnums">${_casinoRouletteHistory.map(n => `<span class="gp-roulette-${casinoNumberColor(n)}">${n}</span>`).join('')}</div>
                    <div class="gp-casino-colors">
                        <button class="gp-casino-color gp-red ${_casinoRouletteBet.type === 'red' ? 'gp-selected' : ''}" data-roul-select="red">Красное ×2</button>
                        <button class="gp-casino-color gp-black ${_casinoRouletteBet.type === 'black' ? 'gp-selected' : ''}" data-roul-select="black">Чёрное ×2</button>
                    </div>
                    <div class="gp-casino-number-grid">${casinoNumberGrid()}</div>
                    <div class="gp-casino-choice"><span>Ставка</span><b>${rouletteBetLabel}</b></div>
                    <div class="gp-casino-actionrow">
                        <input type="number" id="gp-casino-bet" class="gp-casino-bet" inputmode="numeric" min="1" value="${_casinoBet}" aria-label="Ставка">
                        <button class="gp-casino-spin" id="gp-roulette-spin" ${_casinoBusy ? 'disabled' : ''}>Крутить</button>
                    </div>
                    <div class="gp-casino-status ${last?.kind === 'roulette' && last.win > 0 ? 'gp-win' : ''}">${esc(rouletteResult)}</div>
                </section>`}
            <div class="gp-casino-stats">
                <span>Раундов<b>${st.spins}</b></span>
                <span>Выиграно<b>${esc(fmtMoney(st.won))}</b></span>
                <span>Лучший куш<b>${esc(fmtMoney(st.bestWin))}</b></span>
            </div>
        </div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => { flushCasinoSession(); goto('home'); });
    const betInput = screen.querySelector('#gp-casino-bet');
    betInput?.addEventListener('change', () => { _casinoBet = Math.max(1, parseInt(betInput.value) || 100); });
    const getBet = () => {
        const bet = Math.max(1, parseInt(betInput?.value) || 0);
        if (!canBet(bet)) { toast('Не хватает денег на счету', 'fa-circle-exclamation'); return null; }
        _casinoBet = bet;
        return bet;
    };
    screen.querySelectorAll('[data-casino-mode]').forEach(btn => btn.addEventListener('click', () => {
        if (_casinoBusy) return;
        _casinoMode = btn.getAttribute('data-casino-mode');
        render();
    }));
    screen.querySelectorAll('[data-casino-bet]').forEach(btn => btn.addEventListener('click', () => {
        _casinoBet = parseInt(btn.getAttribute('data-casino-bet')) || 100;
        render();
    }));
    screen.querySelector('#gp-slots-spin')?.addEventListener('click', () => {
        if (_casinoBusy) return;
        const bet = getBet(); if (!bet) return;
        const r = spinSlots(bet); if (!r) return;
        casinoTrack(r.bet, r.win);
        if (r.mult >= 20) {
            logSocialToChat(`${getUserName()} сорвала куш в онлайн-казино: ${fmtMoney(r.win)} одним спином (слоты, ×${r.mult})!`);
            applyChatHiding();
        }
        _casinoBusy = true;
        screen.querySelector('.gp-casino-machine')?.classList.add('gp-spinning');
        screen.querySelector('#gp-slots-spin')?.setAttribute('disabled', '');
        updatePhoneInjection();
        setTimeout(() => {
            _casinoReels = r.reels;
            _casinoLast = { kind: 'slots', ...r };
            _casinoBusy = false;
            if (currentScreen === 'casino') render();
            toast(r.win > 0 ? `Выигрыш ${fmtMoney(r.win)}!` : 'Комбинация не сыграла', r.win > 0 ? 'fa-dice' : 'fa-circle-minus');
        }, 1500);
    });
    screen.querySelectorAll('[data-roul-select]').forEach(btn => btn.addEventListener('click', () => {
        if (_casinoBusy) return;
        _casinoRouletteBet = { type: btn.getAttribute('data-roul-select'), number: null };
        render();
    }));
    screen.querySelectorAll('[data-casino-number]').forEach(btn => btn.addEventListener('click', () => {
        if (_casinoBusy) return;
        _casinoRouletteBet = { type: 'num', number: parseInt(btn.getAttribute('data-casino-number')) };
        render();
    }));
    screen.querySelector('#gp-roulette-spin')?.addEventListener('click', () => {
        if (_casinoBusy) return;
        const bet = getBet(); if (!bet) return;
        const r = spinRoulette(bet, _casinoRouletteBet.type, _casinoRouletteBet.number); if (!r) return;
        casinoTrack(r.bet, r.win);
        if (_casinoRouletteBet.type === 'num' && r.win > 0) {
            logSocialToChat(`${getUserName()} сорвала куш в онлайн-казино: угадала число ${r.result} в рулетке и взяла ${fmtMoney(r.win)} (×36)!`);
            applyChatHiding();
        }
        const wheel = screen.querySelector('#gp-casino-wheel');
        const index = CASINO_WHEEL_ORDER.indexOf(r.result);
        const currentTurns = Math.ceil(_casinoWheelRotation / 360);
        _casinoWheelRotation = (currentTurns + 5) * 360 - index * (360 / CASINO_WHEEL_ORDER.length);
        _casinoBusy = true;
        screen.querySelector('#gp-roulette-spin')?.setAttribute('disabled', '');
        requestAnimationFrame(() => { if (wheel) wheel.style.transform = `rotate(${_casinoWheelRotation}deg)`; });
        updatePhoneInjection();
        setTimeout(() => {
            _casinoRouletteHistory.unshift(r.result);
            _casinoRouletteHistory = _casinoRouletteHistory.slice(0, 5);
            _casinoLast = { kind: 'roulette', ...r };
            _casinoBusy = false;
            if (currentScreen === 'casino') render();
            toast(r.win > 0 ? `Выпало ${r.result} — выигрыш ${fmtMoney(r.win)}!` : `Выпало ${r.result}`, r.win > 0 ? 'fa-dice' : 'fa-circle-dot');
        }, 3300);
    });
}

// ═══ ДИСКОРД ═══
// Лейаут как в настоящем Discord mobile: рейка серверов слева, панель каналов,
// плоские сообщения с аватарками. Свой тёмный скин с блюрплом (это бренд
// приложения, как у твиттера/инсты — темы телефона его не перекрашивают).

let _dServerId = null;
let _dChannelId = null;
let _dBusy = false;
let _dReplyTo = null;   // {author, text} — на какое сообщение отвечаем

function renderDiscord(screen) {
    currentScreen = 'discord';
    const d = getDiscord();
    if (!_dServerId || !findDServer(_dServerId)) _dServerId = d.servers[0]?.id || null;
    const srv = findDServer(_dServerId);
    const rail = d.servers.map(s => `
        <button class="gp-dc-srv${s.id === _dServerId ? ' gp-active' : ''}" data-dserver="${s.id}" title="${esc(s.name)}" style="${avatarStyle('ds' + s.name)}">${esc(s.name.slice(0, 2).toUpperCase())}</button>`).join('');
    const panel = srv ? `
        <div class="gp-dc-head">
            <b>${srv.mine ? `${ic('fa-crown')} ` : ''}${esc(srv.name)}</b>
            <button class="gp-dc-leave" data-ddel="${srv.id}" title="${srv.mine ? 'Удалить сервер' : 'Покинуть сервер'}">${ic(srv.mine ? 'fa-trash-can' : 'fa-right-from-bracket')}</button>
        </div>
        ${srv.desc ? `<div class="gp-dc-desc">${esc(srv.desc)}</div>` : ''}
        <div class="gp-dc-cat">Текстовые каналы</div>
        ${srv.channels.map(c => `
            <button class="gp-dc-chan" data-dchan="${c.id}">
                <span class="gp-dc-hash">#</span>
                <span class="gp-dc-chan-name">${esc(c.name)}</span>
                ${c.messages.length ? `<span class="gp-dc-chan-count">${c.messages.length}</span>` : ''}
            </button>`).join('')}
        <div class="gp-dc-cat gp-dc-cat-row">
            <span>Участники — ${srv.members.length}</span>
            <button class="gp-dc-cat-add" id="gp-d-member-add" title="Пригласить участника">${ic('fa-user-plus')}</button>
        </div>
        <div class="gp-dc-members">
            ${srv.members.map(mb => `
                <span class="gp-dc-member">
                    <i class="gp-dc-dot"></i>
                    <b style="color:${senderColor(mb)}">${esc(mb)}</b>
                    <button class="gp-dc-member-del" data-dmemdel="${esc(mb)}" title="Убрать с сервера">${ic('fa-xmark')}</button>
                </span>`).join('')}
        </div>` : `
        <div class="gp-empty">
            <div class="gp-empty-icon">${brand('fa-discord')}</div>
            <div class="gp-empty-text">${ic('fa-plus')} — найти серверы, где можно состоять<br>${ic('fa-crown')} — создать свой сервер</div>
        </div>`;
    screen.innerHTML = `
        <div class="gp-dc-skin">
            <div class="gp-dc-rail">
                <button class="gp-dc-home" id="gp-back">${ic('fa-chevron-left')}</button>
                <div class="gp-dc-sep"></div>
                ${rail}
                <button class="gp-dc-srv gp-dc-add" id="gp-d-refresh" title="Найти серверы" ${_dBusy ? 'disabled' : ''}>${ic(_dBusy ? 'fa-spinner fa-spin' : 'fa-plus')}</button>
                <button class="gp-dc-srv gp-dc-create" id="gp-d-create" title="Создать свой сервер" ${_dBusy ? 'disabled' : ''}>${ic('fa-crown')}</button>
            </div>
            <div class="gp-dc-panel">${panel}</div>
        </div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    screen.querySelector('#gp-d-refresh')?.addEventListener('click', async () => {
        if (_dBusy) return;
        _dBusy = true;
        render();
        try {
            await refreshDiscordServers();
            toast('Серверы найдены', 'fa-check');
        } catch (e) {
            toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
        } finally {
            _dBusy = false;
            render();
        }
    });
    screen.querySelector('#gp-d-create')?.addEventListener('click', async () => {
        if (_dBusy) return;
        const name = prompt('Название твоего сервера:', '');
        if (name === null || !name.trim()) return;
        const theme = prompt('О чём сервер? (тема, вайб):', '') || '';
        _dBusy = true;
        render();
        try {
            const srv2 = await createOwnDServer(name.trim(), theme.trim());
            _dServerId = srv2?.id || _dServerId;
            toast('Сервер создан', 'fa-crown');
        } catch (e) {
            toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
        } finally {
            _dBusy = false;
            render();
        }
    });
    screen.querySelectorAll('[data-dserver]').forEach(b => b.addEventListener('click', () => {
        _dServerId = b.getAttribute('data-dserver');
        render();
    }));
    screen.querySelectorAll('[data-dchan]').forEach(b => b.addEventListener('click', () => {
        _dChannelId = b.getAttribute('data-dchan');
        goto('dchannel');
    }));
    // Пригласить: подсказываем контактами из телефона, но принимаем любое имя
    screen.querySelector('#gp-d-member-add')?.addEventListener('click', () => {
        if (!srv) return;
        const known = getThreadList().filter(t => !t.isGroup).map(t => t.name).filter(Boolean);
        const hint = known.length ? `\n\nИз контактов: ${known.slice(0, 8).join(', ')}` : '';
        const name = prompt(`Кого пригласить на «${srv.name}»?${hint}`, '');
        if (name === null || !name.trim()) return;
        if (!addDMember(srv.id, name.trim())) { toast('Такой участник уже есть', 'fa-circle-exclamation'); return; }
        toast(`Приглашён: ${name.trim()}`, 'fa-user-plus');
        render();
    });
    screen.querySelectorAll('[data-dmemdel]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const name = b.getAttribute('data-dmemdel');
        if (!srv || !confirm(srv.mine ? `Выгнать ${name} с сервера?` : `Убрать ${name} из списка участников?`)) return;
        delDMember(srv.id, name);
        render();
    }));
    screen.querySelectorAll('[data-ddel]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const s = findDServer(b.getAttribute('data-ddel'));
        if (!s || !confirm(s.mine ? `Удалить свой сервер «${s.name}»?` : `Выйти с сервера «${s.name}»?`)) return;
        deleteDServer(s.id);
        _dServerId = null;
        render();
    }));
}

function renderDChannel(screen) {
    currentScreen = 'dchannel';
    const s = findDServer(_dServerId);
    const c = findDChannel(_dServerId, _dChannelId);
    if (!s || !c) { goto('discord'); return; }
    markDChannelRead(s.id, c.id);
    const msgs = c.messages.map(mm => `
        <div class="gp-dcmsg" data-dmsg="${mm.id}">
            <span class="gp-dcmsg-ava" style="${avatarStyle(mm.user ? 'user' + mm.author : mm.author)}">${esc(String(mm.author).slice(0, 1).toUpperCase())}</span>
            <div class="gp-dcmsg-body">
                ${mm.replyTo ? `<div class="gp-dcmsg-quote">${ic('fa-reply')} <b style="color:${senderColor(mm.replyTo.author)}">${esc(mm.replyTo.author)}</b> ${esc(mm.replyTo.text)}</div>` : ''}
                <b style="color:${mm.user ? 'var(--dc-blurple-light)' : senderColor(mm.author)}">${esc(mm.author)}</b>
                <span>${esc(mm.text)}</span>
            </div>
        </div>`).join('');
    setHtmlKeepScroll(screen, '.gp-dcmsg-scroll', `
        <div class="gp-dc-skin gp-dc-skin-chat">
            <div class="gp-dc-chathead">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <span class="gp-dc-hash">#</span>
                <div class="gp-dc-chathead-title">
                    <b>${esc(c.name)}</b>
                    <span>${esc(s.name)}</span>
                </div>
                <button class="gp-iconbtn" id="gp-dc-refresh" ${_dBusy ? 'disabled' : ''}>${ic(_dBusy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}</button>
            </div>
            <div class="gp-dcmsg-scroll" id="gp-dmsg-scroll">
                ${msgs || `<div class="gp-dc-welcome"><span class="gp-dc-hash-big">#</span><b>Добро пожаловать в #${esc(c.name)}!</b><span>${esc(c.topic || 'Начало канала.')}</span><span class="gp-dc-welcome-hint">Нажми ↻ — канал оживёт, или напиши первым</span></div>`}
                ${_dBusy ? `<div class="gp-dcmsg gp-dmsg-typing"><span></span><span></span><span></span></div>` : ''}
            </div>
            ${_dReplyTo ? `<div class="gp-dc-replychip">${ic('fa-reply')} Отвечаешь <b style="color:${senderColor(_dReplyTo.author)}">${esc(_dReplyTo.author)}</b>: ${esc(_dReplyTo.text.slice(0, 60))}<button id="gp-d-reply-clear">${ic('fa-xmark')}</button></div>` : ''}
            <div class="gp-dc-inputwrap">
                <textarea id="gp-d-input" rows="1" placeholder="${_dReplyTo ? `Ответить ${esc(_dReplyTo.author)}` : `Написать в #${esc(c.name)}`}"></textarea>
                <button class="gp-dc-send" id="gp-d-send" ${_dBusy ? 'disabled' : ''}>${ic('fa-paper-plane')}</button>
            </div>
        </div>`);
    const scroll = screen.querySelector('#gp-dmsg-scroll');
    bindMessageForwarding(screen, {
        view: 'discord:' + s.id + ':' + c.id, header: screen.querySelector('.gp-dc-chathead'), composer: screen.querySelector('.gp-dc-inputwrap'),
        rows: screen.querySelectorAll('[data-dmsg]'), messages: c.messages, key: message => message.id,
        snapshot: message => forwardMessageSnapshot({ dir: message.user ? 'out' : 'in', from: message.author, text: message.text }, { user: getUserName(), peer: message.author }),
        sourceApp: 'discord', peer: s.name + ' / #' + c.name, forward: openShareSheet,
    });
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
    screen.querySelector('#gp-back')?.addEventListener('click', () => { _dReplyTo = null; goto('discord'); });
    const dRun = async (fn) => {
        if (_dBusy) return;
        _dBusy = true;
        render();
        try {
            await fn();
        } catch (e) {
            toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
        } finally {
            _dBusy = false;
            applyChatHiding(); // журнальные строки — с глаз долой
            render();
        }
    };
    screen.querySelector('#gp-dc-refresh')?.addEventListener('click', () => dRun(() => refreshDChannel(s.id, c.id)));
    // Тап по сообщению = ответить на него (свои — нет смысла)
    screen.querySelectorAll('[data-dmsg]').forEach(el => el.addEventListener('click', () => {
        const mm = c.messages.find(x => x.id === el.getAttribute('data-dmsg'));
        if (!mm || mm.user) return;
        const draft = document.getElementById('gp-d-input')?.value || '';
        _dReplyTo = { author: mm.author, text: mm.text };
        render();
        const inp = document.getElementById('gp-d-input');
        if (inp) { inp.value = draft; inp.focus(); }
    }));
    screen.querySelector('#gp-d-reply-clear')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const draft = document.getElementById('gp-d-input')?.value || '';
        _dReplyTo = null;
        render();
        const inp = document.getElementById('gp-d-input');
        if (inp) { inp.value = draft; inp.focus(); }
    });
    const input = screen.querySelector('#gp-d-input');
    const send = () => {
        const v = (input?.value || '').trim();
        if (!v) return;
        input.value = '';
        const rt = _dReplyTo;
        _dReplyTo = null;
        dRun(() => postToDChannel(s.id, c.id, v, rt));
    };
    screen.querySelector('#gp-d-send')?.addEventListener('click', send);
    input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
}

// ═══ ТВИЧ ═══
// Фирменный скин (тёмный + фиолетовый #9146ff), карточки эфиров с превью,
// чат твич-строками «ник: текст», донат-алерты поверх кадра.

let _twStreamId = null;
let _twBusy = false;
let _twAlert = null;      // текущий донат-алерт {from, amount, text}
let _twAlertQueue = [];
let _twAlertTimer = null;

function showTwAlert(alert) {
    _twAlertQueue.push(alert);
    if (!_twAlert) _nextTwAlert();
}
function _nextTwAlert() {
    clearTimeout(_twAlertTimer);
    _twAlert = _twAlertQueue.shift() || null;
    if (isPhoneOpen() && (currentScreen === 'stream' || currentScreen === 'mystream')) render();
    if (_twAlert) _twAlertTimer = setTimeout(_nextTwAlert, 4500);
}

// Кадр стрима: рисуем по описанию сцены через картинко-пайплайн (свой стиль/рефы)
async function drawStreamFrame(target, streamer, isMine) {
    if (!_imgGenReady) {
        const ready = await isImageGenAvailable();
        if (!ready) return; // нет картинко-расширения — живём на текстовой сцене
        _imgGenReady = true;
    }
    try {
        const src = await generatePostImage({
            imgDesc: target.scene,
            author: isMine ? getUserName() : streamer,
            ak: isMine ? 'user' : `contact:${keyOf(streamer)}`,
            kind: 'ig',
            stream: true, // рефы: частичный матч имени с карточкой + аватар контакта
            aspect: '16:9',
            framing: isMine
                ? (getSettings().imgPromptTwMy || 'live webcam stream frame, streamer facecam view, stream overlay vibe')
                : (getSettings().imgPromptTwWatch || 'livestream video frame, what the stream camera shows, stream overlay vibe'),
        });
        target.image = src;
        target.imgTs = Date.now();
        saveMeta();
    } catch (e) {
        console.warn('[GlassPhone] stream frame gen failed:', e);
    }
}

// Кадр рисуется сам на каждом ходу стрима, но иногда хочется просто другой
function bindFrameRegen(screen, target, streamer, isMine) {
    screen.querySelector('#gp-tw-regen')?.addEventListener('click', async () => {
        if (_twBusy) return;
        _twBusy = true;
        render();
        try {
            await drawStreamFrame(target, streamer, isMine);
            toast('Кадр перерисован', 'fa-image');
        } finally {
            _twBusy = false;
            render();
        }
    });
}

function twAlertHtml() {
    if (!_twAlert) return '';
    return `
        <div class="gp-twch-alert">
            <span class="gp-twch-alert-icon">${ic('fa-coins')}</span>
            <div class="gp-twch-alert-body">
                <b>${esc(_twAlert.from)} — ${esc(fmtMoney(_twAlert.amount))}</b>
                ${_twAlert.text ? `<span>${esc(_twAlert.text)}</span>` : ''}
            </div>
        </div>`;
}

function twFrameHtml(target) {
    const inner = target.image
        ? `<img src="${esc(target.image)}${target.imgTs ? `?t=${target.imgTs}` : ''}" alt="" data-zoom>`
        : `<div class="gp-twch-frame-gen" style="${avatarStyle('stream' + (target.title || ''))}">${ic('fa-video')}</div>`;
    return `
        <div class="gp-twch-frame">
            ${inner}
            ${target.scene ? `<button class="gp-img-regen" id="gp-tw-regen" title="Перерисовать кадр" ${_twBusy ? 'disabled' : ''}>${ic(_twBusy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}</button>` : ''}
            <span class="gp-twch-live-tag">LIVE</span>
            ${_twBusy ? `<div class="gp-twch-frame-busy">${ic('fa-spinner fa-spin')}</div>` : ''}
            ${twAlertHtml()}
        </div>`;
}

function twChatHtml(chat) {
    return chat.map(mm => {
        if (mm.don) {
            return `
            <div class="gp-twch-don">
                <b>${ic('fa-coins')} ${esc(mm.author)} — ${esc(fmtMoney(mm.don))}</b>
                ${mm.text ? `<span>${esc(mm.text)}</span>` : ''}
            </div>`;
        }
        return `
            <div class="gp-twch-line${mm.host ? ' gp-twch-line-host' : ''}">
                <b style="color:${mm.user ? 'var(--twch-purple-light)' : senderColor(mm.author)}">${mm.host ? ic('fa-paper-plane') + ' ' : ''}${esc(mm.author)}</b><span class="gp-twch-colon">:</span>
                <span>${esc(mm.text)}</span>
            </div>`;
    }).join('');
}

// Ник правится из шапки твича и из своего эфира — имя персонажа при этом
// не трогаем, меняется только то, как её видно на площадке.
function editTwitchNick() {
    const value = prompt(tr('Твой ник на Твиче'), getTwitchNick());
    if (value === null) return;
    setTwitchNick(value);
    render();
}

function renderTwitch(screen) {
    currentScreen = 'twitch';
    const t = getTwitch();
    const cards = t.streams.map(s => `
        <div class="gp-twch-card" data-stream="${s.id}">
            <div class="gp-twch-thumb" style="${avatarStyle('stream' + s.title)}">
                ${s.image ? `<img src="${esc(s.image)}" alt="">` : ic('fa-play')}
                <span class="gp-twch-live-tag">LIVE</span>
                <span class="gp-twch-viewers">${ic('fa-user')} ${s.viewers}</span>
            </div>
            <div class="gp-twch-meta">
                <span class="gp-twch-ava" style="${avatarStyle(s.streamer)}">${esc(s.streamer.slice(0, 1).toUpperCase())}</span>
                <div class="gp-twch-meta-text">
                    <b>${esc(s.title)}</b>
                    <span>${esc(s.streamer)}</span>
                    <i>${esc(s.category)}</i>
                </div>
            </div>
        </div>`).join('');
    screen.innerHTML = `
        <div class="gp-twch-skin">
            <div class="gp-twch-head">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <b>${brand('fa-twitch')} Twitch</b>
                <button class="gp-twch-nick" id="gp-twch-nick" title="Изменить ник на Твиче">${esc(getTwitchNick())}</button>
                <button class="gp-iconbtn" id="gp-twch-refresh" ${_twBusy ? 'disabled' : ''}>${ic(_twBusy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}</button>
            </div>
            <div class="gp-twch-scroll">
                <button class="gp-twch-golive" id="gp-golive">${ic('fa-paper-plane')} ${getTwitch().myStream ? 'Ты в эфире — открыть' : 'Начать свой стрим'}</button>
                ${cards || `<div class="gp-empty"><div class="gp-empty-icon">${brand('fa-twitch')}</div><div class="gp-empty-text">Нажми ↻ — модель придумает,<br>кто сейчас в эфире</div></div>`}
            </div>
        </div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    screen.querySelector('#gp-twch-nick')?.addEventListener('click', editTwitchNick);
    screen.querySelector('#gp-twch-refresh')?.addEventListener('click', async () => {
        if (_twBusy) return;
        _twBusy = true;
        render();
        try {
            await refreshStreams();
        } catch (e) {
            toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
        } finally {
            _twBusy = false;
            render();
        }
    });
    screen.querySelectorAll('[data-stream]').forEach(b => b.addEventListener('click', () => {
        _twStreamId = b.getAttribute('data-stream');
        goto('stream');
        const s = findStream(_twStreamId);
        if (s && !s.image && s.scene) drawStreamFrame(s, s.streamer, false).then(() => { if (currentScreen === 'stream') render(); });
    }));
    screen.querySelector('#gp-golive')?.addEventListener('click', () => {
        if (getTwitch().myStream) { goto('mystream'); return; }
        const title = prompt('Название стрима:', '');
        if (title === null || !title.trim()) return;
        const cat = prompt('Категория (IRL / игра / музыка...):', 'IRL') || 'IRL';
        startMyStream(title.trim(), cat.trim());
        goto('mystream');
        // первый тик: зрители заходят
        _twRun(() => tickMyStream(null), true);
    });
}

// Обёртка тиков твича: busy-стейт, донат-алерты, авто-перерисовка кадра
async function _twRun(fn, mine = false) {
    if (_twBusy) return;
    _twBusy = true;
    render();
    try {
        const res = await fn();
        const sceneChanged = mine ? !!res?.sceneChanged : !!res;
        for (const a of (mine ? res?.alerts || [] : [])) showTwAlert(a);
        const target = mine ? getTwitch().myStream : findStream(_twStreamId);
        // Кадр перерисовывается сам, когда сцена изменилась (визуальная новелла)
        if (target && target.scene && (sceneChanged || !target.image)) {
            await drawStreamFrame(target, mine ? getUserName() : target.streamer, mine);
        }
    } catch (e) {
        toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
    } finally {
        _twBusy = false;
        applyChatHiding(); // журнальные строки — с глаз долой
        render();
    }
}

function renderStream(screen) {
    currentScreen = 'stream';
    const s = findStream(_twStreamId);
    if (!s) { goto('twitch'); return; }
    setHtmlKeepScroll(screen, '.gp-twch-chat', `
        <div class="gp-twch-skin gp-twch-skin-live">
            <div class="gp-twch-head">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <div class="gp-twch-head-title">
                    <b>${esc(s.streamer)}</b>
                    <span>${esc(s.title)}</span>
                </div>
                <button class="gp-twch-nick" id="gp-st-nick" title="Изменить ник на Твиче">${esc(getTwitchNick())}</button>
                <span class="gp-twch-eye">${ic('fa-user')} ${s.viewers}</span>
            </div>
            ${twFrameHtml(s)}
            <div class="gp-twch-info"><span class="gp-twch-cat">${esc(s.category)}</span></div>
            ${s.scene ? `<div class="gp-twch-scene">${esc(s.scene)}</div>` : ''}
            <div class="gp-twch-chat" id="gp-twch-chat">
                ${twChatHtml(s.chat) || `<div class="gp-twch-chat-empty">Чат подгрузится с первым событием</div>`}
            </div>
            <div class="gp-twch-inputbar">
                <button class="gp-twch-tool" id="gp-st-tick" title="Что дальше?" ${_twBusy ? 'disabled' : ''}>${ic(_twBusy ? 'fa-spinner fa-spin' : 'fa-forward')}</button>
                <button class="gp-twch-tool gp-twch-donbtn" id="gp-st-don" title="Донат" ${_twBusy ? 'disabled' : ''}>${ic('fa-coins')}</button>
                <textarea id="gp-st-input" rows="1" placeholder="Отправить сообщение"></textarea>
                <button class="gp-twch-send" id="gp-st-send" ${_twBusy ? 'disabled' : ''}>${ic('fa-paper-plane')}</button>
            </div>
        </div>`);
    const chatEl = screen.querySelector('#gp-twch-chat');
    if (chatEl) chatEl.scrollTop = chatEl.scrollHeight;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('twitch'));
    screen.querySelector('#gp-st-nick')?.addEventListener('click', editTwitchNick);
    bindFrameRegen(screen, s, s.streamer, false);
    screen.querySelector('#gp-st-tick')?.addEventListener('click', () => _twRun(() => tickStream(s.id, null)));
    const input = screen.querySelector('#gp-st-input');
    screen.querySelector('#gp-st-don')?.addEventListener('click', () => {
        const amtRaw = prompt(`Сумма доната для ${s.streamer}:`, '100');
        if (amtRaw === null) return;
        const amount = Math.round(parseFloat(String(amtRaw).replace(',', '.')) || 0);
        if (amount <= 0) { toast('Сумма доната должна быть больше нуля', 'fa-circle-exclamation'); return; }
        const text = (input?.value || '').trim() || (prompt('Сообщение к донату (можно пусто):', '') || '').trim();
        if (input) input.value = '';
        showTwAlert({ from: getTwitchNick(), amount, text });
        _twRun(() => donateToStream(s.id, amount, text));
    });
    const send = () => {
        const v = (input?.value || '').trim();
        if (!v) return;
        input.value = '';
        _twRun(() => tickStream(s.id, v));
    };
    screen.querySelector('#gp-st-send')?.addEventListener('click', send);
    input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
}

function renderMyStream(screen) {
    currentScreen = 'mystream';
    const my = getTwitch().myStream;
    if (!my) { goto('twitch'); return; }
    setHtmlKeepScroll(screen, '.gp-twch-chat', `
        <div class="gp-twch-skin gp-twch-skin-live">
            <div class="gp-twch-head">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <div class="gp-twch-head-title">
                    <b>${esc(my.title)}</b>
                    <span>${esc(getTwitchNick())} · ${esc(my.category)}${my.donTotal ? ` · донаты ${esc(fmtMoney(my.donTotal))}` : ''}</span>
                </div>
                <button class="gp-twch-nickbtn" id="gp-st-nick" title="Изменить ник на Твиче">${ic('fa-pen')}</button>
                <span class="gp-twch-eye">${ic('fa-user')} ${my.viewers}</span>
                <button class="gp-twch-endbtn" id="gp-st-end" title="Завершить стрим">${ic('fa-stop')}</button>
            </div>
            ${twFrameHtml(my)}
            ${my.scene ? `<div class="gp-twch-scene">${esc(my.scene)}</div>` : ''}
            <div class="gp-twch-chat" id="gp-twch-chat">
                ${twChatHtml(my.chat) || `<div class="gp-twch-chat-empty">Зрители заходят...</div>`}
            </div>
            <div class="gp-twch-inputbar">
                <button class="gp-twch-tool" id="gp-st-tick" title="Пауза: чат живёт сам" ${_twBusy ? 'disabled' : ''}>${ic(_twBusy ? 'fa-spinner fa-spin' : 'fa-forward')}</button>
                <textarea id="gp-st-input" rows="1" placeholder="Что говоришь / делаешь в кадре..."></textarea>
                <button class="gp-twch-send" id="gp-st-send" ${_twBusy ? 'disabled' : ''}>${ic('fa-paper-plane')}</button>
            </div>
        </div>`);
    const chatEl = screen.querySelector('#gp-twch-chat');
    if (chatEl) chatEl.scrollTop = chatEl.scrollHeight;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('twitch'));
    screen.querySelector('#gp-st-nick')?.addEventListener('click', editTwitchNick);
    bindFrameRegen(screen, my, getUserName(), true);
    screen.querySelector('#gp-st-end')?.addEventListener('click', () => {
        if (!confirm('Завершить стрим? Итог уйдёт в историю.')) return;
        endMyStream();
        applyChatHiding();
        goto('twitch');
    });
    screen.querySelector('#gp-st-tick')?.addEventListener('click', () => _twRun(() => tickMyStream(null), true));
    const input = screen.querySelector('#gp-st-input');
    const send = () => {
        const v = (input?.value || '').trim();
        if (!v) return;
        input.value = '';
        _twRun(() => tickMyStream(v), true);
    };
    screen.querySelector('#gp-st-send')?.addEventListener('click', send);
    input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
}

// ═══ ТИНДЕР ═══

let _tinBusy = false;
let _tinProfileId = null;
let _tinMatch = null;          // кого показать в оверлее мэтча
let _tinMePhoto = null;        // черновик своего фото
let _tinFromThread = null;     // из какой переписки открыли анкету

async function tinBusyRun(fn) {
    if (_tinBusy) return;
    _tinBusy = true;
    render();
    try {
        await fn();
    } catch (e) {
        toast(String(e?.message || e).slice(0, 70), 'fa-circle-exclamation');
    } finally {
        _tinBusy = false;
        applyChatHiding();
        render();
    }
}

// Фото рисуется ТОЛЬКО по полю look — плотному визуальному описанию из самой
// анкеты. Ничего невизуального в промпт не идёт, иначе модель рисует «характер».
function drawTinderPhoto(p, mine = false) {
    return generatePostImage({
        ak: mine ? 'user' : (p.known ? `contact:${keyOf(p.name)}` : 'random'),
        kind: 'ig',
        aspect: '9:16',
        author: p.name,
        imgDesc: p.look || p.bio || p.name,
        framing: 'dating app profile photo: one person, natural candid shot, looking at the camera, upper body, everyday setting, no text, no watermark, no collage',
    }, null, `tin:${p.id || 'me'}`);
}

function tinPhotoHtml(p) {
    const busy = _imgGenBusy.has(`tin:${p.id}`);
    if (p.image) {
        // Перерисовать можно откуда угодно, где видно фото: с карты в колоде
        // и из анкеты. На тачскрине кнопка видна всегда — hover там нет.
        return `<div class="gp-tin-photo">
            <img src="${esc(p.image)}" alt="" data-zoom>
            <button class="gp-img-regen gp-tin-regen" data-tindraw="${esc(p.id)}" title="Перерисовать фото" ${busy ? 'disabled' : ''}>
                ${ic(busy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}
            </button>
            ${busy ? stopGenBtn(`tin:${p.id}`) : ''}
        </div>`;
    }
    return `<div class="gp-tin-photo-gen">
        ${busy ? ic('fa-spinner fa-spin') : ic('fa-image')}
        <span>${esc(p.look || p.bio || '')}</span>
        <button class="gp-tin-draw" data-tindraw="${esc(p.id)}" ${busy ? 'disabled' : ''}>
            ${ic(busy ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles')} ${busy ? 'Рисую…' : 'Нарисовать'}
        </button>
    </div>`;
}

function renderTinder(screen) {
    currentScreen = 'tinder';
    const t = getTinder();
    const card = currentCard();
    const next = t.deck[1];
    const badge = matchBadge();

    screen.innerHTML = `
        <div class="gp-tin-skin">
            <div class="gp-header gp-thread-header gp-tin-head">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <div class="gp-title gp-title-app"><i class="fa-solid fa-fire gp-tin-flame"></i> Tinder</div>
                <button class="gp-iconbtn" id="gp-tin-me" title="Моя анкета">${ic('fa-user-pen')}</button>
                <button class="gp-iconbtn gp-tin-matchbtn" id="gp-tin-matches" title="Мэтчи">${ic('fa-comment-dots')}${badge ? `<span class="gp-app-badge">${badge}</span>` : ''}</button>
                <button class="gp-iconbtn" id="gp-tin-more" title="Ещё анкеты" ${_tinBusy ? 'disabled' : ''}>${ic(_tinBusy ? 'fa-spinner fa-spin' : 'fa-rotate')}</button>
            </div>
            <div class="gp-tin-deck">
                ${card ? `
                    ${next ? '<div class="gp-tin-card gp-tin-card-under"></div>' : ''}
                    <div class="gp-tin-card" data-tinopen="${esc(card.id)}">
                        ${tinPhotoHtml(card)}
                        <span class="gp-tin-stamp gp-tin-stamp-yes">Нравится</span>
                        <span class="gp-tin-stamp gp-tin-stamp-no">Мимо</span>
                        <div class="gp-tin-scrim">
                            <div class="gp-tin-name"><b>${esc(card.name.split(' ')[0])}</b><span>${card.age}</span></div>
                            ${card.job ? `<div class="gp-tin-job">${ic('fa-briefcase')} ${esc(card.job)}</div>` : ''}
                            ${card.bio ? `<div class="gp-tin-bio">${esc(card.bio)}</div>` : ''}
                        </div>
                    </div>` : `
                    <div class="gp-tin-empty">
                        <div class="gp-empty-icon"><i class="fa-solid fa-fire gp-tin-flame"></i></div>
                        <div class="gp-empty-title">Анкеты кончились</div>
                        <div class="gp-empty-text">Нажми ↻ — подтянутся новые люди${getTinderMe() ? '' : '.<br>Сначала лучше заполнить свою анкету'}</div>
                    </div>`}
            </div>
            <div class="gp-tin-acts">
                <button class="gp-tin-act gp-tin-act-sm" id="gp-tin-undo" title="Вернуть последнюю">${ic('fa-rotate-left')}</button>
                <button class="gp-tin-act gp-tin-act-no" id="gp-tin-no" title="Не сегодня" ${card ? '' : 'disabled'}>${ic('fa-xmark')}</button>
                <button class="gp-tin-act gp-tin-act-yes" id="gp-tin-yes" title="Нравится" ${card ? '' : 'disabled'}>${ic('fa-heart')}</button>
                <button class="gp-tin-act gp-tin-act-sm" id="gp-tin-info" title="Анкета целиком" ${card ? '' : 'disabled'}>${ic('fa-circle-info')}</button>
            </div>
            ${_tinMatch ? tinMatchHtml(_tinMatch) : ''}
        </div>`;

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    screen.querySelector('#gp-tin-me')?.addEventListener('click', () => goto('tinme'));
    screen.querySelector('#gp-tin-matches')?.addEventListener('click', () => goto('tinmatches'));
    bindTinDraw(screen);
    screen.querySelector('#gp-tin-more')?.addEventListener('click', () => tinBusyRun(async () => {
        const t2 = getTinder();
        // Знакомый из ролевой выпадает редко: это отдельный сюжет, а не норма
        const allowKnown = Math.random() < 0.25;
        const arr = await generateTinderDeck(getTinderMe(), t2.seen.slice(-12), allowKnown);
        const n = addTinderProfiles(arr);
        if (!n) throw new Error('Никто не нашёлся — попробуй ещё раз');
        toast(`Новых анкет: ${n}`, 'fa-fire');
    }));

    const openProfile = (id) => { _tinProfileId = id; goto('tinprofile'); };
    bindTinSwipe(screen, openProfile);
    screen.querySelector('#gp-tin-info')?.addEventListener('click', () => card && openProfile(card.id));
    screen.querySelector('#gp-tin-no')?.addEventListener('click', () => card && doSwipe(card.id, 'pass'));
    screen.querySelector('#gp-tin-yes')?.addEventListener('click', () => card && doSwipe(card.id, 'like'));
    screen.querySelector('#gp-tin-undo')?.addEventListener('click', () => {
        if (!undoSwipe()) { toast('Возвращать нечего', 'fa-circle-exclamation'); return; }
        render();
    });
    bindTinMatchOverlay(screen);
}

// Свайп пальцем. Карта едет за пальцем, кренится и проявляет штамп; на
// отпускании либо улетает и засчитывается, либо возвращается на место.
// Обычный клик отличаем от свайпа по тому, сдвинулся ли палец вообще.
function bindTinSwipe(root, openProfile) {
    const card = root.querySelector('[data-tinopen]');
    if (!card) return;
    const id = card.getAttribute('data-tinopen');
    const yes = card.querySelector('.gp-tin-stamp-yes');
    const no = card.querySelector('.gp-tin-stamp-no');
    // Порог — треть ширины карты, но не меньше пальца
    const threshold = () => Math.max(90, card.offsetWidth * 0.3);
    let startX = 0, startY = 0, dx = 0, dy = 0, dragging = false, moved = false;

    const paint = () => {
        card.style.transform = `translate(${dx}px, ${dy * 0.35}px) rotate(${dx / 20}deg)`;
        const k = Math.min(1, Math.abs(dx) / threshold());
        if (yes) yes.style.opacity = dx > 0 ? String(k) : '0';
        if (no) no.style.opacity = dx < 0 ? String(k) : '0';
    };
    const reset = () => {
        card.classList.remove('gp-tin-dragging');
        card.style.transform = '';
        if (yes) yes.style.opacity = '0';
        if (no) no.style.opacity = '0';
    };

    card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        dx = 0; dy = 0;
        card.classList.add('gp-tin-dragging');
        try { card.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    card.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        dx = e.clientX - startX;
        dy = e.clientY - startY;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
        paint();
    });
    const end = () => {
        if (!dragging) return;
        dragging = false;
        const dir = dx > threshold() ? 'like' : dx < -threshold() ? 'pass' : null;
        if (!dir) { reset(); return; }
        card.classList.remove('gp-tin-dragging');
        card.style.transform = `translate(${dx > 0 ? 640 : -640}px, ${dy * 0.35}px) rotate(${dx > 0 ? 26 : -26}deg)`;
        card.style.opacity = '0';
        // Даём карте улететь и только потом пересобираем экран
        setTimeout(() => doSwipe(id, dir), 190);
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', () => { dragging = false; reset(); });
    card.addEventListener('click', (e) => {
        if (moved || e.target.closest('button')) return;
        openProfile(id);
    });
}

function doSwipe(id, dir) {
    const { matched, profile } = swipeTinder(id, dir);
    if (matched) {
        _tinMatch = profile;
        applyChatHiding();
    }
    if (currentScreen !== 'tinder') goto('tinder');
    else render();
}

function bindTinDraw(root) {
    root.querySelectorAll('[data-tindraw]').forEach(b => b.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = b.getAttribute('data-tindraw');
        const prof = id === 'me' ? getTinderMe() : findProfile(id);
        if (!prof) return;
        if (!(await isImageGenAvailable())) { toast('Генерация картинок не настроена', 'fa-circle-exclamation'); return; }
        const key = `tin:${id === 'me' ? 'me' : prof.id}`;
        _imgGenBusy.add(key);
        render();
        try {
            const src = await drawTinderPhoto(id === 'me' ? { ...prof, id: 'me' } : prof, id === 'me');
            if (src) {
                if (id === 'me') setTinderMePhoto(src);
                else setProfileImage(prof.id, src);
            }
        } catch (err) {
            if (err?.name !== 'ImageGenCancelled' && err?.name !== 'AbortError') toast(String(err?.message || err).slice(0, 70), 'fa-circle-exclamation');
        } finally {
            _imgGenBusy.delete(key);
            render();
        }
    }));
}

// Досье: то, чем модель потом играет этого человека
function tinFactsHtml(p) {
    const rows = [
        ['Кто он', p.who], ['Рост и сложение', p.build], ['Лицо и руки', p.face],
        ['Голос и вещи', p.voice], ['Темперамент и характер', p.temper],
        ['Быт, руки, еда', p.life], ['Как пишет', p.writes],
        ['Когда заинтересован', p.crush],
    ].filter(([, v]) => v);
    const hot = p.bed ? `<div class="gp-tin-fact gp-tin-fact-hot"><b>В постели</b><p>${esc(p.bed)}</p></div>` : '';
    const secret = p.secret ? `<div class="gp-tin-fact"><b>Что скрывает</b><p>${esc(p.secret)}</p></div>` : '';
    return rows.map(([k, v]) => `<div class="gp-tin-fact"><b>${esc(k)}</b><p>${esc(v)}</p></div>`).join('') + hot + secret;
}

function renderTinProfile(screen) {
    const p = findProfile(_tinProfileId);
    if (!p) { goto('tinder'); return; }
    currentScreen = 'tinprofile';
    const inDeck = getTinder().deck.some(x => x.id === p.id);
    const match = getMatches().find(x => x.id === p.id);

    screen.innerHTML = `
        <div class="gp-tin-skin">
            <div class="gp-header gp-thread-header gp-tin-head">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <div class="gp-thread-title">
                    <div class="gp-row-name">${esc(p.name)}</div>
                    <div class="gp-thread-number">${p.age} · ${p.dist} км от тебя${p.known ? ' · вы знакомы' : ''}</div>
                </div>
                <span style="width:32px"></span>
            </div>
            <div class="gp-tin-sheet">
                <div class="gp-tin-hero">
                    ${tinPhotoHtml(p)}
                    <div class="gp-tin-scrim">
                        <div class="gp-tin-name"><b>${esc(p.name.split(' ')[0])}</b><span>${p.age}</span></div>
                        ${p.job ? `<div class="gp-tin-job">${ic('fa-briefcase')} ${esc(p.job)}</div>` : ''}
                    </div>
                </div>
                <div class="gp-tin-facts">${tinFactsHtml(p)}</div>
            </div>
            ${inDeck ? `
            <div class="gp-tin-acts">
                <button class="gp-tin-act gp-tin-act-no" id="gp-tin-no">${ic('fa-xmark')}</button>
                <button class="gp-tin-act gp-tin-act-yes" id="gp-tin-yes">${ic('fa-heart')}</button>
            </div>` : match ? `
            <div class="gp-tin-composer">
                <label class="gp-tin-irl">
                    <input type="checkbox" id="gp-tin-irl" ${match.irl ? 'checked' : ''}>
                    <span>Уже знакомы вживую</span>
                </label>
                <button class="gp-primary" id="gp-tin-write">${ic('fa-comment-dots')} ${match.inApp ? 'Открыть переписку' : 'Написать в «Сообщениях»'}</button>
                ${match.inApp ? `<button class="gp-secondary" id="gp-tin-number">${ic('fa-phone')} Дать свой номер</button>` : ''}
            </div>` : ''}
        </div>`;

    // Пришли из переписки — туда и возвращаемся
    const fromThread = _tinFromThread;
    screen.querySelector('#gp-back')?.addEventListener('click', () => {
        if (fromThread) { _tinFromThread = null; currentThreadKey = fromThread; goto('thread'); return; }
        goto(inDeck ? 'tinder' : 'tinmatches');
    });
    bindTinDraw(screen);
    screen.querySelector('#gp-tin-no')?.addEventListener('click', () => doSwipe(p.id, 'pass'));
    screen.querySelector('#gp-tin-yes')?.addEventListener('click', () => doSwipe(p.id, 'like'));
    screen.querySelector('#gp-tin-irl')?.addEventListener('change', function () {
        setMatchIrl(p.id, this.checked);
        applyChatHiding();
        updatePhoneInjection();
        toast(this.checked ? 'Теперь знает тебя как обычного человека' : 'Снова знает только по анкете', 'fa-fire');
    });
    screen.querySelector('#gp-tin-write')?.addEventListener('click', () => openTinderThread(p));
    screen.querySelector('#gp-tin-number')?.addEventListener('click', () => {
        if (!confirm(`Дать ${p.name.split(' ')[0]} свой номер?\nПереписка переедет в «Сообщения».`)) return;
        giveNumberTo(p.id);
        applyChatHiding();
        updatePhoneInjection();
        toast('Номер отправлен — теперь вы в «Сообщениях»', 'fa-phone');
        render();
    });
}

// Мэтч уходит в обычную переписку: там работают смс, ммс, голосовые и память
function openTinderThread(p) {
    markMatchOpened(p.id);
    // Контакт — основа треда. У старых мэтчей его могло не быть, тогда
    // переписка просто не открывалась и юзера выкидывало в список.
    ensureMatchContact(p.id);
    updatePhoneInjection();
    currentThreadKey = keyOf(p.name);
    goto('thread');
}

function tinMatchHtml(p) {
    const me = getTinderMe();
    const myName = me?.name || getUserName();
    return `
    <div class="gp-tin-match">
        <div class="gp-tin-match-title gp-tin-flame">Это мэтч</div>
        <div class="gp-tin-match-pair">
            ${avatarHtml(myName, me?.photo || avatarForAuthor('user'), 'gp-tin-match-ava')}
            ${avatarHtml(p.name, p.image, 'gp-tin-match-ava')}
        </div>
        <div class="gp-tin-match-sub">Вы понравились друг другу. Переписка — здесь, в Тиндере: номерами вы пока не обменивались.</div>
        <div class="gp-tin-match-btns">
            <button class="gp-tin-match-go" id="gp-tin-matchgo">${ic('fa-paper-plane')} Начать разговор</button>
            <button class="gp-tin-match-skip" id="gp-tin-matchskip">Свайпать дальше</button>
        </div>
    </div>`;
}

function bindTinMatchOverlay(root) {
    root.querySelector('#gp-tin-matchgo')?.addEventListener('click', () => {
        const p = _tinMatch;
        _tinMatch = null;
        if (p) openTinderThread(p);
    });
    root.querySelector('#gp-tin-matchskip')?.addEventListener('click', () => { _tinMatch = null; render(); });
}

function renderTinMatches(screen) {
    currentScreen = 'tinmatches';
    const matches = getMatches();
    const fresh = matches.filter(m => !m.opened);
    const talked = matches.filter(m => m.opened);
    const row = (m) => `
        <div class="gp-tin-matchrow" data-tinmatch="${esc(m.id)}">
            ${avatarHtml(m.name, m.image, 'gp-tin-matchava')}
            <span class="gp-tin-matchbody">
                <b>${esc(m.name.split(' ')[0])}, ${m.age}</b>
                <span>${esc(m.job || '')}${m.irl ? ' · знакомы вживую' : ''}</span>
            </span>
            ${m.opened ? '' : '<span class="gp-tin-new">new</span>'}
            <button class="gp-iconbtn gp-danger" data-tindel="${esc(m.id)}" title="Убрать мэтч">${ic('fa-xmark')}</button>
        </div>`;
    screen.innerHTML = `
        <div class="gp-tin-skin">
            <div class="gp-header gp-thread-header gp-tin-head">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <div class="gp-title gp-title-app">Мэтчи</div>
            </div>
            <div class="gp-tin-sheet">
                ${matches.length === 0
                    ? `<div class="gp-empty"><div class="gp-empty-icon"><i class="fa-solid fa-fire gp-tin-flame"></i></div><div class="gp-empty-text">Пока пусто.<br>Лайкай — кто-то ответит взаимностью</div></div>`
                    : `${fresh.length ? `<div class="gp-tin-sect">Новые — ещё не писали</div>${fresh.map(row).join('')}` : ''}
                       ${talked.length ? `<div class="gp-tin-sect">Переписка</div>${talked.map(row).join('')}` : ''}`}
            </div>
        </div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('tinder'));
    screen.querySelectorAll('[data-tinmatch]').forEach(b => b.addEventListener('click', (e) => {
        if (e.target.closest('[data-tindel]')) return;
        _tinProfileId = b.getAttribute('data-tinmatch');
        goto('tinprofile');
    }));
    screen.querySelectorAll('[data-tindel]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!confirm('Убрать мэтч? Контакт в «Сообщениях» останется.')) return;
        deleteMatch(b.getAttribute('data-tindel'));
        updatePhoneInjection();
        render();
    }));
}

function renderTinMe(screen) {
    currentScreen = 'tinme';
    const me = getTinderMe() || {};
    const busy = _imgGenBusy.has('tin:me');
    screen.innerHTML = `
        <div class="gp-tin-skin">
            <div class="gp-header gp-thread-header gp-tin-head">
                <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
                <div class="gp-title gp-title-app">Моя анкета</div>
                <button class="gp-iconbtn" id="gp-tin-save" title="Сохранить">${ic('fa-check')}</button>
            </div>
            <div class="gp-tin-form">
                <div class="gp-tin-myphoto" id="gp-tin-mypick">
                    ${_tinMePhoto || me.photo
                        ? `<img src="${esc(_tinMePhoto || me.photo)}" alt="">
                           <button class="gp-img-regen gp-tin-regen" id="gp-tin-myregen" title="Перерисовать фото" ${busy ? 'disabled' : ''}>${ic(busy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}</button>`
                        : `${ic(busy ? 'fa-spinner fa-spin' : 'fa-camera')}<span>Загрузить фото</span>`}
                </div>
                <input type="file" id="gp-tin-myfile" accept="image/*" style="display:none">
                <div class="gp-tin-row">
                    <label class="gp-field"><span>Имя</span><input type="text" id="gp-tin-name" maxlength="40" value="${esc(me.name || getUserName())}"></label>
                    <label class="gp-field gp-tin-age"><span>Возраст</span><input type="number" id="gp-tin-age" min="18" max="99" value="${me.age || 25}"></label>
                </div>
                <label class="gp-field"><span>Работа</span><input type="text" id="gp-tin-job" maxlength="80" value="${esc(me.job || '')}" placeholder="чем занимаешься"></label>
                <label class="gp-field"><span>О себе</span><input type="text" id="gp-tin-bio" maxlength="300" value="${esc(me.bio || '')}" placeholder="строчка, которую увидят первой"></label>
                <label class="gp-field"><span>Кого ищу</span><input type="text" id="gp-tin-looking" maxlength="120" value="${esc(me.looking || '')}" placeholder="кого и зачем"></label>
                <label class="gp-field"><span>Что мне нравится в постели</span><input type="text" id="gp-tin-bed" maxlength="300" value="${esc(me.bed || '')}" placeholder="видят только те, с кем мэтч"></label>
                <label class="gp-field"><span>Как я выгляжу <i>(для рисования фото)</i></span><input type="text" id="gp-tin-look" maxlength="600" value="${esc(me.look || '')}" placeholder="рост, сложение, волосы, как одеваешься"></label>
                <button class="gp-secondary" id="gp-tin-mydraw" ${busy ? 'disabled' : ''}>${ic(busy ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles')} Нарисовать фото</button>
                <div class="gp-add-hint">Это единственное, что о тебе знают до знакомства. В ролевой анкета настоящая: персонаж может на неё наткнуться.</div>
            </div>
        </div>`;

    const collect = () => ({
        name: screen.querySelector('#gp-tin-name')?.value || '',
        age: screen.querySelector('#gp-tin-age')?.value || 25,
        job: screen.querySelector('#gp-tin-job')?.value || '',
        bio: screen.querySelector('#gp-tin-bio')?.value || '',
        looking: screen.querySelector('#gp-tin-looking')?.value || '',
        bed: screen.querySelector('#gp-tin-bed')?.value || '',
        look: screen.querySelector('#gp-tin-look')?.value || '',
        photo: _tinMePhoto || me.photo || null,
    });

    screen.querySelector('#gp-back')?.addEventListener('click', () => { _tinMePhoto = null; goto('tinder'); });
    screen.querySelector('#gp-tin-save')?.addEventListener('click', () => {
        saveTinderMe(collect());
        _tinMePhoto = null;
        updatePhoneInjection();
        toast('Анкета сохранена', 'fa-fire');
        goto('tinder');
    });
    const file = screen.querySelector('#gp-tin-myfile');
    screen.querySelector('#gp-tin-mypick')?.addEventListener('click', (e) => {
        if (e.target.closest('#gp-tin-myregen')) return;
        file?.click();
    });
    file?.addEventListener('change', async () => {
        const f = file.files?.[0];
        if (!f) return;
        try {
            _tinMePhoto = await compressImage(f, 720, 0.82);
            render();
        } catch (e) { toast('Не удалось загрузить фото', 'fa-circle-exclamation'); }
    });
    const drawMine = async () => {
        const draft = saveTinderMe(collect());
        if (!draft.look) { toast('Опиши, как выглядишь', 'fa-circle-exclamation'); return; }
        if (!(await isImageGenAvailable())) { toast('Генерация картинок не настроена', 'fa-circle-exclamation'); return; }
        _imgGenBusy.add('tin:me');
        render();
        try {
            const src = await drawTinderPhoto({ ...draft, id: 'me' }, true);
            if (src) { setTinderMePhoto(src); _tinMePhoto = null; }
        } catch (err) {
            if (err?.name !== 'ImageGenCancelled' && err?.name !== 'AbortError') toast(String(err?.message || err).slice(0, 70), 'fa-circle-exclamation');
        } finally {
            _imgGenBusy.delete('tin:me');
            render();
        }
    };
    screen.querySelector('#gp-tin-mydraw')?.addEventListener('click', drawMine);
    screen.querySelector('#gp-tin-myregen')?.addEventListener('click', (e) => { e.stopPropagation(); drawMine(); });
}

// ═══ ЗАМЕТКИ ═══

let _noteEditId = null;
// Планы и важные даты — вторая вкладка заметок. Дни считаются по ролевому
// времени: «сегодня» — это сегодня в истории.
let _planRoot=null;
let _planMonth = '';   // какой месяц открыт
let _planDay = '';     // выбранный день

function planRowHtml(p) {
    return `
    <div class="gp-plan${p.done ? ' gp-done' : ''}${p.cancelled ? ' gp-plan-cancelled' : ''}">
        ${p.kind === 'birthday' ? `<span class="gp-plan-birthday-icon" aria-label="${tr('День рождения')}">${ic('fa-cake-candles')}</span>` : `<label class="gp-plan-check"><input type="checkbox" data-plantoggle="${esc(p.id)}" aria-label="${esc(p.text)}" ${p.done ? 'checked' : ''}></label>`}
        <div class="gp-plan-body">
            <div class="gp-plan-text">${esc(p.text)}</div>
            <div class="gp-plan-meta">
                <span>${esc(fmtPlanDate(p.date))}${p.time ? ` · ${esc(p.time)}` : ''}</span>
                <span class="gp-plan-who">${p.kind === 'birthday' ? (lang() === 'en' ? 'Every year' : 'Каждый год') : esc(PLAN_WHO[p.who] || PLAN_WHO.user)}</span>
                ${p.cancelled ? '<span class="gp-plan-status">'+tr('Отменено')+'</span>' : p.done ? '<span class="gp-plan-status">'+tr('Выполнено')+'</span>' : ''}
                ${p.source === 'rp' ? `<span class="gp-plan-src" title="Из ролевой">${ic('fa-comment')}</span>` : ''}
            </div>
        </div>
        <button class="gp-bank-tx-del" data-plandel="${esc(p.id)}" title="Удалить">${ic('fa-xmark')}</button>
    </div>`;
}

function renderPlans(screen) {
    currentScreen = 'calendar';
    if(_planRoot!==getMeta()){_planRoot=getMeta();_planDay='';_planMonth='';}
    const today = rpToday();
    if (!_planDay) _planDay = today;
    if (!_planMonth) _planMonth = monthOf(_planDay);
    const cells = monthGrid(_planMonth);
    const [my, mm] = _planMonth.split('-').map(Number);
    const monthName = MONTHS_I18N[lang()][mm - 1];
    const title = `${monthName[0].toUpperCase()}${monthName.slice(1).replace(/я$/, 'ь').replace(/а$/, '')}`;
    const dayPlans = plansByDate(_planDay);
    const g = groupedPlans();
    const soon = [...g.overdue, ...g.today, ...g.tomorrow, ...g.week].filter(p => p.date !== _planDay).slice(0, 6);

    const week = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
    const grid = cells.map(c => `
        <button class="gp-cal-day${c.inMonth ? '' : ' gp-out'}${c.isToday ? ' gp-today' : ''}${c.iso === _planDay ? ' gp-sel' : ''}" data-calday="${c.iso}">
            <span>${c.day}</span>
            ${c.total ? `<i class="${c.birthday ? 'gp-birthday-day' : c.open ? (c.past ? 'gp-late' : '') : 'gp-done'}"></i>` : ''}
        </button>`).join('');

    const planList = (arr, empty) => (arr.length
        ? arr.map(planRowHtml).join('')
        : `<div class="gp-cal-empty">${empty}</div>`);

    setHtmlKeepScroll(screen, '.gp-notes-scroll', `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app gp-notes-title">Календарь</div>
            <span style="width:32px"></span>
        </div>
        
        <div class="gp-notes-scroll">
            <div class="gp-cal">
                <div class="gp-cal-head">
                    <button class="gp-iconbtn" id="gp-cal-prev" title="Прошлый месяц">${ic('fa-chevron-left')}</button>
                    <b>${esc(title)} ${my}</b>
                    <button class="gp-iconbtn" id="gp-cal-next" title="Следующий месяц">${ic('fa-chevron-right')}</button>
                </div>
                <div class="gp-cal-week">${week.map(d => `<span>${d}</span>`).join('')}</div>
                <div class="gp-cal-grid">${grid}</div>
            </div>
            <button type="button" class="gp-cal-birthdays-button" id="gp-birthdays-open">${ic('fa-cake-candles')}<span>${lang() === 'en' ? 'Birthdays' : 'Дни рождения'}</span><small>${getBirthdays().length}</small>${ic('fa-chevron-right')}</button>
            <div class="gp-chan-section">${_planDay === today ? 'Сегодня' : esc(fmtPlanDate(_planDay))}</div>
            ${planList(dayPlans, 'В этот день пусто')}
            <div class="gp-notes-editor gp-plan-editor">
                <input type="text" id="gp-plan-text" placeholder="Что запланировано на ${esc(fmtPlanDate(_planDay))}…">
                <div class="gp-plan-form">
                    <input type="text" id="gp-plan-time" placeholder="19:00" value="">
                    <select id="gp-plan-who">
                        <option value="user">я</option>
                        <option value="char">он/она</option>
                        <option value="both">вместе</option>
                    </select>
                    <button class="gp-primary" id="gp-plan-add">${ic('fa-plus')} Добавить</button>
                </div>
            </div>
            ${soon.length ? `<div class="gp-chan-section">Ближайшее</div>${soon.map(planRowHtml).join('')}` : ''}
        </div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('home'));
    screen.querySelector('#gp-birthdays-open')?.addEventListener('click', () => openBirthdayBook(screen, {
        changed: () => { updatePhoneInjection(); render(); },
        openDate: date => { _planDay = date; _planMonth = monthOf(date); render(); },
    }));
    screen.querySelector('#gp-cal-prev')?.addEventListener('click', () => { _planMonth = shiftMonth(_planMonth, -1); render(); });
    screen.querySelector('#gp-cal-next')?.addEventListener('click', () => { _planMonth = shiftMonth(_planMonth, 1); render(); });
    screen.querySelectorAll('[data-calday]').forEach(b => b.addEventListener('click', () => {
        _planDay = b.getAttribute('data-calday');
        _planMonth = monthOf(_planDay);
        render();
    }));

    const add = () => {
        const text = screen.querySelector('#gp-plan-text')?.value.trim();
        if (!text) return;
        addPlan({
            text,
            date: _planDay,
            time: screen.querySelector('#gp-plan-time')?.value,
            who: screen.querySelector('#gp-plan-who')?.value,
        });
        clearDraft('gp-plan-text'); clearDraft('gp-plan-time');
        updatePhoneInjection();
        render();
    };
    screen.querySelector('#gp-plan-add')?.addEventListener('click', add);
    screen.querySelector('#gp-plan-text')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); add(); }
    });
    screen.querySelectorAll('[data-plantoggle]').forEach(b => b.addEventListener('change', () => {
        togglePlan(b.getAttribute('data-plantoggle'));
        updatePhoneInjection();
        render();
    }));
    screen.querySelectorAll('[data-plandel]').forEach(b => b.addEventListener('click', () => {
        deletePlan(b.getAttribute('data-plandel'));
        updatePhoneInjection();
        render();
    }));
}

function renderNotes(screen) {
    currentScreen = 'notes';
    renderNotesApp(screen, { onHome: () => goto('home'), onChange: updatePhoneInjection, icon: ic });
}

// ═══ СКАМ-СМС: доставка призраком ═══

export function deliverScamSms(sms) {
    if (!isPhoneAppInstalled('list')) return;
    if (getSettings().quietMode || !sms || !sms.from || !sms.text) return;
    const tag = { from: sms.from, text: sms.text };
    if (sms.shot) tag.shot = sms.shot;
    const mesText = `<!--tel:sms:${JSON.stringify(tag)}-->`;
    insertGhostReply(sms.from, mesText);
    setTimeout(() => {
        checkNewIncoming();
        updateFabBadge();
        applyChatHiding();
        if (isPhoneOpen()) render();
    }, 300);
}


// ═══ КАНАЛЫ ═══
// Свой канал и чужие: посты, реакции, просмотры, обсуждение. Отклик приходит
// двумя путями — комментами под постом и личными сообщениями в смс.

let _chanId = null;
let _chanPostId = null;
let _chanBusy = false;
let _chanReplyTo = null;     // имя комментатора, которому она отвечает
let _chanDraftImage = null;  // фото к своему посту

// Канал ведёт человек: если он известен телефону, у канала его лицо —
// загруженный аватар, карточка персонажа или реф из картинко-расширения
function chanAk(ch) {
    return ch.mine ? 'user' : resolveAuthorKey(ch.author || ch.name);
}

function chanAvatar(ch, cls = 'gp-avatar gp-avatar-sm') {
    const src = ch.avatar || avatarForAuthor(chanAk(ch));
    if (src) return avatarHtml(ch.name, src, cls);
    return `<div class="${cls} gp-chan-ava" style="${avatarStyle('ch' + ch.name)}">${esc(ch.name.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase() || 'K')}</div>`;
}

function fmtSubs(n) {
    const v = Math.max(0, Math.round(n || 0));
    return v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}K` : String(v);
}

function subsLine(ch) {
    return `${fmtSubs(ch.subs)} ${plural(ch.subs, 'подписчик', 'подписчика', 'подписчиков')}`;
}

// Пост канала — входящий пузырь: медиа сверху, реакции и просмотры в подвале,
// обсуждение отрезано волоском и работает отдельной кнопкой.
// Чип над анонимкой: «тебе» — обращаются по @нику, «твой пост» — своя же
// анонимка (видно только владельцу телефона, в канале имени нет)
function anonTagHtml(post) {
    if (!post?.anon) return '';
    if (post.byUser) {
        return post.bustedBy
            ? `<span class="gp-chan-tag">${esc(post.bustedBy)} знает, что это ты</span><br>`
            : `<span class="gp-chan-tag gp-chan-tag-mine">твой пост</span><br>`;
    }
    if (anonPostToUser(post)) return `<span class="gp-chan-tag">тебе</span><br>`;
    return '';
}

// @ник внутри текста подсвечиваем — иначе обращение теряется в абзаце.
// Экранируем ДО подстановки, поэтому в разметку ничего чужого не попадёт.
function atHtml(text) {
    return esc(String(text || '')).replace(/@[A-Za-z0-9_.]{2,24}/g, m => `<span class="gp-chan-at">${m}</span>`);
}

function chanPostHtml(ch, post) {
    bumpViews(ch, post);
    const busy = _imgGenBusy.has(post.id);
    let media = '';
    if (post.image) {
        media = `<div class="gp-chan-img">${phoneMediaHtml(post.image)}
            <button class="gp-img-regen" data-chanimg="${esc(post.id)}" title="Перегенерировать фото" ${busy ? 'disabled' : ''}>${ic(busy ? 'fa-spinner fa-spin' : 'fa-rotate-right')}</button>
            ${busy ? stopGenBtn(post.id) : ''}</div>`;
    } else if (post.imgDesc) {
        media = `<button class="gp-chan-img gp-chan-img-gen" data-chanimg="${esc(post.id)}" ${busy ? 'disabled' : ''}>
            <span>${ic(busy ? 'fa-spinner fa-spin' : 'fa-image')}</span><i>${esc(post.imgDesc)}</i>${busy ? stopGenBtn(post.id) : ''}</button>`;
    }
    const reacts = (post.reacts || []).map(r => `
        <button class="gp-chan-react${r.mine ? ' gp-mine' : ''}" data-chanreact="${esc(post.id)}|${esc(r.emoji)}">${appleReaction(r.emoji)} ${r.n}</button>`).join('');
    const n = post.comments?.length || 0;
    const canDraw = ch.mine && !post.image && !post.imgDesc && post.text;
    return `
    <div class="gp-chan-post" data-chanpost="${esc(post.id)}">
        ${media}
        <div class="gp-chan-body">
            ${post.poll ? pollHtml(post) : post.text ? `<div class="gp-chan-text">${anonTagHtml(post)}${atHtml(post.text)}</div>` : ''}
            <div class="gp-chan-foot">
                <div class="gp-chan-reacts">${reacts}<button class="gp-chan-react gp-chan-react-add" data-chanreactadd="${esc(post.id)}">${ic('fa-plus')}</button></div>
                <span class="gp-chan-views">${ic('fa-eye')} ${fmtSubs(post.views)} · ${esc(timeAgo(post.time,post.rpAt))}</span>
            </div>
        </div>
        ${ch.mine&&post.feedbackState!=='complete'&&(post.feedbackState||(!post.reacts?.length&&!post.comments?.length))?`<button type="button" class="gp-chan-feedback-retry" data-chanretry="${esc(post.id)}" ${_chanBusy?'disabled':''}>${ic(_chanBusy?'fa-spinner fa-spin':'fa-rotate-right')} ${_chanBusy?'Ожидание ответа':'Повторить ответ'}</button>`:''}
        <div class="gp-chan-bar${post.commentsOn ? '' : ' gp-off'}">
            ${post.commentsOn
                ? `<button class="gp-chan-comments" data-chanopen="${esc(post.id)}">
                       ${ic('fa-comment')} ${n ? `${n} ${plural(n, 'комментарий', 'комментария', 'комментариев')}` : 'Обсудить'}
                   </button>`
                : `<span class="gp-chan-comments">${ic('fa-comment-slash')} обсуждение выключено</span>`}
            <span class="gp-chan-tools">
                <button class="gp-chan-tool" data-chanshare="${esc(post.id)}" title="Отправить в лс">${ic('fa-share')}</button>
                ${canDraw ? `<button class="gp-chan-tool" data-chanimg="${esc(post.id)}" title="Нарисовать фото" ${busy ? 'disabled' : ''}>${ic(busy ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles')}</button>` : ''}
                ${ch.mine ? `<button class="gp-chan-tool" data-chantoggle="${esc(post.id)}" title="${post.commentsOn ? 'Выключить обсуждение' : 'Включить обсуждение'}">${ic(post.commentsOn ? 'fa-comment-slash' : 'fa-comment')}</button>
                <button class="gp-chan-tool gp-danger" data-chandel="${esc(post.id)}" title="Удалить пост">${ic('fa-xmark')}</button>` : ''}
            </span>
        </div>
    </div>`;
}

// Аватарка канала: своя загружается с диска, чужую можно нарисовать —
// у канала знакомого это его портрет, у новостного — эмблема по теме.
function chanAvatarSheet(ch) {
    const screen = document.getElementById('gp-screen');
    if (!screen) return;
    const overlay = document.createElement('div');
    overlay.className = 'gp-member-overlay';
    overlay.innerHTML = `
        <div class="gp-member-overlay-panel gp-chan-avasheet-panel">
            <div class="gp-member-overlay-header">
                <span>Аватарка канала</span>
                <button class="gp-iconbtn" id="gp-chanava-close">${ic('fa-xmark')}</button>
            </div>
            <div class="gp-chan-avasheet">
                <input type="file" id="gp-chanava-file" accept="image/*" style="display:none">
                <button class="gp-secondary" id="gp-chanava-pick">${ic('fa-image')} Загрузить фото</button>
                <button class="gp-primary" id="gp-chanava-draw" ${_chanBusy ? 'disabled' : ''}>${ic(_chanBusy ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles')} Нарисовать</button>
                ${ch.avatar ? `<button class="gp-secondary gp-danger" id="gp-chanava-clear">${ic('fa-trash-can')} Убрать</button>` : ''}
            </div>
        </div>`;
    screen.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector('#gp-chanava-close')?.addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    const file = overlay.querySelector('#gp-chanava-file');
    overlay.querySelector('#gp-chanava-pick')?.addEventListener('click', () => file?.click());
    file?.addEventListener('change', async () => {
        const f = file.files?.[0];
        if (!f) return;
        try {
            setChannelAvatar(ch.id, await compressImage(f, 320, 0.85));
            close();
            render();
            toast('Аватарка канала обновлена', 'fa-image');
        } catch (e) { toast('Не удалось загрузить фото', 'fa-circle-exclamation'); }
    });

    overlay.querySelector('#gp-chanava-clear')?.addEventListener('click', () => {
        clearChannelAvatar(ch.id);
        close();
        render();
    });

    overlay.querySelector('#gp-chanava-draw')?.addEventListener('click', async () => {
        close();
        if (!_imgGenReady) {
            const ready = await isImageGenAvailable();
            if (!ready) { toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation'); return; }
            _imgGenReady = true;
        }
        await chanBusyRun(async () => {
            const src = await drawChannelAvatar(ch);
            if (!src) throw new Error('Аватарка не нарисовалась');
            setChannelAvatar(ch.id, src);
            toast('Аватарка канала готова', 'fa-image');
        });
    });
}

// Канал человека рисуем портретом (реф подтянется по ak), тематический —
// эмблемой: лицо на новостном канале выглядело бы чужим аккаунтом.
function drawChannelAvatar(ch) {
    const ak = chanAk(ch);
    const person = ch.mine || !!ch.person || ak.startsWith('contact:');
    const who = ch.mine ? getUserName() : (ch.author || '');
    return generatePostImage({
        ak, kind: person?'avatar':'ig', aspect: '1:1',
        author: who || ch.name,
        imgDesc: person && who
            ? `${who}${ch.desc ? `. ${ch.desc}` : ''}`
            : `${ch.name}${ch.desc ? ` — ${ch.desc}` : ''}`,
        framing: person
            ? 'square profile avatar, close-up head-and-shoulders portrait, one person, clean readable face, simple unobtrusive background, no text, no watermark'
            : 'square avatar for a local channel: one characteristic object or a simple emblem, flat and readable at small size, no people, no text, no letters, no watermark',
    }, null, `chanava:${ch.id}`);
}

function renderChannels(screen) {
    currentScreen = 'chans';
    renderChannelList(screen, {
        busy:_chanBusy, home:()=>goto('home'), avatar:chanAvatar, subscribers:subsLine, timeAgo,
        changed:()=>{updatePhoneInjection();applyChatHiding();},
        open:id=>{_chanId=id;markChannelRead(id);goto('chan');},
        discover:()=>chanBusyRun(async()=>{
            const owner=getMeta(), arr=await generateChannels(allChannels().map(x=>x.name));
            if(getMeta()!==owner)return;
            const count=addFoundChannels(arr);
            if(!count)throw new Error(tr('Каналов не нашлось — попробуй ещё раз'));
            toast(tr('Найдено каналов')+': '+count,'fa-paper-plane');
        }),
        addPerson:who=>chanBusyRun(async()=>{
            const owner=getMeta(), gen=await generatePersonChannel(who);
            if(getMeta()!==owner)return;
            if(!gen||!gen.name)throw new Error(who+' '+tr('не ведёт канал — попробуй ещё раз'));
            const ch=addPersonChannel(who,gen);_chanId=ch.id;
            updatePhoneInjection();applyChatHiding();goto('chan');
            toast(tr('Канал добавлен'),'fa-paper-plane');
        }),
    });
}

async function requestChannelFeedback(ch,post){
    if(_chanBusy||post.feedbackState==='complete')return;
    const owner=getMeta();post.feedbackState='pending';saveMeta();
    await chanBusyRun(async()=>{
        try{
            const r = await generateMyChannelFeedback(ch, post);
            if(getMeta()!==owner)return;
            if (!r) throw new Error('Подписчики молчат — реакции не пришли');
            if (r.photo && !post.imgDesc) post.imgDesc = String(r.photo).slice(0, 300);
            addReacts(post, r.reactions);
            if (post.commentsOn) addComments(post, r.comments, { channel: ch });
            const delta = Math.max(-50, Math.min(300, Math.round(Number(r.new_subs) || 0)));
            if (delta) addSubs(ch, delta);
            post.feedbackState='complete';saveMeta();
            // Журнал: описание фото уже готово, сам снимок в чат не уходит
            logSocialToChat('Подписчики отвечают на пост в канале «'+ch.name+'».');
            applyChatHiding();
            // Личка от тех, кто не стал писать при всех
            for (const dm of (Array.isArray(r.dms) ? r.dms : []).slice(0, 2)) {
                if (!dm?.from || !dm?.text) continue;
                deliverScamSms({
                    from: dm.from,
                    text: dm.text,
                    shot: { app: 'ch', id: post.id, author: ch.name, text: (post.text || post.imgDesc || '').slice(0, 200) },
                });
            }
            updatePhoneInjection();
            toast(`Ответ получен${delta ? ` · ${delta > 0 ? '+' : ''}${delta} подписчиков` : ''}`, 'fa-paper-plane');
        }catch(error){if(getMeta()===owner&&post.feedbackState!=='complete'){post.feedbackState='failed';saveMeta();}throw error;}
    });
}

async function chanBusyRun(fn) {
    if (_chanBusy) return;
    _chanBusy = true;
    render();
    try { await fn(); }
    catch (e) { toast(String(e?.message || e).slice(0, 70), 'fa-circle-exclamation'); }
    finally { _chanBusy = false; render(); }
}

function renderChannel(screen) {
    const ch = findChannel(_chanId);
    if (!ch) { goto('chans'); return; }
    currentScreen = 'chan';
    markChannelRead(ch.id);

    // Анонимка: подписки нет (канал системный), вместо неё — своя анонимка
    const composer = ch.system ? `
        <div class="gp-chan-composer">
            <button class="gp-primary" id="gp-anon-new">${ic('fa-feather')} Написать анонимно</button>
        </div>` : ch.mine ? `
        <div class="gp-chan-composer">
            ${_chanDraftImage ? `<div class="gp-sms-attach">${phoneMediaHtml(_chanDraftImage,{zoom:false})}<span>Медиа приложено</span><button class="gp-iconbtn gp-danger" id="gp-chan-imgclear">${ic('fa-xmark')}</button></div>` : ''}
            <textarea id="gp-chan-text" rows="2" placeholder="Написать в канал…"></textarea>
            <div class="gp-chan-composer-row">
                <input type="file" id="gp-chan-file" accept="image/*,video/mp4,video/webm,video/quicktime" style="display:none">
                <button class="gp-iconbtn" id="gp-chan-pick" title="Приложить фото">${ic('fa-image')}</button>
                <button class="gp-iconbtn" id="gp-chan-draw" title="Нарисовать по описанию">${ic('fa-wand-magic-sparkles')}</button>
                <button class="gp-primary" id="gp-chan-post" ${_chanBusy ? 'disabled' : ''}>${_chanBusy ? ic('fa-spinner fa-spin') : ic('fa-paper-plane')} Опубликовать</button>
            </div>
        </div>` : `
        <div class="gp-chan-composer">
            <button class="${ch.subscribed ? 'gp-secondary' : 'gp-primary'}" id="gp-chan-sub">${ic(ch.subscribed ? 'fa-bell-slash' : 'fa-bell')} ${ch.subscribed ? 'Отписаться' : 'Подписаться'}</button>
        </div>`;

    setHtmlKeepScroll(screen, '.gp-chan-scroll', `<div class="gp-telegram">
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <button class="gp-chan-avabtn" id="gp-chan-ava" title="Аватарка канала">${chanAvatar(ch)}</button>
            <div class="gp-thread-title">
                <div class="gp-row-name">${esc(ch.name)}</div>
                <div class="gp-thread-number">${ch.mine ? 'мой канал · ' : ''}${subsLine(ch)}${ch.author && !ch.mine ? ` · ${esc(ch.author)}` : ''}</div>
            </div>
            ${ch.mine
                ? `<button class="gp-iconbtn gp-danger" id="gp-chan-drop" title="Удалить канал">${ic('fa-trash-can')}</button>`
                : ch.system
                    ? `<button class="gp-iconbtn" id="gp-chan-refresh" title="Что там нового" ${_chanBusy ? 'disabled' : ''}>${ic(_chanBusy ? 'fa-spinner fa-spin' : 'fa-rotate')}</button>`
                    : `<button class="gp-iconbtn" id="gp-chan-refresh" title="Свежие посты" ${_chanBusy ? 'disabled' : ''}>${ic(_chanBusy ? 'fa-spinner fa-spin' : 'fa-rotate')}</button>
                   <button class="gp-iconbtn gp-danger" id="gp-chan-drop" title="Убрать канал">${ic('fa-trash-can')}</button>`}
        </div>
        <div class="gp-chan-scroll">
            ${ch.desc ? `<div class="gp-chan-desc">${esc(ch.desc)}</div>` : ''}
            ${(ch.posts || []).map(p => chanPostHtml(ch, p)).join('') || `
                <div class="gp-empty"><div class="gp-empty-icon">${ic('fa-paper-plane')}</div>
                <div class="gp-empty-text">${ch.system ? 'Нажми ↻ — город начнёт сплетничать' : ch.mine ? 'Напиши первый пост — подписчики<br>отреагируют сами' : 'Нажми ↻ — канал наполнится'}</div></div>`}
        </div>
        ${composer}</div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('chans'));
    screen.querySelector('#gp-chan-ava')?.addEventListener('click', () => chanAvatarSheet(ch));
    bindChanPostActions(screen, ch);

    screen.querySelector('#gp-anon-new')?.addEventListener('click', () => goto('anonnew'));
    screen.querySelector('#gp-chan-refresh')?.addEventListener('click', () => chanBusyRun(async () => {
        if (ch.system) {
            const arr = await generateAnonFeed(ch.name, (ch.posts || []).slice(0, 6).map(x => x.text), getUserHandle());
            const n = addAnonPosts(arr);
            if (!n) throw new Error('Город молчит — попробуй ещё раз');
            markChannelRead(ch.id);
            toast(`Новых анонимок: ${n}`, 'fa-user-secret');
            return;
        }
        const arr = await generateChannelPosts(ch, (ch.posts || []).slice(0, 5).map(x => x.text || x.imgDesc));
        const n = addChannelPosts(ch.id, arr);
        if (!n) throw new Error('Канал молчит — попробуй ещё раз');
        markChannelRead(ch.id);
        toast(`Новых постов: ${n}`, 'fa-paper-plane');
    }));

    screen.querySelector('#gp-chan-sub')?.addEventListener('click', () => {
        const on = toggleSubscribe(ch.id);
        updatePhoneInjection();
        applyChatHiding();
        render();
        toast(on ? 'Подписка оформлена' : 'Отписались', on ? 'fa-bell' : 'fa-bell-slash');
    });

    screen.querySelector('#gp-chan-drop')?.addEventListener('click', () => {
        if (ch.mine) {
            if (!confirm('Удалить свой канал вместе со всеми постами?')) return;
            deleteMyChannel();
        } else {
            if (!confirm(`Убрать канал «${ch.name}» из телефона?`)) return;
            deleteChannel(ch.id);
        }
        updatePhoneInjection();
        applyChatHiding();
        _chanId = null;
        goto('chans');
    });

    // Фото к своему посту
    const file = screen.querySelector('#gp-chan-file');
    screen.querySelector('#gp-chan-pick')?.addEventListener('click', () => file?.click());
    file?.addEventListener('change', async () => {
        const f = file.files?.[0];
        if (!f) return;
        try {
            const owner=getMeta(),image=await uploadPhoneMedia(f,'channel');
            if(getMeta()!==owner||!screen.contains(file)||!isPhoneAppInstalled('chans'))return;
            _chanDraftImage = image;
            render();
        } catch (e) { toast('Не удалось загрузить фото', 'fa-circle-exclamation'); }
    });
    screen.querySelector('#gp-chan-imgclear')?.addEventListener('click', () => { _chanDraftImage = null; render(); });
    screen.querySelector('#gp-chan-draw')?.addEventListener('click', async () => {
        const desc = (screen.querySelector('#gp-chan-text')?.value || '').trim();
        if (!desc) { toast('Сначала напиши текст поста — по нему и рисуем', 'fa-circle-exclamation'); return; }
        if (!_imgGenReady) {
            const ready = await isImageGenAvailable();
            if (!ready) { toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation'); return; }
            _imgGenReady = true;
        }
        await chanBusyRun(async () => {
            _chanDraftImage = await generatePostImage(
                { ak: 'user', kind: 'ig', author: getUserName(), imgDesc: desc, aspect: '3:2' }, null, 'chan-draft');
            toast('Фото готово', 'fa-image');
        });
    });

    screen.querySelector('#gp-chan-post')?.addEventListener('click', async () => {
        const box = screen.querySelector('#gp-chan-text');
        const text = (box?.value || '').trim();
        if (!text && !_chanDraftImage) { toast('Пустой пост', 'fa-circle-exclamation'); return; }
        let post;
        try {
            post = publishToMyChannel({ text, image: _chanDraftImage, imgDesc: '' });
            refreshPostingTaskProgress();
        } catch (e) { toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation'); return; }
        _chanDraftImage = null;
        if (box) box.value = '';
        clearDraft('gp-chan-text');
        render();
        logSocialToChat(getUserName()+' публикует пост в своём канале «'+ch.name+'»: '+(post.text||post.imgDesc||'Фото'),{rpAt:post.rpAt});
        await requestChannelFeedback(ch,post);
    });
}

// Общие действия над карточкой поста (лента канала и экран обсуждения)
function bindChanPostActions(root, ch) {
    root.querySelectorAll('[data-chanretry]').forEach(button=>button.onclick=()=>{const post=findChanPost(ch.id,button.dataset.chanretry);if(post)requestChannelFeedback(ch,post);});
    root.querySelectorAll('[data-chanreact]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const [pid, emoji] = b.getAttribute('data-chanreact').split('|');
        toggleReact(ch.id, pid, emoji);
        render();
    }));
    root.querySelectorAll('[data-chanreactadd]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = b.getAttribute('data-chanreactadd');
        const wrap = b.parentElement;
        if (wrap?.querySelector('.gp-chan-react-picker')) { render(); return; }
        const picker = document.createElement('div');
        picker.className = 'gp-chan-react-picker';
        let expanded=false;
        const paint=()=>{
        picker.innerHTML = (expanded?CHAN_REACTS:CHAN_REACTS.slice(0,5)).map(x => `<button data-chanreact="${esc(pid)}|${esc(x)}" aria-label="${esc(x)}">${appleReaction(x)}</button>`).join('')+`<button type="button" data-chanreact-more aria-expanded="${expanded}" aria-label="Все реакции">${expanded?'⌃':'…'}</button>`;
        picker.querySelector('[data-chanreact-more]').onclick=ev=>{ev.stopPropagation();expanded=!expanded;paint();};
        picker.querySelectorAll('[data-chanreact]').forEach(x => x.addEventListener('click', (ev) => {
            ev.stopPropagation();
            const [pid2, emoji] = x.getAttribute('data-chanreact').split('|');
            toggleReact(ch.id, pid2, emoji);
            render();
        }));
        };paint();wrap?.appendChild(picker);
    }));
    root.querySelectorAll('[data-chanopen]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        _chanPostId = b.getAttribute('data-chanopen');
        _chanReplyTo = null;
        goto('chanpost');
    }));
    root.querySelectorAll('[data-chantoggle]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const on = toggleComments(ch.id, b.getAttribute('data-chantoggle'));
        render();
        toast(on ? 'Обсуждение включено' : 'Обсуждение выключено', on ? 'fa-comment' : 'fa-comment-slash');
    }));
    root.querySelectorAll('[data-chandel]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!confirm('Удалить пост из канала?')) return;
        deleteChanPost(ch.id, b.getAttribute('data-chandel'));
        render();
    }));
    root.querySelectorAll('[data-chanshare]').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const post = findChanPost(ch.id, b.getAttribute('data-chanshare'));
        if (!post) return;
        openShareSheet({ app: 'ch', id: post.id, author: ch.name, text: (post.text || post.imgDesc || '').slice(0, 200) });
    }));
    root.querySelectorAll('[data-chanimg]').forEach(b => b.addEventListener('click', async (e) => {
        e.stopPropagation();
        const post = findChanPost(ch.id, b.getAttribute('data-chanimg'));
        const imgDesc = post?.imgDesc || post?.text || '';
        if (!post || !imgDesc || _imgGenBusy.has(post.id)) return;
        if (!_imgGenReady) {
            const ready = await isImageGenAvailable();
            if (!ready) { toast('Картинко-расширение не установлено — генерация недоступна', 'fa-circle-exclamation'); return; }
            _imgGenReady = true;
        }
        _imgGenBusy.add(post.id);
        render();
        try {
            post.image = await generatePostImage(
                {
                    ak: chanAk(ch), kind: 'ig',
                    author: ch.mine ? getUserName() : (ch.author || ch.name),
                    imgDesc,
                    // Текст поста в промпт не идёт, но по нему ищутся знакомые лица
                    caption: post.text,
                    // Канал — не лента селфи: автор в кадре, только если описан
                    blog: true,
                    aspect: '3:2',
                },
                null, post.id);
            saveMeta();
            toast('Фото готово', 'fa-image');
        } catch (err) {
            if (err?.name === 'ImageGenCancelled' || err?.name === 'AbortError') toast('Генерация остановлена', 'fa-circle-stop');
            else toast(`Не получилось: ${String(err?.message || err).slice(0, 60)}`, 'fa-circle-exclamation');
        } finally {
            _imgGenBusy.delete(post.id);
            render();
        }
    }));
}

// Пробить автора: деньги настоящие, поэтому спрашиваем прямо и показываем,
// сколько на карте. Узнаёт только она — в канале ничего не меняется.
function anonBuySheet(post) {
    const screen = document.getElementById('gp-screen');
    if (!screen || !post || post.revealed) return;
    const price = anonRevealPrice();
    const overlay = document.createElement('div');
    overlay.className = 'gp-member-overlay';
    overlay.innerHTML = `
        <div class="gp-member-overlay-panel">
            <div class="gp-anon-pay">
                <b>Пробить автора</b>
                <div class="gp-anon-pay-sum">${esc(fmtMoney(price))}</div>
                <p>Админ канала сольёт, кто прислал этот пост. Узнаешь только ты — в канале ничего не изменится, и автор не поймёт, что его вычислили.</p>
                <div class="gp-anon-pay-row">
                    <button class="gp-anon-pay-no" id="gp-anonpay-no">Не надо</button>
                    <button class="gp-anon-pay-yes" id="gp-anonpay-yes">Заплатить</button>
                </div>
                <small>На карте ${esc(fmtMoney(getBank().balance))}</small>
            </div>
        </div>`;
    screen.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector('#gp-anonpay-no')?.addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#gp-anonpay-yes')?.addEventListener('click', async () => {
        const yes = overlay.querySelector('#gp-anonpay-yes');
        try {
            chargeAnonReveal(post.id);
        } catch (e) {
            toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
            return;
        }
        // Имени в посте может не быть — админ «пробивает» его отдельно.
        // Деньги уже списаны, поэтому имя обязано появиться.
        let info = {};
        if (anonAuthorNeedsLookup(post.id)) {
            if (yes) { yes.disabled = true; yes.innerHTML = `${ic('fa-spinner fa-spin')} Пробиваю…`; }
            try {
                info = (await resolveAnonAuthor(ANON_NAME, post)) || {};
            } catch (e) {
                console.warn('[GlassPhone] anon author lookup failed:', e);
            }
        }
        setAnonAuthor(post.id, info);
        close();
        applyChatHiding();
        updatePhoneInjection();
        render();
        const who = findChanPost(ANON_ID, post.id)?.realAuthor;
        toast(who ? `Автор: ${who}` : 'Автора не нашли', 'fa-user-secret');
    });
}

// Шапка обсуждения анонимки: сам пост и платное вскрытие автора.
// Пока не заплачено — имени нет нигде, даже в разметке.
function anonHeadHtml(post) {
    if (!post?.anon) return '';
    const label = post.byUser ? 'анонимно · от тебя' : (anonPostToUser(post) ? 'анонимно · тебе' : 'анонимно');
    let action;
    if (post.byUser) {
        action = post.bustedBy
            ? `<div class="gp-anon-known">
                <span class="gp-anon-known-ava">${esc(String(post.bustedBy).slice(0, 1).toUpperCase())}</span>
                <span class="gp-anon-known-text">
                    <b>${esc(post.bustedBy)} тебя пробил</b>
                    <small>заплатил админу и знает, что это писала ты</small>
                </span>
            </div>`
            : `<div class="gp-anon-note">Это твой пост. Имени в канале нет — но его можно пробить за деньги, как и любой другой.</div>`;
    } else if (post.revealed) {
        const who = post.realAuthor || 'автор так и не найден';
        action = `
        <div class="gp-anon-known">
            <span class="gp-anon-known-ava">${esc(who.slice(0, 1).toUpperCase())}</span>
            <span class="gp-anon-known-text">
                <b>${esc(who)}</b>
                <small>${post.realWho ? `${esc(post.realWho)} · ` : ''}знаешь только ты</small>
            </span>
        </div>`;
    } else {
        const price = anonRevealPrice();
        const can = canAffordAnonReveal();
        action = `<button class="gp-anon-buy${can ? '' : ' gp-anon-buy-off'}" data-anonbuy="${esc(post.id)}" ${can ? '' : 'disabled'}>
            ${ic('fa-user-secret')} ${can ? 'Узнать, кто написал' : 'Не хватает денег'} — <b>${esc(fmtMoney(price))}</b>
        </button>`;
    }
    return `
    <div class="gp-anon-head">
        <div class="gp-anon-head-text"><small>${label}</small>${atHtml(post.text)}</div>
        ${action}
    </div>`;
}

// Своя анонимка. Поле «кому» ставит @ — так пост адресуется человеку,
// ровно как это делают с ней.
function renderAnonNew(screen) {
    currentScreen = 'anonnew';
    const ch = getAnonChannel();
    screen.innerHTML = `
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-title gp-title-app">Написать анонимно</div>
            <span style="width:32px"></span>
        </div>
        <div class="gp-anon-write">
            <textarea id="gp-anon-text" rows="6" maxlength="900" placeholder="Что рассказать городу…"></textarea>
            <div class="gp-anon-to">
                <span>Кому (необязательно)</span>
                <input type="text" id="gp-anon-to" maxlength="24" placeholder="@ник">
            </div>
            <button class="gp-primary" id="gp-anon-send">${ic('fa-paper-plane')} Отправить в канал</button>
            <div class="gp-anon-note">
                Пост выйдет от «Анонима» — ни имени, ни ника. В ролевой это правда: слух пойдёт по городу.
                Но автора тут продают за деньги, так что при желании это могут пробить и прийти к тебе.
            </div>
        </div>`;
    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('chan'));
    screen.querySelector('#gp-anon-send')?.addEventListener('click', () => {
        const text = screen.querySelector('#gp-anon-text')?.value.trim() || '';
        const to = screen.querySelector('#gp-anon-to')?.value.trim() || '';
        if (!text) { toast('Напиши текст', 'fa-circle-exclamation'); return; }
        try {
            postAnonAsUser(text, to);
            clearDraft('gp-anon-text');
            _chanId = ch.id;
            applyChatHiding();
            goto('chan');
            toast('Анонимка ушла в канал', 'fa-user-secret');
        } catch (e) {
            toast(String(e?.message || e).slice(0, 60), 'fa-circle-exclamation');
        }
    });
}

// Кого цитирует ответ: ПОСЛЕДНЮЮ реплику этого человека до текущей.
// Раньше брали первую попавшуюся, и вся ветка ссылалась на одну и ту же
// старую фразу — обсуждение читалось как каша.
function quotedFor(all, ci, replyTo) {
    if (!replyTo) return null;
    const want = keyOf(replyTo);
    for (let qi = ci - 1; qi >= 0; qi--) {
        if (keyOf(all[qi].author) === want) return all[qi];
    }
    return all.find(x => keyOf(x.author) === want) || null;
}

function renderChanPost(screen) {
    const ch = findChannel(_chanId);
    const post = ch ? findChanPost(ch.id, _chanPostId) : null;
    if (!ch || !post) { goto('chans'); return; }
    currentScreen = 'chanpost';

    // Пузыри те же, что в переписке: класс .gp-bubble тянет за собой всё
    // оформление темы, включая ширину, хвост и контраст
    const all = post.comments || [];
    const comments = all.map((c, ci) => {
        const mine = c.ak === 'user';
        const quoted = quotedFor(all, ci, c.replyTo);
        // Содержимое пузыря склеиваем без переносов: у .gp-bubble white-space
        // pre-wrap, и отступы разметки превратились бы в пустые строки в тексте
        const sender = mine ? '' : `<div class="gp-bubble-sender" style="color:${senderColor(c.author)}">${esc(c.author)}${c.handle ? ` <i>${esc(c.handle)}</i>` : ''}</div>`;
        const quote = c.replyTo
            ? `<div class="gp-chan-quote"><b>${esc(c.replyTo)}</b><span>${esc(String(quoted?.text || 'комментарий').slice(0, 70))}</span></div>`
            : '';
        const foot = `${esc(fmtTime(realToRpDate(new Date(c.ts))))}${mine ? '' : `<button data-chanreply="${esc(c.author)}">Ответить</button>`}<button class="gp-danger" data-chancdel="${esc(c.id)}">Удалить</button>`;
        return `
        <div class="gp-bubble-wrap ${mine ? 'gp-out' : 'gp-in'}">
            <div class="gp-bubble">${sender}${quote}${esc(c.text)}</div>
            <div class="gp-bubble-time">${foot}</div>
        </div>`;
    }).join('');

    setHtmlKeepScroll(screen, '.gp-msgs', `<div class="gp-telegram">
        <div class="gp-header gp-thread-header">
            <button class="gp-iconbtn" id="gp-back">${ic('fa-chevron-left')}</button>
            <div class="gp-thread-title">
                <div class="gp-row-name">Обсуждение</div>
                <div class="gp-thread-number">${esc((post.text || post.imgDesc || 'пост').slice(0, 40))}</div>
            </div>
            <button class="gp-iconbtn" id="gp-chan-more" title="Ещё комментарии" ${_chanBusy ? 'disabled' : ''}>${ic(_chanBusy ? 'fa-spinner fa-spin' : 'fa-rotate')}</button>
        </div>
        ${anonHeadHtml(post)}
        <div class="gp-msgs">
            ${comments || `<div class="gp-empty"><div class="gp-empty-icon">${ic('fa-comment')}</div>
                <div class="gp-empty-text">Пока тихо. Напиши первым<br>или нажми ↻</div></div>`}
        </div>
        <div class="gp-chan-composer">
            ${_chanReplyTo ? `<div class="gp-chan-replychip">${ic('fa-reply')}<span>Ответ ${esc(_chanReplyTo)}</span><button id="gp-chan-replyoff">${ic('fa-xmark')}</button></div>` : ''}
            <div class="gp-chan-composer-row">
                <textarea id="gp-chan-comment" rows="1" placeholder="Написать в обсуждение…"></textarea>
                <button class="gp-chan-send" id="gp-chan-send" ${_chanBusy ? 'disabled' : ''}>${_chanBusy ? ic('fa-spinner fa-spin') : ic('fa-paper-plane')}</button>
            </div>
        </div></div>`);

    screen.querySelector('#gp-back')?.addEventListener('click', () => goto('chan'));
    screen.querySelector('[data-anonbuy]')?.addEventListener('click', () => anonBuySheet(post));
    screen.querySelector('#gp-chan-replyoff')?.addEventListener('click', () => { _chanReplyTo = null; render(); });
    screen.querySelectorAll('[data-chanreply]').forEach(b => b.addEventListener('click', () => {
        _chanReplyTo = b.getAttribute('data-chanreply');
        render();
    }));
    screen.querySelectorAll('[data-chancdel]').forEach(b => b.addEventListener('click', () => {
        deleteComment(post, b.getAttribute('data-chancdel'));
        render();
    }));

    screen.querySelector('#gp-chan-more')?.addEventListener('click', () => chanBusyRun(async () => {
        const n = addComments(post, ch.system
            ? await generateAnonComments(ch.name, post)
            : await generateChannelComments(ch, post), { channel: ch });
        if (!n) throw new Error('Обсуждение молчит — попробуй ещё раз');
        toast(`Новых комментариев: ${n}`, 'fa-comment');
    }));

    screen.querySelector('#gp-chan-send')?.addEventListener('click', async () => {
        const box = screen.querySelector('#gp-chan-comment');
        const text = (box?.value || '').trim();
        if (!text) return;
        const replyTo = _chanReplyTo;
        addMyComment(post, text, replyTo);
        _chanReplyTo = null;
        if (box) box.value = '';
        clearDraft('gp-chan-comment');
        logSocialToChat(replyTo
            ? `${getUserName()} отвечает ${replyTo} в обсуждении канала «${ch.name}»: «${text}»`
            : `${getUserName()} пишет в обсуждении канала «${ch.name}» (пост «${String(post.text || post.imgDesc || '').slice(0, 60)}»): «${text}»`);
        applyChatHiding();
        render();
        await chanBusyRun(async () => {
            addComments(post, ch.system
                ? await generateAnonComments(ch.name, post, { userComment: text, replyTo })
                : await generateChannelComments(ch, post, { userComment: text, replyTo }), { channel: ch });
            applyChatHiding();
            updatePhoneInjection();
        });
    });
}

// ═══ Просмотр картинки ═══
// Тап по фото открывает его поверх всего: колесо и щипок приближают,
// перетаскивание двигает, двойной тап — туда-обратно.
function openZoom(src) {
    if (!src) return;
    document.getElementById('gp-zoom')?.remove();
    const box = document.createElement('div');
    box.id = 'gp-zoom';
    box.innerHTML = `<button class="gp-zoom-close" title="Закрыть">${ic('fa-xmark')}</button><img src="${esc(src)}" alt="">`;
    (document.getElementById('gp-overlay') || document.body).appendChild(box);

    const img = box.querySelector('img');
    let scale = 1, tx = 0, ty = 0, drag = null, pinch = null;

    // Пока смотрим картинку, страница под ней не едет
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Дальше краёв не оттащить: увеличенная картинка не должна улетать с экрана
    const clamp = () => {
        const r = img.getBoundingClientRect();
        const w = r.width / scale, h = r.height / scale;
        const maxX = Math.max(0, (w * scale - window.innerWidth) / 2);
        const maxY = Math.max(0, (h * scale - (window.visualViewport?.height || window.innerHeight)) / 2);
        tx = Math.min(maxX, Math.max(-maxX, tx));
        ty = Math.min(maxY, Math.max(-maxY, ty));
    };
    const apply = () => {
        clamp();
        img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
        box.classList.toggle('gp-zoomed', scale > 1);
    };
    // Увеличиваем В ТОЧКУ, куда смотрят пальцы или курсор, а не в центр:
    // иначе на вытянутом кадре верх уезжает за экран
    const zoomAt = (next, cx, cy) => {
        const prev = scale;
        scale = Math.min(6, Math.max(1, next));
        if (scale === prev) return;
        if (scale === 1) { tx = 0; ty = 0; apply(); return; }
        if (cx !== undefined) {
            const r = box.getBoundingClientRect();
            const px = cx - r.left - r.width / 2;
            const py = cy - r.top - r.height / 2;
            tx = px - (px - tx) * (scale / prev);
            ty = py - (py - ty) * (scale / prev);
        }
        apply();
    };

    const onKey = (e) => { if (e.key === 'Escape') close(); };
    function close() {
        document.removeEventListener('keydown', onKey);
        document.body.style.overflow = prevOverflow;
        box.remove();
    }
    document.addEventListener('keydown', onKey);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    box.querySelector('.gp-zoom-close')?.addEventListener('click', close);

    box.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoomAt(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY);
    }, { passive: false });

    img.addEventListener('dblclick', (e) => {
        if (scale > 1) zoomAt(1);
        else zoomAt(2.5, e.clientX, e.clientY);
    });

    // Мышь тащит картинку; палец обрабатываем ниже своими touch-событиями,
    // иначе одно и то же движение приедет дважды
    img.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || scale <= 1) return;
        drag = { x: e.clientX - tx, y: e.clientY - ty };
        try { img.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    img.addEventListener('pointermove', (e) => {
        if (!drag) return;
        tx = e.clientX - drag.x;
        ty = e.clientY - drag.y;
        apply();
    });
    const dropDrag = () => { drag = null; };
    img.addEventListener('pointerup', dropDrag);
    img.addEventListener('pointercancel', dropDrag);

    // Пальцы: щипок с привязкой к середине между ними + перетаскивание одним
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const mid = (t) => ({ x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 });
    let pan = null;
    box.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
            e.preventDefault();
            pan = null;
            pinch = { d: dist(e.touches), s: scale };
        } else if (e.touches.length === 1 && scale > 1) {
            pan = { x: e.touches[0].clientX - tx, y: e.touches[0].clientY - ty };
        }
    }, { passive: false });
    box.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && pinch) {
            e.preventDefault();
            const m = mid(e.touches);
            zoomAt(pinch.s * (dist(e.touches) / pinch.d), m.x, m.y);
            return;
        }
        if (e.touches.length === 1 && pan) {
            e.preventDefault();
            tx = e.touches[0].clientX - pan.x;
            ty = e.touches[0].clientY - pan.y;
            apply();
        }
    }, { passive: false });
    const endTouch = (e) => {
        if (e.touches.length < 2) pinch = null;
        if (e.touches.length === 0) pan = null;
    };
    box.addEventListener('touchend', endTouch, { passive: true });
    box.addEventListener('touchcancel', endTouch, { passive: true });
}

// Делегат на экран: картинки перерисовываются постоянно, слушатель нужен один
function bindZoom(screen) {
    if (screen.dataset.zoomBound) return;
    screen.dataset.zoomBound = '1';
    screen.addEventListener('click', (e) => {
        const img = e.target.closest?.('img[data-zoom]');
        if (!img) return;
        // Карточка ленты по клику открывает сам пост — там увеличение не нужно
        if (img.closest('[data-open-ig]')) return;
        e.stopPropagation();
        e.preventDefault();
        openZoom(img.getAttribute('src'));
    });
}

// ═══ Скрин поста в личку ═══
// Пересылается не картинка, а ссылка на пост: карточку телефон рисует сам,
// тап открывает исходный пост в его приложении.

const SHOT_APPS = {
    tw: { icon: 'fa-x-twitter', label: 'твиттер' },
    ig: { icon: 'fa-instagram', label: 'инстаграм' },
    st: { icon: 'fa-circle-play', label: 'сторис' },
    of: { icon: 'fa-lock', label: 'OnlyFans' },
    ch: { icon: 'fa-paper-plane', label: 'канал' },
};

// Короткая подпись скрина для видимой строки и для промпта
function shotLabel(shot) {
    const forward = messageForward(shot);
    if (forward) return `${lang() === 'en' ? 'forwarded messages' : 'пересланные сообщения'}: ${forward.messages.length} · ${forward.author}`;
    const meta = SHOT_APPS[String(shot?.app || '').toLowerCase()];
    const who = shot?.author ? ` ${shot.author}` : '';
    const txt = shot?.text ? `: «${String(shot.text).slice(0, 100)}»` : '';
    return `${meta ? meta.label : 'пост'}${who}${txt}`;
}

// Что именно прислали: ищем пост по id, а если модель его выдумала — по автору
// и тексту. Не нашли — карточка останется серой заглушкой без перехода.
function resolveShot(shot) {
    if (!shot || !shot.app) return null;
    const app = String(shot.app).toLowerCase();
    const byId = (arr) => (shot.id ? arr.find(x => x.id === shot.id) : null);
    if (app === 'tw') {
        const arr = getTweets();
        return byId(arr) || matchPostByText(arr, shot.text, shot.author);
    }
    if (app === 'ig') {
        const arr = getIgPosts();
        return byId(arr) || matchPostByText(arr, shot.text, shot.author);
    }
    if (app === 'of') {
        const arr = getOfPosts();
        return byId(arr) || matchPostByText(arr, shot.text, shot.author);
    }
    if (app === 'st') {
        const arr = getStories();
        return byId(arr) || matchPostByText(arr, shot.text, shot.author);
    }
    if (app === 'ch') {
        for (const ch of allChannels()) {
            const hit = (ch.posts || []).find(x => shot.id && x.id === shot.id) || matchPostByText(ch.posts || [], shot.text, '');
            if (hit) return { ...hit, _chanId: ch.id };
        }
    }
    return null;
}

function shotHtml(m) {
    const shot = m.shot;
    if (!shot || !shot.app) return '';
    if (shot.app === 'msg') return messageForwardHtml(shot, lang() === 'en' ? 'Forwarded messages' : 'Пересланные сообщения');
    const meta = SHOT_APPS[String(shot.app).toLowerCase()] || { icon: 'fa-image', label: 'пост' };
    const found = resolveShot(shot);
    const author = shot.author || found?.author || '';
    const text = String(found?.text || found?.caption || shot.text || found?.imgDesc || '').slice(0, 220);
    const img = found?.image || shot.image || null;
    // Карточка живёт внутри пузыря с white-space: pre-wrap — собираем её одной
    // строкой, иначе отступы разметки станут пустыми строками в сообщении
    const head = `<div class="gp-shot-head">${ic(meta.icon)} ${esc(meta.label)}${author ? ` · ${esc(author)}` : ''}</div>`;
    const pic = img ? `<div class="gp-shot-img">${phoneMediaHtml(img)}</div>` : '';
    const body = text ? `<div class="gp-shot-text">${esc(text)}</div>` : '';
    const dead = found ? '' : `<div class="gp-shot-dead">${ic('fa-link-slash')} поста нет в телефоне</div>`;
    const link = found ? ` data-shot="${esc(JSON.stringify({ app: shot.app, id: found.id, chan: found._chanId || '' }))}"` : '';
    return `<div class="gp-shot${found ? ' gp-shot-live' : ''}"${link}>${head}${pic}${body}${dead}</div>`;
}

function openShot(raw) {
    let j = null;
    try { j = parsePhoneJson(raw); } catch (e) { return; }
    const app = String(j?.app || '').toLowerCase();
    if (app === 'tw') { currentTweetId = j.id; goto('twthread'); }
    else if (app === 'ig') { currentPostId = j.id; goto('igview'); }
    else if (app === 'of') { currentPostId = j.id; goto('ofview'); }
    else if (app === 'st') {
        const stories=allStoriesOrdered(),index=stories.findIndex(story=>story.id===j.id);
        if(index<0){toast('История уже истекла. Её содержимое осталось в пересылке.','fa-instagram');return;}
        _storyAuthor=null;_storyIdx=index;goto('igstory');
    }
    else if (app === 'ch') {
        _chanId = j.chan || _chanId;
        _chanPostId = j.id;
        const ch = findChannel(_chanId);
        if (ch) { markChannelRead(ch.id); goto('chan'); }
    }
}

// Share the same post/story card through phone messages or Instagram Direct.
function openShareSheet(shot) {
    if (!shot) return;
    const screen=document.getElementById('gp-screen');if(!screen)return;
    const found=resolveShot(shot);
    const snapshot={...shot,text:String(found?.caption||found?.text||shot.text||found?.imgDesc||'').slice(0,600)};
    const image=found?.image||shot.image;if(typeof image==='string'&&image.length<2048)snapshot.image=image;
    openPhoneSharePicker(screen,snapshot,{
        view:currentScreen==='thread'?'thread:'+currentThreadKey:currentScreen,toast,
        sms:async(key,text,card)=>{currentThreadKey=key;goto('thread');await doSend(key,{text,shot:card});},
        dm:async(party,text,card)=>{
            const owner=getMeta(),thread=ensureIgThread(party);currentIgDmThread=thread.id;
            const pending=sendIgDm(thread.id,text,card);goto('igdm');
            try{await pending;}finally{if(getMeta()===owner)render();}
        },
    });
}

// ═══ Удаление одного сообщения ═══
// Сообщение телефона — это тег внутри реплики чата. Вырезаем ровно его: если в
// той же реплике были другие теги или текст ролевой, она остаётся на месте, а
// уходит только этот пузырь. Опустевшая реплика (своя смс, «призрак» с ответом)
// удаляется из истории целиком.

// Видимая строка своей смс: «[СМС → Вера] привет», «[Голосовое в чат «Клуб»] …»
const OUT_LINE_RE = /^[ \t]*\[(?:СМС|SMS|Голосовое|Voice)[^\]\n]*\][^\n]*\n?/im;

// Удалить сообщение из истории. deleteMessage у ST сам убирает пузырь из ленты и
// перенумеровывает mesid — без этого applyChatHiding прятал бы чужие реплики.
async function removeChatMessage(ctx, idx) {
    const drawn = !!document.querySelector(`#chat .mes[mesid="${idx}"]`);
    if (drawn && typeof ctx.deleteMessage === 'function') {
        await ctx.deleteMessage(idx);
        return;
    }
    // Старая реплика не отрисована (лента подгружается кусками) — ST её не найдёт
    ctx.chat.splice(idx, 1);
    invalidateChatCache();
    await saveChatConditional();
    if (typeof ctx.reloadCurrentChat === 'function') await ctx.reloadCurrentChat();
}

async function deleteSmsFromChat(msg) {
    try {
        const ctx = SillyTavern.getContext();
        const chatMsg = ctx?.chat?.[msg.idx];
        if (!chatMsg || typeof chatMsg.mes !== 'string') {
            logFail('удаление смс', `нет сообщения #${msg.idx}`);
            toast('Сообщение не найдено — история изменилась', 'fa-circle-exclamation');
            return false;
        }

        let text = getPhoneMessageText(chatMsg);
        let removedTag = '';
        let cut = false;
        // 1) по точному тексту тега: индексы из scanChat посчитаны по версии без
        //    <think> и съезжают, если модель писала в размышлениях
        if (msg.tagText) {
            const at = text.indexOf(msg.tagText);
            if (at !== -1) { removedTag = msg.tagText; text = text.slice(0, at) + text.slice(at + msg.tagText.length); cut = true; }
        }
        // 2) по сохранённым индексам — только если там действительно наш тег
        if (!cut && Number.isInteger(msg.tagStart) && Number.isInteger(msg.tagEnd)
            && /^<!--\s*tel:(?:sms|out):/i.test(text.slice(msg.tagStart, msg.tagEnd))) {
            removedTag = text.slice(msg.tagStart, msg.tagEnd);
            text = text.slice(0, msg.tagStart) + text.slice(msg.tagEnd);
            cut = true;
        }
        // 3) тег переписали после скана (реакция, дорисованное фото) — ищем по содержимому
        if (!cut) {
            const re = msg.dir === 'out'
                ? /<!--\s*tel:out:(\{[\s\S]*?\})\s*-->/gi
                : /<!--\s*tel:sms:(\{[\s\S]*?\})\s*-->/gi;
            const hit = [...text.matchAll(re)].find(x => {
                let j = null;
                try { j = parsePhoneJson(x[1]); } catch (e) { return false; }
                const sameText = String(j.text || '') === String(msg.text || '');
                return msg.dir === 'out' ? sameText : (keyOf(j.from || '') === keyOf(msg.from || '') && sameText);
            });
            if (hit) { removedTag = hit[0]; text = text.slice(0, hit.index) + text.slice(hit.index + hit[0].length); cut = true; }
        }
        if (!cut) {
            logFail('удаление смс', 'тег не найден (правка/свайп?)');
            toast('Не нашла это сообщение в истории', 'fa-circle-exclamation');
            return false;
        }

        // Своя смс: вместе с маркером уходит и видимая строка — она и есть пузырь
        if (msg.dir === 'out') text = text.replace(OUT_LINE_RE, '');

        text = text.replace(/\n{3,}/g, '\n\n').trim();
        // В реплике мог быть не один пузырь: «призрак» с ответами часто держит
        // несколько тегов, и соседние удалять нельзя
        const otherTags = /<!--\s*tel:(?:sms|out):/i.test(text);
        const visible = text.replace(/<!--[\s\S]*?-->/g, '').trim();

        if (!otherTags && !visible) {
            await removeChatMessage(ctx, msg.idx);
            logOk('удаление смс', `сообщение #${msg.idx} целиком`);
        } else {
            if (msg.dir === 'out' && removedTag) {
                try {
                    const data = parsePhoneJson(removedTag.match(/<!--\s*tel:out:(\{[\s\S]*?\})\s*-->/i)?.[1] || 'null');
                    if (data?.origin === 'rp') {
                        if (!chatMsg.extra) chatMsg.extra = {};
                        const hidden = new Set(chatMsg.extra.glassphoneRpSmsHidden || []);
                        hidden.add(roleplaySmsKey(data.quoteIndex, data.rpQuote || data.text));
                        chatMsg.extra.glassphoneRpSmsHidden = [...hidden];
                    }
                } catch (_error) { /* An older outgoing marker. */ }
            }
            if (!replacePhoneMessageTag(chatMsg, removedTag, '')) return false;
            invalidateChatCache();
            await saveChatConditional();
            logOk('удаление смс', `тег в #${msg.idx}`);
        }
        invalidateChatCache();
        return true;
    } catch (e) {
        console.error('[GlassPhone] deleteSmsFromChat failed:', e);
        logFail('удаление смс', String(e?.message || e));
        toast('Не удалось удалить', 'fa-circle-exclamation');
        return false;
    }
}

// ═══ Отправка смс ═══

// «Призрак»: вставка ответа в чат БЕЗ генерации через основной пайплайн —
// is_system:true на 1.5с, чтобы ExtBlocks/JS Runner не триггерились,
// потом флаг снимается и сообщение живёт в контексте модели как обычное.
async function insertGhostReply(name, mesText) {
    const ctx = SillyTavern.getContext();
    const chat = ctx?.chat;
    if (!chat || !mesText || !mesText.trim()) return;
    const stamped=stampPhoneText(mesText);
    const replyMsg = {
        name: name,
        is_user: false,
        is_system: true,
        send_date: Date.now(),
        mes: stamped.text,
        extra: { isSmsSilent: true, phoneRpTime: stamped.at },
    };
    chat.push(replyMsg);
    invalidateChatCache();
    try {
        const bankChanged = harvestBankTags(), plansChanged = harvestPlanTags();
        if (bankChanged || plansChanged) updatePhoneInjection();
    }
    catch (error) { console.warn('[GlassPhone] SMS payment sync:', error); }
    if (typeof ctx.saveChat === 'function') await ctx.saveChat();
    if (typeof ctx.printMessages === 'function') ctx.printMessages();
    setTimeout(async () => {
        replyMsg.is_system = false;
        const mesIdx = chat.indexOf(replyMsg);
        if (mesIdx >= 0) {
            const mesEl = document.querySelector(`.mes[mesid="${mesIdx}"]`);
            if (mesEl) mesEl.setAttribute('is_system', 'false');
        }
        if (typeof ctx.saveChat === 'function') await ctx.saveChat();
    }, 1500);
}

async function updateGroupPhoto(thread, url, image) {
    const owner = getMeta(), version = getSettings().phoneActivityVersion;
    const event = {
        actor:getUserName(), image:url,
        beforeIndex:SillyTavern.getContext().chat.length,
        rpAt:phoneEventTime().getTime(),
    };
    owner.groupPhotoEvents ||= {};
    const events = owner.groupPhotoEvents[thread.key] ||= [];
    events.push(event);
    if (events.length > 100) events.shift();
    setContactAvatar(thread.key,url);
    render();
    if (!phoneActivityAllowed(version)) return;
    try {
        const result = await generateGroupPhotoReplies(thread,event,image);
        if (getMeta() !== owner || !phoneActivityAllowed(version) || owner.groupPhotoEvents?.[thread.key]?.at(-1) !== event) return;
        const latest = getThread(thread.key);
        if (!latest?.isGroup) return;
        const memberKeys = new Set(latest.members.map(resolveContactKey));
        result.replies = result.replies.filter(reply => memberKeys.has(resolveContactKey(reply.from)));
        if (result.replies.length) await insertGhostReply(latest.originalName,privateSmsReplyTags(latest,result));
    } catch (error) {
        if (error.name !== 'AbortError' && getMeta() === owner) toast(lang()==='en'?'Photo updated. Could not get replies.':'Фото обновлено. Не удалось получить ответы.','fa-circle-exclamation');
    } finally {
        if (getMeta() === owner && currentScreen === 'thread' && currentThreadKey === thread.key) render();
    }
}

function privateSmsReplyTags(thread, result) {
    const name = thread.originalName || thread.name || thread.key;
    return result.replies.map(reply => {
        const sender = thread.isGroup ? reply.from : name;
        const sms = { from:sender, text:reply.text,
            ...(reply.mediaKind==='circle'?{mediaKind:'circle'}:{}),
            ...(thread.isGroup ? {chat:name} : {}), ...(reply.forward ? {shot:reply.forward} : {}),
            ...(reply.voice ? {voice:true} : {}), ...(reply.photo ? {photo:reply.photo} : {}),...(reply.img?{img:reply.img,mediaKind:reply.mediaKind,stickerId:reply.stickerId,stickerCaption:reply.stickerCaption}:{}) };
        const payer = contactOriginalName(resolveContactKey(sender), sender);
        const payments = (reply.bank || []).map(value => bankEvent({...value, payer}, getUserName())).filter(event => event && event.payer !== 'user');
        const plans = (reply.plans || []).filter(value => value && typeof value.text === 'string').map(value => ({
            text:value.text.slice(0,200), ...(value.date ? {date:String(value.date).slice(0,30)} : {}),
            ...(typeof value.time === 'string' ? {time:value.time.slice(0,5)} : {}),
            ...(['user','char','both'].includes(value.who) ? {who:value.who} : {}),
            ...(['open','done','cancelled'].includes(value.status) ? {status:value.status} : {}),
        }));
        return [`<!--tel:sms:${JSON.stringify(sms)}-->`, ...payments.map(event => `<!--tel:bank:${JSON.stringify(event)}-->`),
            ...plans.map(event => `<!--tel:plan:${JSON.stringify(event)}-->`)].join('\n');
    }).join('\n') || '<!--tel:silent-->';
}

// opts: {text, shot} — так уходит пересланный скрин поста (адресата и подпись
// выбирают в шторке, поле ввода треда при этом не участвует)
let batchSending=false;
let pendingHostSms=null;
export function isBatchSms(index){
    return !!pendingHostSms && pendingHostSms.owner===getMeta() && pendingHostSms.message===SillyTavern.getContext().chat[index]?.mes;
}
function smsMediaDescription(value){
    return typeof value==='string'?value.replace(/<[^>]*>/g,'').replace(/-->/g,'').replace(/\s+/g,' ').trim().slice(0,3000):'';
}
async function saveSmsDescriptions(records,reply){
    let changed=false;
    const descriptions=records.length===1?[reply.desc||reply.descriptions?.[0]]:reply.descriptions;
    if(descriptions?.length!==records.length)return;
    for(const [index,{outgoing,visible,photoTok,photoLabel}] of records.entries()){
        const desc=smsMediaDescription(descriptions[index]);
        if(!outgoing||!desc)continue;
        const tag=outgoing.mes.match(/<!--\s*tel:out:(\{[\s\S]*?\})\s*-->/);
        if(!tag)continue;
        const data=parsePhoneJson(tag[1]);
        if(!data)continue;
        const old=tag[0]+'\n'+visible+' '+photoTok;
        const updated='<!--tel:out:'+JSON.stringify({...data,photo:desc})+'-->\n'+visible+' '+photoLabel.slice(0,-1)+': '+desc+'*';
        if(replacePhoneMessageTag(outgoing,old,updated)){
            changed=true;
            const ctx=SillyTavern.getContext(),id=ctx.chat.indexOf(outgoing);
            if(id>=0)ctx.updateMessageBlock?.(id,outgoing);
        }
    }
    if(changed){invalidateChatCache();await saveChatConditional();}
}
async function doSend(key,opts={}) {
    if(batchSending||sending)return;
    if(opts.text!==undefined)return sendSmsSingle(key,opts);
    const owner=getMeta(),version=getSettings().phoneActivityVersion,input=document.getElementById('gp-input');
    const text=input?.value||'',attachment=getSmsAttachment(key);
    if(text.trim()||attachment?.image){
        enqueueSms(key,{text,attachment,voice:_smsDraftVoice});
        if(input)input.value='';setSmsAttachment(key,null);_smsDraftVoice=false;clearDraft('gp-input');appendPendingSms(key,input);return;
    }
    if(!smsQueue(key).length)return;
    if(input)input.value='';setSmsAttachment(key,null);_smsDraftVoice=false;clearDraft('gp-input');
    const target=getThread(key),batchId=Date.now().toString(36);
    const queue=smsQueue(key),items=takeSmsQueue(key),images=items.map(item=>item.attachment?.image).filter(Boolean);
    const circles=items.filter(item=>item.attachment?.mediaKind==='circle').map(item=>item.attachment.image);
    const mediaRecords=[];
    batchSending=true;
    const button=document.getElementById('gp-send');
    if(button)button.disabled=true;
    try{
        for(let index=0;index<items.length;index++){
            if(getMeta()!==owner){queue.unshift(...items.slice(index));return;}
            const sent=await sendSmsSingle(key,{...items[index],target,batchId,deferReply:true,mediaRecords});
            if(!sent){queue.unshift(...items.slice(index));return;}
        }
        if(getMeta()!==owner||!phoneActivityAllowed(version))return;
        sending=true;typingKey=key;applyChatHiding();render();updatePhoneInjection();
        const thread=getThread(key);if(!thread)return;
        const name=thread.originalName||thread.name||key;
        const reply=await generatePrivateSmsReply({threadKey:key,contactName:name,isGroup:!!thread.isGroup,members:thread.members||[],circles,image:images.length?images:null});
        if(getMeta()===owner&&phoneActivityAllowed(version))await saveSmsDescriptions(mediaRecords,reply);
        if(getMeta()===owner&&phoneActivityAllowed(version))await insertGhostReply(name,privateSmsReplyTags(thread,reply));
    }catch(error){console.warn('[GlassPhone] SMS batch:',error);if(getMeta()===owner)toast(circles.some(isVideoMedia)?'Нет ответа на кружок. Проверь поддержку видео и размер файла в профиле СМС.':'Серия отправлена, но ответ не получен — нажми перегенерацию','fa-circle-exclamation');}
    finally{batchSending=false;sending=false;typingKey=null;render();updateFabBadge();applyChatHiding();}
}

async function sendSmsSingle(key, opts = {}) {
    if (sending) return;
    const owner = getMeta();
    const activityVersion = getSettings().phoneActivityVersion;
    const input = document.getElementById('gp-input');
    const fromInput = opts.text === undefined;
    const text = (fromInput ? (input?.value || '') : opts.text).trim();
    const shot = opts.shot || null;
    const attachment=opts.attachment || (fromInput?getSmsAttachment(key):null);
    if (!text && !attachment?.image && !shot) return;
    const t = opts.target || getThread(key);
    const name = t ? (t.originalName||t.name||t.key) : key;
    const isGroup = !!t?.isGroup;
    const draftImg = attachment?.image||null;
    if (fromInput) setSmsAttachment(key,null);
    const asVoice = !!opts.voice || (fromInput && _smsDraftVoice && !!text); // голосовое без расшифровки не бывает
    if (fromInput) _smsDraftVoice = false;

    sending = true;
    if (input && fromInput) input.value = '';

    // Сообщение чата: скрытый маркер + видимый текст (модель и без инжекции поймёт формат)
    const markerBase = isGroup ? { to: `группа:${name}` } : { to: name, contactKey:key };
    markerBase.text=text;
    if(opts.batchId)markerBase.batchId=opts.batchId;
    if(attachment?.description)markerBase.photo=attachment.description;
    if(attachment?.mediaKind)markerBase.mediaKind=attachment.mediaKind;
    if(attachment?.stickerId)markerBase.stickerId=attachment.stickerId;
    if(attachment?.stickerCaption)markerBase.stickerCaption=attachment.stickerCaption;
    if (asVoice) markerBase.voice = true;
    if (shot) markerBase.shot = shot;
    if(draftImg&&!draftImg.startsWith('data:'))markerBase.img=draftImg;
    const marker = `<!--tel:out:${JSON.stringify(markerBase)}-->`;
    // Видимый формат по языку интерфейса ([SMS → X] на англ); сканер понимает оба
    const en = lang() === 'en';
    const kindTok = asVoice ? (en ? 'Voice' : 'Голосовое') : (en ? 'SMS' : 'СМС');
    const visible = isGroup
        ? (en ? `[${kindTok} to chat «${name}»]` : `[${kindTok} в чат «${name}»]`)
        : `[${kindTok} → ${name}]`;
    const photoLabel = attachment?.mediaKind==='circle'?(en?'*video message*':'*кружок*'):en ? '*photo*' : '*фото*';
    const initialDesc=smsMediaDescription(attachment?.description);
    const photoTok=initialDesc&&!/^(gif|video)$/i.test(initialDesc)?photoLabel.slice(0,-1)+': '+initialDesc+'*':photoLabel;
    // Скрин виден и модели: она должна понимать, ЧТО именно переслали
    const shotTok = shot ? `*${shot.app === 'msg' ? (en ? 'forwarded' : 'переслано') : (en ? 'screenshot' : 'скрин')}: ${shotLabel(shot)}*` : '';
    const bodyMes = `${marker}\n${visible} ${draftImg ? photoTok + ' ' : ''}${shotTok ? shotTok + ' ' : ''}${text}`;
    const outgoingTime=phoneEventTime();
    const outgoingRpTime=outgoingTime.getTime();
    const mes=bodyMes+'\n'+phoneTimeTag(outgoingTime);
    let outgoingSent=false;
    try {
        if(opts.deferReply)pendingHostSms={owner,message:mes};
        try{await sendMessageAsUser(mes);}finally{pendingHostSms=null;}
        outgoingSent=true;
        if (getMeta() !== owner) return;

        const ctx = SillyTavern.getContext();
        const outgoing = ctx.chat?.findLast(message => message.is_user && message.mes === mes);
        // Tavern already saved the timestamp tag and persisted media path.
        // Leave the redundant extra timestamp for the next host save in a batch.
        if(outgoing){
            outgoing.extra ||= {};
            outgoing.extra.phoneRpTime=outgoingRpTime;
            invalidateChatCache();
            if(!opts.deferReply)await saveChatConditional();
        }
        if (draftImg && outgoing && !markerBase.img) {
            let src = draftImg;
            try {
                src = await persistPhoto(draftImg,'sms');
            } catch (error) {
                console.warn('[GlassPhone] keeping attached image dataURL:', error);
            }
            if (getMeta() !== owner) return;
            outgoing.mes = outgoing.mes.replace(marker, `<!--tel:out:${JSON.stringify({...markerBase,img:src})}-->`);
            invalidateChatCache();
            await saveChatConditional();
        }
        const record={outgoing,visible,photoTok,photoLabel};
        if(draftImg)opts.mediaRecords?.push(record);
        if(opts.deferReply)return true;
        applyChatHiding();
        if (!phoneActivityAllowed(activityVersion)) return;
        typingKey = key;
        render();
        updatePhoneInjection();
        const thread = getThread(key) || t || {key,name,originalName:name,isGroup,members:[]};
        const reply = await generatePrivateSmsReply({threadKey:key, contactName:name, isGroup,
            members:thread.members || [], circles:attachment?.mediaKind==='circle'?[draftImg]:[],image:draftImg});
        if (getMeta() !== owner || !phoneActivityAllowed(activityVersion)) return;
        if(draftImg)await saveSmsDescriptions([record],reply);
        if(getMeta()!==owner)return;
        await insertGhostReply(name,privateSmsReplyTags(thread,reply));
    } catch (e) {
        if (e.name === 'AbortError') return;
        if(!opts.deferReply&&!outgoingSent&&attachment&&getMeta()===owner&&!getSmsAttachment(key))setSmsAttachment(key,attachment);
        console.error('[GlassPhone] send failed:', e);
        toast(opts.deferReply?'Серия прервана. Неотправленные СМС остались в очереди.':'Не удалось получить ответ — нажми перегенерацию', 'fa-circle-exclamation');
        return outgoingSent;
    } finally {
        sending = false;
        typingKey = null;
        if(!opts.deferReply){render();updateFabBadge();applyChatHiding();}
    }
}

// Индикатор «печатает» из внешних событий (регены/свайпы в основном чате)
export function setTyping(key) {
    typingKey = key;
    if (isPhoneOpen() && currentScreen === 'thread') render();
}

// ═══ Тосты и детект новых входящих ═══

// Тип события по иконке — от него цвет ребра в стиле «плашка»
function toastKind(icon) {
    if (/^fa-(building-columns|landmark|file-invoice-dollar|money|coins|wallet)/.test(icon)) return 'money';
    if (/^fa-(truck|box-open|bag-shopping|user$)/.test(icon)) return 'delivery';
    if (/^fa-(instagram|x-twitter|twitter|heart|wand-sparkles|image)/.test(icon)) return 'social';
    return 'sms';
}

// Заголовок и вторую строку берём из самого текста: тосты про сообщения
// приходят как «Имя: текст», остальные — одной фразой.
function splitToast(text, threadKey) {
    if (threadKey) {
        const at = text.indexOf(': ');
        if (at > 0 && at < 42) return { title: text.slice(0, at), sub: text.slice(at + 2) };
    }
    const dot = text.indexOf(' · ');
    if (dot > 0) return { title: text.slice(0, dot), sub: text.slice(dot + 3) };
    // «Заказ доставлен: Диван Осло» — тоже две строки, но только если слева
    // короткая шапка, иначе разрежет фразу пополам
    const colon = text.indexOf(': ');
    if (colon > 0 && colon <= 24) return { title: text.slice(0, colon), sub: text.slice(colon + 2) };
    return { title: text, sub: '' };
}

// Часы ролевой — для стиля со временем справа
function toastClock() {
    try {
        const d = getRpDateTime();
        if (d && d.hours !== undefined) return `${String(d.hours).padStart(2, '0')}:${String(d.minutes || 0).padStart(2, '0')}`;
    } catch (e) { /* ignore */ }
    const n = new Date();
    return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
}

// Выбранный стиль. Старые значения (island/glass/bar/accent) больше не
// существуют — такие настройки молча падают на «Аврору».
function toastStyleId() {
    const id = getSettings().toastStyle;
    return TOAST_STYLES.some(t => t.id === id) ? id : 'aurora';
}

function showPhoneNotificationPreview(){
    notificationHost().querySelectorAll('[data-toast-preview]').forEach(element=>element.remove());
    const demo=getThreadList().find(item=>!item.isGroup&&item.name);
    const element=demo?toast(`${demo.name}: так выглядят уведомления`,'fa-comment-dots',demo.key):toast('Курьер в пути · Артём К., ~15 мин','fa-truck-fast');
    if(element)element.dataset.toastPreview='true';
}

export function toast(text, icon = 'fa-comment-dots', threadKey = null, onOpen = null) {
    text = normalizePhoneSpaces(text);
    if (getSettings().quietMode) return;
    const app = threadKey ? phoneAppForThread(threadKey) : ({'fa-instagram':'ig','fa-x-twitter':'tw','fa-twitter':'tw','fa-paper-plane':'chans','fa-discord':'discord','fa-twitch':'twitch','fa-truck-fast':'shop','fa-box-open':'shop','fa-landmark':'bank','fa-file-invoice-dollar':'bank','gp-event-sparkles':'events'})[icon];
    if (app && !isPhoneAppInstalled(app)) return;
    text = tr(text); // перевод тостов (точный словарь + regex-правила)
    const style = toastStyleId();
    const el = document.createElement('div');
    el.className = `gp-toast gp-toast-${style} gp-toast-k-${toastKind(icon)}`;
    el.style.setProperty('--gp-toast-duration',threadKey?'6.5s':'5s');
    const { title, sub } = splitToast(text, threadKey);
    // Бренд-иконки (twitter/instagram) — семейство fa-brands, остальные fa-solid
    const fam = /^fa-(x-twitter|twitter|instagram)$/.test(icon) ? 'fa-brands' : 'fa-solid';
    // У сообщения лицо собеседника вместо иконки приложения
    let avaSrc = '';
    if (threadKey && !String(threadKey).startsWith('group:')) {
        try { avaSrc = avatarForAuthor(`contact:${threadKey}`) || ''; } catch (e) { /* ignore */ }
    }
    const head = threadKey
        ? avatarHtml(title, avaSrc, 'gp-toast-ava')
        : `<span class="gp-toast-icon"><i class="${fam} ${icon}"></i></span>`;
    el.innerHTML = `${head}
        <span class="gp-toast-body">
            <span class="gp-toast-title">${esc(title)}</span>
            ${sub ? `<span class="gp-toast-text">${esc(sub)}</span>` : ''}
        </span>
        <span class="gp-toast-time">${esc(toastClock())}</span>
        <svg class="gp-toast-arc" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16"></circle></svg>`;
    el.setAttribute('role','status');el.setAttribute('aria-live','polite');
    const host=notificationHost();
    const older=[...host.querySelectorAll('.gp-toast')];while(older.length>=3)older.shift().remove();
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('gp-toast-show'));
    let timer;
    const dismiss=()=>{clearTimeout(timer);el.remove();};
    el.cleanup=()=>clearTimeout(timer);
    el.style.cursor='pointer';
    el.addEventListener('click',()=>{dismiss();if(onOpen)onOpen();else if(threadKey)openPhone(threadKey);},{once:true});
    timer=setTimeout(()=>{el.classList.remove('gp-toast-show');timer=setTimeout(dismiss,400);},threadKey?6500:5000);
    return el;
}

export function notifyIncomingCall(call){
    if (!isPhoneAppInstalled('phone')) return;
    showIncomingCallNotice(call,{
        open:openPhone,
        changed:()=>{updatePhoneInjection();updateFabBadge();if(isPhoneOpen())render();},
        error:message=>toast(message,'fa-circle-exclamation'),
    });
}

// Сравниваем количество входящих по тредам с прошлым замером — новые → тост.
export function checkNewIncoming({ silent = false } = {}) {
    const list = getThreadList();
    const fresh = new Map();
    for (const t of list) {
        if (!isPhoneAppInstalled(phoneAppForThread(t.key))) continue;
        fresh.set(t.key, t.messages.filter(m => m.dir === 'in').length);
    }
    if (!silent) {
        for (const [key, count] of fresh) {
            const prev = prevIncomingCounts.get(key) ?? count; // новый тред без замера — не спамим
            if (count > prev) {
                const t = list.find(x => x.key === key);
                const lastIn = [...t.messages].reverse().find(m => m.dir === 'in');
                const isViewing = isPhoneOpen() && currentScreen === 'thread' && currentThreadKey === key;
                // Счётчик входящих может скакнуть и на уже прочитанном треде
                // (правка сообщения, свайп, скрытая строка журнала) — тогда
                // прилетал тост о том, что она давно прочитала. Сверяемся с
                // курсором прочтения, а не только с прошлым замером.
                if (!isViewing && lastIn && t.unread > 0) {
                    const preview=lastIn.text||(lastIn.shot?(lastIn.shot.app==='st'?'Присылает историю':'Присылает публикацию'):lastIn.photoDesc?'Фото':'Новое сообщение');
                    toast(`${t.name}: ${preview.slice(0, 70)}`, 'fa-comment-dots', key);
                }
            }
        }
    }
    prevIncomingCounts = fresh;
    updateFabBadge();
    if (isPhoneOpen()) render();
}

export function resetIncomingCounters() {
    prevIncomingCounts = new Map();
    checkNewIncoming({ silent: true });
}

// ═══ Инициализация ═══

// Приложение-обёртка (Tauri Tavern и подобные) рисует свою системную панель
// поверх страницы. Два шага: просим у вьюпорта безопасные отступы и, если
// обёртка их всё-таки не отдаёт, помечаем body — CSS подставит запасные.
function setupNativeShell() {
    try {
        const meta = document.querySelector('meta[name="viewport"]');
        if (meta && !/viewport-fit/i.test(meta.content || '')) {
            meta.content = `${meta.content}, viewport-fit=cover`;
        }
        const forced = getSettings().forceSafeArea;
        const isNative = !!(window.__TAURI__ || window.__TAURI_INTERNALS__ || window.Capacitor || /wv|Tauri/i.test(navigator.userAgent));
        if (!isNative && !forced) return;
        document.body.classList.add('gp-native-shell');
        if (forced) return;   // выставлено вручную — автопроверка не отменяет
        // Проверяем, отдала ли обёртка настоящие отступы: если да, запасные не нужны
        requestAnimationFrame(() => {
            const probe = document.createElement('div');
            probe.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden';
            document.body.appendChild(probe);
            const real = probe.getBoundingClientRect().height;
            probe.remove();
            if (real > 0) document.body.classList.remove('gp-native-shell');
        });
    } catch (e) { /* ignore */ }
}

let appNotificationListenerBound=false;
export function initUI() {
    appLockNotifications();
    if(!appNotificationListenerBound){
        appNotificationListenerBound=true;
        window.addEventListener('gp:metadata',({detail})=>{
            if(detail?.owner!==getMeta())return;
            const notes=appLockNotifications();
            acknowledgeVisibleAppNotifications(notes);
            if(isPhoneOpen()&&currentScreen==='lock')render();
            updateFabBadge();
        });
    }
    setupNativeShell();
    createFab();
    createPhone();
    createWandButton();
    // Wand-меню может создаваться позже нашего init — доб. отложенные попытки
    setTimeout(createWandButton, 2000);
    setTimeout(createWandButton, 6000);
    updateFabBadge();
}

// Консольные хелперы
if (typeof window !== 'undefined') {
    window.glassPhoneOpen = () => openPhone();
}

// Browser/map sharing prepares a message; the user sends it from the SMS composer.
function phoneWebApi() {
    return {
        render, toast,
        home: () => goto('home'),
        map: () => goto('maps'),
        changed: () => { updatePhoneInjection(); applyChatHiding(); },
        contacts: () => getThreadList().map(t => ({ key: t.key, name: t.name })),
        share: (key, text) => {
            currentThreadKey = key;
            chatDrafts().set('thread:' + key + ':gp-input', text);
            goto('thread');
            const input = document.getElementById('gp-input');
            if (input) { input.value = text; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); }
        },
    };
}

function phoneBookApi() {
    return { render, toast, home: () => goto('home'), phone: () => goto('phone'),
        changed: () => { updatePhoneInjection(); applyChatHiding(); },
        sms: key => { currentThreadKey = key; goto('thread'); },
    };
}
