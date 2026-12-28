import { T } from "../i18n";
import type { PageSection } from "@bardahab/shared";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

export function CommodityList({
  section,
}: {
  section: Extract<PageSection, { type: "commodityList" }>;
}) {
  const commodities = section.commodities.filter((c) => c.visible).sort((a, b) => a.order - b.order);

  return (
    <section className="bg-ivory py-16">
      <Container>
        {section.heading && <SectionHeading tone="onIvory">{section.heading}</SectionHeading>}
        {section.intro && <p className="mt-3 max-w-3xl text-graphite">{section.intro}</p>}

        {/* Desktop: table. MIN-02 — no sideways scrolling, so it stacks below instead. */}
        <table className="mt-6 hidden w-full border-collapse text-left md:table">
          <thead className="bg-graphite text-ivory">
            <tr className="border-b-2 border-gold">
              <th scope="col" className="p-4 font-heading">
                <T>Commodity Category</T>
              </th>
              <th scope="col" className="p-4 font-heading">
                <T>Specifications &amp; Target Products</T>
              </th>
              <th scope="col" className="p-4">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {commodities.map((commodity) => (
              <tr key={commodity.slug} className="border-b border-gold/30 align-top">
                <td className="p-4 font-medium text-graphite">{commodity.category}</td>
                <td className="p-4 leading-relaxed text-graphite">{commodity.specifications}</td>
                <td className="p-4">
                  <Button
                    href={`/contact?area=offtake&category=${encodeURIComponent(commodity.category)}#inquiry`}
                    variant="primary"
                  >
                    <T>Inquire</T>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Mobile: stacked cards. */}
        <ul className="mt-6 space-y-4 md:hidden">
          {commodities.map((commodity) => (
            <li key={commodity.slug} className="rounded-sm border border-gold/30 p-4">
              <h3 className="font-heading font-medium text-graphite">{commodity.category}</h3>
              <p className="mt-2 text-sm text-graphite">{commodity.specifications}</p>
              <div className="mt-3">
                <Button
                  href={`/contact?area=offtake&category=${encodeURIComponent(commodity.category)}#inquiry`}
                  variant="primary"
                >
                  <T>Inquire</T>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
