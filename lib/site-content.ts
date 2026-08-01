import { en } from "@/lib/i18n/en";
import { km } from "@/lib/i18n/km";
import type { Locale } from "@/lib/i18n/types";
import { AUTH_PAGE_BACKGROUND } from "@/lib/home-images";

export type SiteContentData = {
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
    aboutUs: {
      eyebrow: dict.aboutUs.eyebrow,
      title: dict.aboutUs.title,
      subtitle: dict.aboutUs.subtitle,
      paragraph1: dict.aboutUs.paragraph1,
      paragraph2: dict.aboutUs.paragraph2,
      imageSrc: AUTH_PAGE_BACKGROUND.src,
      imageAlt: AUTH_PAGE_BACKGROUND.alt,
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
      imageSrc: AUTH_PAGE_BACKGROUND.src,
      imageAlt: AUTH_PAGE_BACKGROUND.alt,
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

export function normalizeSiteContent(locale: Locale, raw: unknown): SiteContentData {
  const defaults = buildDefaultSiteContent(locale);
  if (!isRecord(raw)) return defaults;

  const aboutUs = isRecord(raw.aboutUs) ? raw.aboutUs : {};
  const donors = isRecord(raw.donors) ? raw.donors : {};
  const hopeBanner = isRecord(raw.hopeBanner) ? raw.hopeBanner : {};
  const cheerWall = isRecord(raw.cheerWall) ? raw.cheerWall : {};
  const communityPosts = isRecord(raw.communityPosts) ? raw.communityPosts : {};
  const footer = isRecord(raw.footer) ? raw.footer : {};

  return {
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
    footer: {
      title: readString(footer.title, defaults.footer.title),
      description: readString(footer.description, defaults.footer.description),
      register: readString(footer.register, defaults.footer.register),
      login: readString(footer.login, defaults.footer.login),
    },
  };
}
