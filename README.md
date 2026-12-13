# SchemaView

Turn PostgreSQL table definitions into an interactive relationship diagram. Paste a schema, follow foreign keys between columns and export the result for a design review or repository README.

**React · TypeScript · React Flow · Dagre · node-sql-parser**

![SchemaView editor showing five related tables in an order management schema](docs/preview.png)

## Run locally

Use Node.js 24 LTS and npm. From the project directory, run

```sh
npm ci
npm run build
npm start
```

Open the local URL printed by Vite. For development with hot reload, use `npm run dev`. The production build in `dist/` can be served by a static web host.

## Try a small schema

Replace the editor contents with this example and press **Ctrl+Enter** or **Cmd+Enter**.

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  title TEXT
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  title TEXT
);
```

Follow the connection from `projects.id` to `tasks.project_id`. Drag either table to reposition it. **Layout** restores the automatic arrangement. Search by table name to focus on a smaller part of a large diagram.

## Working with a schema

| Action | Behavior |
| --- | --- |
| Import | Loads a UTF-8 SQL or text file into the editor. Select **Apply SQL** to update the diagram. |
| Undo and redo | Navigate applied schema versions during the current session. |
| Export | Save the whole applied diagram as PNG or SVG, including tables outside the viewport. |
| Load example | Places the bundled order schema in the editor for you to apply. |

The browser stores the draft, last applied SQL and table positions locally. Invalid SQL leaves the previous diagram available. Clear the site's browser data to remove stored work. Save important SQL separately before switching browsers or clearing storage.

## Supported input

Use PostgreSQL `CREATE TABLE` statements with unique, unqualified table names. Inline references, table-level foreign keys and composite primary keys are supported. Include referenced tables and specify the referenced columns explicitly. Extract table definitions from full database dumps before importing them.

The editor parses SQL locally without executing it or connecting to a database. File imports are limited to 200 KB. Pasted SQL is limited to 200,000 characters. For SVG viewers that cannot display embedded HTML, export a PNG instead.

## Development

Run `npm test` to check constraint parsing and invalid input. The [schema module](src/features/schema) normalizes PostgreSQL syntax. The [diagram module](src/features/diagram) handles layout, interaction and export. See the [architecture notes](ARCHITECTURE.md) for the data flow.
