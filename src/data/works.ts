import type { ImageMetadata } from "astro";
import agendaImg from "../assets/works/agenda-app.jpg";
import csConsoleImg from "../assets/works/cs-console.png";
import fitnessImg from "../assets/works/fitness-site.png";
import ticketsImg from "../assets/works/inprogress.jpg";
import microsImg from "../assets/works/micros.png";
import { tiles, type Tile } from "./tiles";

export type Work = {
  slug: string;
  name: string;
  tile: Tile;
  kind: string;
  description: string;
  tags: string[];
  href?: string;
  image?: ImageMetadata;
  status?: string;
  hidden?: boolean;
};

export const works: Work[] = [
  {
    slug: "HandFit",
    name: "HandFit",
    tile: tiles.dumbbell,
    kind: "Web app",
    description:
      "Full-stack fitness platform with auth, workout tracking, and nutrition endpoints. Built as microservices: an API gateway in front of nine services, with a Next.js frontend.",
    tags: ["Next.js", "TypeScript", "C#", "Go", "NGINX", "Docker"],
    href: "https://github.com/monokkai/HandFit",
    image: fitnessImg,
  },
  {
    slug: "agenda-app",
    name: "Monokky",
    tile: tiles.calendar,
    kind: "Mobile app",
    description:
      "Cross-platform app for creating agendas, tasks and events - this is the iOS version. Plan your day on a year wall with streaks, track habits, keep daily notes and a journal, run projects with milestones and a Kanban board, and see what your subscriptions cost per month. Offline-first: everything lives in a local database on the device, with JSON backups you own.",
    tags: ["Swift", "SwiftUI", "Kotlin", "Android", "iOS"],
    image: agendaImg,
    status: "In progress",
  },
  {
    slug: "mobile-git-core",
    name: "Mobile Git Core",
    tile: tiles.branch,
    kind: "Rust engine",
    description:
      "Rust engine for a native mobile Git client and code editor: paste an HTTPS or SSH URL, clone the repo onto the device, edit files, stage whole files or single hunks, commit, pick a branch and push. Built on libgit2 and exposed to Swift through UniFFI, shipped as an XCFramework + Swift Package, with Kotlin bindings for Android planned. Security-first: sandboxed file access, HTTPS/SSH-only transport with TLS and host-key checks, and secrets that are never stored.",
    tags: ["Rust", "libgit2", "UniFFI", "Swift", "iOS", "XCFramework"],
    href: "https://github.com/monokkai/mobile-git-core",
    status: "In progress",
  },
  {
    slug: "metrics-pipeline",
    name: "Go & C++ Metrics Pipeline",
    tile: tiles.bars,
    kind: "Backend",
    description:
      "Distributed metrics processing pipeline built with Go and C++. Go service handles API and orchestration, while C++ worker performs compute-heavy metric aggregation. Fully containerized with Docker, deployed on Kubernetes, and integrated with Prometheus for observability.",
    tags: ["Go", "C++", "Docker", "Kubernetes", "Prometheus"],
    href: "https://github.com/monokkai/go-cpp-metrics-pipeline",
  },
  {
    slug: "e2e-tickets",
    name: "E2E Tickets Selling App",
    tile: tiles.ticket,
    kind: "Web app",
    description:
      "Full-stack ticketing platform for concerts and sports events.",
    tags: ["Kafka", "RabbitMQ", "gRPC", "Redis", "Auth"],
    href: "https://github.com/monokkai/e2e-tickets-app",
    hidden: true,
    image: ticketsImg,
    status: "In progress",
  },
  {
    slug: "nestjs-microservices",
    name: "NestJS Microservices",
    tile: tiles.services,
    kind: "Backend",
    description:
      "Distributed system with separate services for chat, orders, products, reviews, and auth.",
    tags: ["NestJS", "Docker", "NGINX"],
    href: "https://github.com/monokkai/Nest.js-Microservices-Arcitecture",
    image: microsImg,
  },
];

export const oldWorks: Work[] = [
  {
    slug: "file-manager",
    name: "C# Console File Manager",
    tile: tiles.terminal,
    kind: "Console app",
    description: "Command-line file management application.",
    tags: ["C#"],
    image: csConsoleImg,
  },
];

const visible = (w: Work) => !w.hidden;
export const visibleWorks = works.filter(visible);
export const visibleOldWorks = oldWorks.filter(visible);
