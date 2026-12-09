import localFont from "next/font/local";

/**
 * Fraunces (SIL OFL, see fonts/OFL.txt): display face for landing headlines only; the rest of the site stays
 * Plus Jakarta Sans. Latin subset of the variable file with the `opsz` axis, so large headlines get the
 * high-contrast optical size automatically. Self-hosted: no request to Google at runtime.
 *
 * The italic is a separate family so it is NOT preloaded: it only serves the accent word of a headline.
 */
export const fraunces = localFont({
  src: [{ path: "./fonts/fraunces-latin-opsz-normal.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const frauncesItalic = localFont({
  src: [{ path: "./fonts/fraunces-latin-opsz-italic.woff2", style: "italic", weight: "100 900" }],
  variable: "--font-fraunces-italic",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
});
