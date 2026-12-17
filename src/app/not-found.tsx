import Link from "next/link";
import { Trees } from "lucide-react";
import { GiftIcon } from "@/components/gift-icon";
import { GlassCard } from "@/components/ui/card";
import { BrandFooter } from "@/components/brand-footer";
import { DEMO_USERNAME } from "@/lib/constants";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-between py-6">
      <div className="my-auto w-full">
        <GlassCard className="p-7 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#f4c430]/35 bg-[#f4c430]/10">
            <GiftIcon type="star" size={50} />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#f4c430]">
            Lost in the Snow
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            Christmas Tree Not Found
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            We couldn&rsquo;t find a Secret Santa tree at this link. Double-check
            the spelling or create your very own glowing tree in seconds!
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/"
              className="btn-festive-bg inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#fde68a]/40 text-sm font-bold text-white transition hover:brightness-105"
            >
              <Trees className="h-4 w-4" />
              Create My Christmas Tree
            </Link>
            <Link
              href={`/${DEMO_USERNAME}`}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl text-xs font-semibold text-[#fde68a] transition hover:bg-white/8"
            >
              Visit Demo Tree (Kasun) →
            </Link>
          </div>
        </GlassCard>
      </div>
      <BrandFooter />
    </main>
  );
}
