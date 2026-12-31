import { useEffect, useState } from "react";
import FadeIn from "./FadeIn";
import { LiveProjectButton } from "./Buttons";

type Hackathon = {
  num: string; // "01"
  name: string;
  year: string;
  result: string; // short badge, e.g. "Winner (Team)"
  role: string; // what I did
  story: string; // 3-5 sentences
  highlights: string[]; // 2-4 short bullets
  images: string[]; // paths like "/assets/Hackathons/hackp-1.JPG"
  link?: string; // GitHub / demo / certificate
  linkLabel?: string;
};

const hackathons: Hackathon[] = [
  {
    num: "01",
    name: "Hac'KP 2026 (Kerala Police National Hackathon)",
    year: "2026",
    result: "Winner (Team)",
    role: "Solo at first, then Front-End on the finals team",
    story:
      "My first hackathon. I entered solo and I cleared the regional pitch, made the top 215 out of 1500 participants, then the top 50 for the Grand Finale. In the final I chose Track 7 (Cross-Device Entity Resolution & Network Mapping) and took the Front-End role on a team. We won, I attended the 4-day bootcamp (6-9 Oct), and received the prize at c0c0n 2026.",
    highlights: [
      "Top 215 of 1500",
      "Top 50 for Grand Finale",
      "Team win, Front-End role",
      "Prize received at c0c0n 2026",
    ],
    images: [
      "/assets/Hackathons/hackp-1.JPG",
      "/assets/Hackathons/hackp-2.jpg",
    ],
  },
  {
    num: "02",
    name: "HackerRank Orchestrate (Oct → Dec 2026)",
    year: "2026",
    result: "Rank #1005 → #75",
    role: "Solo",
    story:
      "Ranked #1005 of 4,094 in October. I read the judge feedback line by line, fixed what was weak (testing, validation, explaining my own system), and came back in December to rank #75 of 4,459 with a score of about 79.9/100, up from 57.4.",
    highlights: [
      "#1005 of 4,094 (Oct)",
      "#75 of 4,459 (Dec)",
      "57.4 → 79.9 / 100",
      "Built an LLM investigator with a deterministic engine",
    ],
    images: [
      "/assets/Hackathons/orchestrate-2.png",
      "/assets/Hackathons/orchestrate-1.png",
    ],
  },
  // {
  //   num: "03",
  //   name: "",
  //   year: "",
  //   result: "",
  //   role: "",
  //   story: "",
  //   highlights: ["", ""],
  //   images: [
  //     "/assets/Hackathons/example-1.jpg",
  //     "/assets/Hackathons/example-2.jpg",
  //   ],
  //   link: "",
  //   linkLabel: "View Project",
  // },
  // {
  //   num: "04",
  //   name: "",
  //   year: "",
  //   result: "",
  //   role: "",
  //   story: "",
  //   highlights: ["", ""],
  //   images: [
  //     "/assets/Hackathons/example-3.jpg",
  //     "/assets/Hackathons/example-4.jpg",
  //   ],
  //   link: "",
  //   linkLabel: "View Certificate",
  // },
];

function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e: MediaQueryListEvent) =>
      setPrefersReduced(e.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  return prefersReduced;
}

function HackathonImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  const fileName = src.split("/").pop() ?? src;

  if (failed || !src) {
    return (
      <div
        data-cursor="image"
        role="img"
        aria-label={alt}
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden p-6 text-center text-white ${className}`}
        style={{
          background:
            "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)",
        }}
      >
        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-white/80">
          Photo coming soon
        </span>
        <span className="mt-1 font-mono text-[10px] sm:text-xs text-white/55 break-all max-w-full">
          {fileName}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      data-cursor="image"
      onError={() => setFailed(true)}
      className={`block w-full object-cover ${className}`}
    />
  );
}

export default function HackathonsSection() {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <section
      id="hackathons"
      className="bg-white text-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 relative z-10 px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
    >
      <FadeIn
        duration={prefersReduced ? 0 : 0.7}
        y={prefersReduced ? 0 : 40}
      >
        <h2
          className="font-black uppercase leading-none tracking-tight text-center mb-16 sm:mb-20 md:mb-28 text-[#0C0C0C]"
          style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}
        >
          Hackathons
        </h2>
      </FadeIn>

      <div className="max-w-5xl mx-auto divide-y divide-[#0C0C0C]/15">
        {hackathons.map((hackathon, i) => {
          const isReversed = i % 2 === 1;
          const [primaryImage, ...otherImages] = hackathon.images;

          return (
            <FadeIn
              key={hackathon.num}
              delay={prefersReduced ? 0 : i * 0.1}
              duration={prefersReduced ? 0 : 0.7}
              y={prefersReduced ? 0 : 30}
            >
              <article className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center py-10 sm:py-12 md:py-16">
                {/* Text column */}
                <div
                  className={`flex flex-col gap-4 sm:gap-5 ${
                    isReversed ? "md:order-2" : "md:order-1"
                  }`}
                >
                  {/* Number, Year & Result badge */}
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <span
                      className="font-black text-[#0C0C0C] leading-none shrink-0"
                      style={{ fontSize: "clamp(3rem, 8vw, 110px)" }}
                    >
                      {hackathon.num}
                    </span>

                    <div className="flex flex-col items-start sm:items-end gap-2 pb-1">
                      <span className="font-mono text-xs sm:text-sm uppercase tracking-widest text-[#0C0C0C]/50">
                        {hackathon.year}
                      </span>
                      <span
                        className="inline-flex items-center justify-center rounded-full text-white font-medium uppercase tracking-widest px-4 py-1.5 text-[11px] sm:text-xs select-none whitespace-nowrap"
                        style={{
                          background:
                            "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)",
                          boxShadow:
                            "0px 4px 10px rgba(181, 1, 167, 0.22), inset 2px 2px 8px #7721B1",
                          outline: "1.5px solid rgba(255, 255, 255, 0.85)",
                          outlineOffset: "-2px",
                        }}
                      >
                        {hackathon.result}
                      </span>
                    </div>
                  </div>

                  {/* Title & Role */}
                  <div className="flex flex-col gap-1.5">
                    <h3
                      className="font-bold uppercase text-[#0C0C0C] leading-tight"
                      style={{ fontSize: "clamp(1.25rem, 2.4vw, 2rem)" }}
                    >
                      {hackathon.name}
                    </h3>
                    <p className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#0C0C0C]/60">
                      Role: {hackathon.role}
                    </p>
                  </div>

                  {/* Story */}
                  <p
                    className="font-light leading-relaxed text-[#0C0C0C]/70"
                    style={{ fontSize: "clamp(0.9rem, 1.4vw, 1.125rem)" }}
                  >
                    {hackathon.story}
                  </p>

                  {/* Highlights */}
                  {hackathon.highlights.length > 0 && (
                    <ul className="space-y-1.5 pt-1 font-mono text-xs sm:text-[13px] text-[#0C0C0C]/80">
                      {hackathon.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2.5"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              background:
                                "linear-gradient(135deg, #B600A8 0%, #FF7A1A 100%)",
                            }}
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Optional Link */}
                  {hackathon.link && (
                    <div className="pt-2">
                      <LiveProjectButton
                        href={hackathon.link}
                        label={hackathon.linkLabel ?? "View Project"}
                        variant="dark"
                      />
                    </div>
                  )}
                </div>

                {/* Image gallery column */}
                {hackathon.images.length > 0 && (
                  <div
                    className={`flex flex-col gap-3 sm:gap-4 ${
                      isReversed ? "md:order-1" : "md:order-2"
                    }`}
                  >
                    {primaryImage !== undefined && (
                      <HackathonImage
                        key={primaryImage}
                        src={primaryImage}
                        alt={`${hackathon.name} photo 1`}
                        className="rounded-[40px] aspect-[16/10]"
                      />
                    )}

                    {otherImages.length > 0 && (
                      <div
                        className={`grid gap-3 sm:gap-4 ${
                          otherImages.length === 1
                            ? "grid-cols-1"
                            : "grid-cols-2"
                        }`}
                      >
                        {otherImages.map((imgSrc, imgIdx) => (
                          <HackathonImage
                            key={imgSrc}
                            src={imgSrc}
                            alt={`${hackathon.name} photo ${imgIdx + 2}`}
                            className={
                              otherImages.length === 1
                                ? "rounded-[28px] sm:rounded-[32px] aspect-[4/3] object-[50%_36%]"
                                : "rounded-[24px] sm:rounded-[28px] aspect-[4/3]"
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            </FadeIn>
          );
        })}
      </div>
    </section>
  );
}
