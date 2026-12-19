'use client';
import {contentDefaults, mergeContent} from "../lib/content";
import { useState, useEffect } from 'react';
import Footer from '../components/storefront/Footer';
import StoreLocation from '../components/storefront/StoreLocation';
import Header from '../components/storefront/Header';
import ProductPrice from '../components/storefront/ProductPrice';
import Categories from '../components/storefront/Categories';
import Hero from '../components/storefront/Hero';
import ServiceHighlights from '../components/storefront/ServiceHighlights';
import type { FormEvent } from 'react';
import { Search, Heart, X, Minus, Plus, ShieldCheck } from 'lucide-react';
import sample from '../lib/catalog.json';
type Product = typeof sample[number] & {
  brand?: string;
  originalPrice?: number | null;
  styleGroup?: string;
  parentCategory?: string | null;
  gallery?: string[];
  description?: string;
  variants?: {
    size: string;
    stock: number;
  }[];
};
// ============================================================
// EDITABLE HOMEPAGE CONTENT
// Announcement and hero headline/description are managed in Admin → Settings.
// These service labels and footer text are display copy only.
// ============================================================
const imageUrl = (image: string) => image.startsWith('/') || image.startsWith('https://') ? image : '/images/' + image + '.svg';
const money = (n: number) => 'Rs. ' + n.toLocaleString('en-NP');
type Item = {
  id: number;
  size: string;
  qty: number;
};
export default function Home() {

  // Catalog state
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogError, setCatalogError] = useState('');
  const [catalogReady, setCatalogReady] = useState(false);
  const categories = Array.from(new Set(products.flatMap(p => p.parentCategory ? [p.parentCategory, p.category] : [p.category])));
  useEffect(() => {
    fetch('/api/catalog', { cache: 'no-store' }).then(r => {
      if (!r.ok)
        throw Error(); return r.json();
    }).then(p => { setProducts(p); setCatalogReady(true); }).catch(() => setCatalogError('Catalog unavailable. Refresh to retry.'));
  }, []);

  // Storefront and cart state
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState<'cart' | 'wishlist' | 'checkout' | 'confirmation' | null>(null);
  const [wish, setWish] = useState<number[]>([]);
  const [cart, setCart] = useState<Item[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [size, setSize] = useState('M');
  const [photo, setPhoto] = useState(0);
  useEffect(() => setPhoto(0), [selected?.id]);
  // Open a linked product once its database-backed catalog has loaded.
  useEffect(() => {
    if (!catalogReady) return;
    const id = new URLSearchParams(window.location.search).get('product');
    const product = id ? products.find(p => String(p.id) === id) : undefined;
    if (product) {
      setSelected(product);
      setSize(product.variants?.find(v => v.stock > 0)?.size || product.variants?.[0]?.size || '');
    }
  }, [catalogReady, products]);
  const [ready, setReady] = useState(false);

  // Customer account
  const [customer, setCustomer] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const [accountReady, setAccountReady] = useState(false);
  const [addresses, setAddresses] = useState<{
    id: string;
    name: string;
    phone: string;
    province: string;
    district: string;
    city: string;
    ward: string;
    address: string;
  }[]>([]);
  useEffect(() => {
    fetch('/api/customer/auth', { cache: 'no-store' }).then(r => r.json()).then(async (r) => {
      if (r.customer) {
        setCustomer(r.customer);
        setWish([]);
        const w = await fetch('/api/customer/wishlist');
        if (!w.ok)
          throw Error();
        setWish(await w.json());
        const a = await fetch('/api/customer/account');
        if (a.ok)
          setAddresses((await a.json()).addresses);
      }
    }).catch(() => { }).finally(() => setAccountReady(true));
  }, []);

  // Coupon state
  const [coupon, setCoupon] = useState('');
  const [quote, setQuote] = useState<{
    code: string;
    subtotal: number;
    discount: number;
  } | null>(null);
  const [couponMessage, setCouponMessage] = useState('');

  // Payment state
  const [payment, setPayment] = useState('COD');
  const [methods, setMethods] = useState<string[]>(['COD']);
  const [paymentResult, setPaymentResult] = useState('');
  useEffect(() => {
    fetch('/api/payment/options').then(r => r.json()).then(setMethods).catch(() => { }); const r = new URLSearchParams(location.search).get('paymentResult'); if (r) {
      setPaymentResult(r);
      history.replaceState(null, '', location.pathname);
    }
  }, []);
  const [zone, setZone] = useState('Kathmandu Valley');
  const [receipt, setReceipt] = useState<{
    id: string;
    total: number;
    name: string;
  } | null>(null);

  // Store settings
  const [settings, setSettings] = useState({ announcement: 'NATIONWIDE DELIVERY ACROSS NEPAL', heroTitle: 'Everyday style. Effortless you.', heroText: 'Thoughtfully selected fashion for every day, every mood and every budget.', heroImage: '/images/hero.svg', valleyRate: 100, outsideRate: 200, content: contentDefaults });
  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' }).then(r => {
      if (!r.ok)
        throw Error(); return r.json();
    }).then(data => setSettings(previous => ({ ...previous, ...data, content: mergeContent(data?.content) }))).catch(() => { });
  }, []);
  const shipping = zone === 'Kathmandu Valley' ? settings.valleyRate : settings.outsideRate;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Checkout submission
  async function placeOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cart.length || !methods.includes(payment) || busy)
      return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, zone, shipping, payment, coupon: quote?.code === coupon.trim().toUpperCase() && quote?.subtotal === total ? quote.code : '', items: cart }) });
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.error || 'Order failed');
      if (result.redirect || result.formUrl || result.paymentPending) {
        localStorage.setItem('bfh-cart', '[]');
        setCart([]);
        if (result.redirect) {
          location.assign(result.redirect);
          return;
        }
        if (result.formUrl) {
          const f = document.createElement('form');
          f.method = 'POST';
          f.action = result.formUrl;
          for (const [k, v] of Object.entries(result.fields)) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = k;
            input.value = String(v);
            f.appendChild(input);
          }
          document.body.appendChild(f);
          f.submit();
          return;
        }
        setPanel(null);
        setPaymentResult('pending');
        return;
      }
      setReceipt(result);
      setCart([]);
      setCoupon('');
      setQuote(null);
      setPanel('confirmation');
    }
    catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed');
    }
    finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem('bfh-cart') || '[]'));
      setWish(JSON.parse(localStorage.getItem('bfh-wish') || '[]'));
    }
    catch { } setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      localStorage.setItem('bfh-cart', JSON.stringify(cart));
      if (accountReady && !customer)
        localStorage.setItem('bfh-wish', JSON.stringify(wish));
    }
  }, [cart, wish, ready, accountReady, customer]);
  useEffect(() => {
    if (catalogReady && ready) {
      setCart(c => c.filter(i => products.some(p => p.id === i.id)));
    }
  }, [catalogReady, ready, products]);

  // Catalog filtering and grouping
  const matching = products.filter(p => (category === 'All' || p.category === category || p.parentCategory === category) && (`${p.name} ${p.category} ${p.color} ${p.brand || ''}`.toLowerCase().includes(query.toLowerCase())));
  const visible = matching.filter((p, i) => !p.styleGroup || matching.findIndex(x => x.styleGroup === p.styleGroup) === i);

  // Wishlist actions
  const toggle = async (id: number) => {
    if (!accountReady)
      return; const saved = !wish.includes(id); if (customer) {
        try {
          const r = await fetch('/api/customer/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, saved }) });
          if (!r.ok)
            throw Error();
        }
        catch {
          alert('Unable to update wishlist. Please retry.');
          return;
        }
      } setWish(w => saved ? [...new Set([...w, id])] : w.filter(x => x !== id));
  };

  // Cart actions
  const add = (id: number) => { setCart(c => { const old = c.find(i => i.id === id && i.size === size); return old ? c.map(i => i === old ? { ...i, qty: i.qty + 1 } : i) : [...c, { id, size, qty: 1 }]; }); setSelected(null); setPanel('cart'); };
  const change = (id: number, s: string, d: number) => setCart(c => c.map(i => i.id === id && i.size === s ? { ...i, qty: i.qty + d } : i).filter(i => i.qty > 0));
  const total = cart.reduce((n, i) => n + (products.find(p => p.id === i.id)?.price || 0) * i.qty, 0);
  const discount = quote?.code === coupon.trim().toUpperCase() && quote?.subtotal === total ? quote.discount : 0;

  // Coupon validation
  async function applyCoupon() {
    setQuote(null); setCouponMessage(''); try {
      const r = await fetch('/api/coupon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: coupon, items: cart }) });
      const b = await r.json();
      if (!r.ok)
        throw Error(b.error);
      setQuote(b);
      setCouponMessage('Coupon applied');
    }
      catch (e) {
        setCouponMessage((e as Error).message || 'Coupon unavailable');
      }
  }

  // Category navigation
  function browse(c: string) { setCategory(c); setMenu(false); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }
  return <>
    {/* ANNOUNCEMENT BAR */}
    <div className="announcement">{settings.announcement}</div>
    {/* HEADER AND NAVIGATION */}
    <Header logo={settings.content.logo} menu={menu} setMenu={setMenu} browse={browse} setPanel={setPanel} cartCount={cart.reduce((n,i)=>n+i.qty,0)} />

    <main>
      {/* HERO BANNER */}
      <Hero settings={settings} browse={browse} />

      {/* SHOP BY CATEGORY */}
      <Categories content={settings.content} categories={categories} browse={browse} />

      {/* PRODUCT LISTING AND FILTERS */}
      <section className="section" id="shop">
        <div className="section-title">
          <p className="eyebrow">DISCOVER SOMETHING NEW</p>
          <h2>New arrivals</h2>
        </div>
        <div className="filters">
          <div className="tabs">{['All', ...categories].map(c => <button key={c} className={category === c ? 'active' : ''} onClick={() => setCategory(c)}>{c}</button>)}</div>
          <label className="search">
            <Search size={17} />
            <input id="search" placeholder="Search clothing" value={query} onChange={e => setQuery(e.target.value)} />
          </label>
        </div>
        {catalogError && <p role="alert">{catalogError}</p>}
        {!catalogReady && !catalogError && <p>Loading products…</p>}
        <div className="product-grid">{visible.map(p => <article key={p.id}>
          <div className="product-image">
            <button className="image-button" onClick={() => { setSelected(p); setSize(p.variants?.find(v => v.stock > 0)?.size || p.variants?.[0]?.size || ''); }}>
              <img loading="lazy" decoding="async" src={imageUrl(p.image)} alt={p.name} />
            </button>
            <button className={'favorite ' + (wish.includes(p.id) ? 'liked' : '')} aria-label={'Save ' + p.name} onClick={() => toggle(p.id)}>
              <Heart size={19} fill={wish.includes(p.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
          <button className="product-name" onClick={() => { setSelected(p); setSize(p.variants?.find(v => v.stock > 0)?.size || p.variants?.[0]?.size || ''); }}>{p.name}</button>
          <p className="muted">{p.styleGroup ? `${new Set(products.filter(x => x.styleGroup === p.styleGroup).map(x => x.color)).size} colors` : p.color}</p>
          <p><ProductPrice price={p.price} originalPrice={p.originalPrice}/></p>
          <button className="outline" onClick={() => { setSelected(p); setSize(p.variants?.find(v => v.stock > 0)?.size || p.variants?.[0]?.size || ''); }}>Select size</button>
        </article>)}</div>
        {!visible.length && <p>No products match your search.</p>}
      </section>

      {/* SERVICE HIGHLIGHTS */}
      <ServiceHighlights content={settings.content} />

      {/* PHYSICAL STORE LOCATION */}
      <StoreLocation content={settings.content} />
    </main>
    {/* FOOTER */}
    <Footer content={settings.content} />

    {selected && <div className="overlay" onClick={() => setSelected(null)}>
      <section className="modal" role="dialog" aria-modal="true" aria-label={selected.name} onClick={e => e.stopPropagation()}>
        <button className="close icon" aria-label="Close" onClick={() => setSelected(null)}>
          <X />
        </button>
        <div className="product-gallery">
          <img src={imageUrl(([selected.image, ...(selected.gallery || [])])[photo] || selected.image)} alt={selected.name} />
          {(selected.gallery || []).length > 0 && <div className="gallery-thumbs">{[selected.image, ...(selected.gallery || [])].map((url, i) => <button key={i} type="button" aria-label={'View image ' + (i + 1)} aria-pressed={photo === i} onClick={() => setPhoto(i)}>
            <img src={imageUrl(url)} alt="" />
          </button>)}</div>}
        </div>
        <div>
          <h2>{selected.name}</h2>
          <p><ProductPrice price={selected.price} originalPrice={selected.originalPrice}/></p>
          <p>Color: {selected.color}</p>
          {selected.styleGroup && <div className="tabs" aria-label="Available colors">{products.filter(p => p.styleGroup === selected.styleGroup).map(p => <button key={p.id} className={p.id === selected.id ? 'active' : ''} onClick={() => { setSelected(p); setSize(p.variants?.find(v => v.stock > 0)?.size || p.variants?.[0]?.size || ''); }}>{p.color}</button>)}</div>}
          {selected.description && <p className="product-description">{selected.description}</p>}
          <p><a className="muted" href={`/products/${selected.id}`}>View shareable product page</a></p>
          <p>Select size</p>
          <div className="tabs">{(selected.variants || []).map(v => <button key={v.size} disabled={v.stock <= 0} className={v.size === size ? 'active' : ''} onClick={() => setSize(v.size)}>{v.size}{v.stock <= 0 ? ' (sold out)' : ''}</button>)}</div>
          <button className="primary" disabled={!selected.variants?.some(v => v.size === size && v.stock > 0)} onClick={() => add(selected.id)}>Add to bag</button>
        </div>
      </section>
    </div>}

    {paymentResult && <div role="status" style={{ position: 'fixed', bottom: 20, left: 20, right: 20, zIndex: 100, background: '#fff', border: '1px solid #777', padding: 20 }}>{paymentResult === 'paid' ? 'Sandbox payment verified. Order received.' : paymentResult === 'failed' ? 'Payment failed or was cancelled.' : 'Payment not yet verified. Contact the store before placing a duplicate order.'} <button onClick={() => setPaymentResult('')}>Dismiss</button></div>}
    {panel && <div className="overlay" onClick={() => setPanel(null)}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={panel} onClick={e => e.stopPropagation()}>
        <button className="close icon" aria-label="Close" onClick={() => setPanel(null)}>
          <X />
        </button>
        <h2>{panel === 'cart' ? 'Shopping bag' : panel === 'checkout' ? 'Checkout' : panel === 'confirmation' ? 'Order confirmation' : 'Wishlist'}</h2>
        {panel === 'cart' ? <>
          {cart.length === 0 && <p>Your bag is empty.</p>}
          {cart.map(i => {
            const p = products.find(p => p.id === i.id); if (!p)
              return null; return <div className="line" key={i.id + i.size}>
                <img loading="lazy" decoding="async" src={imageUrl(p.image)} alt="" />
                <div>
                  <strong>{p.name}</strong>
                  <p>Size {i.size} · <ProductPrice price={p.price} originalPrice={p.originalPrice}/></p>
                  <div className="quantity">
                    <button aria-label="Decrease" onClick={() => change(i.id, i.size, -1)}>
                      <Minus size={15} />
                    </button>
                    {i.qty}
                    <button aria-label="Increase" onClick={() => change(i.id, i.size, 1)}>
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              </div>;
          })}
          <div className="subtotal">Subtotal <strong>{money(total)}</strong></div>
          <button className="primary checkout-button" disabled={!cart.length || !catalogReady} onClick={() => setPanel('checkout')}>Proceed to checkout</button>
          <p className="muted">Delivery charges calculated at checkout.</p>
        </> : panel === 'checkout' ? <>
          <button className="remove" onClick={() => setPanel('cart')}>← Back to shopping bag</button>
          <form className="checkout-form" onSubmit={placeOrder}>
            <h3>Contact & delivery</h3>
            {customer ? <p>Signed in as {customer.email}</p> : <p>Checking out as guest. <a href="/account">Sign in</a></p>}
            {addresses.length > 0 && <label>Use saved address<select defaultValue="" onChange={e => {
              const a = addresses.find(x => x.id === e.target.value); const form = e.currentTarget.form; if (a && form)
                for (const k of ['name', 'phone', 'province', 'district', 'city', 'ward', 'address'] as const) {
                  const el = form.elements.namedItem(k) as HTMLInputElement | null;
                  if (el)
                    el.value = a[k];
                }
            }}>
              <option value="">Choose address</option>
              {addresses.map(a => <option key={a.id} value={a.id}>{a.name} — {a.city}</option>)}
            </select></label>}
            <label>Full name<input name="name" defaultValue={customer?.name || ''} autoComplete="name" required /></label>
            <label>Email<input name="email" type="email" defaultValue={customer?.email || ''} readOnly={!!customer} autoComplete="email" required /></label>
            <label>Mobile number<input name="phone" type="tel" autoComplete="tel" required /></label>
            <label>Province<select name="province" required defaultValue="">
              <option value="" disabled>Select province</option>
              {['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim'].map(p => <option key={p}>{p}</option>)}
            </select></label>
            <label>District<input name="district" required /></label>
            <label>Municipality / city<input name="city" required /></label>
            <label>Ward number<input name="ward" required /></label>
            <label>Street address / landmark<textarea name="address" required autoComplete="street-address" /></label>
            <label>Delivery zone<select value={zone} onChange={e => setZone(e.target.value)}>
              <option>Kathmandu Valley</option>
              <option>Outside Kathmandu Valley</option>
            </select></label>
            <label>Order notes (optional)<textarea name="notes" /></label>
            <h3>Payment method</h3>
            {methods.map(method => <label className="payment-option" key={method}>
              <input type="radio" name="payment" checked={payment === method} onChange={() => setPayment(method)} />
              {method === 'COD' ? 'Cash on Delivery' : method + ' (sandbox)'}
            </label>)}
            {payment !== 'COD' && <p className="muted">You will be redirected to the test payment gateway. No real money is charged.</p>}
            <h3>Coupon</h3>
            <label>Coupon code<input value={coupon} onChange={e => { setCoupon(e.target.value); setQuote(null); setCouponMessage(''); }} /></label>
            <button type="button" className="outline" onClick={applyCoupon}>Apply coupon</button>
            <p aria-live="polite">{couponMessage}</p>
            <h3>Order summary</h3>
            {cart.map(i => <div className="summary-row" key={i.id + i.size}>
              <span>{products.find(p => p.id === i.id)?.name} · {i.size} × {i.qty}</span>
              <span>{money((products.find(p => p.id === i.id)?.price || 0) * i.qty)}</span>
            </div>)}
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{money(total)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery (demo rate)</span>
              <span>{money(shipping)}</span>
            </div>
            <div className="summary-row">
              <span>Discount</span>
              <span>− {money(discount)}</span>
            </div>
            <div className="subtotal">Total <strong>{money(total + shipping - discount)}</strong></div>
            <p className="muted">COD orders are saved to the local database. Delivery rates are provisional.</p>
            {error && <p role="alert">{error}</p>}
            <button className="primary checkout-button" type="submit" disabled={busy || !methods.includes(payment) || !cart.length}>{busy ? 'Placing order…' : 'Place order'}</button>
          </form>
        </> : panel === 'confirmation' ? <>{receipt && <div className="confirmation">
          <ShieldCheck size={40} />
          <h3>Thank you, {receipt.name}!</h3>
          <p>Your order has been placed.</p>
          <p>Reference: <strong>{receipt.id}</strong></p>
          <p>Total: <strong>{money(receipt.total)}</strong></p>
          <p className="muted">Your order is awaiting confirmation.</p>
          <button className="primary checkout-button" onClick={() => { setPanel(null); browse('All'); }}>Continue shopping</button>
        </div>}</> : <>{!wish.length && <p>No saved products yet.</p>}{products.filter(p => wish.includes(p.id)).map(p => <div className="line" key={p.id}>
          <img loading="lazy" decoding="async" src={imageUrl(p.image)} alt="" />
          <div>
            <strong>{p.name}</strong>
            <p><ProductPrice price={p.price} originalPrice={p.originalPrice}/></p>
            <button className="outline" onClick={() => { setPanel(null); setSelected(p); setSize(p.variants?.find(v => v.stock > 0)?.size || p.variants?.[0]?.size || ''); }}>View product</button>
            <button className="remove" onClick={() => toggle(p.id)}>Remove</button>
          </div>
        </div>)}</>}
      </aside>
    </div>}
  </>;
}
