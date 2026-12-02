import { TopicMap, type Topic } from '@/components/topic-map';
import { source } from '@/lib/source';
import { ArrowRight, Bot } from 'lucide-react';
import Link from 'next/link';

// The areas, in reading order. Page counts come from the content itself.
const areas: Omit<Topic, 'pages'>[] = [
  { slug: 'events', title: 'Events', description: 'Create, publish, join and manage events' },
  { slug: 'organizations', title: 'Organizations', description: 'Profiles, followers and the dashboard' },
  { slug: 'payments', title: 'Payments', description: 'How supporters pay an organization' },
  { slug: 'accounts', title: 'Accounts', description: 'Sign up, sign in and your profile' },
  { slug: 'web-app', title: 'Web app', description: 'The screens and how they look' },
  { slug: 'platform', title: 'Platform', description: 'How the pieces fit behind the scenes' },
];

export default function HomePage() {
  const pages = source.getPages();
  const topics: Topic[] = areas.map((area) => ({
    ...area,
    pages: pages.filter((page) => page.slugs[0] === area.slug).length,
  }));

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-14 md:py-20">
      <section className="max-w-2xl">
        <p className="mb-3 text-sm font-medium text-fd-primary">KarmaCircle Knowledge Base</p>
        <h1 className="text-4xl font-bold tracking-tight text-fd-foreground md:text-5xl">
          How KarmaCircle works, in plain words.
        </h1>
        <p className="mt-4 text-lg text-fd-muted-foreground">
          KarmaCircle connects NGOs and charities with the people who want to help them.
          Pick an area to see what people can do and how it works, with diagrams you can explore.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 rounded-full bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground no-underline"
          >
            Start reading <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/llms.txt"
            className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium text-fd-foreground no-underline hover:border-fd-primary"
          >
            <Bot className="size-4" aria-hidden /> Copy for AI tools
          </Link>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="map-title">
        <h2 id="map-title" className="mb-5 text-sm font-medium text-fd-muted-foreground">
          Explore by area
        </h2>
        <TopicMap topics={topics} />
      </section>
    </main>
  );
}
