import { Link } from 'react-router-dom';
import { usePreferences } from '../preferences/usePreferences.js';

function About() {
  const { t } = usePreferences();
  return (
    <section className="page about-page">
      <div className="about-hero">
        <span className="eyebrow">ABOUT THE PROJECT</span>
        <h1>{t('aboutTitle')}</h1>
        <p>{t('aboutCopy')}</p>
        <Link to="/titles" className="btn primary">{t('exploreCatalog')} <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="about-principles">
        <article><span>01</span><h2>{t('principleOne')}</h2><p>{t('principleOneCopy')}</p></article>
        <article><span>02</span><h2>{t('principleTwo')}</h2><p>{t('principleTwoCopy')}</p></article>
        <article><span>03</span><h2>{t('principleThree')}</h2><p>{t('principleThreeCopy')}</p></article>
      </div>
      <p className="about-credit">{t('aboutCredit')}</p>
    </section>
  );
}

export default About;
