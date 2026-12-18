import { ArrowLeft, ArrowRight, ShoppingBag, Truck, RefreshCw } from 'lucide-react';
import type { Content } from '../../lib/content';
import Footer from './Footer';
import StoreLocation from './StoreLocation';
import styles from './AboutPage.module.css';

type AboutPageProps = {
  content: Content;
  banner: string;
};

const defaultStory = [
  'Baibhavi Fashion Hub brings together affordable women’s clothing from multiple fashion brands. Our focus is on wearable styles for everyday life, special occasions and everything in between.',
  'Browse our collections online or visit our physical shop in Kathmandu. We deliver across Nepal, making it easy to shop for the styles you love wherever you are.',
];

// Reuse the store's own uploaded banner, not a fictional photograph of its shop.
export default function AboutPage({ content, banner }: AboutPageProps) {
  const hasBanner = Boolean(banner && banner !== '/images/hero.svg');
  const story = content.about.trim() ? content.about : defaultStory.join('\n\n');

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a href="/" aria-label="Baibhavi Fashion Hub home" className={styles.logo}>
            <img src={content.logo || '/images/logo.svg'} alt="Baibhavi Fashion Hub" />
          </a>
          <a className={styles.back} href="/">
            <ArrowLeft size={17} aria-hidden="true" />
            Back to store
          </a>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className="eyebrow">ABOUT US</p>
            <h1>Style for every day.</h1>
            <p className={styles.heroDescription}>Discover women’s fashion that brings together comfort, choice and affordability.</p>
            <a className={styles.cta} href="/#shop">
              Explore collection <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className={`${styles.heroVisual} ${hasBanner ? styles.bannerVisual : ''}`}>
            {hasBanner ? (
              <img src={banner} alt="Baibhavi Fashion Hub collection" />
            ) : (
              <div className={styles.brandMark}>
                <img src={content.logo || '/images/logo.svg'} alt="Baibhavi Fashion Hub" />
              </div>
            )}
          </div>
        </section>

        <section className={styles.story}>
          <h2>Our story</h2>
          <p>{story}</p>
        </section>

        <section className={styles.benefits} aria-label="Shopping with Baibhavi">
          <div>
            <ShoppingBag size={28} strokeWidth={1.4} aria-hidden="true" />
            <h3>Fashion for women</h3>
            <p>Styles from multiple clothing brands in one place.</p>
          </div>
          <div>
            <Truck size={28} strokeWidth={1.4} aria-hidden="true" />
            <h3>{content.deliveryTitle}</h3>
            <p>{content.deliveryText}</p>
          </div>
          <div>
            <RefreshCw size={26} strokeWidth={1.4} aria-hidden="true" />
            <h3>{content.returnTitle}</h3>
            <p>{content.returnText}</p>
            <a href="/info/delivery">Delivery &amp; returns <ArrowRight size={14} aria-hidden="true" /></a>
          </div>
        </section>

        <StoreLocation content={content} />
      </main>

      <Footer content={content} />
    </div>
  );
}
