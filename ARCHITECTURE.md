# SchemaView architecture

The parser normalizes PostgreSQL syntax into tables and column links. It validates references after collecting all tables so forward references work. The diagram layer computes a left-to-right Dagre layout. React Flow maps each edge to column handles. Parsing finishes before the current graph is replaced, keeping the last usable diagram on malformed input.

## Why separate the draft from the graph?

Editing incomplete SQL is normal. A separate draft lets users fix a partially written statement without losing the last valid graph. The trade-off is that export uses the applied graph.

## Verification exercise

Import a schema containing a forward reference. Apply a broken reference and check that the previous graph is preserved. Restore the SQL and export at a low zoom level.
