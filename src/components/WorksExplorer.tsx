import { useState } from "react";
import { repoLabel, type WorkView } from "../data/works";

type Work = WorkView;

interface Props {
  works: Work[];
  older: Work[];
}

const Arrow = ({ size = 12 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    aria-hidden="true"
  >
    <path
      d="M3.5 2.5h6v6M9.5 2.5 2.5 9.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Browser-window preview, after sarahli.ca: header with dots, address label and ↗, tinted body with the title card. */
function ProjectFrame({ work }: { work: Work }) {
  const href = work.href;
  return (
    <div className="overflow-hidden rounded-lg border border-fg/60 bg-bg shadow-[3px_3px_0_0_var(--color-line)]">
      <div className="flex items-center gap-3 border-b border-fg/60 px-3 py-1.5 font-display text-base leading-none">
        <span aria-hidden="true" className="tracking-[0.2em]">
          •••
        </span>
        <span className="min-w-0 flex-1 truncate text-center">
          {repoLabel(work)}
        </span>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${work.name} on GitHub`}
            className="p-1"
          >
            <Arrow />
          </a>
        ) : (
          <span className="w-5" aria-hidden="true" />
        )}
      </div>
      <div className="relative flex aspect-[16/10] flex-col items-center justify-center gap-3 bg-surface px-6 text-center">
        {work.imageSrc ? (
          <img
            key={work.slug}
            src={work.imageSrc}
            alt={`Screenshot of ${work.name}`}
            className="absolute inset-0 size-full animate-fade-in object-cover object-top"
            decoding="async"
          />
        ) : (
          <>
            <p
              key={work.slug}
              className="animate-fade-in font-display text-4xl leading-none sm:text-5xl"
            >
              {work.name}
            </p>
            <p
              key={`${work.slug}-tags`}
              className="animate-fade-in text-sm text-muted"
            >
              {work.tags.join(" / ")}
            </p>
          </>
        )}
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${work.name} on GitHub`}
            className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full border border-fg/60 bg-bg transition-transform hover:scale-105"
          >
            <Arrow size={14} />
          </a>
        )}
      </div>
    </div>
  );
}

/** Small craftz.dog-style label badge. */
const Badge = ({ children }: { children: string }) => (
  <span className="mr-2 inline-block rounded bg-fg/10 px-1.5 py-0.5 font-display text-sm leading-none">
    {children}
  </span>
);

function ProjectDetails({ work }: { work: Work }) {
  const href = work.href;
  return (
    <div key={work.slug} className="mt-6 animate-fade-in">
      <h2 className="text-xl font-medium">{work.name}</h2>
      <p className="mt-2 leading-relaxed">{work.description}</p>
      <ul className="mt-4 space-y-1.5 text-sm">
        <li>
          <Badge>type</Badge>
          {work.kind}
        </li>
        <li>
          <Badge>stack</Badge>
          {work.tags.join(", ")}
        </li>
        {work.services && work.services.length > 0 && (
          <li>
            <Badge>services</Badge>
            {work.services.map((svc, i) => (
              <span key={svc.href}>
                {i > 0 && ", "}
                <a
                  href={svc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-fg/50 underline-offset-4 hover:decoration-fg"
                >
                  {svc.name}
                </a>
              </span>
            ))}
          </li>
        )}
        {work.status && (
          <li>
            <Badge>status</Badge>
            {work.status}
          </li>
        )}
      </ul>
      <p className="mt-5">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4"
          >
            View on GitHub <Arrow />
          </a>
        ) : (
          <span className="text-muted">
            No public repo — the code is available on request.
          </span>
        )}
      </p>
    </div>
  );
}

function ListItem({
  work,
  selected,
  onSelect,
}: {
  work: Work;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li className="shrink-0 md:shrink">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={[
          "flex w-full cursor-pointer gap-2.5 border-b-2 py-3 pr-4 text-left transition-colors md:pr-2",
          selected ? "border-fg" : "border-transparent hover:border-line",
        ].join(" ")}
      >
        <span
          aria-hidden="true"
          className={[
            "font-display text-xl leading-none",
            selected ? "" : "opacity-40",
          ].join(" ")}
        >
          &gt;
        </span>
        <span className="min-w-0">
          <span className="block leading-snug whitespace-nowrap md:whitespace-normal">
            {work.name}
          </span>
          <span className="mt-0.5 block text-sm whitespace-nowrap text-muted">
            {work.kind}
          </span>
        </span>
      </button>
    </li>
  );
}

export default function WorksExplorer({ works, older }: Props) {
  const all = [...works, ...older];
  const [slug, setSlug] = useState(all[0]?.slug);
  const current = all.find(w => w.slug === slug) ?? all[0];

  return (
    <div className="md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10">
      <nav aria-label="Projects">
        <h2 className="mb-1 text-lg font-medium">Projects</h2>
        <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:block md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {works.map(w => (
            <ListItem
              key={w.slug}
              work={w}
              selected={w.slug === current.slug}
              onSelect={() => setSlug(w.slug)}
            />
          ))}
          {older.length > 0 && (
            <li className="shrink-0 self-end pr-3 pb-3 font-display text-base text-muted md:pt-5 md:pb-0">
              older
            </li>
          )}
          {older.map(w => (
            <ListItem
              key={w.slug}
              work={w}
              selected={w.slug === current.slug}
              onSelect={() => setSlug(w.slug)}
            />
          ))}
        </ul>
      </nav>

      <div className="mt-6 md:mt-9">
        <ProjectFrame work={current} />
        <ProjectDetails work={current} />
      </div>
    </div>
  );
}
