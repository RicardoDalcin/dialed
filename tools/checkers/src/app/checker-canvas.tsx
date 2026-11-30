import * as React from "react";

import { useToolcraftSelector } from "@/toolcraft/runtime/react";

import { buildCheckerGeometry, toSvgPathData } from "../patterns-engine";
import { readCheckerPattern } from "./checker-pattern";

/**
 * Live preview. Draws only the odd cells as one vector path: the even cells
 * are the runtime-owned Background, so toggling it gives true transparency.
 */
export function CheckerCanvas() {
  const values = useToolcraftSelector((state) => state.values);
  const width = useToolcraftSelector((state) => state.canvas.size.width);
  const height = useToolcraftSelector((state) => state.canvas.size.height);

  const pattern = React.useMemo(
    () => readCheckerPattern(values, { width, height }),
    [values, width, height],
  );
  // Colour and name edits must not rebuild geometry, so key it on shape inputs only.
  const shapeKey = JSON.stringify({ ...pattern, colors: { a: "", b: "" }, id: "", name: "" });
  const pathData = React.useMemo(
    () => toSvgPathData(buildCheckerGeometry(JSON.parse(shapeKey) as typeof pattern)),
    [shapeKey],
  );
  const clipId = React.useId();

  return (
    <svg
      data-toolcraft-product-output=""
      data-testid="checker-output"
      height="100%"
      preserveAspectRatio="none"
      style={{ display: "block", overflow: "visible" }}
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
    >
      {/* Intentional artistic boundary: the pattern is defined on the artboard. */}
      <clipPath id={clipId}>
        <rect height={height} width={width} />
      </clipPath>
      <path clipPath={`url(#${clipId})`} d={pathData} fill={pattern.colors.b} />
    </svg>
  );
}
