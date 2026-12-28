import Link from "next/link";
import { pageText, type PageText } from "@bardahab/shared";
import { getCommodities, getPage } from "@/lib/content/api";
import { mineralsPage, ourBusinessPage } from "@/lib/content/pages/index";
import { Container } from "../ui/Container";
import { Rings } from "../ui/Rings";

// Brand colours are written out so these bands look the same in dark and light
// mode. #85591a is the darker gold that stays readable on light backgrounds.
const FALLBACK_COMMODITIES = mineralsPage.sections.flatMap((s) => (s.type === "commodityList" ? s.commodities : []));

function Heading({ eyebrow, title, onNavy = false }: { eyebrow: string; title: string; onNavy?: boolean }) {
  const gold = onNavy ? "text-[#b5812e]" : "text-[#85591a]";
  return (
    <div>
      <p className={`flex items-center gap-3 text-sm font-bold uppercase tracking-widest ${gold}`}>
        <span aria-hidden="true" className="h-px w-9 bg-current" />
        {eyebrow}
      </p>
      <h2 className="font-heading mt-3 text-3xl font-semibold sm:text-4xl">{title}</h2>
    </div>
  );
}

function Button({ href, children, look }: { href: string; children: string; look: "gold" | "navy" | "outline" }) {
  const looks = {
    gold: "bg-[#b5812e] text-[#0a2342] hover:bg-[#c8953f]",
    navy: "bg-[#0a2342] text-[#f5f3ed] hover:bg-[#143560]",
    outline: "border border-[#f5f3ed]/60 text-[#f5f3ed] hover:bg-[#f5f3ed]/10",
  };
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-3 rounded-sm px-5 py-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b5812e] ${looks[look]}`}
    >
      {children}
      <span aria-hidden="true">&rarr;</span>
    </Link>
  );
}

export async function HomeSections({ text }: { text: PageText }) {
  const steps = text.list("process.steps").map((row) => row.text);
  const buttons = text.list("closing.buttons").filter((b) => b.label);
  const looks = ["gold", "navy", "navy"] as const;
  const [business, commodities] = await Promise.all([
    getPage("our-business", ourBusinessPage),
    getCommodities(FALLBACK_COMMODITIES),
  ]);
  const divisions = business.sections.flatMap((s) => (s.type === "division" ? s.divisions : []));

  const photos = pageText("our-business", business.content);

  return (
    <>
      <section className="bg-[#f5f3ed] py-16 text-[#0a2342] sm:py-20">
        <Container>
          <Heading eyebrow={text.text("process.eyebrow")} title={text.text("process.title")} />
          <ol className="mt-10 grid gap-6 md:auto-cols-fr md:grid-flow-col md:gap-0">
            {steps.map((step, i) => (
              <li key={i} className="relative flex items-center gap-4 md:flex-col md:gap-3">
                {/* The line that joins this step to the next one. */}
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="absolute left-1/2 top-5 hidden h-px w-full bg-[#b5812e] md:block" />
                )}
                <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#b5812e] bg-[#f5f3ed] text-sm font-bold text-[#85591a]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-semibold">{step}</span>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-[#0a2342] py-16 text-[#f5f3ed] sm:py-20">
        <Container>
          <Heading eyebrow={text.text("business.eyebrow")} title={text.text("business.title")} onNavy />
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {divisions.map((division, i) => (
              <li key={division.slug} className="group relative flex flex-col border border-[#f5f3ed]/25 transition-colors hover:border-[#b5812e]">
                <div aria-hidden="true" className="relative h-44 overflow-hidden bg-gradient-to-br from-[#061730] to-[#1b3a63]">
                  {photos.image(`${division.slug}.photo`) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photos.image(`${division.slug}.photo`)!.url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Rings className="absolute -bottom-24 -right-16 h-72 w-72" />
                  )}
                </div>
                <div className="flex-1 p-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#b5812e]">
                    {String(i + 1).padStart(2, "0")} / Division
                  </p>
                  <h3 className="font-heading mt-2 flex justify-between gap-3 text-xl font-semibold">
                    <Link
                      href={`/our-business/${division.slug}`}
                      // The ::after stretches the link over the whole card.
                      className="after:absolute after:inset-0 group-hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b5812e]"
                    >
                      {division.title}
                    </Link>
                    <span aria-hidden="true" className="text-[#b5812e]">&#8599;</span>
                  </h3>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-[#f5f6fa] py-16 text-[#0a2342] sm:py-20">
        <Container className="grid gap-10 md:grid-cols-[2fr_3fr]">
          <div>
            <Heading eyebrow={text.text("minerals.eyebrow")} title={text.text("minerals.title")} />
            <div className="mt-6">
              <Button href="/minerals" look="navy">{text.text("minerals.button")}</Button>
            </div>
          </div>
          <ul className="border-t border-[#dde1e9] md:border-t-0">
            {commodities.map((commodity) => (
              <li key={commodity.slug} className="border-b border-[#dde1e9]">
                <Link
                  href="/minerals"
                  className="flex justify-between gap-4 py-4 font-medium hover:text-[#85591a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#85591a]"
                >
                  {commodity.category}
                  <span aria-hidden="true" className="text-[#85591a]">&#8599;</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-[#0a2342] py-16 text-[#f5f3ed]">
        <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Heading eyebrow={text.text("governance.eyebrow")} title={text.text("governance.title")} onNavy />
            <p className="mt-3">{text.text("governance.body")}</p>
          </div>
          <Button href="/governance" look="outline">{text.text("governance.button")}</Button>
        </Container>
      </section>

      <section className="bg-[#f5f3ed] py-16 text-[#0a2342]">
        <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
          <Heading eyebrow={text.text("closing.eyebrow")} title={text.text("closing.title")} />
          <div className="flex flex-wrap gap-3">
            {buttons.map((button, i) => (
              <Button key={i} href={button.href || "/contact"} look={looks[i] ?? "navy"}>
                {button.label}
              </Button>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
