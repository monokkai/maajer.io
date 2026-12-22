import {
  siDotnet,
  siGithub,
  siGo,
  siInstagram,
  siNestjs,
  siRust,
  siSwift,
  siTypescript,
  siYoutube,
} from "simple-icons";
import { logos } from "./logos";

/**
 * A small rounded square with a picture in it: a one-colour logo (`path`, drawn in `fg`),
 * a logo in several colours (`svg`), or a letter when there is no logo.
 */
export type Tile = { bg: string; fg?: string; path?: string; svg?: string; letter?: string };

export const tileStyle = ({ bg, fg }: Tile) => `background:${bg};${fg ? `color:${fg};` : ""}`;

// simple-icons no longer ships the LinkedIn mark
const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.063 2.063 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z";

export const tiles = {
  handfit: { bg: "#111111", fg: "#b9f227", letter: "H" },
  monokky: { bg: "#0b1626", fg: "#ffffff", letter: "M" },
  rust: { bg: "#ffffff", fg: "#000000", path: siRust.path },
  go: { bg: "#00add8", fg: "#ffffff", path: siGo.path },
  nestjs: { bg: "#ffffff", fg: "#e0234e", path: siNestjs.path },
  dotnet: { bg: "#512bd4", fg: "#ffffff", path: siDotnet.path },
  typescript: { bg: "#3178c6", fg: "#ffffff", path: siTypescript.path },
  python: { bg: "#ffffff", svg: logos.python },
  swift: { bg: "#f05138", fg: "#ffffff", path: siSwift.path },
  kotlin: { bg: "#ffffff", svg: logos.kotlin },
  aws: { bg: "#ffffff", svg: logos.aws },
  youtube: { bg: "#ff0000", fg: "#ffffff", path: siYoutube.path },
  github: { bg: "#181717", fg: "#ffffff", path: siGithub.path },
  instagram: {
    bg: "linear-gradient(45deg, #ffb13b, #f5304b 45%, #a42bd0 80%, #5b51d8)",
    fg: "#ffffff",
    path: siInstagram.path,
  },
  linkedin: { bg: "#0a66c2", fg: "#ffffff", path: LINKEDIN_PATH },
} satisfies Record<string, Tile>;
