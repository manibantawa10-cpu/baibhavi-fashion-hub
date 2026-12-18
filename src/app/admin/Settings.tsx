"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Upload from './Upload';
import { contentDefaults, mergeContent, type Content } from '../../lib/content';

type Settings = {
  announcement: string;
  heroTitle: string;
  heroText: string;
  heroImage: string;
  valleyRate: number;
  outsideRate: number;
  content: Content;
};

const groups: { title: string; fields: [keyof Content, string][] }[] = [
  { title: 'Homepage', fields: [['heroEyebrow', 'Hero eyebrow'], ['heroButton', 'Hero button'], ['categoryEyebrow', 'Category eyebrow'], ['categoryTitle', 'Category heading']] },
  { title: 'Service highlights (display text only)', fields: [['deliveryTitle', 'Delivery title'], ['deliveryText', 'Delivery text'], ['returnTitle', 'Returns title'], ['returnText', 'Returns text'], ['paymentTitle', 'Payment title'], ['paymentText', 'Payment text']] },
  { title: 'Footer', fields: [['footerText', 'Brand description'], ['footerDelivery', 'Delivery text'], ['footerReturns', 'Returns text']] },
  { title: 'Shop location and contacts', fields: [['shopAddress', 'Address'], ['shopDescription', 'Description'], ['directionsUrl', 'Google Maps share URL'], ['mapUrl', 'Google Maps embed src URL'], ['phone', 'Phone'], ['email', 'Email'], ['hours', 'Opening hours']] },
  { title: 'WhatsApp chat (optional)', fields: [['whatsappNumber', 'WhatsApp number with country code (e.g. +977 followed by your number; blank hides chat button)']] },
  { title: 'Social links (optional)', fields: [['facebook', 'Facebook URL'], ['instagram', 'Instagram URL'], ['tiktok', 'TikTok URL']] },
  { title: 'Information pages (plain text; blank restores original)', fields: [['about', 'About us'], ['faq', 'FAQ'], ['delivery', 'Delivery and returns'], ['privacy', 'Privacy information']] },
];

export default function Settings({ initial }: { initial: Settings }) {
  const [image, setImage] = useState(initial.heroImage);
  const [content, setContent] = useState(() => {
    const value = mergeContent(initial.content);
    for (const key of ['logo', 'mapUrl', 'directionsUrl'] as const) {
      if (!value[key].trim()) value[key] = contentDefaults[key];
    }
    return value;
  });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  function update(key: keyof Content, value: string) {
    setContent(prev => ({ ...prev, [key]: value }));
  }

  return (
    <section id="settings" className="admin-card cms-settings">
      <h2>Appearance, content & delivery rates</h2>
      <form className="admin-form cms-form" onSubmit={async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true);
        setMsg('');
        try {
          const r = await fetch('/api/admin/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...d, content, valleyRate: Number(d.valleyRate), outsideRate: Number(d.outsideRate) }),
          });
          const b = await r.json();
          if (!r.ok) throw Error(b.error);
          setMsg('Settings saved');
          router.refresh();
        } catch (error) {
          setMsg(error instanceof Error ? error.message : 'Save failed');
        } finally { setBusy(false); }
      }}>
        <fieldset>
          <legend>Store logo</legend>
          <img src={content.logo} alt="Logo preview" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'contain' }} />
          <label>Logo URL<input value={content.logo} onChange={e => update('logo', e.target.value)} required /></label>
          <Upload onUploaded={v => update('logo', v)} />
        </fieldset>
        <fieldset>
          <legend>Homepage banner</legend>
          {([['announcement', 'Announcement'], ['heroTitle', 'Hero title'], ['heroText', 'Hero description']] as const).map(([key, label]) => (
            <label key={key}>{label}<input name={key} defaultValue={initial[key]} required maxLength={500} /></label>
          ))}
          <div className="cms-banner-preview">
            <input type="hidden" name="heroImage" value={image} />
            {image ? <img src={image} alt="Current homepage banner" /> : <p>No banner image selected.</p>}
            <Upload onUploaded={setImage} />
            <button type="button" onClick={() => setImage('')} disabled={!image}>Remove banner</button>
            <small>Choose a landscape image. Changes apply after saving settings.</small>
          </div>
        </fieldset>
        {groups.map(group => (
          <fieldset key={group.title}>
            <legend>{group.title}</legend>
            {group.fields.map(([key, label]) => (
              <label key={key}>
                {label}
                {['about', 'faq', 'delivery', 'privacy'].includes(key) ? (
                  <textarea rows={7} maxLength={12000} value={content[key]} onChange={e => update(key, e.target.value)} />
                ) : (
                  <input maxLength={key === 'mapUrl' ? 4000 : 1000} value={content[key]} onChange={e => update(key, e.target.value)} />
                )}
              </label>
            ))}
          </fieldset>
        ))}
        <fieldset>
          <legend>Delivery rates</legend>
          <label>Kathmandu Valley (NPR)<input name="valleyRate" type="number" min="0" max="10000" defaultValue={initial.valleyRate} required /></label>
          <label>Outside Kathmandu Valley (NPR)<input name="outsideRate" type="number" min="0" max="10000" defaultValue={initial.outsideRate} required /></label>
        </fieldset>
        <div className="cms-actions"><button disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button><p role="status">{msg}</p></div>
      </form>
      <style>{`
        .cms-settings .cms-form { display: flex; flex-direction: column; align-items: stretch; gap: 24px; }
        .cms-form fieldset { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: start; gap: 18px; padding: 20px; border: 1px solid #e3ded8; border-radius: 8px; min-width: 0; margin: 0; }
        .cms-form legend { font-size: 16px; font-weight: 600; padding: 0 8px; }
        .cms-form label { min-width: 0; }
        .cms-form input, .cms-form textarea { width: 100%; box-sizing: border-box; min-width: 0; }
        .cms-form textarea { border: 1px solid #ccc; border-radius: 4px; padding: 10px; resize: vertical; font: inherit; }
        .cms-actions { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .cms-banner-preview { grid-column:1/-1; display:grid; gap:12px; min-width:0; }
        .cms-banner-preview img { width:100%; max-height:300px; object-fit:contain; background:#f6f3ef; border-radius:6px; }
        .cms-banner-preview button { justify-self:start; }
        .cms-actions button { padding: 12px 28px; }
      `}</style>
    </section>
  );
}
