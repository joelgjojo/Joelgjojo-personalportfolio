import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import FadeIn from "./FadeIn";
import Magnet from "./Magnet";
import { ContactButton } from "./Buttons";
import HeroBackgroundGlow from "./HeroBackgroundGlow";

const links = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Hackathons", href: "#hackathons" },
  { label: "Contact", href: "#contact" },
];

export default function HeroSection() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const mq = window.matchMedia("(min-width: 768px)");
    const handleMqChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    mq.addEventListener("change", handleMqChange);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      mq.removeEventListener("change", handleMqChange);
    };
  }, [menuOpen]);

  return (
    <section
      id="home"
      className="h-screen supports-[height:100svh]:h-[100svh] min-h-[620px] flex flex-col justify-between relative overflow-hidden bg-[#0C0C0C]"
    >
      {/* Moving liquid iridescent background */}
      <HeroBackgroundGlow />

      {/* Navbar */}
      <header ref={headerRef} className="relative z-30">
        <FadeIn delay={0} y={-20}>
          <nav
            aria-label="Primary"
            className="relative flex items-center justify-between gap-4 px-5 sm:px-6 md:px-10 pt-5 sm:pt-6 md:pt-8"
          >
            <a
              href="#home"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 group shrink-0 whitespace-nowrap"
            >
              <img
                src="/assets/user.png"
                alt="Joel G Jojo"
                className="w-9 h-9 rounded-full object-cover border border-[#D7E2EA]/20 group-hover:border-[#B600A8] transition-colors"
              />
              <span className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-base lg:text-[1.25rem] xl:text-[1.4rem] group-hover:text-white transition-colors">
                JOEL G JOJO
              </span>
            </a>

            {/* Desktop navigation */}
            <div className="hidden md:flex items-center gap-5 lg:gap-6 xl:gap-8">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  data-cursor="link"
                  className="text-[#D7E2EA] font-medium uppercase tracking-wider text-[15px] lg:text-[1.25rem] xl:text-[1.4rem] hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D7E2EA]/25 bg-[#0C0C0C]/60 backdrop-blur-md text-[#D7E2EA] hover:border-[#B600A8] hover:text-white transition-colors shrink-0"
            >
              {menuOpen ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
            </button>

            {/* Mobile dropdown menu */}
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  id="mobile-nav-menu"
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                  className="md:hidden absolute top-full left-5 right-5 sm:left-6 sm:right-6 mt-3 rounded-2xl border border-[#D7E2EA]/15 bg-[#0C0C0C]/80 backdrop-blur-xl shadow-2xl overflow-hidden"
                >
                  <div className="flex flex-col divide-y divide-[#D7E2EA]/10 py-1">
                    {links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="px-6 py-3.5 text-[#D7E2EA] font-medium uppercase tracking-widest text-sm hover:bg-white/5 hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>
        </FadeIn>
      </header>

      {/* Hero Heading */}
      <div className="overflow-hidden px-5 sm:px-6 md:px-10 relative z-[2]">
        <FadeIn delay={0.15} y={40}>
          <h1 className="hero-heading font-black uppercase tracking-tight leading-none whitespace-nowrap w-full text-[14vw] sm:text-[15vw] md:text-[16vw] lg:text-[17.5vw] mt-6 sm:mt-4 md:-mt-5">
            Hi, i&apos;m joel
          </h1>
        </FadeIn>
      </div>

      {/* Hero Portrait with Magnet effect — outer div holds centering transform so Framer Motion doesn't override it */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-0 z-10 w-[min(85vw,340px)] sm:w-[380px] md:w-[440px] lg:w-[520px] pointer-events-auto"
        data-cursor="image"
      >
        <FadeIn delay={0.6} y={30} className="w-full">
          <Magnet
            padding={150}
            strength={3}
            activeTransition="transform 0.3s ease-out"
            inactiveTransition="transform 0.6s ease-in-out"
            className="w-full flex justify-center"
          >
            <img
              src="/assets/portrait.png"
              alt="Joel G Jojo — Designer & Developer"
              className="w-full h-auto object-contain select-none"
            />
          </Magnet>
        </FadeIn>
      </div>

      {/* Bottom bar */}
      <div className="flex justify-between items-end gap-3 px-5 sm:px-6 md:px-10 pb-7 sm:pb-8 md:pb-10 relative z-20">
        <FadeIn delay={0.35} y={20} className="min-w-0">
          <p
            className="text-[#D7E2EA] font-light uppercase tracking-wide leading-snug max-w-[180px] sm:max-w-[240px] md:max-w-[280px]"
            style={{ fontSize: "clamp(0.75rem, 1.4vw, 1.5rem)" }}
          >
            a multidisciplinary designer & developer driven by crafting striking visual systems
          </p>
        </FadeIn>

        <FadeIn delay={0.5} y={20} className="shrink-0">
          <ContactButton label="Contact Me" href="mailto:joelgjojo008@gmail.com" />
        </FadeIn>
      </div>
    </section>
  );
}
