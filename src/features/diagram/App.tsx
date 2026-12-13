import { useState, useRef } from "react";

import {
  ReactFlow,
  Background,
  Controls,
  type ReactFlowInstance,
} from "@xyflow/react";
import {
  Boxes,
  PanelLeft,
  LayoutGrid,
  Search,
  Upload,
  Play,
  Download,
  Undo2,
  Redo2,
} from "lucide-react";

import { parse } from "../schema/parse";
import { sample } from "../schema/sample";
import { graph, types } from "./graph";
import { download } from "./export";
type Diagram = ReturnType<typeof graph>;
type Flow = ReactFlowInstance<Diagram["nodes"][number]>;
function initial() {
  try {
    return graph(
      parse(localStorage.schema ?? sample),
      JSON.parse(localStorage.positions ?? "{}"),
    );
  } catch {
    return graph(parse(sample));
  }
}
export function App() {
  const [sql, edit] = useState(
      localStorage.draft ?? localStorage.schema ?? sample,
    ),
    [diagram, set] = useState(initial),
    [version, bump] = useState(0),
    [error, warn] = useState(""),
    [open, toggle] = useState(innerWidth > 780),
    [query, search] = useState("");
  const flow = useRef<Flow | null>(null),
    picker = useRef<HTMLInputElement>(null);
  const past = useRef<string[]>([]),
    future = useRef<string[]>([]);
  function draft(value: string) {
    edit(value);
    localStorage.draft = value;
  }
  function apply(value: string, direction = 0) {
    try {
      const next = graph(parse(value));
      const previous = localStorage.schema ?? sample;
      if (!direction) future.current = [];
      if (previous !== value)
        (direction < 0 ? future : past).current.push(previous);
      draft(value);
      localStorage.schema = value;
      localStorage.removeItem("positions");
      set(next);
      bump((n) => n + 1);
      warn("");
      if (innerWidth <= 780) toggle(false);
    } catch (e) {
      warn((e as Error).message.slice(0, 240));
    }
  }
  async function save(format: "png" | "svg") {
    try {
      const api = flow.current!;
      await download(api.getNodesBounds(api.getNodes()), format);
    } catch {
      warn("Export failed. Try a smaller diagram.");
      toggle(true);
    }
  }
  return (
    <>
      <header>
        <Boxes color="#6252dc" />
        <b>SchemaView</b>
        <button title="Toggle editor" onClick={() => toggle(!open)}>
          <PanelLeft />
        </button>
        <label>
          <Search />
          <input
            type="search"
            placeholder="Find table…"
            value={query}
            onChange={(e) => {
              const value = e.target.value;
              search(value);
              const api = flow.current;
              if (api) {
                const nodes = api
                  .getNodes()
                  .filter((n) =>
                    n.id.toLowerCase().includes(value.toLowerCase()),
                  );
                if (nodes.length)
                  api.fitView({ nodes, duration: 250, maxZoom: 1.3 });
              }
            }}
          />
        </label>
        <button
          title="Reset layout"
          onClick={() => {
            localStorage.removeItem("positions");
            set(graph(parse(localStorage.schema ?? sample)));
            bump((n) => n + 1);
          }}
        >
          <LayoutGrid /> <span>Layout</span>
        </button>
        {(["svg", "png"] as const).map((f) => (
          <button
            key={f}
            disabled={!diagram.nodes.length}
            onClick={() => save(f)}
          >
            <Download />
            {f.toUpperCase()}
          </button>
        ))}
      </header>
      <main>
        {open && (
          <aside>
            <nav>
              PostgreSQL
              <button
                title="Undo applied schema"
                disabled={!past.current.length}
                onClick={() => apply(past.current.pop()!, -1)}
              >
                <Undo2 />
              </button>
              <button
                title="Redo"
                disabled={!future.current.length}
                onClick={() => apply(future.current.pop()!, 1)}
              >
                <Redo2 />
              </button>
              <button onClick={() => picker.current?.click()}>
                <Upload />
                Import
              </button>
            </nav>
            <input
              hidden
              type="file"
              ref={picker}
              accept=".sql,.txt"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  if (f.size > 200000) warn("File exceeds 200 KB");
                  else draft(await f.text());
                }
                e.target.value = "";
              }}
            />
            <textarea
              aria-label="SQL editor"
              spellCheck={false}
              value={sql}
              onChange={(e) => draft(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") apply(sql);
              }}
            />
            {error && <p role="alert">{error}</p>}
            <nav>
              <button onClick={() => draft(sample)}>Load example</button>
              <button className="primary" onClick={() => apply(sql)}>
                <Play />
                Apply SQL
              </button>
            </nav>
          </aside>
        )}
        <section>
          <ReactFlow
            key={version}
            defaultNodes={diagram.nodes}
            defaultEdges={diagram.edges}
            nodeTypes={types}
            fitView
            fitViewOptions={{ padding: "6%" }}
            minZoom={0.08}
            nodesConnectable={false}
            deleteKeyCode={null}
            onInit={(instance) => {
              flow.current = instance;
            }}
            onNodeDragStop={() => {
              localStorage.positions = JSON.stringify(
                Object.fromEntries(
                  flow.current!.getNodes().map((n) => [n.id, n.position]),
                ),
              );
            }}
          >
            <Background gap={18} color="#cacbdd" />
            <Controls showInteractive={false} />
          </ReactFlow>
          <output>
            {diagram.nodes.length} tables　·　{diagram.edges.length}{" "}
            relationships
          </output>
        </section>
      </main>
    </>
  );
}
