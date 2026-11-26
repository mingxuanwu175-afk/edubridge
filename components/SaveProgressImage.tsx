"use client";

import { useState } from "react";
import { IMAGE_WIDTH, layoutProgressImage, type DrawOp, type Mark, type ProgressImageModel } from "@/lib/progress-image";

/**
 * F10 (PRD 4.4): draws the checklist into a canvas in this browser and downloads it as a
 * PNG. Nothing is sent anywhere. What can be drawn is decided by lib/progress-image.ts;
 * this only paints the instructions. Light background always, whatever the page theme.
 */
const COLORS: Record<Mark, { fill: string; stroke?: string }> = {
  done: { fill: "#16a34a" },
  satisfied: { fill: "#16a34a" },
  uncertain: { fill: "#f59e0b" },
  skipped: { fill: "#ffffff", stroke: "#f59e0b" },
  open: { fill: "#ffffff", stroke: "#a3a3a3" },
  missing: { fill: "#ffffff", stroke: "#a3a3a3" },
  none: { fill: "#e5e5e5" },
};

function paint(ctx: CanvasRenderingContext2D, op: DrawOp) {
  if (op.kind === "text") {
    ctx.font = op.font;
    ctx.fillStyle = op.color;
    ctx.fillText(op.text, op.x, op.y);
  } else if (op.kind === "bar") {
    ctx.fillStyle = "#e5e5e5";
    ctx.fillRect(op.x, op.y, op.w, op.h);
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(op.x, op.y, op.w * op.fraction, op.h);
  } else {
    const c = COLORS[op.mark];
    ctx.fillStyle = c.fill;
    ctx.fillRect(op.x, op.y, op.size, op.size);
    if (c.stroke) {
      ctx.strokeStyle = c.stroke;
      ctx.lineWidth = 3;
      ctx.strokeRect(op.x + 1.5, op.y + 1.5, op.size - 3, op.size - 3);
    }
    if (op.mark === "done") {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(op.x + op.size * 0.24, op.y + op.size * 0.52);
      ctx.lineTo(op.x + op.size * 0.43, op.y + op.size * 0.7);
      ctx.lineTo(op.x + op.size * 0.77, op.y + op.size * 0.32);
      ctx.stroke();
    }
  }
}

export function SaveProgressImage({ model, label, note, failed, fileName, asButton = false }: { model: ProgressImageModel | null; label: string; note: string; failed: string; fileName: string; /** restyle addendum 2: the home page shows it as a secondary button */ asButton?: boolean }) {
  const [error, setError] = useState(false);
  if (!model) return null;
  const save = async () => {
    setError(false);
    try {
      await document.fonts?.ready;
      const family = getComputedStyle(document.body).fontFamily || 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
      const probe = document.createElement("canvas").getContext("2d")!;
      const measure = (t: string, font: string) => {
        probe.font = font;
        return probe.measureText(t).width;
      };
      const { ops, height } = layoutProgressImage(model, measure, family);
      const canvas = document.createElement("canvas");
      canvas.width = IMAGE_WIDTH;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (const op of ops) paint(ctx, op);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("no image");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(true);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      <button type="button" onClick={() => void save()} className={asButton ? "btn btn-secondary w-full" : "self-start text-sm font-bold text-link underline-offset-2 hover:underline"}>
        {label}
      </button>
      <p className="text-sm leading-relaxed text-muted">{note}</p>
      {error && (
        <p role="alert" className="text-sm text-danger-ink">
          {failed}
        </p>
      )}
    </div>
  );
}
