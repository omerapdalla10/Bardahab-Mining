import { Container } from "./Container";
import { Rings } from "./Rings";

export function PageHeader({ title }: { title: string }) {
  return (
    <div className="gold-glow relative overflow-hidden border-b border-gold/20">
      <Rings className="absolute -right-16 -top-24 hidden h-80 w-80 sm:block" />
      <Container>
        <div className="relative py-12 sm:py-20">
          <h1 className="font-heading max-w-3xl text-3xl font-semibold text-gold sm:text-5xl">{title}</h1>
          <span aria-hidden="true" className="mt-5 block h-1 w-20 bg-gold" />
        </div>
      </Container>
    </div>
  );
}
