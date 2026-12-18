import {mergeContent} from "./content";
import {db} from './db';
export const defaults={announcement:'NATIONWIDE DELIVERY ACROSS NEPAL',heroTitle:'Everyday style. Effortless you.',heroText:'Thoughtfully selected fashion for every day, every mood and every budget.',heroImage:'/images/hero.svg',valleyRate:100,outsideRate:200};
export async function getSettings(){const row=await db.storeSettings.findUnique({where:{id:1}}); return {...defaults,...row,content:mergeContent(row?.content)};}
export const validImage=(s:string)=>/^\/api\/media\/[a-z0-9]+$/.test(s)||/^\/images\/[\w.-]+$/.test(s)||/^https:\/\//.test(s);
