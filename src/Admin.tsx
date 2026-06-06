import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Database, Eye, ImageUp, LogOut, Save } from "lucide-react";
import {
  getLocalContent,
  isSupabaseConfigured,
  loadSiteContent,
  saveSiteContent,
  type ContentSource
} from "./lib/content";
import { supabase } from "./lib/supabase";
import type { BenefitItem, FaqItem, FeaturedPlan, MenuItem, OperatorItem, PlanTypeContent, SiteContent } from "./lib/contentTypes";

type TabId =
  | "hero"
  | "header"
  | "operators"
  | "planTypes"
  | "benefits"
  | "featured"
  | "form"
  | "contact"
  | "faq"
  | "footer"
  | "appearance";

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "hero", label: "Perfil e Hero" },
  { id: "header", label: "Menu e Cabeçalho" },
  { id: "operators", label: "Operadoras" },
  { id: "planTypes", label: "Tipos de planos" },
  { id: "benefits", label: "Benefícios" },
  { id: "featured", label: "Planos em destaque" },
  { id: "form", label: "Formulário de cotação" },
  { id: "contact", label: "Contato e redes sociais" },
  { id: "faq", label: "Dúvidas frequentes" },
  { id: "footer", label: "Rodapé e avisos legais" },
  { id: "appearance", label: "Aparência básica" }
];

function Admin() {
  const [content, setContent] = useState<SiteContent>(getLocalContent());
  const [source, setSource] = useState<ContentSource>("fallback-local");
  const [activeTab, setActiveTab] = useState<TabId>("hero");
  const [status, setStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setIsAuthenticated(Boolean(data.session));
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session));
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured && !isAuthenticated) return;

    loadSiteContent().then((loaded) => {
      setContent(loaded.content);
      setSource(loaded.source);
    });
  }, [isAuthenticated]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");

    if (!supabase) {
      setLoginError("Configure o Supabase para acessar o administrador.");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword
    });

    if (error) {
      setLoginError("E-mail ou senha inválidos.");
    }
  }

  async function handleLogout() {
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setStatus("");

    try {
      const savedSource = await saveSiteContent(content);
      setSource(savedSource);
      setStatus(
        savedSource === "supabase"
          ? "Conteúdo salvo no Supabase. As alterações ficam disponíveis para todos os visitantes."
          : "Para salvar alterações e trocar imagens, configure o Supabase."
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível salvar o conteúdo.");
    } finally {
      setIsSaving(false);
    }
  }

  async function uploadAsset(file: File, folder: string) {
    if (!supabase || !isSupabaseConfigured) {
      throw new Error("Para salvar alterações e trocar imagens, configure o Supabase.");
    }

    const safeName = file.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9.-]/g, "-")
      .toLowerCase();
    const path = `${folder}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from("site-assets").upload(path, file, {
      cacheControl: "3600",
      upsert: false
    });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleImageChange(file: File | null, folder: string, fieldId: string, onUploaded: (url: string) => void) {
    if (!file) return;
    setStatus("");
    setUploadingField(fieldId);

    try {
      const publicUrl = await uploadAsset(file, folder);
      onUploaded(publicUrl);
      setStatus("Imagem enviada para o Supabase Storage. Clique em Salvar conteúdo para publicar a troca.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível enviar a imagem.");
    } finally {
      setUploadingField("");
    }
  }

  function patch<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setContent({ ...content, [key]: value });
  }

  function updateArray<T>(items: T[], index: number, item: T) {
    return items.map((current, itemIndex) => (itemIndex === index ? item : current));
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="admin-page">
        <section className="admin-login-card">
          <AlertCircle size={30} />
          <h1>Administrador bloqueado</h1>
          <p>Para salvar alterações e trocar imagens, configure o Supabase.</p>
          <p>Depois de configurar VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY, o login real por e-mail e senha será ativado.</p>
          <a className="secondary-button" href="/">
            Voltar para a landing
          </a>
        </section>
      </main>
    );
  }

  if (authLoading) {
    return <div className="loading">Carregando acesso...</div>;
  }

  if (!isAuthenticated) {
    return (
      <main className="admin-page">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <Database size={30} />
          <h1>Entrar no admin</h1>
          <p>Acesso protegido por Supabase Auth.</p>
          <label className="admin-field">
            <span>E-mail</span>
            <input type="email" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} required />
          </label>
          <label className="admin-field">
            <span>Senha</span>
            <input type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} required />
          </label>
          {loginError && <div className="admin-error">{loginError}</div>}
          <button className="whatsapp-button" type="submit">
            Entrar
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <a href="/" className="admin-back">
            {content.brand}
          </a>
          <h1>Mini administrador</h1>
          <p>Edite textos, contatos, imagens, banners e mensagens da landing pública.</p>
        </div>
        <a className="secondary-button admin-view" href="/" target="_blank" rel="noopener noreferrer">
          <Eye size={18} />
          Visualizar site
        </a>
        <button className="whatsapp-button admin-save" onClick={handleSave} disabled={isSaving}>
          <Save size={18} />
          {isSaving ? "Salvando..." : "Salvar conteúdo"}
        </button>
        <button className="secondary-button admin-logout" onClick={handleLogout}>
          <LogOut size={18} />
          Sair
        </button>
      </header>

      <section className="admin-notice success">
        <Database size={22} />
        <div>
          <strong>Supabase configurado</strong>
          <p>O admin salva na tabela site_content e envia imagens para o bucket site-assets.</p>
          <small>Fonte atual: {sourceLabel[source]}</small>
        </div>
      </section>

      {status && (
        <div className="admin-status">
          <CheckCircle2 size={18} />
          {status}
        </div>
      )}

      <nav className="admin-tabs" aria-label="Áreas editáveis">
        {tabs.map((tab) => (
          <button key={tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "hero" && (
        <section className="admin-section">
          <h2>Perfil e Hero</h2>
          <ImageField
            label="Foto da Dani no hero"
            value={content.media.heroPhoto}
            uploading={uploadingField === "hero-photo"}
            onTextChange={(value) => patch("media", { ...content.media, heroPhoto: value })}
            onFileChange={(file) => handleImageChange(file, "hero", "hero-photo", (url) => patch("media", { ...content.media, heroPhoto: url }))}
          />
          <div className="admin-grid two">
            <Field label="Título principal" value={content.hero.title} onChange={(value) => patch("hero", { ...content.hero, title: value })} />
            <Field label="Selo circular" value={content.hero.badge} onChange={(value) => patch("hero", { ...content.hero, badge: value })} />
            <Field label="Texto principal" value={content.hero.text} multiline onChange={(value) => patch("hero", { ...content.hero, text: value })} />
            <Field label="Texto alternativo da foto" value={content.hero.photoAlt} onChange={(value) => patch("hero", { ...content.hero, photoAlt: value })} />
            <Field label="Texto do botão principal" value={content.hero.primaryButtonText} onChange={(value) => patch("hero", { ...content.hero, primaryButtonText: value })} />
            <Field label="Mensagem do botão principal" value={content.hero.primaryButtonMessage} multiline onChange={(value) => patch("hero", { ...content.hero, primaryButtonMessage: value })} />
            <Field label="Texto do botão secundário" value={content.hero.secondaryButtonText} onChange={(value) => patch("hero", { ...content.hero, secondaryButtonText: value })} />
            <Field label="Destino do botão secundário" value={content.hero.secondaryButtonHref} onChange={(value) => patch("hero", { ...content.hero, secondaryButtonHref: value })} />
            <Field label="Avatares da linha de confiança" value={content.hero.trustAvatars} onChange={(value) => patch("hero", { ...content.hero, trustAvatars: value })} />
            <Field label="Estrelas da linha de confiança" value={content.hero.trustStars} onChange={(value) => patch("hero", { ...content.hero, trustStars: value })} />
            <Field label="Texto da linha de confiança" value={content.hero.trustText} onChange={(value) => patch("hero", { ...content.hero, trustText: value })} />
          </div>
        </section>
      )}

      {activeTab === "header" && (
        <section className="admin-section">
          <h2>Menu e Cabeçalho</h2>
          <div className="admin-grid two">
            <Field label="Nome forte da marca" value={content.header.brandStrong} onChange={(value) => patch("header", { ...content.header, brandStrong: value })} />
            <Field label="Complemento da marca" value={content.header.brandText} onChange={(value) => patch("header", { ...content.header, brandText: value })} />
            <Field label="Texto do botão WhatsApp" value={content.header.whatsappButtonText} onChange={(value) => patch("header", { ...content.header, whatsappButtonText: value })} />
            <Field label="Mensagem do botão WhatsApp" value={content.header.whatsappMessage} multiline onChange={(value) => patch("header", { ...content.header, whatsappMessage: value })} />
          </div>
          <EditableList
            items={content.header.menuItems}
            title="Itens do menu"
            render={(item, index) => (
              <MenuItemEditor
                item={item}
                onChange={(next) => patch("header", { ...content.header, menuItems: updateArray(content.header.menuItems, index, next) })}
              />
            )}
          />
        </section>
      )}

      {activeTab === "operators" && (
        <section className="admin-section">
          <h2>Operadoras</h2>
          <EditableList
            items={content.operators}
            title="Operadoras exibidas"
            render={(operator, index) => (
              <OperatorEditor
                operator={operator}
                uploading={uploadingField === `operator-${operator.id}`}
                onUpload={(file) => handleImageChange(file, "operators", `operator-${operator.id}`, (url) => patch("operators", updateArray(content.operators, index, { ...operator, logo: url })))}
                onChange={(next) => patch("operators", updateArray(content.operators, index, next))}
              />
            )}
          />
        </section>
      )}

      {activeTab === "planTypes" && (
        <section className="admin-section">
          <h2>Tipos de planos</h2>
          <Field label="Título da seção" value={content.planTypesSection.title} onChange={(value) => patch("planTypesSection", { title: value })} />
          <EditableList
            items={content.planTypes}
            title="Cards de tipos de plano"
            render={(planType, index) => (
              <PlanTypeEditor item={planType} onChange={(next) => patch("planTypes", updateArray(content.planTypes, index, next))} />
            )}
          />
        </section>
      )}

      {activeTab === "benefits" && (
        <section className="admin-section">
          <h2>Benefícios</h2>
          <Field label="Título da seção" value={content.benefitsSection.title} onChange={(value) => patch("benefitsSection", { title: value })} />
          <EditableList
            items={content.benefits}
            title="Benefícios exibidos"
            render={(benefit, index) => (
              <BenefitEditor item={benefit} onChange={(next) => patch("benefits", updateArray(content.benefits, index, next))} />
            )}
          />
        </section>
      )}

      {activeTab === "featured" && (
        <section className="admin-section">
          <h2>Planos em destaque</h2>
          <Field label="Título da seção" value={content.featuredPlansSection.title} onChange={(value) => patch("featuredPlansSection", { title: value })} />
          <EditableList
            items={content.featuredPlans}
            title="Banners mensais dos planos"
            render={(plan, index) => (
              <FeaturedPlanEditor
                plan={plan}
                uploading={uploadingField === `featured-${plan.id}`}
                onUpload={(file) => handleImageChange(file, "plans", `featured-${plan.id}`, (url) => patch("featuredPlans", updateArray(content.featuredPlans, index, { ...plan, image: url })))}
                onChange={(next) => patch("featuredPlans", updateArray(content.featuredPlans, index, next))}
              />
            )}
          />
        </section>
      )}

      {activeTab === "form" && (
        <section className="admin-section">
          <h2>Formulário de cotação</h2>
          <div className="admin-grid two">
            <Field label="Título" value={content.quoteForm.title} onChange={(value) => patch("quoteForm", { ...content.quoteForm, title: value })} />
            <Field label="Placeholder nome" value={content.quoteForm.namePlaceholder} onChange={(value) => patch("quoteForm", { ...content.quoteForm, namePlaceholder: value })} />
            <Field label="Placeholder WhatsApp" value={content.quoteForm.whatsappPlaceholder} onChange={(value) => patch("quoteForm", { ...content.quoteForm, whatsappPlaceholder: value })} />
            <Field label="Placeholder cidade" value={content.quoteForm.cityPlaceholder} onChange={(value) => patch("quoteForm", { ...content.quoteForm, cityPlaceholder: value })} />
            <Field label="Placeholder tipo de plano" value={content.quoteForm.planTypePlaceholder} onChange={(value) => patch("quoteForm", { ...content.quoteForm, planTypePlaceholder: value })} />
            <Field label="Opções de tipo de plano" value={content.quoteForm.planTypeOptions.join("\n")} multiline onChange={(value) => patch("quoteForm", { ...content.quoteForm, planTypeOptions: linesFromText(value) })} />
            <Field label="Placeholder quantidade de vidas" value={content.quoteForm.livesPlaceholder} onChange={(value) => patch("quoteForm", { ...content.quoteForm, livesPlaceholder: value })} />
            <Field label="Opções de vidas" value={content.quoteForm.lifeOptions.join("\n")} multiline onChange={(value) => patch("quoteForm", { ...content.quoteForm, lifeOptions: linesFromText(value) })} />
            <Field label="Placeholder e-mail" value={content.quoteForm.emailPlaceholder} onChange={(value) => patch("quoteForm", { ...content.quoteForm, emailPlaceholder: value })} />
            <Field label="Texto quando e-mail não for informado" value={content.quoteForm.emptyEmailText} onChange={(value) => patch("quoteForm", { ...content.quoteForm, emptyEmailText: value })} />
            <Field label="Texto do botão" value={content.quoteForm.buttonText} onChange={(value) => patch("quoteForm", { ...content.quoteForm, buttonText: value })} />
            <Field label="Aviso de privacidade" value={content.quoteForm.privacyText} onChange={(value) => patch("quoteForm", { ...content.quoteForm, privacyText: value })} />
          </div>
          <Field label="Modelo da mensagem enviada ao WhatsApp" value={content.quoteForm.whatsappMessageTemplate} multiline onChange={(value) => patch("quoteForm", { ...content.quoteForm, whatsappMessageTemplate: value })} />
        </section>
      )}

      {activeTab === "contact" && (
        <section className="admin-section">
          <h2>Contato e redes sociais</h2>
          <div className="admin-grid two">
            <Field label="Título do card" value={content.contactCard.title} onChange={(value) => patch("contactCard", { ...content.contactCard, title: value })} />
            <Field label="Rótulo WhatsApp" value={content.contactCard.whatsappLabel} onChange={(value) => patch("contactCard", { ...content.contactCard, whatsappLabel: value })} />
            <Field label="WhatsApp exibido" value={content.contact.whatsapp} onChange={(value) => patch("contact", { ...content.contact, whatsapp: value })} />
            <Field label="WhatsApp sem máscara" value={content.contact.whatsappRaw} onChange={(value) => patch("contact", { ...content.contact, whatsappRaw: value })} />
            <Field label="Rótulo Instagram" value={content.contactCard.instagramLabel} onChange={(value) => patch("contactCard", { ...content.contactCard, instagramLabel: value })} />
            <Field label="Instagram exibido" value={content.contact.instagramHandle} onChange={(value) => patch("contact", { ...content.contact, instagram: value, instagramHandle: value })} />
            <Field label="Link do Instagram" value={content.contact.instagramUrl} onChange={(value) => patch("contact", { ...content.contact, instagramUrl: value })} />
            <Field label="Rótulo atendimento" value={content.contactCard.coverageLabel} onChange={(value) => patch("contactCard", { ...content.contactCard, coverageLabel: value })} />
            <Field label="Cidade/região de atendimento" value={content.contact.coverage} onChange={(value) => patch("contact", { ...content.contact, coverage: value })} />
            <Field label="Rótulo horário" value={content.contactCard.hoursLabel} onChange={(value) => patch("contactCard", { ...content.contactCard, hoursLabel: value })} />
            <Field label="Horário" value={content.contact.hours} onChange={(value) => patch("contact", { ...content.contact, hours: value })} />
          </div>
        </section>
      )}

      {activeTab === "faq" && (
        <section className="admin-section">
          <h2>Dúvidas frequentes</h2>
          <Field label="Título da seção" value={content.faqSection.title} onChange={(value) => patch("faqSection", { title: value })} />
          <EditableList
            items={content.faq}
            title="Perguntas"
            render={(faq, index) => <FaqEditor item={faq} onChange={(next) => patch("faq", updateArray(content.faq, index, next))} />}
          />
        </section>
      )}

      {activeTab === "footer" && (
        <section className="admin-section">
          <h2>Rodapé e avisos legais</h2>
          <div className="admin-grid two">
            <Field label="Título do CTA final" value={content.finalCta.title} onChange={(value) => patch("finalCta", { ...content.finalCta, title: value })} />
            <Field label="Texto do CTA final" value={content.finalCta.text} onChange={(value) => patch("finalCta", { ...content.finalCta, text: value })} />
            <Field label="Botão do CTA final" value={content.finalCta.buttonText} onChange={(value) => patch("finalCta", { ...content.finalCta, buttonText: value })} />
            <Field label="Mensagem WhatsApp do CTA final" value={content.finalCta.whatsappMessage} multiline onChange={(value) => patch("finalCta", { ...content.finalCta, whatsappMessage: value })} />
            <Field label="Marca no rodapé" value={content.footer.brand} onChange={(value) => patch("footer", { ...content.footer, brand: value })} />
            <Field label="Descrição no rodapé" value={content.footer.description} multiline onChange={(value) => patch("footer", { ...content.footer, description: value })} />
            <Field label="WhatsApp no rodapé" value={content.footer.whatsapp} onChange={(value) => patch("footer", { ...content.footer, whatsapp: value })} />
            <Field label="Instagram no rodapé" value={content.footer.instagram} onChange={(value) => patch("footer", { ...content.footer, instagram: value })} />
            <Field label="Direitos autorais" value={content.footer.copyright} onChange={(value) => patch("footer", { ...content.footer, copyright: value })} />
          </div>
          <Field label="Aviso legal" value={content.footer.legalText} multiline onChange={(value) => patch("footer", { ...content.footer, legalText: value })} />
        </section>
      )}

      {activeTab === "appearance" && (
        <section className="admin-section">
          <h2>Aparência básica</h2>
          <ImageField
            label="Favicon"
            value={content.settings.favicon}
            uploading={uploadingField === "favicon"}
            onTextChange={(value) => patch("settings", { ...content.settings, favicon: value })}
            onFileChange={(file) => handleImageChange(file, "favicon", "favicon", (url) => patch("settings", { ...content.settings, favicon: url }))}
          />
          <div className="admin-grid two">
            <Field label="Nome geral do site" value={content.brand} onChange={(value) => patch("brand", value)} />
            <Field label="Título SEO" value={content.settings.seoTitle} onChange={(value) => patch("settings", { ...content.settings, seoTitle: value })} />
            <Field label="Descrição SEO" value={content.settings.seoDescription} multiline onChange={(value) => patch("settings", { ...content.settings, seoDescription: value })} />
            <Field label="Cor principal" value={content.settings.primaryColor} onChange={(value) => patch("settings", { ...content.settings, primaryColor: value })} />
            <Field label="Cor secundária" value={content.settings.secondaryColor} onChange={(value) => patch("settings", { ...content.settings, secondaryColor: value })} />
            <Field label="Cor do WhatsApp" value={content.settings.whatsappColor} onChange={(value) => patch("settings", { ...content.settings, whatsappColor: value })} />
            <Field label="Cor do rodapé" value={content.settings.footerColor} onChange={(value) => patch("settings", { ...content.settings, footerColor: value })} />
          </div>
        </section>
      )}
    </main>
  );
}

function EditableList<T>({ title, items, render }: { title: string; items: T[]; render: (item: T, index: number) => React.ReactNode }) {
  return (
    <div className="admin-list-block">
      <h3>{title}</h3>
      <div className="admin-list">{items.map((item, index) => render(item, index))}</div>
    </div>
  );
}

function MenuItemEditor({ item, onChange }: { item: MenuItem; onChange: (item: MenuItem) => void }) {
  return (
    <article className="admin-card">
      <div className="admin-grid two">
        <Field label="Texto" value={item.label} onChange={(value) => onChange({ ...item, label: value })} />
        <Field label="Destino" value={item.href} onChange={(value) => onChange({ ...item, href: value })} />
        <NumberField label="Ordem" value={item.order} onChange={(value) => onChange({ ...item, order: value })} />
        <ToggleField label="Ativo" value={item.active} onChange={(value) => onChange({ ...item, active: value })} />
      </div>
    </article>
  );
}

function OperatorEditor({ operator, uploading, onUpload, onChange }: { operator: OperatorItem; uploading: boolean; onUpload: (file: File | null) => void; onChange: (item: OperatorItem) => void }) {
  return (
    <article className="admin-card">
      <ImageField label={`Logo de ${operator.name}`} value={operator.logo} uploading={uploading} onTextChange={(value) => onChange({ ...operator, logo: value })} onFileChange={onUpload} />
      <div className="admin-grid two">
        <Field label="Nome" value={operator.name} onChange={(value) => onChange({ ...operator, name: value })} />
        <NumberField label="Ordem" value={operator.order} onChange={(value) => onChange({ ...operator, order: value })} />
        <ToggleField label="Ativo" value={operator.active} onChange={(value) => onChange({ ...operator, active: value })} />
      </div>
    </article>
  );
}

function PlanTypeEditor({ item, onChange }: { item: PlanTypeContent; onChange: (item: PlanTypeContent) => void }) {
  return (
    <article className="admin-card">
      <h3>{item.name}</h3>
      <div className="admin-grid two">
        <Field label="Título" value={item.name} onChange={(value) => onChange({ ...item, name: value })} />
        <Field label="Descrição curta" value={item.summary} multiline onChange={(value) => onChange({ ...item, summary: value })} />
        <Field label="Descrição detalhada" value={item.details} multiline onChange={(value) => onChange({ ...item, details: value })} />
        <Field label="Ícone" value={item.icon} onChange={(value) => onChange({ ...item, icon: value })} />
        <Field label="Cor" value={item.color} onChange={(value) => onChange({ ...item, color: value })} />
        <NumberField label="Ordem" value={item.order} onChange={(value) => onChange({ ...item, order: value })} />
        <ToggleField label="Ativo" value={item.active} onChange={(value) => onChange({ ...item, active: value })} />
        <Field label="Texto do botão" value={item.buttonText} onChange={(value) => onChange({ ...item, buttonText: value })} />
        <Field label="Título da janela" value={item.modalTitle} onChange={(value) => onChange({ ...item, modalTitle: value })} />
        <Field label="Texto do botão WhatsApp" value={item.whatsappButtonText} onChange={(value) => onChange({ ...item, whatsappButtonText: value })} />
      </div>
      <Field label="Mensagem WhatsApp" value={item.whatsappMessage} multiline onChange={(value) => onChange({ ...item, whatsappMessage: value })} />
    </article>
  );
}

function BenefitEditor({ item, onChange }: { item: BenefitItem; onChange: (item: BenefitItem) => void }) {
  return (
    <article className="admin-card">
      <div className="admin-grid two">
        <Field label="Título" value={item.title} onChange={(value) => onChange({ ...item, title: value })} />
        <Field label="Descrição" value={item.description} multiline onChange={(value) => onChange({ ...item, description: value })} />
        <Field label="Ícone" value={item.icon} onChange={(value) => onChange({ ...item, icon: value })} />
        <NumberField label="Ordem" value={item.order} onChange={(value) => onChange({ ...item, order: value })} />
        <ToggleField label="Ativo" value={item.active} onChange={(value) => onChange({ ...item, active: value })} />
      </div>
    </article>
  );
}

function FeaturedPlanEditor({ plan, uploading, onUpload, onChange }: { plan: FeaturedPlan; uploading: boolean; onUpload: (file: File | null) => void; onChange: (plan: FeaturedPlan) => void }) {
  return (
    <article className="admin-card">
      <h3>{plan.operator || plan.title}</h3>
      <ImageField label="Imagem/banner do post" value={plan.image} uploading={uploading} onTextChange={(value) => onChange({ ...plan, image: value })} onFileChange={onUpload} />
      <div className="admin-grid two">
        <Field label="Texto alternativo da imagem" value={plan.altText} onChange={(value) => onChange({ ...plan, altText: value })} />
        <NumberField label="Ordem" value={plan.order} onChange={(value) => onChange({ ...plan, order: value })} />
        <ToggleField label="Ativo" value={plan.active} onChange={(value) => onChange({ ...plan, active: value })} />
        <Field label="Título interno" value={plan.title} onChange={(value) => onChange({ ...plan, title: value })} />
        <Field label="Subtítulo interno" value={plan.subtitle} onChange={(value) => onChange({ ...plan, subtitle: value })} />
        <Field label="Operadora" value={plan.operator} onChange={(value) => onChange({ ...plan, operator: value })} />
        <Field label="Nome do plano" value={plan.plan} onChange={(value) => onChange({ ...plan, plan: value })} />
        <Field label="Preço principal" value={plan.price} onChange={(value) => onChange({ ...plan, price: value })} />
        <Field label="Faixa etária" value={plan.ageRange} onChange={(value) => onChange({ ...plan, ageRange: value })} />
        <Field label="Quantidade mínima de vidas" value={plan.minimumLives} onChange={(value) => onChange({ ...plan, minimumLives: value })} />
        <Field label="Texto do botão" value={plan.buttonText} onChange={(value) => onChange({ ...plan, buttonText: value })} />
        <Field label="Ação/link do botão" value={plan.buttonAction} onChange={(value) => onChange({ ...plan, buttonAction: value })} />
        <Field label="Data de início" value={plan.startDate} onChange={(value) => onChange({ ...plan, startDate: value })} />
        <Field label="Data de fim" value={plan.endDate} onChange={(value) => onChange({ ...plan, endDate: value })} />
      </div>
      <Field label="Benefícios internos" value={plan.benefits.join("\n")} multiline onChange={(value) => onChange({ ...plan, benefits: linesFromText(value) })} />
      <Field label="Hospitais internos" value={plan.hospitals.join("\n")} multiline onChange={(value) => onChange({ ...plan, hospitals: linesFromText(value) })} />
      <Field label="Mensagem WhatsApp do plano" value={plan.whatsappMessage} multiline onChange={(value) => onChange({ ...plan, whatsappMessage: value })} />
      <Field label="Observação interna da campanha" value={plan.campaignNote} multiline onChange={(value) => onChange({ ...plan, campaignNote: value })} />
    </article>
  );
}

function FaqEditor({ item, onChange }: { item: FaqItem; onChange: (item: FaqItem) => void }) {
  return (
    <article className="admin-card">
      <div className="admin-grid two">
        <Field label="Pergunta" value={item.question} onChange={(value) => onChange({ ...item, question: value })} />
        <NumberField label="Ordem" value={item.order} onChange={(value) => onChange({ ...item, order: value })} />
        <ToggleField label="Ativo" value={item.active} onChange={(value) => onChange({ ...item, active: value })} />
      </div>
      <Field label="Resposta" value={item.answer} multiline onChange={(value) => onChange({ ...item, answer: value })} />
    </article>
  );
}

function ImageField({
  label,
  value,
  uploading,
  onTextChange,
  onFileChange
}: {
  label: string;
  value: string;
  uploading: boolean;
  onTextChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
}) {
  return (
    <div className="admin-image-field">
      <div>
        <span>{label}</span>
        {value ? <img src={value} alt={label} /> : <div className="admin-image-empty">Sem imagem</div>}
      </div>
      <div className="admin-image-controls">
        <Field label="URL da imagem" value={value} onChange={onTextChange} />
        <label className="secondary-button upload-button">
          <ImageUp size={18} />
          {uploading ? "Enviando..." : "Trocar imagem"}
          <input type="file" accept="image/*" disabled={uploading} onChange={(event) => onFileChange(event.target.files?.[0] ?? null)} />
        </label>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {multiline ? <textarea value={value} onChange={(event) => onChange(event.target.value)} /> : <input value={value} onChange={(event) => onChange(event.target.value)} />}
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <Field label={label} value={String(value ?? 0)} onChange={(next) => onChange(Number(next) || 0)} />;
}

function ToggleField({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="admin-toggle">
      <span>{label}</span>
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function linesFromText(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

const sourceLabel: Record<ContentSource, string> = {
  supabase: "Supabase",
  "external-json": "JSON externo",
  "demo-local": "demonstração local",
  "fallback-local": "siteContent.json local"
};

export default Admin;
