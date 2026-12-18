type HeroProps = { settings: {heroTitle:string;heroText:string;heroImage:string;content: {heroEyebrow:string;heroButton:string}}; browse:(category:string)=>void };

export default function Hero({settings,browse}:HeroProps){
  return (
      <section className={settings.heroImage ? "hero" : "hero hero-without-image"}>
        <div className="hero-copy">
          <p className="eyebrow">{settings.content.heroEyebrow}</p>
          <h1>{settings.heroTitle}</h1>
          <p>{settings.heroText}</p>
          <button className="primary" onClick={() => browse('All')}>{settings.content.heroButton}</button>
        </div>
        {settings.heroImage && <img src={settings.heroImage} alt="Baibhavi fashion collection" fetchPriority="high" decoding="async" />}
      </section>
  );
}
