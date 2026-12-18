import { MapPin, ArrowUpRight } from 'lucide-react';

import type {Content} from "../../lib/content";
export default function StoreLocation({content}:{content:Content}) {
  return (
    <section className="section store-location" id="visit-store">
      <div className="section-title">
        <p className="eyebrow">COME VISIT US</p>
        <h2>Visit Our Store</h2>
        <p>Discover your favourite fashion in person.</p>
      </div>
      <div className="store-location-grid">
        <div className="store-location-copy">
          <MapPin size={28} strokeWidth={1.5} />
          <h3>Baibhavi Fashion Hub</h3>
          <p>{content.shopAddress}</p>
          <p>{content.shopDescription}</p>
          {content.phone&&<p>{content.phone}</p>}
          {content.email&&<p>{content.email}</p>}
          {content.hours&&<p>{content.hours}</p>}
          <a className="primary" href={content.directionsUrl} target="_blank" rel="noopener noreferrer">
            Get Directions <ArrowUpRight size={16} />
          </a>
        </div>
        <iframe src={content.mapUrl} title="Baibhavi Fashion Hub Store Location" loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    </section>
  );
}
