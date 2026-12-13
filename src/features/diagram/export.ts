import { toPng, toSvg } from "html-to-image";
import type { Rect } from "@xyflow/react";
export async function download(bounds: Rect, format: "png" | "svg") {
  const canvas = document.querySelector<HTMLElement>(".react-flow__viewport");
  if (!canvas) throw Error("Canvas unavailable");
  const width = bounds.width + 100,
    height = bounds.height + 100;
  const url = await (format === "png" ? toPng : toSvg)(canvas, {
    width,
    height,
    pixelRatio: Math.min(2, 8000 / Math.max(width, height)),
    backgroundColor: "#fafaff",
    style: {
      transform:
        "translate(" + (50 - bounds.x) + "px," + (50 - bounds.y) + "px)",
    },
  });
  const a = document.createElement("a");
  a.href = url;
  a.download = "schema." + format;
  a.click();
}
