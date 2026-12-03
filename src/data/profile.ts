import {
  siGithub,
  siInstagram,
  siYoutube,
  type SimpleIcon,
} from "simple-icons";
import { SOCIAL_LINKS } from "../consts";

export type SkillLevel = "Experienced" | "Intermediate" | "Basic";

export const skills: { name: string; level: SkillLevel }[] = [
  { name: "TypeScript", level: "Experienced" },
  { name: "Python", level: "Intermediate" },
  { name: "Swift (UIKit)", level: "Intermediate" },
  { name: "Go", level: "Intermediate" },
  { name: "AWS", level: "Basic" },
  { name: "Kotlin", level: "Basic" },
  { name: "Rust", level: "Basic" },
];

export type Social = {
  label: string;
  handle: string;
  href: string;
  icon: SimpleIcon;
};

export const socials: Social[] = [
  {
    label: "YouTube",
    handle: "@itismaaj",
    href: SOCIAL_LINKS.youtube,
    icon: siYoutube,
  },
  {
    label: "Instagram",
    handle: "@dimaajer0",
    href: SOCIAL_LINKS.instagram,
    icon: siInstagram,
  },
  {
    label: "GitHub",
    handle: "@monokkai",
    href: SOCIAL_LINKS.github,
    icon: siGithub,
  },
];
