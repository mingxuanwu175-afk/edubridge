"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";

/** F18: a made link, shown in full so it can be copied by hand, with a copy button. */
export function PeerCopyLink({ url, label, copied, failed }: { url: string; label: string; copied: string; failed: string }) {
  const [state, setState] = useState<"idle" | "ok" | "failed">("idle");
  return (
    <div className="mt-3 flex flex-col gap-2">
      <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="field w-full px-3 py-2 text-base" aria-label={label} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={async () => setState((await copyText(url)) ? "ok" : "failed")}>
          {label}
        </button>
        {state !== "idle" && (
          <p role="status" className="text-sm text-muted">
            {state === "ok" ? copied : failed}
          </p>
        )}
      </div>
    </div>
  );
}
