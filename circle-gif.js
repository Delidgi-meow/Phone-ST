import { GIFEncoder, quantize, applyPalette } from './gifenc.js';
import { saveBase64AsFile } from '../../../utils.js';
import { lang } from './i18n.js';

export function sheetPrompt(action,refs){
    return [
        'Create ONE square animation sprite sheet: EXACTLY 3 equal columns and 3 equal rows of square stills. Nine consecutive keyframes ordered left to right then top to bottom.',
        'Tiles touch edge to edge, full bleed. No gutters, margins, grid lines, captions, numbers, UI or circular masks.',
        'A locked close-up camera. Keep the same subject centered, same face size, lighting, clothing and background across all nine tiles. Keep the action inside the central 75% of each tile.',
        refs.length?'Use the attached images only for identity. Preserve face, hair and features in every tile.':'',
        'Show a visible continuous progression from rest through the action to the peak in tile nine. Playback will reverse to loop. Action: '+action
    ].join(' ');
}

export async function encodeCircleGif(source,signal){
    const sheet=new Image();
    sheet.crossOrigin='anonymous';
    sheet.src=source;
    await sheet.decode();
    signal.throwIfAborted();
    const w=sheet.naturalWidth/3,h=sheet.naturalHeight/3;
    if(Math.min(w,h)<64||Math.abs(w/h-1)>.15)throw Error(lang()==='en'?'Expected a square sheet of 9 frames.':'Нужна квадратная сетка из 9 кадров.');
    const canvas=document.createElement('canvas'),size=Math.min(320,Math.floor(Math.min(w,h)));
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const frames=[],gif=GIFEncoder();
    for(let i=0;i<9;i++){
        signal.throwIfAborted();
        ctx.drawImage(sheet,(i%3+.025)*w,(Math.floor(i/3)+.025)*h,w*.95,h*.95,0,0,size,size);
        const rgba=ctx.getImageData(0,0,size,size).data;
        const palette=quantize(rgba,256);
        frames.push({palette,pixels:applyPalette(rgba,palette)});
        await new Promise(resolve=>setTimeout(resolve,0));
    }
    for(const i of [0,1,2,3,4,5,6,7,8,7,6,5,4,3,2,1]){
        signal.throwIfAborted();
        const {pixels,palette}=frames[i];
        gif.writeFrame(pixels,size,size,{palette,delay:i===0||i===8?300:150,repeat:0});
    }
    gif.finish();
    const bytes=gif.bytes();
    let raw='';
    for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return saveBase64AsFile(btoa(raw),'glassphone','circle_'+Date.now(),'gif');
}
