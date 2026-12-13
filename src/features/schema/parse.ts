import postgres from "node-sql-parser/build/postgresql.js";
type Ref = { column: string | { expr: { value: string } } };
type Definition = {
  resource: string;
  column: Ref;
  definition: { dataType: string; length?: number } | Ref[];
  primary_key?: string;
  constraint_type?: string;
  reference_definition?: { table: { table: string }[]; definition: Ref[] };
};
type Statement = {
  keyword: string;
  type: string;
  table: { table: string }[];
  create_definitions: Definition[];
};
const field = ({ column }: Ref) =>
  typeof column === "string" ? column : column.expr.value;
export type Table = {
  name: string;
  columns: { name: string; type: string; primary: boolean; foreign: boolean }[];
};
export function parse(sql: string) {
  if (!sql.trim()) return { tables: [], links: [] };
  if (sql.length > 200000) throw Error("SQL exceeds 200,000 characters");
  const ast = new postgres.Parser().astify(sql, { database: "postgresql" });
  const tables: Table[] = [],
    links: { source: string; target: string; from: string; to: string }[] = [];
  for (const stmt of [ast].flat() as unknown as Statement[]) {
    if (
      stmt?.type !== "create" ||
      stmt.keyword !== "table" ||
      !stmt.create_definitions
    )
      throw Error("Use CREATE TABLE statements only");
    const name = stmt.table[0].table;
    if (tables.some((t) => t.name === name))
      throw Error("Duplicate table: " + name);
    const cols: Table["columns"] = [];
    const keys = new Set<string>();
    for (const d of stmt.create_definitions) {
      if (d.resource === "column" && !Array.isArray(d.definition)) {
        cols.push({
          name: field(d.column),
          type:
            d.definition.dataType +
            (d.definition.length ? "(" + d.definition.length + ")" : ""),
          primary: !!d.primary_key,
          foreign: !!d.reference_definition,
        });
      }
      if (d.constraint_type === "primary key" && Array.isArray(d.definition))
        d.definition.forEach((c) => keys.add(field(c)));
      const ref = d.reference_definition;
      if (ref) {
        const source = ref.table[0].table;
        const names = Array.isArray(d.definition)
          ? d.definition.map(field)
          : [field(d.column)];
        names.forEach((to, i) =>
          links.push({
            source,
            target: name,
            from: ref.definition?.[i] ? field(ref.definition[i]) : "",
            to,
          }),
        );
      }
    }
    if (!cols.length || new Set(cols.map((c) => c.name)).size !== cols.length)
      throw Error("Check column names in " + name);
    for (const col of cols) {
      col.primary ||= keys.has(col.name);
      col.foreign ||= links.some((l) => l.target === name && l.to === col.name);
    }
    tables.push({ name, columns: cols });
  }
  for (const l of links) {
    const parent = tables.find((t) => t.name === l.source);
    l.from ||= parent?.columns.find((c) => c.primary)?.name ?? "";
    if (
      !parent?.columns.some((c) => c.name === l.from) ||
      !tables
        .find((t) => t.name === l.target)
        ?.columns.some((c) => c.name === l.to)
    )
      throw Error(
        "Unresolved reference: " +
          l.target +
          "." +
          l.to +
          " → " +
          l.source +
          "." +
          l.from,
      );
  }
  return { tables, links };
}
