import { Text } from "@/components/ui/Text";
import type { HeroData } from "@/types";

interface HeroProps {
  data: HeroData;
}

export default function Hero({ data }: HeroProps) {
  const [firstName, ...rest] = data.name.split(" ");

  return (
    <section
      id="hero"
      className="wrap flex min-h-svh flex-col justify-center pb-[clamp(1.75rem,6vh,4rem)] pt-24 md:justify-end"
    >
      <Text
        as="p"
        text={data.greeting}
        data-intro="text"
        className="text-lg text-text-muted md:text-2xl"
      />
      <h1
        data-atlas-name
        aria-label={data.name}
        className="-ml-[0.05em] mb-[0.2em] mt-[0.08em] w-max font-display text-[min(22vw,30svh)] font-bold leading-[0.88] tracking-[-0.035em] md:text-[min(18.5vw,33svh)]"
      >
        <span className="block">{firstName}</span>
        <span className="block">
          {rest.join(" ")}
          <span className="text-accent">.</span>
        </span>
      </h1>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <Text
          as="p"
          text={data.role}
          data-intro="text"
          className="max-w-[38ch] text-lg leading-snug md:text-xl"
        />
        <div data-intro="action" className="flex flex-wrap gap-3">
          <a href={data.cta.primary.href} className="fill button button-solid">
            <Text text={data.cta.primary.label} />
          </a>
          <a href={data.cta.secondary.href} className="fill button button-line">
            <Text text={data.cta.secondary.label} />
          </a>
        </div>
      </div>
    </section>
  );
}
