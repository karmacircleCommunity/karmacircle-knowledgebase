'use client';

import Dagre from '@dagrejs/dagre';
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
  type Viewport,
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
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

/** What a box stands for. It picks the icon and the tint. */
export type FlowKind =
  'person' | 'org' | 'event' | 'money' | 'email' | 'system' | 'data' | 'time' | 'done' | 'web';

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
/** Space between the drawing and the frame. */
const PAD = 20;
/** Never start smaller than this, so the text stays readable on phones. */
const MIN_START_ZOOM = 0.8;

// Rough height of a box, so the layout leaves room for wrapped text.
function nodeHeight(step: FlowStep) {
  const lines = (text: string, perLine: number) => Math.max(1, Math.ceil(text.length / perLine));
  return 34 + lines(step.label, 17) * 20 + (step.note ? lines(step.note, 26) * 17 : 0);
}

/**
 * Which boxes and links are lit. Kept in context, not in node or edge data, so
 * hovering never hands React Flow new nodes: new nodes get measured again,
 * which made the drawing flicker under the pointer.
 */
const Lit = createContext<{ nodes: Set<string>; edges: Set<string> }>({
  nodes: new Set(),
  edges: new Set(),
});

type StepNode = Node<FlowStep, 'step'>;

function StepBox({ id, data, targetPosition, sourcePosition }: NodeProps<StepNode>) {
  const { icon: Icon, tint } = kinds[data.kind ?? 'system'];
  const active = useContext(Lit).nodes.has(id);
  const body = (
    <div
      className="flex size-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left shadow-sm transition-shadow"
      style={{
        width: NODE_WIDTH,
        background: 'var(--color-fd-card)',
        borderColor: active ? 'var(--color-fd-primary)' : 'var(--color-fd-border)',
        boxShadow: active ? '0 0 0 3px var(--color-fd-accent)' : undefined,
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

type Point = { x: number; y: number };
type RoutedEdge = Edge<{ points: Point[]; label?: string; labelAt?: Point }, 'routed'>;

// A line through the points dagre routed, with softened corners.
function smoothPath(points: Point[]) {
  if (points.length < 2) return '';
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const mid = {
      x: (points[i].x + points[i + 1].x) / 2,
      y: (points[i].y + points[i + 1].y) / 2,
    };
    path += ` Q ${points[i].x} ${points[i].y} ${mid.x} ${mid.y}`;
  }
  const last = points[points.length - 1];
  return `${path} L ${last.x} ${last.y}`;
}

/**
 * Draws a link along the route dagre worked out. Dagre also keeps a free spot
 * for each label, so labels never sit on top of each other or on a box.
 */
function Routed({ id, data, markerEnd }: EdgeProps<RoutedEdge>) {
  const lit = useContext(Lit).edges.has(id);
  if (!data) return null;
  return (
    <>
      <BaseEdge
        id={id}
        path={smoothPath(data.points)}
        markerEnd={markerEnd}
        style={
          lit
            ? {
                stroke: 'var(--color-fd-primary)',
                strokeWidth: 2,
                strokeDasharray: 5,
                animation: 'dashdraw 0.5s linear infinite',
              }
            : undefined
        }
      />
      {data.label && data.labelAt ? (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-none absolute rounded-md border px-1.5 py-px text-[11px] leading-4 whitespace-nowrap"
            style={{
              transform: `translate(-50%, -50%) translate(${data.labelAt.x}px, ${data.labelAt.y}px)`,
              background: 'var(--color-fd-background)',
              borderColor: lit ? 'var(--color-fd-primary)' : 'var(--color-fd-border)',
              color: lit ? 'var(--color-fd-foreground)' : 'var(--color-fd-muted-foreground)',
            }}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

const edgeTypes = { routed: Routed };

// Rough width of a label at 11px, plus its padding.
const labelWidth = (label: string) => Math.ceil(label.length * 6.4) + 16;

/**
 * An interactive flowchart: boxes and labels are laid out automatically, the view can be dragged,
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
    const run = (heights: Record<string, number>) => {
      const graph = new Dagre.graphlib.Graph({
        multigraph: true,
      }).setDefaultEdgeLabel(() => ({}));
      graph.setGraph({
        rankdir: direction,
        nodesep: 28,
        edgesep: 16,
        ranksep: 40,
        marginx: 8,
        marginy: 8,
      });
      for (const step of steps) {
        graph.setNode(step.id, { width: NODE_WIDTH, height: heights[step.id] });
      }
      links.forEach((link, index) => {
        graph.setEdge(
          link.from,
          link.to,
          link.label
            ? {
                label: link.label,
                width: labelWidth(link.label),
                height: 20,
                labelpos: 'c',
              }
            : {},
          String(index),
        );
      });
      Dagre.layout(graph);
      return graph;
    };

    const heights = Object.fromEntries(steps.map((step) => [step.id, nodeHeight(step)]));
    let graph = run(heights);
    // Boxes side by side in one row get the height of the tallest, so their
    // tops and bottoms line up. Only top-to-bottom diagrams have rows.
    if (direction === 'TB') {
      const tallest = new Map<number, number>();
      for (const step of steps) {
        const row = Math.round(graph.node(step.id).y);
        tallest.set(row, Math.max(tallest.get(row) ?? 0, heights[step.id]));
      }
      const even = Object.fromEntries(
        steps.map((step) => [step.id, tallest.get(Math.round(graph.node(step.id).y))!]),
      );
      if (steps.some((step) => even[step.id] !== heights[step.id])) {
        Object.assign(heights, even);
        graph = run(heights);
      }
    }
    const routes = links.map((link, index) => {
      const edge = graph.edge({
        v: link.from,
        w: link.to,
        name: String(index),
      });
      return {
        points: (edge.points ?? []) as Point[],
        labelAt:
          link.label && edge.x !== undefined && edge.y !== undefined
            ? { x: edge.x, y: edge.y }
            : undefined,
      };
    });
    const box = graph.graph();
    const positions = Object.fromEntries(
      steps.map((step) => {
        const node = graph.node(step.id);
        return [step.id, { x: node.x - node.width / 2, y: node.y - node.height / 2 }];
      }),
    );
    return {
      positions,
      heights,
      routes,
      width: box.width ?? 400,
      height: box.height ?? 300,
    };
  }, [steps, links, direction]);

  const edgeId = (link: FlowLink, index: number) => `${link.from}-${link.to}-${index}`;

  const lit = useMemo(() => {
    const nodes = new Set<string>();
    const edges = new Set<string>();
    if (hovered) {
      nodes.add(hovered);
      links.forEach((link, index) => {
        if (link.from !== hovered && link.to !== hovered) return;
        nodes.add(link.from);
        nodes.add(link.to);
        edges.add(edgeId(link, index));
      });
    }
    return { nodes, edges };
  }, [hovered, links]);

  // Built once per layout, never on hover. See Lit.
  const nodes: StepNode[] = useMemo(
    () =>
      steps.map((step) => ({
        id: step.id,
        type: 'step',
        position: layout.positions[step.id],
        data: step,
        style: { width: NODE_WIDTH, height: layout.heights[step.id] },
        draggable: false,
        targetPosition: direction === 'LR' ? Position.Left : Position.Top,
        sourcePosition: direction === 'LR' ? Position.Right : Position.Bottom,
      })),
    [steps, layout, direction],
  );

  const edges: RoutedEdge[] = useMemo(
    () =>
      links.map((link, index) => ({
        id: edgeId(link, index),
        source: link.from,
        target: link.to,
        type: 'routed',
        data: { ...layout.routes[index], label: link.label },
        markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
      })),
    [links, layout],
  );

  // Size the frame from its real width: full size when it fits, scaled down to
  // fit when a little too wide, and never below MIN_START_ZOOM. A drawing that
  // is still too wide opens centred and can be dragged sideways.
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fitZoom = width ? Math.min(1, (width - PAD * 2) / layout.width) : 1;
  const zoom = Math.max(fitZoom, MIN_START_ZOOM);
  const overflows = fitZoom < MIN_START_ZOOM;
  const height = Math.round(layout.height * zoom + PAD * 2);

  // Where the reader has dragged or zoomed to, kept only for the width it
  // happened at, so a resize starts again from the centred view.
  const [moved, setMoved] = useState<{
    width: number;
    viewport: Viewport;
  } | null>(null);
  const viewport: Viewport | null =
    width === null
      ? null
      : moved?.width === width
        ? moved.viewport
        : { x: (width - layout.width * zoom) / 2, y: PAD, zoom };

  return (
    <figure className="not-prose my-6">
      <div
        ref={frame}
        className="overflow-hidden rounded-2xl border bg-fd-background"
        style={{ height }}
      >
        {viewport ? (
          <Lit.Provider value={lit}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              viewport={viewport}
              onViewportChange={(next) => width !== null && setMoved({ width, viewport: next })}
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
              <Background
                variant={BackgroundVariant.Dots}
                gap={18}
                size={1}
                color="var(--color-fd-border)"
              />
              {width !== null && width >= 480 ? (
                <Controls showInteractive={false} position="bottom-right" />
              ) : null}
            </ReactFlow>
          </Lit.Provider>
        ) : null}
      </div>
      {caption ? (
        <figcaption className="mt-2 text-center text-xs text-fd-muted-foreground">
          {caption}{' '}
          {overflows
            ? 'Drag sideways to see the rest.'
            : 'Drag to move around, use + and - to zoom.'}
        </figcaption>
      ) : null}
    </figure>
  );
}
