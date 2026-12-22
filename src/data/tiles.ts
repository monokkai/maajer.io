import {
  siGithub,
  siGo,
  siInstagram,
  siRust,
  siSwift,
  siTypescript,
  siYoutube,
} from "simple-icons";
import { logos } from "./logos";

/**
 * A small rounded square with a picture in it: a one-colour logo (`path`), a logo in several
 * colours (`svg`), or a line drawing (`line`). `path` and `line` are drawn in `fg`.
 */
export type Tile = { bg: string; fg?: string; path?: string; svg?: string; line?: string };

export const tileStyle = ({ bg, fg }: Tile) => `background:${bg};${fg ? `color:${fg};` : ""}`;

// simple-icons no longer ships the LinkedIn mark
const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.063 2.063 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z";

export const tiles = {
  // projects: one simple drawing each, taken from what the project does
  dumbbell: { bg: "#111111", fg: "#b9f227", line: "M7 6.5v11M17 6.5v11M3 9.5v5M21 9.5v5M7 12h10" },
  calendar: {
    bg: "#3f9168",
    fg: "#ffffff",
    line: "M6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5ZM8 3v4M16 3v4M8.5 13.5l2.5 2.5 4.5-4.5",
  },
  branch: {
    bg: "#ee6a4a",
    fg: "#ffffff",
    line: "M7 8.5v7M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM7 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 8.5c0 4-3 5-10 5.5",
  },
  bars: { bg: "#2fa4c7", fg: "#ffffff", line: "M5 20v-5M12 20V4M19 20v-9" },
  services: {
    bg: "#e25b78",
    fg: "#ffffff",
    line: "M12 7v3.5M10 14l-3 2.5M14 14l3 2.5M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 15a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM5.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  },
  terminal: { bg: "#7a63d6", fg: "#ffffff", line: "M5 6.5l5.5 5.5L5 17.5M13 18h6.5" },
  ticket: {
    bg: "#d9a02f",
    fg: "#ffffff",
    line: "M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7ZM14.5 7v10",
  },
  // stack: original logos on white
  typescript: { bg: "#ffffff", fg: "#3178c6", path: siTypescript.path },
  python: { bg: "#ffffff", svg: logos.python },
  swift: { bg: "#ffffff", fg: "#f05138", path: siSwift.path },
  go: { bg: "#ffffff", fg: "#00add8", path: siGo.path },
  aws: { bg: "#ffffff", svg: logos.aws },
  kotlin: { bg: "#ffffff", svg: logos.kotlin },
  rust: { bg: "#ffffff", fg: "#000000", path: siRust.path },
  // links
  youtube: { bg: "#ff0000", fg: "#ffffff", path: siYoutube.path },
  github: { bg: "#181717", fg: "#ffffff", path: siGithub.path },
  instagram: {
    bg: "linear-gradient(45deg, #ffb13b, #f5304b 45%, #a42bd0 80%, #5b51d8)",
    fg: "#ffffff",
    path: siInstagram.path,
  },
  linkedin: { bg: "#0a66c2", fg: "#ffffff", path: LINKEDIN_PATH },
} satisfies Record<string, Tile>;
