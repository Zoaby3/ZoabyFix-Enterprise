import { randomUUID } from "node:crypto";

export type StoredRecord = {
  id: string;
  createdAt: string;
};

const databaseUrl = process.env.TURSO_DATABASE_URL?.replace("libsql://", "https://");
const authToken = process.env.TURSO_AUTH_TOKEN;

let schemaReady: Promise<void> | null = null;

async function execute(sql: string, args: Array<string | number> = []) {
  if (!databaseUrl || !authToken) {
    throw new Error("Turso database environment variables are not configured.");
  }

  const response = await fetch(`${databaseUrl}/v2/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: [{
        type: "execute",
        stmt: {
          sql,
          args: args.map((value) => ({
            type: typeof value === "number" ? "integer" : "text",
            value: String(value),
          })),
        },
      }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Turso request failed: ${response.status}`);
  }

  const payload = await response.json() as {
    results?: Array<{ response?: { result?: unknown } }>;
  };

  const result = payload.results?.[0]?.response?.result as
    | {
        cols?: Array<{ name?: string }>;
        rows?: Array<Array<{ value?: string }>>;
      }
    | undefined;

  const columns = result?.cols?.map((column) => column.name ?? "") ?? [];
  return (result?.rows ?? []).map((row) =>
    Object.fromEntries(columns.map((column, index) => [column, row[index] ?? {}])),
  );
}

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = execute(
      "CREATE TABLE IF NOT EXISTS zoabyfix_records (collection TEXT NOT NULL, id TEXT NOT NULL, created_at TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (collection, id))",
    ).then(() => undefined);
  }
  await schemaReady;
}

export async function listRecords<T extends StoredRecord>(name: string): Promise<T[]> {
  await ensureSchema();
  const rows = await execute(
    "SELECT data FROM zoabyfix_records WHERE collection = ? ORDER BY created_at DESC",
    [name],
  );

  return rows
    .map((row) => row.data?.value)
    .filter((value): value is string => Boolean(value))
    .map((value) => JSON.parse(value) as T);
}

export async function createRecord<T extends Omit<StoredRecord, "id" | "createdAt">>(
  name: string,
  data: T,
) {
  await ensureSchema();
  const record = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...data,
  } as T & StoredRecord;

  await execute(
    "INSERT INTO zoabyfix_records (collection, id, created_at, data) VALUES (?, ?, ?, ?)",
    [name, record.id, record.createdAt, JSON.stringify(record)],
  );

  return record;
}

export async function updateRecord<T extends StoredRecord>(
  name: string,
  id: string,
  updates: Partial<Omit<T, "id" | "createdAt">>,
) {
  await ensureSchema();
  const rows = await execute(
    "SELECT data FROM zoabyfix_records WHERE collection = ? AND id = ?",
    [name, id],
  );
  const dataValue = rows[0]?.data?.value;
  if (!dataValue) return null;

  const record = { ...JSON.parse(dataValue) as T, ...updates } as T;
  await execute(
    "UPDATE zoabyfix_records SET data = ? WHERE collection = ? AND id = ?",
    [JSON.stringify(record), name, id],
  );
  return record;
}

export async function deleteRecord(name: string, id: string) {
  await ensureSchema();
  await execute(
    "DELETE FROM zoabyfix_records WHERE collection = ? AND id = ?",
    [name, id],
  );
}
