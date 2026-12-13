import { SOCIAL_LINKS } from "../consts";

export type DioramaLink = {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  nodes: string[];
};

export const DIORAMA_MODEL_URL = "/models/diorama.glb";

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
