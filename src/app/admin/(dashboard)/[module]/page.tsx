import {notFound,redirect} from 'next/navigation';
import AdminView from '../../AdminView';
import {titles} from '../../navigation';
export const dynamic='force-dynamic';
export default async function Page({params,searchParams}:{params:Promise<{module:string}>;searchParams:Promise<{q?:string;page?:string}>}){const {module}=await params;if(module==='appearance')redirect('/admin/settings');if(module==='catalog')redirect('/admin/categories');if(module==='overview')redirect('/admin');if(!Object.hasOwn(titles,module))notFound();const sp=await searchParams;const page=Number(sp.page);return <AdminView view={module} query={typeof sp.q==='string'?sp.q.slice(0,200):''} page={Number.isSafeInteger(page)&&page>0?page:1}/>}
