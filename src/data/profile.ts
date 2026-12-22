import { SOCIAL_LINKS } from "../consts";
import { tiles, type Tile } from "./tiles";

export type SkillLevel = "Experienced" | "Intermediate" | "Basic";

export const skills: { name: string; level: SkillLevel; tile: Tile }[] = [
  { name: "TypeScript", level: "Experienced", tile: tiles.typescript },
  { name: "Python", level: "Intermediate", tile: tiles.python },
  { name: "Swift (UIKit)", level: "Intermediate", tile: tiles.swift },
  { name: "Go", level: "Intermediate", tile: tiles.go },
  { name: "AWS", level: "Basic", tile: tiles.aws },
  { name: "Kotlin", level: "Basic", tile: tiles.kotlin },
  { name: "Rust", level: "Basic", tile: tiles.rust },
];

export type Social = { label: string; href: string; tile: Tile };

export const youtube: Social = {
  label: "YouTube @itismaaj",
  href: SOCIAL_LINKS.youtube,
  tile: tiles.youtube,
};

export const socials: Social[] = [
  { label: "GitHub @monokkai", href: SOCIAL_LINKS.github, tile: tiles.github },
  {
    label: "Instagram @diomaajer.es",
    href: SOCIAL_LINKS.instagram,
    tile: tiles.instagram,
  },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, tile: tiles.linkedin },
];
