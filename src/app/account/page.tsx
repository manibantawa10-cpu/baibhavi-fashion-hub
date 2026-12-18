'use client';
import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import { ArrowLeft, ArrowRight, UserRound, Package, MapPin, Heart, LogOut, LayoutGrid, Eye, EyeOff, ShieldCheck, ChevronDown, RefreshCw, Plus } from 'lucide-react';
import './account.css';
import ReturnForm from './ReturnForm';
import Footer from '../../components/storefront/Footer';
import { contentDefaults, mergeContent } from '../../lib/content';
type Address={id:string;name:string;phone:string;province:string;district:string;city:string;ward:string;address:string};
type Account={customer:{name:string;email:string};orders:{id:string;createdAt:string;status:string;deliveredAt:string|null;total:number;items:{id:number;name:string;size:string;qty:number;price:number;returns:{id:string;status:string;kind:string;refundAmount:number;refundRecorded:boolean}[]}[]}[];addresses:Address[]};
type Section = 'overview' | 'orders' | 'addresses' | 'profile' | 'wishlist';
const sections = [{id:'overview',label:'Overview',icon:LayoutGrid},{id:'orders',label:'My orders',icon:Package},{id:'addresses',label:'Saved addresses',icon:MapPin},{id:'profile',label:'My profile',icon:UserRound},{id:'wishlist',label:'Wishlist',icon:Heart}] as const;
const fields=['name','phone','province','district','city','ward','address'] as const;
const blank={id:'',name:'',phone:'',province:'',district:'',city:'',ward:'',address:''};
// Use the saved names from each order, even if the product was renamed later.
function orderProductNames(order: Account['orders'][number]) {
  const names = [...new Set(order.items.map(item => item.name.trim()).filter(Boolean))];
  return names.join(', ') || 'Order';
}

export default function AccountPage() {
  const [content, setContent] = useState(contentDefaults);

  // Share the same logo and footer settings as the storefront.
  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(settings => {
        if (settings) setContent(mergeContent(settings.content));
      })
      .catch(() => {});
  }, []);

  const [account,setAccount]=useState<Account|null>(null),[loading,setLoading]=useState(true),[register,setRegister]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[address,setAddress]=useState<Address>(blank);
const [section,setSection]=useState<Section>('overview'),[showPassword,setShowPassword]=useState(false),[editing,setEditing]=useState(false);
async function load(){try{const r=await fetch('/api/customer/account',{cache:'no-store'});if(r.status===401){setAccount(null);return;}if(!r.ok)throw Error('Unable to load account');setAccount(await r.json());}catch(e){setError((e as Error).message);}finally{setLoading(false);}}
useEffect(()=>{void load()},[]);
async function send(url:string,data:object){setBusy(true);setError('');try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const b=await r.json();if(!r.ok)throw Error(b.error||'Request failed');await load();return true;}catch(e){setError((e as Error).message);return false;}finally{setBusy(false);}}
async function auth(e:FormEvent<HTMLFormElement>){e.preventDefault();await send('/api/customer/auth',{...Object.fromEntries(new FormData(e.currentTarget)),action:register?'register':'login'});}
return (
  <div className="account-page-shell">
  <main className="customer-account account-redesign">
    <div className="account-top">
      <a href="/" aria-label="Baibhavi Fashion Hub home"><img src={content.logo || "/images/logo.svg"} alt="Baibhavi Fashion Hub"/></a>
      <a className="account-back" href="/"><ArrowLeft size={16}/> Continue shopping</a>
    </div>
    {error && <p role="alert" className="account-error">{error}</p>}
    {loading ? <section className="account-card account-empty" role="status">Loading your account…</section> : !account ? (
      <div className="account-auth-layout">
        <aside className="account-auth-intro">
          <span className="eyebrow">BAIBHAVI FASHION HUB</span>
          <h1>Your style.<br/>Your space.</h1>
          <p>A little space of your own for everything you love.</p>
          <div className="account-perks"><span><Package/> Track your orders</span><span><Heart/> Save your favourites</span><span><MapPin/> Checkout with saved addresses</span></div>
        </aside>
        <section className="account-card account-login">
          <div className="account-auth-switch"><button type="button" aria-pressed={!register} onClick={()=>{setRegister(false);setError('')}}>Sign in</button><button type="button" aria-pressed={register} onClick={()=>{setRegister(true);setError('')}}>Create account</button></div>
          <h1>{register?'Join us':'Welcome back'}</h1>
          <p className="account-subtitle">{register?'Create your account to start shopping.':'Sign in to access your personal account.'}</p>
          <form key={String(register)} onSubmit={auth}>
            {register&&<label>Full name<input name="name" autoComplete="name" maxLength={100} placeholder="Your full name" required/></label>}
            <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required/></label>
            <label>Password<div className="account-password"><input name="password" type={showPassword?'text':'password'} autoComplete={register?'new-password':'current-password'} minLength={12} maxLength={128} required/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
            {register?<small className="muted">Use at least 12 characters.</small>:<a className="account-forgot" href="/account/forgot-password">Forgot password?</a>}
            <button className="primary" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'} <ArrowRight size={16}/></button>
          </form>
          <p className="account-security"><ShieldCheck size={15}/> Your account information is protected.</p>
        </section>
      </div>
    ) : <>
      <div className="account-heading"><div><span className="eyebrow">MY ACCOUNT</span><h1>Hello, {account.customer.name}</h1><p>Manage your shopping journey in one place.</p></div></div>
      <div className="account-dashboard">
        <aside className="account-sidebar">
          <div className="account-identity"><span className="account-avatar">{account.customer.name.trim().slice(0,1).toUpperCase() || 'U'}</span><div><strong>{account.customer.name}</strong><small>{account.customer.email}</small></div></div>
          <div className="account-nav" aria-label="Account sections">{sections.map(({id,label,icon:Icon})=><button key={id} type="button" aria-current={section===id?'page':undefined} onClick={()=>{setSection(id);setError('')}}><Icon size={19}/><span>{label}</span></button>)}</div>
          <button className="account-logout" disabled={busy} onClick={async()=>{if(await send('/api/customer/auth',{action:'logout'})){setSection('overview');setAddress(blank);setEditing(false)}}}><LogOut size={18}/> Sign out</button>
        </aside>
        <div className="account-main">
          {section==='overview'&&<section className="account-card"><h2>Account overview</h2><p className="account-subtitle">A quick look at your account.</p><div className="account-stats"><button onClick={()=>setSection('orders')}><Package/><strong>{account.orders.length}</strong><span>My orders</span><ArrowRight size={16}/></button><button onClick={()=>setSection('addresses')}><MapPin/><strong>{account.addresses.length}</strong><span>Saved addresses</span><ArrowRight size={16}/></button><button onClick={()=>setSection('wishlist')}><Heart/><strong>Wishlist</strong><span>Saved favourites</span><ArrowRight size={16}/></button></div><div className="account-section-heading"><h3>Recent orders</h3><button className="account-text-link" onClick={()=>setSection('orders')}>View all <ArrowRight size={15}/></button></div>{account.orders.length?account.orders.slice(0,3).map(o=><button className="account-recent" key={o.id} onClick={()=>setSection('orders')}><span><strong>{orderProductNames(o)}</strong><small>{new Date(o.createdAt).toLocaleDateString()}</small></span><span className="account-status">{o.status}</span><strong>Rs. {o.total.toLocaleString('en-NP')}</strong></button>):<div className="account-empty"><Package size={32}/><h3>No orders yet</h3><p>Your orders will appear here.</p><a className="primary" href="/">Explore collection</a></div>}</section>}
          {section==='orders'&&<section className="account-card"><div className="account-section-heading"><h2>My orders</h2><button className="outline account-inline" onClick={()=>load()}><RefreshCw size={16}/> Refresh</button></div><p className="account-subtitle">Orders placed while signed in appear here. Older guest orders are not linked automatically.</p>{!account.orders.length&&<div className="account-empty"><Package size={32}/><h3>No orders yet</h3><a className="primary" href="/">Start shopping</a></div>}{account.orders.map(o=><details className="account-order" key={o.id}><summary><span><strong>{orderProductNames(o)}</strong><small>{new Date(o.createdAt).toLocaleDateString()}</small></span><span className="account-status">{o.status}</span><strong>Rs. {o.total.toLocaleString('en-NP')}</strong><ChevronDown size={17}/></summary><div className="account-order-body">{o.items.map(i=><div className="account-order-item" key={i.id}><strong>{i.name}</strong><p>Size {i.size} · Qty {i.qty} · Rs. {(i.price*i.qty).toLocaleString('en-NP')}</p>{i.returns.map(r=><p key={r.id}>{r.kind}: {r.status}{r.refundAmount>0?` · Refund Rs. ${r.refundAmount}${r.refundRecorded?' (recorded)':' (pending)'}`:''}</p>)}{o.status==='Delivered'&&o.deliveredAt&&Date.now()-new Date(o.deliveredAt).getTime()<=259200000&&!i.returns.length&&<ReturnForm itemId={i.id} onDone={load}/>}</div>)}</div></details>)}</section>}
          {section==='addresses'&&<section className="account-card"><div className="account-section-heading"><h2>Saved addresses</h2><button className="outline account-inline" onClick={()=>{setAddress(blank);setEditing(true)}}><Plus size={16}/> Add address</button></div><p className="account-subtitle">Save delivery details for a quicker checkout.</p><div className="account-address-grid">{account.addresses.map(a=><div className="account-address" key={a.id}><MapPin size={20}/><strong>{a.name}</strong><p>{a.address}, Ward {a.ward}, {a.city}, {a.district}, {a.province}</p><p>{a.phone}</p><div className="account-address-actions"><button className="outline account-inline" onClick={()=>{setAddress(a);setEditing(true)}}>Edit</button><button className="outline account-inline account-danger" disabled={busy} onClick={()=>{if(window.confirm('Delete this saved address?'))void send('/api/customer/account',{action:'delete',id:a.id}).then(ok=>{if(ok&&address.id===a.id){setAddress(blank);setEditing(false)}})}}>Delete</button></div></div>)}</div>{!account.addresses.length&&!editing&&<div className="account-empty"><MapPin size={32}/><h3>No saved addresses</h3><p>Add an address to make checkout easier.</p></div>}{editing&&<form className="account-address-form" onSubmit={async e=>{e.preventDefault();if(await send('/api/customer/account',{...address,action:'save'})){setAddress(blank);setEditing(false)}}}><h3>{address.id?'Edit address':'Add address'}</h3><div className="account-field-grid">{fields.map(k=><label key={k}>{k==='name'?'Full name':k==='address'?'Street / area':k}<input type={k==='phone'?'tel':'text'} value={address[k]} onChange={e=>setAddress(a=>({...a,[k]:e.target.value}))} required maxLength={500}/></label>)}</div><div className="account-address-actions"><button className="primary" disabled={busy}>Save address</button><button type="button" className="outline account-inline" onClick={()=>{setAddress(blank);setEditing(false)}}>Cancel</button></div></form>}</section>}
          {section==='profile'&&<section className="account-card"><h2>My profile</h2><p className="account-subtitle">Your registered account details.</p><div className="account-profile"><span className="account-avatar">{account.customer.name.trim().slice(0,1).toUpperCase()}</span><div><small>Full name</small><strong>{account.customer.name}</strong></div><div><small>Email address</small><strong>{account.customer.email}</strong></div></div><a className="outline account-inline" href="/account/forgot-password">Reset password</a></section>}
          {section==='wishlist'&&<section className="account-card"><h2>Wishlist</h2><div className="account-empty"><Heart size={36}/><h3>Your favourite finds</h3><p>Your saved products are stored in your account. Use the heart icon on the storefront to view your wishlist.</p><a className="primary" href="/">Browse products <ArrowRight size={16}/></a></div></section>}
        </div>
      </div>
    </>}
  </main>
  <Footer content={content} />
  </div>
);
}
