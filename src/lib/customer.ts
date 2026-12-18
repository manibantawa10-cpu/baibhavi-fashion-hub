import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {cookies} from 'next/headers';
import {db} from './db';
const derive=promisify(scrypt);
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const cookie='bfh_customer';
export async function passwordHash(password:string){const salt=randomBytes(16).toString('hex');return salt+':'+(await derive(password,salt,64) as Buffer).toString('hex');}
export async function verifyPassword(password:string,stored:string){const [salt,key]=stored.split(':');if(!salt||!key)return false;const expected=Buffer.from(key,'hex');const actual=await derive(password,salt,64) as Buffer;return expected.length===actual.length&&timingSafeEqual(expected,actual);}
export async function currentCustomer(){const token=(await cookies()).get(cookie)?.value;if(!token)return null;const session=await db.customerSession.findUnique({where:{tokenHash:hash(token)},include:{customer:{select:{id:true,name:true,email:true}}}});return session&&session.expiresAt>new Date()?session.customer:null;}
export async function signOut(){const jar=await cookies();const token=jar.get(cookie)?.value;if(token)await db.customerSession.deleteMany({where:{tokenHash:hash(token)}});jar.delete(cookie);}
export async function signIn(customerId:string){await signOut();const token=randomBytes(32).toString('hex');const expiresAt=new Date(Date.now()+7*86400000);await db.customerSession.create({data:{tokenHash:hash(token),customerId,expiresAt}});(await cookies()).set(cookie,token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',expires:expiresAt});}
export { sameOrigin } from './origin';
