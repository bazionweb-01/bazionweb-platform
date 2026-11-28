// Central font registry — one module per family used by the five public-site designs.
// Each design applies the `.variable` class on its root and consumes the CSS var,
// e.g. `[font-family:var(--f-playfair)]`.
import {
  Playfair_Display,
  Source_Sans_3,
  Sora,
  Inter,
  Fraunces,
  IBM_Plex_Mono,
  Archivo_Black,
  Space_Grotesk,
  JetBrains_Mono,
  Outfit,
} from "next/font/google";

export const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--f-playfair",
  display: "swap",
  style: ["normal", "italic"],
});

export const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--f-source",
  display: "swap",
});

export const sora = Sora({
  subsets: ["latin"],
  variable: "--f-sora",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--f-inter",
  display: "swap",
});

export const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--f-fraunces",
  display: "swap",
  style: ["normal", "italic"],
});

export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--f-plex",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  variable: "--f-archivo",
  weight: "400",
  display: "swap",
});

export const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--f-grotesk",
  display: "swap",
});

export const jetMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--f-jet",
  display: "swap",
});

// Design 6 (bazionweb.com clone) — Inter for body, Outfit for display.
export const d6Inter = Inter({
  subsets: ["latin"],
  variable: "--f-d6-inter",
  display: "swap",
});

export const d6Outfit = Outfit({
  subsets: ["latin"],
  variable: "--f-d6-outfit",
  display: "swap",
});
