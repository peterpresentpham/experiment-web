import { ExternalLink } from 'lucide-react';
import Link from 'src/components/AppLink';
import { GithubIcon } from 'src/components/icons';
import { BLOG_TOPICS } from 'src/configs/blog.config';
import { NAV_ITEMS, PORTFOLIO_URL, REPO_URL } from 'src/configs/navigation';
import { blogMessages } from 'src/i18n/messages/blog';
import { commonMessages } from 'src/i18n/messages/common';
import { getMessages } from 'src/i18n/server';
import ContinuePlaying from './ContinuePlaying';
import ExperimentCard from './ExperimentCard';

export default async function HomeView() {
  const [{ home }, { topics }] = await Promise.all([
    getMessages(commonMessages),
    getMessages(blogMessages),
  ]);
  const groups = [
    { id: 'game', title: home.games },
    { id: 'tool', title: home.tools },
  ] as const;

  return (
    <div className="container flex flex-col gap-10 pb-10">
      <section className="flex max-w-2xl flex-col gap-4 pt-6 md:pt-10">
        <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
          Experiment <span className="text-primary">Web</span>
        </h1>
        <p className="text-lg leading-relaxed text-pretty text-muted-foreground">{home.intro}</p>
        <div className="flex flex-wrap items-center gap-4 pt-1 text-sm font-medium">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-foreground transition-colors hover:text-primary"
          >
            <GithubIcon className="size-4" /> {home.source}
          </a>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-primary"
          >
            {home.portfolio} <ExternalLink className="size-3.5" />
          </a>
        </div>
      </section>

      <ContinuePlaying />

      {groups.map(({ id, title }) => (
        <section key={id} aria-labelledby={`${id}-heading`} className="flex flex-col gap-4">
          <h2 id={`${id}-heading`} className="text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NAV_ITEMS.filter(({ group }) => group === id).map((item) => (
              <li key={item.href}>
                <ExperimentCard item={item} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="reading-heading" className="flex flex-col gap-4">
        <h2 id="reading-heading" className="text-xl font-semibold tracking-tight">
          {home.reading}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_TOPICS.map((topic) => (
            <li key={topic.href}>
              <Link
                href={topic.href}
                className="flex h-full flex-col gap-1.5 rounded-xl border bg-card p-4 transition-colors outline-none hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <h3 className="font-semibold">{topics[topic.id].title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {topics[topic.id].description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
