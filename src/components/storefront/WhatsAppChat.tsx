'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { whatsappChatUrl } from '../../lib/whatsapp';
import styles from './WhatsAppChat.module.css';

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      width="25"
      height="25"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.76-1.653-2.058-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.199-.298.298-.496.099-.199.05-.372-.025-.521-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51l-.57-.01c-.198 0-.52.075-.793.372-.273.298-1.04 1.016-1.04 2.48 0 1.463 1.065 2.877 1.213 3.074.149.199 2.095 3.2 5.076 4.487.71.306 1.263.489 1.694.626.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M11.995 0C5.373 0 0 5.373 0 11.995c0 2.113.55 4.178 1.596 6.002L0 24l6.15-1.615A11.94 11.94 0 0 0 11.995 24h.005C18.621 24 24 18.627 24 12.005A11.925 11.925 0 0 0 20.486 3.52 11.94 11.94 0 0 0 11.995 0m.005 21.98a9.96 9.96 0 0 1-5.08-1.39l-.365-.216-3.65.958.975-3.557-.238-.366a9.96 9.96 0 0 1-1.524-5.413c0-5.503 4.477-9.98 9.98-9.98a9.916 9.916 0 0 1 7.062 2.925 9.916 9.916 0 0 1 2.922 7.062c0 5.502-4.477 9.977-9.982 9.977z" />
    </svg>
  );
}

export default function WhatsAppChat() {
  const pathname = usePathname();
  const isAdmin = pathname === '/admin' || Boolean(pathname?.startsWith('/admin/'));
  const [chatUrl, setChatUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin) {
      setChatUrl(null);
      return;
    }

    const controller = new AbortController();
    fetch('/api/settings', { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(settings => {
        if (!controller.signal.aborted) {
          setChatUrl(whatsappChatUrl(settings?.content?.whatsappNumber));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setChatUrl(null);
      });

    return () => controller.abort();
  }, [isAdmin]);

  // Do not display chat controls in the admin area or before setup.
  if (isAdmin || !chatUrl) return null;

  return (
    <a
      className={styles.chat}
      href={chatUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Baibhavi Fashion Hub on WhatsApp (opens in a new tab)"
    >
      <WhatsAppIcon />
      <span>Chat with us</span>
    </a>
  );
}
