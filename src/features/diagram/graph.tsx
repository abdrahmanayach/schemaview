import {
  Handle,
  Position,
  type Node,
  type NodeProps,
  type Edge,
} from "@xyflow/react";
import { graphlib, layout } from "@dagrejs/dagre";
import { KeyRound, Link2, Table2 } from "lucide-react";
import type { Table, parse } from "../schema/parse";
type Card = Node<Table & { tone: string }, "table">;
export function Entity({ data }: NodeProps<Card>) {
  return (
    <div className="entity">
      <strong style={{ background: data.tone }}>
        <Table2 size={15} />
        {data.name}
      </strong>
      {data.columns.map((c) => (
        <div key={c.name} className="field">
          <Handle type="target" position={Position.Left} id={"in" + c.name} />
          {c.primary ? (
            <KeyRound size={13} color="#b1770b" />
          ) : c.foreign ? (
            <Link2 size={13} color="#6261c9" />
          ) : (
            <span />
          )}
          <span title={c.name}>{c.name}</span>
          <small>{c.type}</small>
          <Handle type="source" position={Position.Right} id={"out" + c.name} />
        </div>
      ))}
    </div>
  );
}
export const types = { table: Entity };
export function graph(
  model: ReturnType<typeof parse>,
  positions: Record<string, { x: number; y: number }> = {},
) {
  const g = new graphlib.Graph()
    .setGraph({ rankdir: "LR", ranksep: 100, nodesep: 48 })
    .setDefaultEdgeLabel(() => ({}));
  model.tables.forEach((t) =>
    g.setNode(t.name, { width: 222, height: 42 + 30 * t.columns.length }),
  );
  model.links.forEach((l) => g.setEdge(l.source, l.target));
  layout(g);
  const nodes: Card[] = model.tables.map((t, i) => {
    const n = g.node(t.name);
    return {
      id: t.name,
      type: "table",
      position: Object.hasOwn(positions, t.name)
        ? positions[t.name]
        : { x: n.x - 111, y: n.y - n.height / 2 },
      data: {
        ...t,
        tone: ["#e2e2ff", "#d5f3e9", "#ffead4", "#f8deed", "#ddeafd"][i % 5],
      },
    };
  });
  const edges: Edge[] = model.links.map((l, i) => ({
    id: String(i),
    source: l.source,
    target: l.target,
    sourceHandle: "out" + l.from,
    targetHandle: "in" + l.to,
    type: "smoothstep",
    style: { stroke: "#8684bc", strokeWidth: 1.7 },
  }));
  return { nodes, edges };
}
