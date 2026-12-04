import { test } from "node:test";
import assert from "node:assert/strict";
import { runRules, rulesOnlyCategory } from "../lib/rules.ts";

const rules = (t: string) => runRules(t).map((h) => h.rule);

test("RLS write violation", () => {
  assert.deepEqual(rules('new row violates row-level security policy for table "posts"'), ["rls-violation"]);
});

test("storage RLS wins over generic RLS", () => {
  const t = 'StorageApiError: new row violates row-level security policy for table "objects"';
  assert.equal(rulesOnlyCategory(t), "storage");
});

test("permission denied suggests a GRANT, quoting odd names", () => {
  const [h] = runRules("ERROR: permission denied for table Orders");
  assert.equal(h.rule, "permission-denied");
  assert.equal(h.fixSql, 'GRANT SELECT, INSERT, UPDATE, DELETE ON "Orders" TO authenticated;');
  const [s] = runRules("permission denied for schema private");
  assert.equal(s.fixSql, "GRANT USAGE ON SCHEMA private TO anon, authenticated;");
});

test("seq scan with many removed rows suggests an index", () => {
  const plan = `Seq Scan on public.orders  (cost=0.00..20834.00 rows=10 width=72) (actual time=0.03..95.2 rows=12 loops=1)
  Filter: (customer_id = 42)
  Rows Removed by Filter: 999988`;
  const [h] = runRules(plan);
  assert.equal(h.rule, "seq-scan-filter");
  assert.equal(h.fixSql, "CREATE INDEX CONCURRENTLY IF NOT EXISTS orders_customer_id_idx ON public.orders (customer_id);");
});

test("small seq scans are ignored", () => {
  assert.deepEqual(rules("Seq Scan on tags\n  Filter: (name = 'x')\n  Rows Removed by Filter: 40"), []);
});

test("auth.uid() in a policy without select wrapper", () => {
  assert.ok(rules("create policy p on todos using (auth.uid() = user_id);").includes("rls-auth-uid-initplan"));
  assert.ok(!rules("create policy p on todos using ((select auth.uid()) = user_id);").includes("rls-auth-uid-initplan"));
});

test("prepared statements through the transaction pooler", () => {
  assert.equal(rulesOnlyCategory('PostgresError: prepared statement "s0" already exists'), "connections_pooling");
});

test("connection exhaustion", () => {
  assert.equal(rulesOnlyCategory("FATAL: remaining connection slots are reserved for roles with the SUPERUSER attribute"), "connections_pooling");
});

test("sequence out of sync after import", () => {
  const [h] = runRules('duplicate key value violates unique constraint "profiles_pkey"');
  assert.equal(h.fixSql, "SELECT setval(pg_get_serial_sequence('profiles', 'id'), (SELECT max(id) FROM profiles));");
});

test("PostgREST errors", () => {
  assert.equal(rulesOnlyCategory('{"code":"PGRST116","details":"The result contains 0 rows"}'), "api_postgrest");
  assert.equal(runRules("Could not find the table 'public.invoices' in the schema cache")[0].fixSql, "NOTIFY pgrst, 'reload schema';");
});

test("JWT, timeouts, deadlocks, realtime, functions", () => {
  assert.equal(rulesOnlyCategory("AuthApiError: JWT expired"), "auth");
  assert.equal(rulesOnlyCategory("canceling statement due to statement timeout"), "performance");
  assert.equal(rulesOnlyCategory("ERROR: deadlock detected"), "performance");
  assert.equal(rulesOnlyCategory("subscribed to postgres_changes but no events arrive"), "realtime");
  assert.equal(rulesOnlyCategory("FunctionsHttpError: Edge Function returned a non-2xx status code"), "edge_functions");
});

test("unknown text falls back to other", () => {
  assert.equal(rulesOnlyCategory("How do I change my organization name?"), "other");
});
