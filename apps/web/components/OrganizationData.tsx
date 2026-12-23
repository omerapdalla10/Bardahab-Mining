import { getContactSettings } from "@/lib/content/api";
import { contactSettings as fallback } from "@/lib/content/contact-settings";
import { SITE_URL } from "@/lib/site";

/** SEO-02: the company's name, address and contacts as structured data. */
export async function OrganizationData() {
  const settings = await getContactSettings(fallback);
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName,
    url: SITE_URL,
    email: settings.desks.general,
    telephone: settings.phone ?? undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.streetAddress ?? undefined,
      addressLocality: settings.city,
    },
  };

  return (
    <script
      type="application/ld+json"
      // Escaping "<" stops an admin-edited value from closing the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
