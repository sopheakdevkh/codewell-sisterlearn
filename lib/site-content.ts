import { en } from "@/lib/i18n/en";
import { km } from "@/lib/i18n/km";
import type { Locale } from "@/lib/i18n/types";
import { ACTIVITY_IMAGES, HERO_SLIDES, HOPE_BANNER_IMAGE } from "@/lib/home-images";

export type HeroSlide = {
  src: string;
  alt: string;
};

export type TextCard = {
  title: string;
  body: string;
};

export type ActivityCard = {
  title: string;
  body: string;
  imageSrc: string;
};

export type SiteContentData = {
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    donateNow: string;
    learnMore: string;
    slides: HeroSlide[];
  };
  causes: {
    eyebrow: string;
    title: string;
    description: string;
    cards: TextCard[];
  };
  aboutUs: {
    eyebrow: string;
    title: string;
    subtitle: string;
    paragraph1: string;
    paragraph2: string;
    imageSrc: string;
    imageAlt: string;
  };
  donors: {
    eyebrow: string;
    title: string;
    description: string;
    empty: string;
    registerLink: string;
  };
  hopeBanner: {
    ariaLabel: string;
    title: string;
    quote: string;
    imageSrc: string;
    imageAlt: string;
  };
  ourTeam: {
    eyebrow: string;
    title: string;
    description: string;
    empty: string;
  };
  cheerWall: {
    eyebrow: string;
    title: string;
    description: string;
    empty: string;
  };
  communityPosts: {
    eyebrow: string;
    title: string;
    description: string;
    empty: string;
    cta: string;
    loginLink: string;
  };
  activity: {
    eyebrow: string;
    title: string;
    description: string;
    cards: ActivityCard[];
  };
  footer: {
    title: string;
    description: string;
    register: string;
    login: string;
  };
};

export type SiteContentByLocale = Record<Locale, SiteContentData>;

export const SITE_CONTENT_SECTIONS = [
  {
    id: "hero",
    label: "Hero",
    panel: "siteHero",
    description: "Home page hero slider, headline, and call-to-action buttons.",
  },
  {
    id: "causes",
    label: "Causes",
    panel: "siteCauses",
    description: "Causes section eyebrow, title, and feature cards.",
  },
  {
    id: "aboutUs",
    label: "About Us",
    panel: "siteAboutUs",
    description: "About section copy, image, and supporting text.",
  },
  {
    id: "donors",
    label: "Donors",
    panel: "siteDonors",
    description: "Donor showcase heading and empty-state messaging.",
  },
  {
    id: "hopeBanner",
    label: "Hope Banner",
    panel: "siteHopeBanner",
    description: "Hope banner title, quote, and banner image.",
  },
  {
    id: "ourTeam",
    label: "Our Team",
    panel: "siteOurTeam",
    description: "Our team section heading and empty-state text.",
  },
  {
    id: "cheerWall",
    label: "Cheer Wall",
    panel: "siteCheerWall",
    description: "Cheer wall section heading and empty-state text.",
  },
  {
    id: "communityPosts",
    label: "Community Posts",
    panel: "siteCommunityPosts",
    description: "Community feed section copy and sign-in prompt.",
  },
  {
    id: "activity",
    label: "Activity",
    panel: "siteActivity",
    description: "Activity cards with titles, descriptions, and images.",
  },
  {
    id: "footer",
    label: "Footer",
    panel: "siteFooter",
    description: "Footer call-to-action and button labels.",
  },
] as const;

export type SiteContentSectionId = (typeof SITE_CONTENT_SECTIONS)[number]["id"];
export type SiteContentAdminPanel = (typeof SITE_CONTENT_SECTIONS)[number]["panel"];

export function getSiteContentSection(sectionId: SiteContentSectionId) {
  return SITE_CONTENT_SECTIONS.find((section) => section.id === sectionId)!;
}

function dictionaryFor(locale: Locale) {
  return locale === "km" ? km : en;
}

export function buildDefaultSiteContent(locale: Locale): SiteContentData {
  const dict = dictionaryFor(locale);

  return {
    hero: {
      eyebrow: dict.hero.eyebrow,
      title: dict.hero.title,
      description: dict.hero.description,
      donateNow: dict.hero.donateNow,
      learnMore: dict.hero.learnMore,
      slides: HERO_SLIDES.map((slide) => ({ src: slide.src, alt: slide.alt })),
    },
    causes: {
      eyebrow: dict.causes.eyebrow,
      title: dict.causes.title,
      description: dict.causes.description,
      cards: dict.causes.cards.map((card) => ({ title: card.title, body: card.body })),
    },
    aboutUs: {
      eyebrow: dict.aboutUs.eyebrow,
      title: dict.aboutUs.title,
      subtitle: dict.aboutUs.subtitle,
      paragraph1: dict.aboutUs.paragraph1,
      paragraph2: dict.aboutUs.paragraph2,
      imageSrc: HERO_SLIDES[0].src,
      imageAlt: HERO_SLIDES[0].alt,
    },
    donors: {
      eyebrow: dict.donors.eyebrow,
      title: dict.donors.title,
      description: dict.donors.description,
      empty: dict.donors.empty,
      registerLink: dict.donors.registerLink,
    },
    hopeBanner: {
      ariaLabel: dict.hopeBanner.ariaLabel,
      title: dict.hopeBanner.title,
      quote: dict.hopeBanner.quote,
      imageSrc: HOPE_BANNER_IMAGE.src,
      imageAlt: HOPE_BANNER_IMAGE.alt,
    },
    ourTeam: {
      eyebrow: dict.ourTeam.eyebrow,
      title: dict.ourTeam.title,
      description: dict.ourTeam.description,
      empty: dict.ourTeam.empty,
    },
    cheerWall: {
      eyebrow: dict.cheerWall.eyebrow,
      title: dict.cheerWall.title,
      description: dict.cheerWall.description,
      empty: dict.cheerWall.empty,
    },
    communityPosts: {
      eyebrow: dict.communityPosts.eyebrow,
      title: dict.communityPosts.title,
      description: dict.communityPosts.description,
      empty: dict.communityPosts.empty,
      cta: dict.communityPosts.cta,
      loginLink: dict.communityPosts.loginLink,
    },
    activity: {
      eyebrow: dict.activity.eyebrow,
      title: dict.activity.title,
      description: dict.activity.description,
      cards: dict.activity.cards.map((card, index) => ({
        title: card.title,
        body: card.body,
        imageSrc: ACTIVITY_IMAGES[index] ?? ACTIVITY_IMAGES[0],
      })),
    },
    footer: {
      title: dict.footer.title,
      description: dict.footer.description,
      register: dict.footer.register,
      login: dict.footer.login,
    },
  };
}

export function buildDefaultSiteContentByLocale(): SiteContentByLocale {
  return {
    en: buildDefaultSiteContent("en"),
    km: buildDefaultSiteContent("km"),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

function mergeTextCards(value: unknown, fallback: TextCard[]): TextCard[] {
  if (!Array.isArray(value)) return fallback;
  return fallback.map((card, index) => {
    const item = value[index];
    if (!isRecord(item)) return card;
    return {
      title: readString(item.title, card.title),
      body: readString(item.body, card.body),
    };
  });
}

function mergeActivityCards(value: unknown, fallback: ActivityCard[]): ActivityCard[] {
  if (!Array.isArray(value)) return fallback;
  return fallback.map((card, index) => {
    const item = value[index];
    if (!isRecord(item)) return card;
    return {
      title: readString(item.title, card.title),
      body: readString(item.body, card.body),
      imageSrc: readString(item.imageSrc, card.imageSrc),
    };
  });
}

function mergeSlides(value: unknown, fallback: HeroSlide[]): HeroSlide[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.map((item, index) => {
    const fallbackSlide = fallback[index] ?? fallback[0];
    if (!isRecord(item)) return fallbackSlide;
    return {
      src: readString(item.src, fallbackSlide.src),
      alt: readString(item.alt, fallbackSlide.alt),
    };
  });
}

export function normalizeSiteContent(locale: Locale, raw: unknown): SiteContentData {
  const defaults = buildDefaultSiteContent(locale);
  if (!isRecord(raw)) return defaults;

  const hero = isRecord(raw.hero) ? raw.hero : {};
  const causes = isRecord(raw.causes) ? raw.causes : {};
  const aboutUs = isRecord(raw.aboutUs) ? raw.aboutUs : {};
  const donors = isRecord(raw.donors) ? raw.donors : {};
  const hopeBanner = isRecord(raw.hopeBanner) ? raw.hopeBanner : {};
  const ourTeam = isRecord(raw.ourTeam) ? raw.ourTeam : {};
  const cheerWall = isRecord(raw.cheerWall) ? raw.cheerWall : {};
  const communityPosts = isRecord(raw.communityPosts) ? raw.communityPosts : {};
  const activity = isRecord(raw.activity) ? raw.activity : {};
  const footer = isRecord(raw.footer) ? raw.footer : {};

  return {
    hero: {
      eyebrow: readString(hero.eyebrow, defaults.hero.eyebrow),
      title: readString(hero.title, defaults.hero.title),
      description: readString(hero.description, defaults.hero.description),
      donateNow: readString(hero.donateNow, defaults.hero.donateNow),
      learnMore: readString(hero.learnMore, defaults.hero.learnMore),
      slides: mergeSlides(hero.slides, defaults.hero.slides),
    },
    causes: {
      eyebrow: readString(causes.eyebrow, defaults.causes.eyebrow),
      title: readString(causes.title, defaults.causes.title),
      description: readString(causes.description, defaults.causes.description),
      cards: mergeTextCards(causes.cards, defaults.causes.cards),
    },
    aboutUs: {
      eyebrow: readString(aboutUs.eyebrow, defaults.aboutUs.eyebrow),
      title: readString(aboutUs.title, defaults.aboutUs.title),
      subtitle: readString(aboutUs.subtitle, defaults.aboutUs.subtitle),
      paragraph1: readString(aboutUs.paragraph1, defaults.aboutUs.paragraph1),
      paragraph2: readString(aboutUs.paragraph2, defaults.aboutUs.paragraph2),
      imageSrc: readString(aboutUs.imageSrc, defaults.aboutUs.imageSrc),
      imageAlt: readString(aboutUs.imageAlt, defaults.aboutUs.imageAlt),
    },
    donors: {
      eyebrow: readString(donors.eyebrow, defaults.donors.eyebrow),
      title: readString(donors.title, defaults.donors.title),
      description: readString(donors.description, defaults.donors.description),
      empty: readString(donors.empty, defaults.donors.empty),
      registerLink: readString(donors.registerLink, defaults.donors.registerLink),
    },
    hopeBanner: {
      ariaLabel: readString(hopeBanner.ariaLabel, defaults.hopeBanner.ariaLabel),
      title: readString(hopeBanner.title, defaults.hopeBanner.title),
      quote: readString(hopeBanner.quote, defaults.hopeBanner.quote),
      imageSrc: readString(hopeBanner.imageSrc, defaults.hopeBanner.imageSrc),
      imageAlt: readString(hopeBanner.imageAlt, defaults.hopeBanner.imageAlt),
    },
    ourTeam: {
      eyebrow: readString(ourTeam.eyebrow, defaults.ourTeam.eyebrow),
      title: readString(ourTeam.title, defaults.ourTeam.title),
      description: readString(ourTeam.description, defaults.ourTeam.description),
      empty: readString(ourTeam.empty, defaults.ourTeam.empty),
    },
    cheerWall: {
      eyebrow: readString(cheerWall.eyebrow, defaults.cheerWall.eyebrow),
      title: readString(cheerWall.title, defaults.cheerWall.title),
      description: readString(cheerWall.description, defaults.cheerWall.description),
      empty: readString(cheerWall.empty, defaults.cheerWall.empty),
    },
    communityPosts: {
      eyebrow: readString(communityPosts.eyebrow, defaults.communityPosts.eyebrow),
      title: readString(communityPosts.title, defaults.communityPosts.title),
      description: readString(communityPosts.description, defaults.communityPosts.description),
      empty: readString(communityPosts.empty, defaults.communityPosts.empty),
      cta: readString(communityPosts.cta, defaults.communityPosts.cta),
      loginLink: readString(communityPosts.loginLink, defaults.communityPosts.loginLink),
    },
    activity: {
      eyebrow: readString(activity.eyebrow, defaults.activity.eyebrow),
      title: readString(activity.title, defaults.activity.title),
      description: readString(activity.description, defaults.activity.description),
      cards: mergeActivityCards(activity.cards, defaults.activity.cards),
    },
    footer: {
      title: readString(footer.title, defaults.footer.title),
      description: readString(footer.description, defaults.footer.description),
      register: readString(footer.register, defaults.footer.register),
      login: readString(footer.login, defaults.footer.login),
    },
  };
}
