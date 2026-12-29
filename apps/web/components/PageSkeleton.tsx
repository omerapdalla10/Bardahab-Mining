import type { ReactNode } from "react";
import { Bar, Block, Lines, Loading, times } from "./Skeleton";
import { Container } from "./ui/Container";

/*
 * One placeholder for each public page, in the same order and columns as the
 * real layout. Change a page's design and its shape here should follow.
 */

const Navy = ({ children }: { children: ReactNode }) => (
  <div className="skeleton-dark on-navy bg-graphite py-12 sm:py-16">
    <Container>{children}</Container>
  </div>
);

const Pale = ({ children }: { children: ReactNode }) => (
  <div className="on-navy bg-[#f4f6fa] py-12 sm:py-16">
    <Container>{children}</Container>
  </div>
);

/** The cream banner at the top of most pages: small label, big title, short text. */
const Banner = ({ text = 2 }: { text?: number }) => (
  <div className="on-navy bg-ivory py-12 sm:py-16">
    <Container>
      <Bar className="h-3 w-40" />
      <Bar className="mt-4 h-10 w-4/5 max-w-lg sm:h-14" />
      {text > 0 && <Lines count={text} className="mt-6 max-w-2xl" />}
    </Container>
  </div>
);

const Card = ({ lines = 3 }: { lines?: number }) => (
  <div className="border border-ivory/10 p-6">
    <Bar className="h-6 w-2/3" />
    <Lines count={lines} className="mt-4" />
    <Bar className="mt-8 h-4 w-1/2" />
    <Bar className="mt-6 h-10" />
  </div>
);

/** A photo beside its text, swapping sides row by row. */
const PhotoRows = ({ count }: { count: number }) => (
  <Navy>
    <div className="space-y-10">
      {times(count, (i) => (
        <div key={i} className="grid items-center gap-8 md:grid-cols-2">
          <Block className={`aspect-[4/3] ${i % 2 ? "md:order-last" : ""}`} />
          <div>
            <Bar className="h-8 w-3/4" />
            <Lines count={4} className="mt-5" />
          </div>
        </div>
      ))}
    </div>
  </Navy>
);

function Home() {
  return (
    <>
      <div className="skeleton-page py-20 sm:py-28">
        <Container>
          <div className="max-w-3xl">
            <Bar className="h-1 w-20" />
            <Bar className="mt-8 h-10 w-full sm:h-14" />
            <Bar className="mt-4 h-10 w-4/5 sm:h-14" />
            <Lines className="mt-8 max-w-2xl" />
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Block className="h-12 w-48" />
              <Block className="h-12 w-48" />
            </div>
          </div>
        </Container>
      </div>
      <div className="skeleton-page py-6">
        <Container>
          <div className="grid gap-4 md:grid-cols-3">
            {times(3, (i) => (
              <Block key={i} className="h-16" />
            ))}
          </div>
        </Container>
      </div>
      <Pale>
        <Bar className="h-8 w-64" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {times(3, (i) => (
            <Block key={i} className="h-48" />
          ))}
        </div>
      </Pale>
    </>
  );
}

function About() {
  return (
    <>
      <Banner text={3} />
      <Navy>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Block className="aspect-[4/3]" />
          <div className="space-y-10">
            {times(2, (i) => (
              <div key={i}>
                <Bar className="h-7 w-1/2" />
                <Lines className="mt-4" />
              </div>
            ))}
          </div>
        </div>
      </Navy>
      <Pale>
        <Bar className="h-8 w-48" />
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {times(6, (i) => (
            <div key={i}>
              <Bar className="h-5 w-1/2" />
              <Lines count={2} className="mt-3" />
            </div>
          ))}
        </div>
      </Pale>
    </>
  );
}

function Minerals() {
  return (
    <>
      <Banner />
      <Navy>
        <Bar className="h-8 w-56" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Bar className="h-11" />
          <Bar className="h-11" />
        </div>
        <div className="mt-6 space-y-2">
          {times(8, (i) => (
            <Bar key={i} className="h-12" />
          ))}
        </div>
      </Navy>
    </>
  );
}

function Governance() {
  return (
    <>
      <Banner text={0} />
      <Navy>
        <div className="grid items-start gap-10 md:grid-cols-[14rem_1fr]">
          <div className="space-y-4">
            {times(5, (i) => (
              <Bar key={i} className="h-4 w-4/5" />
            ))}
          </div>
          <div className="max-w-3xl space-y-12">
            {times(3, (i) => (
              <div key={i}>
                <Bar className="h-7 w-2/3" />
                <Lines count={4} className="mt-4" />
              </div>
            ))}
          </div>
        </div>
      </Navy>
    </>
  );
}

function Contact() {
  return (
    <>
      <Banner />
      <Navy>
        <Bar className="h-8 w-40" />
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {times(3, (i) => (
            <Card key={i} lines={2} />
          ))}
        </div>
      </Navy>
      <Pale>
        <div className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
          <Block className="h-80" />
          <div>
            <Bar className="h-8 w-56" />
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {times(4, (i) => (
                <Bar key={i} className="h-11" />
              ))}
              <Bar className="h-32 sm:col-span-2" />
              <Block className="h-12 w-36" />
            </div>
          </div>
        </div>
      </Pale>
    </>
  );
}

function Division() {
  return (
    <>
      <Banner />
      <Navy>
        <Block className="aspect-[16/9] max-w-2xl" />
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div>
            <Bar className="h-8 w-2/3" />
            <Lines count={4} className="mt-5" />
            <Block className="mt-8 h-12 w-56" />
          </div>
          <Block className="aspect-[4/3]" />
        </div>
      </Navy>
    </>
  );
}

/** Privacy, terms and anything else: a title and paragraphs. */
function Article() {
  return (
    <div className="skeleton-page py-12 sm:py-20">
      <Container>
        <div className="max-w-3xl">
          <Bar className="h-12 w-2/3" />
          {times(4, (i) => (
            <div key={i} className="mt-10">
              <Bar className="h-6 w-1/3" />
              <Lines className="mt-4" />
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}

function shapeFor(path: string): ReactNode {
  if (path === "/") return <Home />;
  if (path === "/about") return <About />;
  if (path === "/our-business") return (<><Banner /><PhotoRows count={3} /></>);
  if (path.startsWith("/our-business/")) return <Division />;
  if (path === "/minerals") return <Minerals />;
  if (path === "/operations") return (<><Banner text={0} /><PhotoRows count={2} /></>);
  if (path === "/governance") return <Governance />;
  if (path === "/contact") return <Contact />;
  return <Article />;
}

export function PageSkeleton({ path, label }: { path: string; label?: string }) {
  return <Loading label={label}>{shapeFor(path)}</Loading>;
}
