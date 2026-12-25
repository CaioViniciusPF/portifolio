import Image from "next/image";
import { Text } from "@/components/ui/Text";
import type { ProjectItem, ProjectsData } from "@/types";

interface ProjectsProps {
  data: ProjectsData;
}

const IMAGE_CLASSES: Partial<Record<ProjectItem["shape"], string>> = {
  mascot: "w-[78%]",
  screen: "mt-[14%] w-[96%] rounded",
};

export default function Projects({ data }: ProjectsProps) {
  return (
    <section id="projects" className="wrap">
      <Text
        as="h2"
        reveal
        text={data.title}
        className="-ml-[0.04em] pb-8 pt-20 font-display text-[clamp(3.5rem,11vw,10.5rem)] font-bold leading-[0.95] tracking-[-0.035em] md:pb-[14vh] md:pt-[20vh]"
      />

      {data.items.map((item, i) => (
        <article key={item.shape} data-atlas-stage className="pb-[14vh] md:min-h-[150vh] md:pb-0">
          <div
            className={`grid items-center gap-6 md:sticky md:top-0 md:h-svh md:gap-[clamp(1.75rem,6vw,6.5rem)] ${
              i % 2
                ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
                : "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
            }`}
          >
            <div
              data-atlas-slot={item.shape}
              className={`grid aspect-square w-[min(100%,56svh)] place-items-center justify-self-center md:w-[min(100%,82svh)] ${
                i % 2 ? "md:order-2" : ""
              }`}
            >
              {item.image && (
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  unoptimized
                  className={`h-auto ${IMAGE_CLASSES[item.shape] ?? ""}`}
                />
              )}
            </div>

            <div className="flex flex-col items-start gap-4">
              <Text
                as="h3"
                text={item.title}
                className="font-display text-4xl font-bold tracking-[-0.03em] [overflow-wrap:anywhere] md:text-5xl xl:text-7xl"
              />
              <Text as="p" text={item.context} className="text-text-muted" />
              <Text
                as="p"
                text={item.description}
                className="max-w-[44ch] text-lg leading-relaxed xl:text-xl"
              />
              <p className="max-w-[44ch] font-mono text-sm leading-relaxed text-text-muted">
                {item.tech.join(", ")}
              </p>
              {item.github && (
                <a
                  href={`https://${item.github}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${data.codeLabel}: ${item.title}`}
                  className="text-link"
                >
                  <Text text={data.codeLabel} />
                </a>
              )}
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${data.viewSiteLabel}: ${item.title}`}
                  className="text-link"
                >
                  <Text text={data.viewSiteLabel} />
                </a>
              )}
              {item.note && (
                <Text as="p" text={item.note} className="max-w-[44ch] text-sm text-text-muted" />
              )}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
