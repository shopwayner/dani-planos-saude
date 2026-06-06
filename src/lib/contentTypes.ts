export type MenuItem = {
  id: string;
  label: string;
  href: string;
  order: number;
  active: boolean;
};

export type OperatorItem = {
  id: string;
  name: string;
  logo: string;
  order: number;
  active: boolean;
};

export type BenefitItem = {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
  active: boolean;
};

export type FeaturedPlan = {
  id: string;
  image: string;
  altText: string;
  active: boolean;
  order: number;
  title: string;
  subtitle: string;
  operator: string;
  plan: string;
  price: string;
  ageRange: string;
  minimumLives: string;
  benefits: string[];
  hospitals: string[];
  buttonText: string;
  buttonAction: string;
  whatsappMessage: string;
  startDate: string;
  endDate: string;
  campaignNote: string;
};

export type PlanTypeContent = {
  id: string;
  name: string;
  summary: string;
  details: string;
  icon: string;
  color: string;
  order: number;
  active: boolean;
  buttonText: string;
  modalTitle: string;
  whatsappButtonText: string;
  whatsappMessage: string;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  order: number;
  active: boolean;
};

export type SiteContent = {
  brand: string;
  settings: {
    seoTitle: string;
    seoDescription: string;
    favicon: string;
    primaryColor: string;
    secondaryColor: string;
    whatsappColor: string;
    footerColor: string;
    legalText: string;
  };
  header: {
    brandStrong: string;
    brandText: string;
    ariaLabel: string;
    menuItems: MenuItem[];
    whatsappButtonText: string;
    whatsappMessage: string;
  };
  contact: {
    whatsapp: string;
    whatsappRaw: string;
    instagram: string;
    instagramHandle: string;
    instagramUrl: string;
    coverage: string;
    hours: string;
    finalCtaTitle: string;
    finalCtaText: string;
    finalCtaButton: string;
  };
  hero: {
    title: string;
    text: string;
    badge: string;
    primaryButtonText: string;
    primaryButtonMessage: string;
    secondaryButtonText: string;
    secondaryButtonHref: string;
    trustAvatars: string;
    trustStars: string;
    trustText: string;
    photoAlt: string;
  };
  media: {
    heroPhoto: string;
  };
  operators: OperatorItem[];
  planTypesSection: {
    title: string;
  };
  planTypes: PlanTypeContent[];
  benefitsSection: {
    title: string;
  };
  benefits: BenefitItem[];
  featuredPlansSection: {
    title: string;
  };
  featuredPlans: FeaturedPlan[];
  quoteForm: {
    title: string;
    namePlaceholder: string;
    whatsappPlaceholder: string;
    cityPlaceholder: string;
    planTypePlaceholder: string;
    planTypeOptions: string[];
    livesPlaceholder: string;
    lifeOptions: string[];
    emailPlaceholder: string;
    emptyEmailText: string;
    buttonText: string;
    privacyText: string;
    whatsappMessageTemplate: string;
  };
  contactCard: {
    title: string;
    whatsappLabel: string;
    instagramLabel: string;
    coverageLabel: string;
    hoursLabel: string;
  };
  faqSection: {
    title: string;
  };
  faq: FaqItem[];
  finalCta: {
    title: string;
    text: string;
    buttonText: string;
    whatsappMessage: string;
  };
  footer: {
    brand: string;
    description: string;
    whatsapp: string;
    instagram: string;
    legalText: string;
    copyright: string;
  };
  legal: string;
};
