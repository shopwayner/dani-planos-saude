import localContent from "../content/siteContent.json";
import { isSupabaseConfigured, supabase } from "./supabase";
import type { SiteContent } from "./contentTypes";

const CONTENT_ROW_ID = "main";
const DEMO_STORAGE_KEY = "dani-planos-demo-content";

export type ContentSource = "supabase" | "external-json" | "demo-local" | "fallback-local";

export type LoadedContent = {
  content: SiteContent;
  source: ContentSource;
};

export function getLocalContent(): SiteContent {
  return localContent as SiteContent;
}

function mergeContent(content: Partial<SiteContent>): SiteContent {
  const defaults = getLocalContent();
  const merged = {
    ...defaults,
    ...content,
    settings: { ...defaults.settings, ...content.settings },
    header: { ...defaults.header, ...content.header },
    contact: { ...defaults.contact, ...content.contact },
    hero: { ...defaults.hero, ...content.hero },
    media: { ...defaults.media, ...content.media },
    planTypesSection: { ...defaults.planTypesSection, ...content.planTypesSection },
    benefitsSection: { ...defaults.benefitsSection, ...content.benefitsSection },
    featuredPlansSection: { ...defaults.featuredPlansSection, ...content.featuredPlansSection },
    quoteForm: { ...defaults.quoteForm, ...content.quoteForm },
    contactCard: { ...defaults.contactCard, ...content.contactCard },
    faqSection: { ...defaults.faqSection, ...content.faqSection },
    finalCta: { ...defaults.finalCta, ...content.finalCta },
    footer: { ...defaults.footer, ...content.footer }
  } as SiteContent;

  merged.operators = normalizeOperators(content.operators, defaults.operators);
  merged.benefits = normalizeBenefits(content.benefits, defaults.benefits);
  merged.planTypes = (content.planTypes || defaults.planTypes).map((item, index) => ({
    ...defaults.planTypes[index],
    ...item,
    order: item.order ?? index + 1,
    active: item.active ?? true
  }));
  merged.featuredPlans = (content.featuredPlans || defaults.featuredPlans).map((item, index) => ({
    ...defaults.featuredPlans[index],
    ...item,
    order: item.order ?? index + 1,
    active: item.active ?? true
  }));
  merged.faq = (content.faq || defaults.faq).map((item, index) => ({
    ...defaults.faq[index],
    ...item,
    id: item.id || defaults.faq[index]?.id || `faq-${index + 1}`,
    order: item.order ?? index + 1,
    active: item.active ?? true
  }));

  return merged;
}

function normalizeOperators(operators: unknown, fallback: SiteContent["operators"]) {
  if (!Array.isArray(operators)) return fallback;
  return operators.map((operator, index) =>
    typeof operator === "string"
      ? { id: `operator-${index + 1}`, name: operator, logo: "", order: index + 1, active: true }
      : { ...fallback[index], ...operator, order: operator.order ?? index + 1, active: operator.active ?? true }
  );
}

function normalizeBenefits(benefits: unknown, fallback: SiteContent["benefits"]) {
  if (!Array.isArray(benefits)) return fallback;
  return benefits.map((benefit, index) =>
    typeof benefit === "string"
      ? {
          id: `benefit-${index + 1}`,
          title: benefit,
          description: fallback[index]?.description || "",
          icon: fallback[index]?.icon || "check",
          order: index + 1,
          active: true
        }
      : { ...fallback[index], ...benefit, order: benefit.order ?? index + 1, active: benefit.active ?? true }
  );
}

export function getDemoContent(): SiteContent | null {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SiteContent) : null;
  } catch {
    return null;
  }
}

export function saveDemoContent(content: SiteContent) {
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(content));
}

export async function loadSiteContent(): Promise<LoadedContent> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from("site_content").select("content").eq("id", CONTENT_ROW_ID).maybeSingle();
      if (!error && data?.content) {
        return { content: mergeContent(data.content as Partial<SiteContent>), source: "supabase" };
      }
    } catch {
      // Falls through to the next available source.
    }
  }

  const externalUrl = import.meta.env.VITE_CONTENT_JSON_URL as string | undefined;
  if (externalUrl) {
    try {
      const response = await fetch(externalUrl, { cache: "no-store" });
      if (response.ok) {
        return { content: mergeContent((await response.json()) as Partial<SiteContent>), source: "external-json" };
      }
    } catch {
      // Falls through to local content.
    }
  }

  const demoContent = typeof window !== "undefined" ? getDemoContent() : null;
  if (demoContent) {
    return { content: mergeContent(demoContent), source: "demo-local" };
  }

  return { content: mergeContent(getLocalContent()), source: "fallback-local" };
}

export async function saveSiteContent(content: SiteContent): Promise<ContentSource> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("site_content").upsert({
      id: CONTENT_ROW_ID,
      content,
      updated_at: new Date().toISOString()
    });

    if (error) {
      throw new Error(error.message);
    }

    return "supabase";
  }

  saveDemoContent(content);
  return "demo-local";
}

export { isSupabaseConfigured };
