import Image from "next/image";
import SkyChart from "@/components/atlas/SkyChart";
import { Text } from "@/components/ui/Text";
import Tilt from "@/components/ui/Tilt";
import type { AboutData } from "@/types";

interface AboutProps {
  data: AboutData;
}

export default function About({ data }: AboutProps) {
  return (
    <section
      id="about"
      data-atlas-about
      className="wrap grid gap-x-[clamp(1.75rem,5vw,5.5rem)] md:min-h-[175vh] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
    >
      <div className="flex items-center justify-center pt-24 md:sticky md:top-0 md:h-svh md:pt-16">
        <SkyChart content={data.sky} />
      </div>

      <div className="flex flex-col gap-6 py-14 md:pb-[20vh] md:pt-[16vh]">
        <Tilt className="mb-2 h-60 w-[13.5rem]">
          <Image
            src={data.photo}
            alt={data.photoAlt}
            width={216}
            height={240}
            className="h-full w-full object-cover grayscale transition-[filter] duration-500 hover:grayscale-0"
          />
        </Tilt>
        <Text
          as="h2"
          reveal
          text={data.title}
          className="font-display text-5xl font-bold tracking-[-0.025em] md:text-6xl xl:text-7xl"
        />
        {data.paragraphs.map((paragraph, i) => (
          <Text
            key={i}
            as="p"
            text={paragraph}
            className="max-w-[52ch] text-lg leading-relaxed"
          />
        ))}

        <dl className="mt-4 grid max-w-[34rem] grid-cols-2 gap-x-8 gap-y-6 border-y border-border py-6">
          {data.highlights.map((item, i) => (
            <div key={i} className="flex flex-col-reverse">
              <Text as="dt" text={item.label} className="text-sm text-text-muted" />
              <Text
                as="dd"
                text={item.value}
                className="font-display text-xl font-bold md:text-2xl"
              />
            </div>
          ))}
        </dl>
        <Text
          as="p"
          text={data.sky.note}
          className="max-w-[52ch] text-sm leading-relaxed text-text-muted"
        />
      </div>
    </section>
  );
}
