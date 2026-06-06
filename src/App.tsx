import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  Heart,
  Instagram,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
  Zap
} from "lucide-react";
import Admin from "./Admin";
import { loadSiteContent, type LoadedContent } from "./lib/content";
import type { BenefitItem, PlanTypeContent, SiteContent } from "./lib/contentTypes";
import { openWhatsApp, shortQuoteMessage } from "./lib/whatsapp";

const defaultInstagramUrl = "https://www.instagram.com/dani.planosdesaudevitoria?igsh=bDQ4bzc1czdld2wy";
const defaultHeroPhoto = "/images/foto-dani.jpg";
const defaultPlanImages: Record<string, string> = {
  "meridional-norte": "/images/planos/meridional-norte-es.jpg",
  "unimed-vitoria": "/images/planos/unimed-empresarial-es.jpg",
  "samp-empresarial": "/images/planos/samp-empresarial-es.jpg",
  estudantil: "/images/planos/plano-estudantil.jpg"
};
const icons = {
  stethoscope: Stethoscope,
  users: Users,
  building: Building2,
  shield: ShieldCheck,
  search: Search,
  heart: Heart,
  zap: Zap,
  message: MessageCircle,
  check: CheckCircle2
};

type FormState = {
  nome: string;
  whatsapp: string;
  cidade: string;
  tipo: string;
  vidas: string;
  email: string;
};

const emptyForm: FormState = {
  nome: "",
  whatsapp: "",
  cidade: "",
  tipo: "",
  vidas: "",
  email: ""
};

function App() {
  if (window.location.pathname === "/admin") {
    return <Admin />;
  }

  return <Landing />;
}

function Landing() {
  const [loaded, setLoaded] = useState<LoadedContent | null>(null);
  const [selectedType, setSelectedType] = useState<PlanTypeContent | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  useEffect(() => {
    loadSiteContent().then(setLoaded);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    document.title = loaded.content.settings?.seoTitle || loaded.content.brand;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && loaded.content.settings?.seoDescription) {
      meta.setAttribute("content", loaded.content.settings.seoDescription);
    }
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon && loaded.content.settings?.favicon) {
      favicon.setAttribute("href", loaded.content.settings.favicon);
    }
  }, [loaded]);

  if (!loaded) {
    return <div className="loading">Carregando...</div>;
  }

  const content = loaded.content;
  const visiblePlanTypes = sortActive(content.planTypes);
  const visibleFeaturedPlans = sortActive(content.featuredPlans).filter(isWithinCampaignDates);
  const visibleBenefits = sortActive(content.benefits);
  const visibleOperators = sortActive(content.operators);
  const visibleFaq = sortActive(content.faq);
  const visibleNav = sortActive(content.header.menuItems);

  const phone = content.contact.whatsappRaw;
  const instagramHandle = content.contact.instagramHandle || content.contact.instagram;
  const instagramUrl = content.contact.instagramUrl || defaultInstagramUrl;
  const heroPhoto = content.media?.heroPhoto || defaultHeroPhoto;
  const rootStyle = {
    "--blue": content.settings?.primaryColor || "#075cc4",
    "--green": content.settings?.secondaryColor || "#009b56",
    "--whatsapp": content.settings?.whatsappColor || "#009b56",
    "--footer": content.settings?.footerColor || "#05266a"
  } as React.CSSProperties;

  function handleNavClick() {
    setMobileOpen(false);
  }

  function submitQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = fillTemplate(content.quoteForm.whatsappMessageTemplate, {
      nome: form.nome,
      whatsapp: form.whatsapp,
      cidade: form.cidade,
      tipo: form.tipo,
      vidas: form.vidas,
      email: form.email || content.quoteForm.emptyEmailText
    });

    openWhatsApp(message, phone);
  }

  function handlePlanButton(plan: SiteContent["featuredPlans"][number]) {
    if (plan.buttonAction.startsWith("http")) {
      window.open(plan.buttonAction, "_blank", "noopener,noreferrer");
      return;
    }

    openWhatsApp(plan.whatsappMessage || shortQuoteMessage(plan.title), phone);
  }

  return (
    <div style={rootStyle}>
      <header className="site-header">
        <a className="brand" href="#inicio" onClick={handleNavClick} aria-label={content.header.ariaLabel}>
          <strong>{content.header.brandStrong}</strong>
          <span>{content.header.brandText}</span>
        </a>

        <nav className={mobileOpen ? "nav nav-open" : "nav"} aria-label="Menu principal">
          {visibleNav.map((item) => (
            <a key={item.id} href={item.href} onClick={handleNavClick}>
              {item.label}
            </a>
          ))}
        </nav>

        <button className="whatsapp-button header-cta" onClick={() => openWhatsApp(content.header.whatsappMessage, phone)}>
          <MessageCircle size={18} />
          {content.header.whatsappButtonText}
        </button>

        <button className="icon-button menu-button" onClick={() => setMobileOpen((open) => !open)} aria-label="Abrir menu">
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      <main>
        <section id="inicio" className="hero">
          <div className="hero-copy">
            <h1>{content.hero.title}</h1>
            <p>{content.hero.text}</p>
            <div className="hero-actions">
              <button className="whatsapp-button" onClick={() => openWhatsApp(content.hero.primaryButtonMessage, phone)}>
                <MessageCircle size={20} />
                {content.hero.primaryButtonText}
              </button>
              <a className="secondary-button" href={content.hero.secondaryButtonHref}>
                {content.hero.secondaryButtonText}
              </a>
            </div>
            <div className="trust-line" aria-label={content.hero.trustText}>
              <span className="avatars">{content.hero.trustAvatars}</span>
              <span className="stars">{content.hero.trustStars}</span>
              <small>{content.hero.trustText}</small>
            </div>
          </div>

          <div className="hero-visual" aria-label={content.hero.photoAlt}>
            <img className="hero-photo" src={heroPhoto} loading="eager" alt={content.hero.photoAlt} />
            <div className="hero-badge">
              <ShieldCheck size={34} />
              <span>{content.hero.badge}</span>
              <small>{content.hero.trustStars}</small>
            </div>
          </div>
        </section>

        <section className="operators" aria-label="Operadoras">
          {visibleOperators.map((operator) => (
            <span key={operator.id}>
              {operator.logo ? <img src={operator.logo} alt={operator.name} /> : operator.name}
            </span>
          ))}
        </section>

        <section id="planos" className="section">
          <div className="section-title">
            <h2>{content.planTypesSection.title}</h2>
          </div>
          <div className="plan-type-grid">
            {visiblePlanTypes.map((type) => {
              const Icon = icons[type.icon as keyof typeof icons] ?? Stethoscope;
              return (
                <article className="plan-type-card" key={type.id}>
                  <div className={`round-icon ${type.color}`}>
                    <Icon size={32} />
                  </div>
                  <h3>{type.name}</h3>
                  <p>{type.summary}</p>
                  <button className={`outline-button ${type.color}`} onClick={() => setSelectedType(type)}>
                    {type.buttonText}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        <section id="beneficios" className="section compact-section">
          <div className="section-title">
            <h2>{content.benefitsSection.title}</h2>
          </div>
          <div className="benefits">
            {visibleBenefits.map((benefit: BenefitItem) => {
              const Icon = icons[benefit.icon as keyof typeof icons] ?? CheckCircle2;
              return (
                <article className="benefit" key={benefit.id}>
                  <div className="benefit-icon">
                    <Icon size={30} />
                  </div>
                  <strong>{benefit.title}</strong>
                  <p>{benefit.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section">
          <div className="section-title">
            <h2>{content.featuredPlansSection.title}</h2>
          </div>
          <div className="featured-grid">
            {visibleFeaturedPlans.map((plan) => (
              <article className="featured-card featured-image-card" key={plan.id}>
                <img className="featured-plan-image" src={plan.image || defaultPlanImages[plan.id]} alt={plan.altText || plan.title} loading="lazy" />
                <button className="whatsapp-button card-button" onClick={() => handlePlanButton(plan)}>
                  <MessageCircle size={18} />
                  {plan.buttonText}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="contato" className="quote-contact">
          <form className="quote-form" onSubmit={submitQuote}>
            <h2>{content.quoteForm.title}</h2>
            <div className="form-grid">
              <input required placeholder={content.quoteForm.namePlaceholder} value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              <input required placeholder={content.quoteForm.whatsappPlaceholder} value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
              <input required placeholder={content.quoteForm.cityPlaceholder} value={form.cidade} onChange={(e) => setForm({ ...form, cidade: e.target.value })} />
              <select required value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                <option value="">{content.quoteForm.planTypePlaceholder}</option>
                {getPlanTypeOptions(content, visiblePlanTypes).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <select required value={form.vidas} onChange={(e) => setForm({ ...form, vidas: e.target.value })}>
                <option value="">{content.quoteForm.livesPlaceholder}</option>
                {content.quoteForm.lifeOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <input type="email" placeholder={content.quoteForm.emailPlaceholder} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <button className="whatsapp-button submit-button" type="submit">
              <MessageCircle size={20} />
              {content.quoteForm.buttonText}
            </button>
            <small className="privacy-note">{content.quoteForm.privacyText}</small>
          </form>

          <aside className="contact-card">
            <h2>{content.contactCard.title}</h2>
            <dl>
              <div>
                <MessageCircle size={24} />
                <dt>{content.contactCard.whatsappLabel}</dt>
                <dd>{content.contact.whatsapp}</dd>
              </div>
              <div>
                <Instagram size={24} />
                <dt>{content.contactCard.instagramLabel}</dt>
                <dd>
                  <a className="contact-link" href={instagramUrl} target="_blank" rel="noopener noreferrer">
                    {instagramHandle}
                  </a>
                </dd>
              </div>
              <div>
                <ShieldCheck size={24} />
                <dt>{content.contactCard.coverageLabel}</dt>
                <dd>{content.contact.coverage}</dd>
              </div>
              <div>
                <CheckCircle2 size={24} />
                <dt>{content.contactCard.hoursLabel}</dt>
                <dd>{content.contact.hours}</dd>
              </div>
            </dl>
          </aside>
        </section>

        <section id="duvidas" className="section faq-section">
          <div className="section-title">
            <h2>{content.faqSection.title}</h2>
          </div>
          <div className="faq-grid">
            {visibleFaq.map((item) => (
              <details key={item.id}>
                <summary>
                  {item.question}
                  <ChevronDown size={20} />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-cta">
          <div>
            <h2>{content.finalCta.title}</h2>
            <p>{content.finalCta.text}</p>
          </div>
          <button className="whatsapp-button" onClick={() => openWhatsApp(content.finalCta.whatsappMessage, phone)}>
            <MessageCircle size={22} />
            {content.finalCta.buttonText}
          </button>
        </div>
        <div className="footer-bottom">
          <div>
            <strong>{content.footer.brand}</strong>
            <p>{content.footer.description}</p>
          </div>
          <div>
            <p>{content.footer.whatsapp}</p>
            <p>{content.footer.instagram}</p>
          </div>
          <div>
            <p>{content.footer.legalText || content.legal}</p>
            <p>{content.footer.copyright}</p>
          </div>
        </div>
      </footer>

      {selectedType && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal">
            <button className="icon-button modal-close" onClick={() => setSelectedType(null)} aria-label="Fechar">
              <X size={24} />
            </button>
            <h2 id="modal-title">{selectedType.modalTitle}</h2>
            <p>{selectedType.details}</p>
            <button className="whatsapp-button" onClick={() => openWhatsApp(selectedType.whatsappMessage, phone)}>
              <MessageCircle size={20} />
              {selectedType.whatsappButtonText}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function sortActive<T extends { active?: boolean; order?: number }>(items: T[]) {
  return [...items].filter((item) => item.active !== false).sort((first, second) => (first.order ?? 999) - (second.order ?? 999));
}

function fillTemplate(template: string, values: Record<string, string>) {
  return Object.entries(values).reduce((message, [key, value]) => message.split(`{${key}}`).join(value), template);
}

function getPlanTypeOptions(content: SiteContent, planTypes: PlanTypeContent[]) {
  return content.quoteForm.planTypeOptions?.length ? content.quoteForm.planTypeOptions : planTypes.map((type) => type.name);
}

function isWithinCampaignDates(plan: SiteContent["featuredPlans"][number]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (plan.startDate) {
    const start = new Date(`${plan.startDate}T00:00:00`);
    if (start > today) return false;
  }

  if (plan.endDate) {
    const end = new Date(`${plan.endDate}T23:59:59`);
    if (end < today) return false;
  }

  return true;
}

export default App;
