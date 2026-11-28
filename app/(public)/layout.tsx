import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Tracking } from "@/components/tracking";
import { getServices, getSettings, siteOrigin } from "@/lib/site";
import { StructuredData } from "@/components/ui";
import { trackingIds } from "@/lib/tracking-shared";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const origin = siteOrigin();
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Header settings={settings} services={services.map(({ slug, group, title, short }) => ({ slug, group, title, short }))} />
    <main id="main-content">{children}</main>
    <Footer settings={settings} services={services} />
    <Tracking ids={trackingIds(settings)} />
    {origin && <StructuredData data={{
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "Organization", "@id": `${origin}/#organization`, name: settings.business_name, url: origin,
          founder: { "@type": "Person", name: settings.founder_name, jobTitle: settings.founder_role },
          ...(settings.logo ? { logo: new URL(settings.logo, origin).href } : {}),
          ...(settings.facebook || settings.linkedin || settings.instagram || settings.youtube ? { sameAs: [settings.facebook, settings.linkedin, settings.instagram, settings.youtube].filter(Boolean) } : {}),
        },
        { "@type": "ProfessionalService", "@id": `${origin}/#agency`, name: settings.business_name, url: origin,
          description: settings.seo_description, parentOrganization: { "@id": `${origin}/#organization` },
          address: { "@type": "PostalAddress", streetAddress: settings.office_address, addressLocality: "Dhaka", addressCountry: "BD" },
          areaServed: [{ "@type": "Country", name: "Bangladesh" }, "International"],
          ...(settings.phone ? { telephone: settings.phone } : {}), ...(settings.contact_email ? { email: settings.contact_email } : {}),
        },
      ],
    }} />}
  </>;
}
