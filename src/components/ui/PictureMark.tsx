"use client";

import { useEffect, useRef } from "react";
import { drawCropped, PICTURES, type PictureName } from "@/components/intro/pictures";

// One of the intro's line drawings as a small mark, cropped to the drawing so its left edge meets the text's.
// Give it a height; the width follows the drawing. Drawn in black, inverted in dark mode (globals.css).
export function PictureMark({ name, className = "" }: { name: PictureName; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Strokes drawn for a full-screen picture are too thin at this size.
    if (ref.current) drawCropped(ref.current, PICTURES[name], 1.6);
  }, [name]);
  return <canvas ref={ref} aria-hidden="true" className={`picture-mark ${className}`} />;
}
