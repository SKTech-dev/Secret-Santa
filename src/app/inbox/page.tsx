"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { localPrefs, storage } from "@/lib/storage";
import { GiftIcon } from "@/components/gift-icon";

/**
 * PWA start_url entrypoint (/santa/inbox).
 * Launches returning users straight back to their own Christmas tree inbox
 * using the username saved in localStorage (or their active session cookie).
 */
export default function PwaInboxRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const resolveDestination = async () => {
      const saved = localPrefs.getActiveUsername();
      if (saved) {
        router.replace(`/${encodeURIComponent(saved)}/inbox`);
        return;
      }

      try {
        const session = await storage.getSession();
        if (!active) return;
        if (session.username) {
          localPrefs.setActiveUsername(session.username);
          router.replace(`/${encodeURIComponent(session.username)}/inbox`);
          return;
        }
      } catch {
        // Fall through to landing page
      }

      if (active) {
        router.replace("/");
      }
    };

    void resolveDestination();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center text-center">
      <div className="flex h-20 w-20 animate-pulse items-center justify-center rounded-3xl border border-[#f4c430]/40 bg-[#f4c430]/12 shadow-[0_0_32px_rgba(244,196,48,0.25)]">
        <GiftIcon type="gift" size={52} />
      </div>
      <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#fde68a]">
        <Sparkles className="h-4 w-4 text-[#f4c430]" />
        Opening your Christmas tree...
      </p>
    </main>
  );
}
