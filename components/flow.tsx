'use client';

import Dagre from '@dagrejs/dagre';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import {
  Building2,
  CalendarDays,
  CircleCheck,
  Clock,
  Database,
  Globe,
  IndianRupee,
  Mail,
  Server,
  User,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

/** What a box stands for. It picks the icon and the tint. */
export type FlowKind =
  | 'person'
  | 'org'
  | 'event'
  | 'money'
  | 'email'
  | 'system'
  | 'data'
  | 'time'
  | 'done'
  | 'web';

export type FlowStep = {
  id: string;
  label: string;
  /** One short line under the label. */
  note?: string;
  kind?: FlowKind;
  /** Makes the box a link to another page. */
  href?: string;
};

export type FlowLink = {
  from: string;
  to: string;
  label?: string;
};

const kinds: Record<FlowKind, { icon: LucideIcon; tint: string }> = {
  person: { icon: User, tint: 'var(--color-kb-people)' },
  org: { icon: Building2, tint: 'var(--color-kb-orgs)' },
  event: { icon: CalendarDays, tint: 'var(--color-kb-events)' },
  money: { icon: IndianRupee, tint: 'var(--color-kb-money)' },
  email: { icon: Mail, tint: 'var(--color-kb-events)' },
  system: { icon: Server, tint: 'var(--color-kb-system)' },
  data: { icon: Database, tint: 'var(--color-kb-system)' },
  time: { icon: Clock, tint: 'var(--color-kb-money)' },
  done: { icon: CircleCheck, tint: 'var(--color-kb-orgs)' },
  web: { icon: Globe, tint: 'var(--color-kb-people)' },
};

const NODE_WIDTH = 200;

// Rough height of a box, so the layout leaves room for wrapped text.
function nodeHeight(step: FlowStep) {
  const lines = (text: string, perLine: number) => Math.max(1, Math.ceil(text.length / perLine));
  return 34 + lines(step.label, 20) * 20 + (step.note ? lines(step.note, 28) * 17 : 0);
}

type StepNode = Node<FlowStep & { active: boolean }, 'step'>;

function StepBox({ data, targetPosition, sourcePosition }: NodeProps<StepNode>) {
  const { icon: Icon, tint } = kinds[data.kind ?? 'system'];
  const body = (
    <div
      className="flex h-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left shadow-sm transition-shadow"
      style={{
        width: NODE_WIDTH,
        background: 'var(--color-fd-card)',
        borderColor: data.active ? 'var(--color-fd-primary)' : 'var(--color-fd-border)',
        boxShadow: data.active ? '0 0 0 3px var(--color-fd-accent)' : undefined,
      }}
    >
      <span
        className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg"
        style={{ background: tint, color: 'var(--color-fd-primary)' }}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] leading-5 font-semibold text-fd-foreground">
          {data.label}
        </span>
        {data.note ? (
          <span className="block text-[11.5px] leading-[17px] text-fd-muted-foreground">
            {data.note}
          </span>
        ) : null}
      </span>
    </div>
  );
  return (
    <>
      <Handle type="target" position={targetPosition ?? Position.Top} className="!opacity-0" />
      {data.href ? (
        <Link href={data.href} className="block no-underline">
          {body}
        </Link>
      ) : (
        body
      )}
      <Handle type="source" position={sourcePosition ?? Position.Bottom} className="!opacity-0" />
    </>
  );
}

const nodeTypes = { step: StepBox };

/**
 * An interactive flowchart: boxes are laid out automatically, can be dragged,
 * and light up with their connections on hover. Write it in MDX as
 * <Flow steps={[...]} links={[...]} />.
 */
export function Flow({
  steps,
  links,
  direction = 'TB',
  caption,
}: {
  steps: FlowStep[];
  links: FlowLink[];
  /** TB is top to bottom, LR is left to right. TB fits phones best. */
  direction?: 'TB' | 'LR';
  caption?: string;
}) {
  const [hovered, setHovered] = useState<string | null>(null);

  const layout = useMemo(() => {
    const graph = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
    graph.setGraph({ rankdir: direction, nodesep: 28, ranksep: 46, marginx: 8, marginy: 8 });
    for (const step of steps) {
      graph.setNode(step.id, { width: NODE_WIDTH, height: nodeHeight(step) });
    }
    for (const link of links) graph.setEdge(link.from, link.to);
    Dagre.layout(graph);
    const box = graph.graph();
    const positions = Object.fromEntries(
      steps.map((step) => {
        const node = graph.node(step.id);
        return [step.id, { x: node.x - node.width / 2, y: node.y - node.height / 2 }];
      }),
    );
    return { positions, width: box.width ?? 400, height: box.height ?? 300 };
  }, [steps, links, direction]);

  const connected = useMemo(() => {
    if (!hovered) return new Set<string>();
    const ids = new Set([hovered]);
    for (const link of links) {
      if (link.from === hovered) ids.add(link.to);
      if (link.to === hovered) ids.add(link.from);
    }
    return ids;
  }, [hovered, links]);

  const nodes: StepNode[] = steps.map((step) => ({
    id: step.id,
    type: 'step',
    position: layout.positions[step.id],
    data: { ...step, active: connected.has(step.id) },
    targetPosition: direction === 'LR' ? Position.Left : Position.Top,
    sourcePosition: direction === 'LR' ? Position.Right : Position.Bottom,
  }));

  const edges: Edge[] = links.map((link, index) => {
    const lit = hovered !== null && (link.from === hovered || link.to === hovered);
    return {
      id: `${link.from}-${link.to}-${index}`,
      source: link.from,
      target: link.to,
      label: link.label,
      animated: lit,
      type: 'smoothstep',
      markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
      style: lit ? { stroke: 'var(--color-fd-primary)', strokeWidth: 2 } : undefined,
      labelStyle: { fontSize: 11, fill: 'var(--color-fd-muted-foreground)' },
      labelBgStyle: { fill: 'var(--color-fd-background)' },
    };
  });

  // Tall enough to show the whole drawing at full size, within reason.
  const height = Math.min(Math.max(layout.height + 48, 200), 620);

  return (
    <figure className="not-prose my-6">
      <div
        className="overflow-hidden rounded-2xl border bg-fd-background"
        style={{ height }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.08, maxZoom: 1 }}
          minZoom={0.3}
          maxZoom={1.6}
          zoomOnScroll={false}
          preventScrolling={false}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
          onNodeMouseEnter={(_, node) => setHovered(node.id)}
          onNodeMouseLeave={() => setHovered(null)}
          aria-label={caption ?? 'Flowchart'}
        >
          <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="var(--color-fd-border)" />
          <Controls showInteractive={false} position="bottom-right" />
        </ReactFlow>
      </div>
      {caption ? (
        <figcaption className="mt-2 text-center text-xs text-fd-muted-foreground">
          {caption} Drag to move around, use + and - to zoom.
        </figcaption>
      ) : null}
    </figure>
  );
}
