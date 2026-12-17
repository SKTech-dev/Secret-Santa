import { SKTECH_WEBSITE_URL } from "@/lib/constants";

export function BrandFooter({ className = "" }: { className?: string }) {
  return (
    <footer
      className={`mt-auto pt-5 text-center text-[11px] leading-relaxed text-slate-400/90 ${className}`}
    >
      <p>
        Crafted by{" "}
        <a
          href={SKTECH_WEBSITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#fde68a] underline decoration-[#f4c430]/40 underline-offset-2 transition hover:text-[#f4c430]"
        >
          sktech.lk
        </a>
      </p>
    </footer>
  );
}
