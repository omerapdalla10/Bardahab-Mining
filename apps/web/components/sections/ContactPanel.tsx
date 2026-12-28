import { T } from "../i18n";
import type { ContactSettings } from "@bardahab/shared";
import { Container } from "../ui/Container";

export function ContactPanel({ contactSettings }: { contactSettings: ContactSettings }) {
  const { companyName, streetAddress, city, phone, hours, mapUrl, desks } = contactSettings;
  const telHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <section className="bg-ivory py-16">
      <Container>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="border-t-4 border-gold bg-graphite/5 p-7">
            <h2 className="font-heading text-xl font-semibold text-graphite">
              <T>Corporate Headquarters &amp; Desks</T>
            </h2>
            <p className="mt-3 font-medium text-graphite">{companyName}</p>
            {/* CON-06: street address and phone stay hidden, never a placeholder, until supplied. */}
            {streetAddress && <p className="text-graphite">{streetAddress}</p>}
            <p className="text-graphite">{city}</p>

            {telHref && (
              <p className="mt-3">
                <a href={telHref} className="font-medium text-graphite underline">
                  {phone}
                </a>
              </p>
            )}
            <p className="mt-1 text-graphite">{hours}</p>

            {mapUrl && (
              <p className="mt-3">
                <a href={mapUrl} target="_blank" rel="noreferrer" className="font-medium text-graphite underline">
                  <T>Open in maps</T>
                </a>
              </p>
            )}
          </div>

          <div className="border-t-4 border-gold bg-graphite/5 p-7">
            <h2 className="font-heading text-xl font-semibold text-graphite"><T>Desks</T></h2>
            <ul className="mt-3 space-y-2 text-graphite">
              <li>
                <span className="font-medium"><T>General Inquiries</T>:</span>{" "}
                <a className="underline" href={`mailto:${desks.general}`}>
                  {desks.general}
                </a>
              </li>
              <li>
                <span className="font-medium"><T>Trading &amp; Offtake</T>:</span>{" "}
                <a className="underline" href={`mailto:${desks.trading}`}>
                  {desks.trading}
                </a>
              </li>
              <li>
                <span className="font-medium"><T>Exploration &amp; JVs</T>:</span>{" "}
                <a className="underline" href={`mailto:${desks.projects}`}>
                  {desks.projects}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
