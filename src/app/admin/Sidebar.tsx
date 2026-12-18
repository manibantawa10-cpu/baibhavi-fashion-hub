"use client";
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {titles} from './navigation';
export default function Sidebar({logo}:{logo:string}){const path=usePathname();return <aside className="admin-nav"><Link href="/admin" className="admin-brand"><img src={logo} alt="Baibhavi Fashion Hub"/><strong>STORE ADMIN</strong></Link>{Object.entries(titles).map(([key,label])=>{const href=key==='overview'?'/admin':'/admin/'+key;return <Link key={key} href={href} aria-current={path===href?'page':undefined} className={path===href?'selected':''}>{label}</Link>})}<Link href="/">← Storefront</Link></aside>}
