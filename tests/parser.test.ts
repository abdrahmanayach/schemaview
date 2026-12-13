import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "../src/features/schema/parse.ts";
import { sample } from "../src/features/schema/sample.ts";
test("inline references and composite keys", () => {
  const { tables, links } = parse(sample);
  assert.equal(tables.length, 5);
  assert.equal(links.length, 4);
  assert.equal(tables[3].columns.filter((c) => c.primary).length, 2);
});
test("table-level constraint", () => {
  const m = parse(
    "create table a(id int primary key);create table b(aid int,foreign key(aid) references a(id));",
  );
  assert.equal(m.links[0].to, "aid");
});
test("rejects invalid imports", () => {
  for (const sql of [
    "select 1",
    "create table a(x int references absent(id))",
    "create table a(id int);create table a(b int)",
  ])
    assert.throws(() => parse(sql));
});
