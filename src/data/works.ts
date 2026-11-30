import type { ImageMetadata } from 'astro';
import cliImg from '../assets/works/cli.png';
import csConsoleImg from '../assets/works/cs-console.png';
import fitnessImg from '../assets/works/fitness-site.png';
import ticketsImg from '../assets/works/inprogress.jpg';
import microsImg from '../assets/works/micros.png';
import mockmateImg from '../assets/works/mockmate.png';

export type Work = {
	slug: string;
	name: string;
	/** Short type label under the name, e.g. "Library". */
	kind: string;
	description: string;
	tags: string[];
	/** Project link (the owner's original links). No link = shown as "no public repo". */
	href?: string;
	/** Screenshot from the previous portfolio site. */
	image?: ImageMetadata;
	status?: string;
	/** Services the project is split into, each with its own repo (shown as a badge row of links). */
	services?: { name: string; href: string }[];
	/** Kept in the data but not shown on the site (owner's call, for now). */
	hidden?: boolean;
};

/** What the Works island receives: the image becomes an optimized URL. */
export type WorkView = Omit<Work, 'image'> & { imageSrc?: string };

export const repoLabel = (w: { href?: string }) => (w.href ? w.href.replace(/^https?:\/\//, '') : 'no public repo');

export const works: Work[] = [
	{
		slug: 'mobile-git-core',
		name: 'Mobile Git Core',
		kind: 'Rust engine',
		description:
			'Rust engine for a native mobile Git client and code editor: paste an HTTPS or SSH URL, clone the repo onto the device, edit files, stage whole files or single hunks, commit, pick a branch and push. Built on libgit2 and exposed to Swift through UniFFI, shipped as an XCFramework + Swift Package, with Kotlin bindings for Android planned. Security-first: sandboxed file access, HTTPS/SSH-only transport with TLS and host-key checks, and secrets that are never stored.',
		tags: ['Rust', 'libgit2', 'UniFFI', 'Swift', 'iOS', 'XCFramework'],
		href: 'https://github.com/monokkai/mobile-git-core',
		status: 'In progress',
	},
	{
		slug: 'mockmate',
		name: 'Mockmate',
		kind: 'Library',
		description:
			'Universal library for generating test data with filtering and customization. Supports JS, TS, and React.',
		tags: ['TypeScript', 'React', 'Library'],
		href: 'https://github.com/monokkai/mockmate',
		hidden: true,
		image: mockmateImg,
	},
	{
		slug: 'devsecops-cli',
		name: 'DevSecOps CLI Tool',
		kind: 'CLI tool',
		description:
			'Fast Rust-powered CLI for git workflows, Docker container management, security scanning, JWT generation, and HTTP requests — all in one tool.',
		tags: ['Rust', 'Terminal', 'CLI'],
		href: 'https://github.com/monokkai/devsecops-cli',
		hidden: true,
		image: cliImg,
	},
	{
		slug: 'metrics-pipeline',
		name: 'Go & C++ Metrics Pipeline',
		kind: 'Backend',
		description:
			'Distributed metrics processing pipeline built with Go and C++. Go service handles API and orchestration, while C++ worker performs compute-heavy metric aggregation. Fully containerized with Docker, deployed on Kubernetes, and integrated with Prometheus for observability.',
		tags: ['Go', 'C++', 'Docker', 'Kubernetes', 'Prometheus'],
		href: 'https://github.com/monokkai/go-cpp-metrics-pipeline',
	},
	{
		slug: 'e2e-tickets',
		name: 'E2E Tickets Selling App',
		kind: 'Web app',
		description: 'Full-stack ticketing platform for concerts and sports events.',
		tags: ['Kafka', 'RabbitMQ', 'gRPC', 'Redis', 'Auth'],
		href: 'https://github.com/monokkai/e2e-tickets-app',
		hidden: true,
		image: ticketsImg,
		status: 'In progress',
	},
	{
		slug: 'nestjs-microservices',
		name: 'NestJS Microservices',
		kind: 'Backend',
		description: 'Distributed system with separate services for chat, orders, products, reviews, and auth.',
		tags: ['NestJS', 'Docker', 'NGINX'],
		href: 'https://github.com/monokkai/Nest.js-Microservices-Arcitecture',
		image: microsImg,
	},
	{
		slug: 'fitness-site',
		name: 'Fitness Site',
		kind: 'Web app',
		description:
			'Full-stack fitness platform with auth, workout tracking, and nutrition endpoints. Built as microservices: an API gateway in front of nine services, with a Next.js frontend.',
		tags: ['Next.js', 'TypeScript', 'C#', 'Go', 'NGINX', 'Docker'],
		services: [
			{ name: 'API gateway', href: 'https://github.com/monokkai/Fitness-Site-Api-Gateway-Service' },
			{ name: 'auth', href: 'https://github.com/monokkai/Fitness-Site-Auth-Service' },
			{ name: 'users', href: 'https://github.com/monokkai/Fitness-Site-Users-Service' },
			{ name: 'training', href: 'https://github.com/monokkai/Fitness-Site-Training-Service' },
			{ name: 'rewards', href: 'https://github.com/monokkai/Fitness-Site-Rewards-Service' },
			{ name: 'notification', href: 'https://github.com/monokkai/Fitness-Site-Notification-Service' },
			{ name: 'cookie', href: 'https://github.com/monokkai/Fitness-Site-Cookie-Service' },
			{ name: 'guards', href: 'https://github.com/monokkai/Fitness-Site-Guards-Service' },
			{ name: 'NGINX', href: 'https://github.com/monokkai/Fitness-Site-Nginx-Service' },
		],
		href: 'https://github.com/monokkai/fitness-site-front',
		image: fitnessImg,
	},
];

export const oldWorks: Work[] = [
	{
		slug: 'file-manager',
		name: 'C# Console File Manager',
		kind: 'Console app',
		description: 'Command-line file management application.',
		tags: ['C#'],
		image: csConsoleImg,
	},
];
