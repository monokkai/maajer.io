import { SOCIAL_LINKS } from "../consts";

/** A page or site that an object in the home page diorama opens. */
export type DioramaLink = {
  id: string;
  /** Shown in the pixel label while the object is hovered or tapped */
  label: string;
  href: string;
  external?: boolean;
  /** Names of the glb nodes that make up the object; they highlight and open together */
  nodes: string[];
};

/** The 3D model of the diorama, built from Kenney's CC0 kits and recoloured to the site palette. */
export const DIORAMA_MODEL_URL = "/models/diorama.glb";

/** A render of the diorama, shown when the browser cannot draw 3D. */
export const DIORAMA_STILL_URL = "/images/diorama-still.jpg";

export const DIORAMA_LINKS: DioramaLink[] = [
  { id: "about", label: "about me", href: "#about", nodes: ["me"] },
  { id: "works", label: "works", href: "/works", nodes: ["laptop"] },
  { id: "monokky", label: "monokky app", href: "/works", nodes: ["phone"] },
  { id: "blog", label: "blog", href: "/blog", nodes: ["books"] },
  { id: "gear", label: "gear", href: "/gear", nodes: ["lamp"] },
  {
    id: "github",
    label: "github",
    href: SOCIAL_LINKS.github,
    external: true,
    nodes: ["board"],
  },
];
