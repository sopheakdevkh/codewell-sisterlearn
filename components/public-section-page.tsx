import { BackToHomeLink } from "@/components/back-to-home-link";
import { PublicFooter } from "@/components/public-footer";
import { PublicSiteFontScope } from "@/components/public-site-font-scope";
import { SiteContentProvider } from "@/components/site-content-provider";
import { WmadBrandMark } from "@/components/wmad-brand-mark";
import type { SiteContentByLocale } from "@/lib/site-content";

type PublicSectionPageProps = {
  siteContent: SiteContentByLocale;
  children: React.ReactNode;
};

export function PublicSectionPage({ siteContent, children }: PublicSectionPageProps) {
  return (
    <SiteContentProvider initialContent={siteContent}>
      <PublicSiteFontScope />
      <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-white text-neutral-800">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-6 md:px-6">
          <WmadBrandMark tone="dark" />
          <BackToHomeLink variant="button" />
        </div>
        <main>{children}</main>
        <PublicFooter />
      </div>
    </SiteContentProvider>
  );
}
