import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Fonts the text flips through before settling. The display fonts are loaded in
 * index.html, subset to just the letters of the name (the `text=` param) so they
 * cost almost nothing. Each entry falls back to a generic family, so it still
 * changes look even if a font hasn't downloaded yet.
 */
const FONTS = [
  "'Playfair Display', Georgia, serif",
  "'Permanent Marker', cursive",
  "'Pacifico', cursive",
  "'Bebas Neue', Impact, sans-serif",
  "'Special Elite', 'Courier New', monospace",
  "'Abril Fatface', 'Times New Roman', serif",
  "'Righteous', sans-serif",
  "'Lobster', cursive",
];

/** Hold time for each font: 0.1s apiece for 1s, then slowing down over 1s (140+190+270+400ms) to settle. Fonts repeat if there are more steps than fonts. */
const STEPS = [100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 140, 190, 270, 400];

type Props = {
  text: string;
  /** ms before the first font swap */
  delay?: number;
  className?: string;
};

/**
 * "Font scroll" intro: the text swaps to a new typeface every 0.2s, slows down,
 * then lands on the site's main font. A transparent copy of the real text holds
 * the layout so nothing around it jumps, and screen readers only read that copy.
 */
export function FontCycleText({ text, delay = 300, className }: Props) {
  const reduceMotion = useReducedMotion();
  // 0..n-1 = cycling through fonts, n (STEPS.length) = settled on the main font
  const [step, setStep] = useState(reduceMotion ? STEPS.length : 0);

  useEffect(() => {
    if (reduceMotion) {
      setStep(STEPS.length);
      return;
    }
    setStep(0);
    const timers: number[] = [];
    let at = delay;
    STEPS.forEach((hold, i) => {
      at += hold;
      timers.push(window.setTimeout(() => setStep(i + 1), at));
    });
    return () => timers.forEach(clearTimeout);
  }, [text, delay, reduceMotion]);

  const settled = step >= STEPS.length;

  return (
    <span className={`relative inline-block ${className ?? ""}`}>
      <span className={settled ? undefined : "opacity-0"}>{text}</span>
      {!settled && (
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
          style={{ fontFamily: FONTS[step % FONTS.length], letterSpacing: "normal" }}
        >
          {text}
        </span>
      )}
    </span>
  );
}
