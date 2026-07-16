# Database Table Rules

When creating or accessing database tables, ALWAYS apply the following rules:

- Must include explicit `GRANT` SQL statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, etc.) so that `anon` and `authenticated` roles can access the table via PostgREST API.
- Must enable RLS (Row Level Security) and include Policies so that only authenticated users can read and write their own data (e.g., diary entries).
