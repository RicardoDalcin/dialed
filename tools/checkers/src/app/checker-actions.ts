import type { ToolcraftProductExportRenderer } from "@/toolcraft/runtime";
import type { ToolcraftPanelActionHandler } from "@/toolcraft/runtime/react";

import { buildCheckerGeometry } from "../patterns-engine";
import { SPEC_ACTIONS } from "./checker-controls";
import { readCheckerDocument, readCheckerPattern } from "./checker-pattern";

/** PNG/JPG export: the runtime paints Background, we paint the odd cells in world space. */
export const checkerRasterRenderer: ToolcraftProductExportRenderer = {
  baseFileName: "checker",
  renderFrame: ({ context, frame, signal, state }) => {
    signal.throwIfAborted();
    const geometry = buildCheckerGeometry(readCheckerPattern(state.values, state.canvas.size));
    context.save();
    context.translate(frame.x, frame.y);
    context.scale(frame.width / geometry.width, frame.height / geometry.height);
    // Same artistic boundary as the live preview's clip path.
    context.beginPath();
    context.rect(0, 0, geometry.width, geometry.height);
    context.clip();
    context.fillStyle = geometry.foreground;
    context.beginPath();
    for (const ring of geometry.cells) {
      context.moveTo(ring[0] ?? 0, ring[1] ?? 0);
      for (let i = 2; i < ring.length; i += 2) context.lineTo(ring[i] ?? 0, ring[i + 1] ?? 0);
      context.closePath();
    }
    context.fill();
    context.restore();
  },
};

/**
 * The spec is product data rather than a rendered artifact. Toolcraft only
 * lets its runtime create file downloads, so the spec leaves via the clipboard.
 */
export const onCheckerPanelAction: ToolcraftPanelActionHandler = async ({ action, reportFeedback, state }) => {
  if (action.value !== SPEC_ACTIONS.copy) return;
  const doc = readCheckerDocument(state.values, state.canvas.size);
  try {
    await navigator.clipboard.writeText(`${JSON.stringify(doc, null, 2)}\n`);
  } catch {
    reportFeedback({ code: "clipboard-unavailable", message: "The browser blocked clipboard access." });
  }
};
