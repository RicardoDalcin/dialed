import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { checkerRasterRenderer, onCheckerPanelAction } from "./checker-actions";
import { CheckerCanvas } from "./checker-canvas";
import { artboardRect } from "./checker-pattern";

export const appComposition = composeToolcraftApp(appSchema, {
  actions: { onPanelAction: onCheckerPanelAction },
  scene: {
    canvasContent: <CheckerCanvas />,
    rasterFrameRenderer: checkerRasterRenderer,
    renderDefaultCanvasMedia: false,
    sceneBoundsProvider: ({ state }) => [artboardRect(state.canvas.size)],
  },
});
