/**
 * Shapes of the editable site content (one object per language, see content/index.ts).
 * The public components render exactly these values; the future /admin edits them.
 */

import type { Service } from "@/data/services";
import type { Project } from "@/data/projects";
import type { Fact } from "@/data/facts";
import type { Step } from "@/data/process";
import type { Plan, pricingByLocale } from "@/data/pricing";
import type { Review } from "@/data/reviews";
import type { FaqItem } from "@/data/faq";
import type { DirectionId } from "@/data/leads";

/** A button / link: visible text + where it leads ("#contact", "/en", "https://…") */
export type ContentLink = { label: string; href: string };

export type HeaderContent = {
  /** aria-label of the logo link */
  home: string;
  /** aria-labels of the desktop and mobile navigation */
  nav: string;
  mobileNav: string;
  /** "Зв’язатися" button (desktop header + mobile menu) */
  cta: ContentLink;
  openMenu: string;
  closeMenu: string;
  menu: string;
  /** Menu items (labels editable, anchors are the section ids) */
  links: readonly ContentLink[];
};

export type HeroContent = {
  eyebrow: string;
  /** The H1, one string per line (Figma line breaks) */
  title: [string, string, string, string];
  lead: [string, string];
  cta: ContentLink;
  /** "★★★★★ 4.9" above the clients line */
  ratingScore: string;
  rating: string;
  /** The four client photos in the rating row */
  avatars: [string, string, string, string];
  /**
   * Technology pills. `w` = fixed widths from Figma (desktop 1440 / mobile 390); a pill without `w`
   * sizes itself to its label, so a renamed pill never breaks the row.
   */
  stack: { label: string; w?: [number, number] }[];
};

export type ServicesContent = {
  tag: string;
  /** Section heading split as in Figma: on phones one sentence, on desktop three lines with the logos pill in line 2 */
  heading: {
    mobile: { before: string; bold: string; after: string };
    desktop: { line1: string; line1Bold: string; line2BoldBeforeLogos: string; line2BoldAfterLogos: string; line3: string };
  };
  quote: string;
  /** Decor cursor labels (fixed label widths — keep them short) and the letter on the 3D key */
  cursorSite: string;
  cursorDesign: string;
  keyLetter: string;
  /** Screen-reader label of a card: "<card title> — <leadLabel>" */
  leadLabel: string;
  cards: Service[];
};

export type WorksContent = {
  tag: string;
  title: string;
  all: ContentLink;
  /** Counter "( 06 / 40+ )" — the total of delivered projects */
  total: string;
  /** Exactly six slots: the desktop bento rows and the phone card geometry are tied to the slot index */
  projects: Project[];
  /** Order of the cards on phones and tablets (project ids); the desktop bento keeps `projects` */
  mobileOrder?: string[];
  /** Screen-reader / alt suffixes of a project card */
  card: { screenshot: string; video: string; open: string };
  slider: { label: string; slides: string; slide: string };
};

export type AboutContent = {
  tag: string;
  /** Statement after the "MIROFORM®" wordmark */
  statement: string;
  /** The grey phrase around the inline photo: "<readBefore> [photo] <readAfter>" */
  readBefore: string;
  readAfter: string;
  founder: {
    name: string;
    role: string;
    alt: string;
    href: string;
    ariaLabel: string;
    /** Card photo: desktop / tablet crop and the phone version */
    photo: { desktop: string; mobile: string };
  };
  /** Two counters: projects / years */
  stats: [AboutStat, AboutStat];
  fullCycle: { value: number; suffix: string; text: string; tagline: [string, string] };
};
export type AboutStat = { label: string; value: number; suffix: string };

export type FactsContent = {
  tag: string;
  title: string;
  /** Two lines (Figma break, joined on narrow phones) */
  lead: [string, string];
  facts: Fact[];
  audienceTitle: [string, string];
  /** Niches in the marquee */
  audiences: string[];
};

export type ProcessContent = {
  tag: string;
  title: [string, string];
  lead: string;
  steps: Step[];
  /** CTA plate: "<average> <averageValue>" (value in lime) */
  average: string;
  averageValue: string;
  cta: ContentLink;
};

type PricingData = (typeof pricingByLocale)["uk"];

export type PricingContent = {
  tag: string;
  title: string;
  /** Small label before a price ("Від 390$") */
  from: string;
  /**
   * Hides the price of both packages ("Від" + amount) on both sites. Only the Ukrainian value counts
   * (one checkbox in the admin); the English page receives it from there.
   */
  hidePrices?: boolean;
  /** Shown in the price slot when a plan has no price: small label + big word */
  quote: [string, string];
  payment: { title: string; note: string };
  /** "Умови <знижки>" — `accent` = index of the orange word */
  discountsTitle: { parts: [string, string]; accent: 0 | 1 };
  /** Floating "Хіт продажів" label (fixed width — keep it short) */
  hit: string;
  choose: string;
  discuss: string;
  /** Screen-reader labels: "<plan title> — <label>" */
  chooseLabel: string;
  discussLabel: string;
  /** The two priced packages (e.g. "390$" — the symbol is placed by lib/price.ts; their popup preset is checked by /api/lead) */
  plans: Plan[];
  customPlan: PricingData["customPlan"];
  /** "AI & Custom" text on phones/tablets: three lines with non-breaking parts (Figma) */
  customPlanMobile: { line1: string; line2Nowrap: string; line2Tail: string; line3Nowrap: string };
  discounts: PricingData["discounts"];
};

export type ReviewsContent = {
  tag: string;
  title: string;
  /** Screen-reader labels of the arrows and the phone carousel */
  prev: string;
  next: string;
  carousel: string;
  /** Screen-reader label of the five stars */
  starsLabel: string;
  /** Desktop shows pages of 4, tablet pages of 2, phones a slider */
  items: Review[];
  ratingCard: {
    score: number;
    caption: string;
    clients: number;
    clientsSuffix: string;
    /** "<clients>+ <line 1>" / "<line 2>" */
    clientsLines: [string, string];
    /** Four face photos (a separate set from the hero avatars) */
    faces: string[];
  };
};

export type FaqContent = {
  title: [string, string];
  /** Also rendered as FAQPage structured data on the home page */
  items: FaqItem[];
  /** `mobileTextLines`: optional explicit line break of the text on phones (tablet and desktop wrap `text` naturally) */
  askCard: { label: string; title: [string, string]; text: string; mobileTextLines?: [string, string]; button: string };
};

export type ContactContent = {
  tag: string;
  eyebrow: string;
  /** Three lines, the third in lime */
  title: [string, string, string];
  lead: string;
  /** Messenger pills, in display order */
  messengers: ContentLink[];
};

/** Company contact details as shown on a page of one language */
export type CompanyContacts = { email: string; phone: string; phoneHref: string; legalName: string; legalId: string };

export type FooterContent = {
  /** aria-label of the logo link */
  home: string;
  tagline: string;
  cta: ContentLink;
  navLabel: string;
  navTitle: string;
  nav: ContentLink[];
  servicesTitle: string;
  services: string[];
  /** Where the service items lead */
  servicesHref: string;
  contactsTitle: string;
  contacts: CompanyContacts;
  /** Round social buttons: short label, accessible name, link */
  socials: { label: string; name: string; href: string }[];
  rights: string;
  privacy: ContentLink;
};

export type FormsContent = {
  /** Heading of the Contacts section form */
  sectionTitle: string;
  /** Subtitle of the service / package popup (its title is the service or package name) */
  popupNote: string;
  /** FAQ question popup */
  questionTitle: string;
  questionNote: string;
  /** Field labels / placeholders */
  name: string;
  contact: string;
  contactQuestion: string;
  option: string;
  projectType: string;
  budget: string;
  question: string;
  message: string;
  /** Submit button states */
  sending: string;
  sendQuestion: string;
  sendLead: string;
  /** Validation and send errors (phone / Telegram format errors come from lib/contact.ts) */
  nameError: string;
  messageError: string;
  error: string;
  /** Success state inside the form (the user is then taken to the thank-you page) */
  sentLead: string;
  sentQuestion: string;
  sentNote: string;
  /** "<consent> <privacy link>." */
  consent: string;
  privacy: string;
  privacyHref: string;
  /** Screen-reader label of the popup close button */
  closeLabel: string;
  /** Choices of the Contacts form and of the service popups (one direction per service card) */
  options: {
    projectTypes: string[];
    budgets: string[];
    defaultBudget: string;
    directions: { id: DirectionId; popupTitle: string; options: string[] }[];
  };
};

type LeadOrQuestion = { lead: string; question: string };

export type ThankYouContent = {
  eyebrow: LeadOrQuestion;
  srTitle: LeadOrQuestion;
  /** Pixel heading lines (keep them short) */
  line1: string;
  line2: LeadOrQuestion;
  text: LeadOrQuestion;
  back: ContentLink;
};

export type PrivacyContent = { back: string; title: string; sections: { title: string; body: string[] }[] };

export type PageSeo = { title: string; description: string };
/** One entry per public page of the language (brief and thank-you pages are noindex) */
export type SeoContent = { home: PageSeo; privacy: PageSeo; brief: PageSeo; thankYou: PageSeo };

/* ---------- AI-assistant page (/ai-asystent, /en/ai-assistant) ---------- */

export type AiPlan = { name: string; chips: string[]; desc: string; price: string; items: string[]; featured: boolean };

export type AiContent = {
  /** After the price: "грн / міс", "/ month" */
  currency: string;
  /** The calculator's "the assistant costs …" line */
  priceFrom: string;
  plans: AiPlan[];
  /** " — " splits it into two lines on phones */
  setupTitle: string;
  setupText: string;
  faq: { q: string; a: string }[];
  /** Extra facts for the site chat (not shown on the page) */
  agentNotes: string;
};

export type SiteContent = {
  header: HeaderContent;
  hero: HeroContent;
  services: ServicesContent;
  works: WorksContent;
  about: AboutContent;
  facts: FactsContent;
  process: ProcessContent;
  pricing: PricingContent;
  reviews: ReviewsContent;
  faq: FaqContent;
  contact: ContactContent;
  footer: FooterContent;
  forms: FormsContent;
  thankYou: ThankYouContent;
  privacy: PrivacyContent;
  seo: SeoContent;
  ai: AiContent;
};

/* ---------- Brief (/brief, /en/brief) ---------- */

export type { BriefUiContent } from "./brief/ui";
export type { BriefPageContent } from "./brief/page";
import type { BriefUiContent } from "./brief/ui";
import type { BriefPageContent } from "./brief/page";

import type { BriefSchema } from "@/data/brief";

/**
 * The brief area: page texts, wizard texts and the questionnaire (steps, fields, options with stable ids,
 * conditions). The published questionnaire is defined in data/brief.ts and data/briefEn.ts — /api/brief
 * validates answers against those, so an edited copy here is only shown in the admin preview for now.
 */
export type BriefContent = { page: BriefPageContent; ui: BriefUiContent; schema: BriefSchema };
