export function ContactButton({
  label = "Contact Me",
  href = "mailto:joelgjojo008@gmail.com",
}: {
  label?: string;
  href?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center justify-center rounded-full text-white font-medium uppercase tracking-widest px-5 py-2.5 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-xs sm:text-sm md:text-base transition-transform duration-300 hover:scale-105 select-none whitespace-nowrap shrink-0"
      style={{
        background:
          "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)",
        boxShadow:
          "0px 4px 4px rgba(181, 1, 167, 0.25), inset 4px 4px 12px #7721B1",
        outline: "2px solid white",
        outlineOffset: "-3px",
      }}
    >
      {label}
    </a>
  );
}

export function LiveProjectButton({
  label = "Live Project",
  href = "https://vyqo-dsgn.vercel.app",
  variant = "light",
}: {
  label?: string;
  href?: string;
  variant?: "light" | "dark";
}) {
  const variantClasses =
    variant === "dark"
      ? "border-[#0C0C0C] text-[#0C0C0C] hover:bg-[#0C0C0C]/10"
      : "border-[#D7E2EA] text-[#D7E2EA] hover:bg-[#D7E2EA]/10";

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center justify-center rounded-full border-2 font-medium uppercase tracking-widest px-8 py-3 sm:px-10 sm:py-3.5 text-sm sm:text-base transition-colors duration-300 select-none whitespace-nowrap ${variantClasses}`}
    >
      {label}
    </a>
  );
}
