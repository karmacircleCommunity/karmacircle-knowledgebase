'use client';

import {
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import {
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  IndianRupee,
  LayoutTemplate,
  Server,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';

export type Topic = {
  slug: string;
  title: string;
  description: string;
  pages: number;
};

const icons: Record<string, LucideIcon> = {
  events: CalendarDays,
  organizations: Building2,
  payments: IndianRupee,
  accounts: UserRound,
  'web-app': LayoutTemplate,
  platform: Server,
};

function TopicCard({ topic, className }: { topic: Topic; className: string }) {
  const Icon = icons[topic.slug] ?? BookOpen;
  return (
    <Link
      href={`/docs/${topic.slug}`}
      className={`group flex ${className} items-center gap-3 rounded-xl border bg-fd-card px-3.5 py-3 no-underline transition-colors hover:border-fd-primary`}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-fd-accent text-fd-primary">
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-semibold text-fd-foreground">
          {topic.title}
          <span className="rounded-full bg-fd-muted px-1.5 text-[11px] font-medium text-fd-muted-foreground">
            {topic.pages}
          </span>
        </span>
        <span className="line-clamp-2 text-xs leading-[17px] text-fd-muted-foreground">{topic.description}</span>
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-fd-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-fd-primary"
        aria-hidden
      />
    </Link>
  );
}

type TopicNode = Node<{ topic: Topic }, 'topic'>;
type RootNode = Node<{ total: number; topics: number }, 'root'>;

function TopicBox({ data }: NodeProps<TopicNode>) {
  return (
    <>
      <Handle type="target" position={Position.Left} className="!opacity-0" />
      <div style={{ width: CARD_WIDTH }}>
        <TopicCard topic={data.topic} className="w-full" />
      </div>
    </>
  );
}

function RootBox({ data }: NodeProps<RootNode>) {
  return (
    <>
      <Link
        href="/docs"
        className="flex w-[240px] items-center gap-3 rounded-2xl border-2 border-fd-primary bg-fd-card px-4 py-3.5 no-underline shadow-sm"
      >
        <span className="grid size-10 place-items-center rounded-xl bg-fd-primary text-fd-primary-foreground">
          <BookOpen className="size-5" aria-hidden />
        </span>
        <span>
          <span className="block font-semibold text-fd-foreground">KarmaCircle</span>
          <span className="block text-xs text-fd-muted-foreground">
            {data.topics} areas, {data.total} pages
          </span>
        </span>
      </Link>
      <Handle type="source" position={Position.Right} className="!opacity-0" />
    </>
  );
}

const nodeTypes = { topic: TopicBox, root: RootBox };
const ROW = 80;
const CARD_WIDTH = 380;
const CARD_X = 340;

/**
 * The home page map: KarmaCircle in the middle, one branch per area.
 * Phones get a plain list of the same cards instead of a canvas.
 */
export function TopicMap({ topics }: { topics: Topic[] }) {
  const total = topics.reduce((sum, topic) => sum + topic.pages, 0);
  const height = topics.length * ROW;

  const nodes: (TopicNode | RootNode)[] = [
    {
      id: 'root',
      type: 'root',
      position: { x: 0, y: height / 2 - 40 },
      data: { total, topics: topics.length },
      draggable: false,
    },
    ...topics.map(
      (topic, index): TopicNode => ({
        id: topic.slug,
        type: 'topic',
        position: { x: CARD_X, y: index * ROW },
        data: { topic },
        draggable: false,
      }),
    ),
  ];

  const edges: Edge[] = topics.map((topic) => ({
    id: `root-${topic.slug}`,
    source: 'root',
    target: topic.slug,
    type: 'default',
    style: { stroke: 'var(--color-fd-primary)', strokeOpacity: 0.45, strokeWidth: 1.5 },
  }));

  return (
    <>
      <div className="hidden md:block" style={{ height: height + 8, maxWidth: CARD_X + CARD_WIDTH + 8 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.04, maxZoom: 1 }}
          panOnDrag={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          nodesConnectable={false}
          elementsSelectable={false}
          proOptions={{ hideAttribution: true }}
          aria-label="Map of the knowledge base"
        />
      </div>
      <div className="grid gap-3 md:hidden">
        {topics.map((topic) => (
          <TopicCard key={topic.slug} topic={topic} className="w-full" />
        ))}
      </div>
    </>
  );
}
