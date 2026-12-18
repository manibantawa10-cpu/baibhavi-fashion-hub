import {sameOrigin} from '../../../../lib/origin';
import {mergeContent,contentDefaults} from "../../../../lib/content";
import {db} from '../../../../lib/db';
import {validImage} from '../../../../lib/settings';
import {normalizeWhatsAppNumber} from '../../../../lib/whatsapp';
export async function POST(req:Request){try{if(!sameOrigin(req))return Response.json({error:'Invalid origin'},{status:403});const b=await req.json();const {announcement,heroTitle,heroText,heroImage,valleyRate,outsideRate}=b;if([announcement,heroTitle,heroText].some(v=>typeof v!=='string'||!v.trim()||v.length>500)||(typeof heroImage!=='string'||heroImage.length>500||(heroImage!==''&&!validImage(heroImage)))||[valleyRate,outsideRate].some(v=>!Number.isInteger(v)||v<0||v>10000))return Response.json({error:'Invalid settings'},{status:400});const content=mergeContent(b.content);
const safeUrl=(value:string,hosts:string[])=>{try{const u=new URL(value);return u.protocol==='https:'&&hosts.includes(u.hostname)&&!u.username&&!u.password;}catch{return false;}};
if(b.content!==undefined){
 if(!b.content||typeof b.content!=='object'||Array.isArray(b.content)||Object.entries(b.content).some(([k,v])=>!Object.prototype.hasOwnProperty.call(contentDefaults,k)||typeof v!=='string'||v.length>12000))return Response.json({error:'Invalid content'},{status:400});
 if(content.whatsappNumber.trim()&&!normalizeWhatsAppNumber(content.whatsappNumber))return Response.json({error:'Enter a WhatsApp number with country code, or leave it blank.'},{status:400});
 if(!validImage(content.logo)||!safeUrl(content.mapUrl,['www.google.com'])||!new URL(content.mapUrl).pathname.startsWith('/maps/embed')||!safeUrl(content.directionsUrl,['maps.app.goo.gl','www.google.com','maps.google.com']))return Response.json({error:'Use a valid logo and Google Maps links'},{status:400});
 for(const [key,hosts] of [['facebook',['facebook.com','www.facebook.com']],['instagram',['instagram.com','www.instagram.com']],['tiktok',['tiktok.com','www.tiktok.com']]] as const){if(content[key]&&!safeUrl(content[key],[...hosts]))return Response.json({error:'Invalid social link: '+key},{status:400});}
}
const data={announcement,heroTitle,heroText,heroImage,valleyRate,outsideRate,...(b.content===undefined?{}:{content})};await db.storeSettings.upsert({where:{id:1},create:{id:1,...data},update:data});return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'Unable to save settings'},{status:400});}}
