import fs from "fs";
import path from "path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzleNodePg, NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { Pool, PoolConfig } from "pg";
import { EMBEDDED_SCHEMA_STATEMENTS } from "./embeddedSchema.ts";
import * as schema from "./schema.ts";

declare global {
  var _postgresPool: Pool | undefined;
  var _postgresVerified: Promise<void> | undefined;
  var _pgliteClient: PGlite | undefined;
  var _embeddedSchemaReady: Promise<void> | undefined;
}

const PLACEHOLDER_PATTERN =
  /^(my_|your_|replace_|example|placeholder|changeme|dummy|todo|<.*>|\$\{.*\}|undefined|null)$/i;

function isPlaceholderOrEmpty(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.toLowerCase() === "base") return true;
  return PLACEHOLDER_PATTERN.test(trimmed);
}

export function getValidConnectionString(): string | null {
  const candidates = [process.env.DATABASE_URL, process.env.POSTGRES_URL];
  for (const raw of candidates) {
    if (isPlaceholderOrEmpty(raw)) continue;
    const trimmed = raw!.trim();
    if (!/^postgres(?:ql)?:\/\//i.test(trimmed)) continue;
    try {
      const parsed = new URL(trimmed);
      const hostname = parsed.hostname.trim();
      if (!hostname || isPlaceholderOrEmpty(hostname)) continue;
      return trimmed;
    } catch {
      continue;
    }
  }
  return null;
}

function getValidSqlHostConfig(): { host: string; database: string } | null {
  const hostRaw = process.env.SQL_HOST;
  const dbRaw = process.env.SQL_DB_NAME;
  if (isPlaceholderOrEmpty(hostRaw) || isPlaceholderOrEmpty(dbRaw)) {
    return null;
  }
  const host = hostRaw!.trim();
  const database = dbRaw!.trim();
  if (/\s/.test(host) || /\s/.test(database)) {
    return null;
  }
  if (host.startsWith("/") && !fs.existsSync(host)) {
    return null;
  }
  return { host, database };
}

function isServerlessRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getValidConnectionString() || getValidSqlHostConfig());
}

export function isEmbeddedDatabaseMode(): boolean {
  if (process.env.USE_EMBEDDED_DB === "true") return true;
  if (isDatabaseConfigured()) return false;
  return !isServerlessRuntime();
}

export function getEmbeddedDatabaseDir(): string | undefined {
  if (process.env.EMBEDDED_DB_DIR) {
    return process.env.EMBEDDED_DB_DIR;
  }
  if (process.env.VITEST === "true" || process.env.NODE_ENV === "test") {
    return undefined; // in-memory PGlite for automated tests
  }
  return path.resolve(process.cwd(), ".local-data", "pgdata");
}

function buildPoolConfig(): PoolConfig {
  const connectionString = getValidConnectionString();
  const isServerless = isServerlessRuntime();

  if (connectionString) {
    const isLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1") ||
      connectionString.includes("sslmode=disable");

    return {
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: isServerless ? 5 : 10,
      idleTimeoutMillis: isServerless ? 10000 : 30000,
      connectionTimeoutMillis: 10000,
    };
  }

  const sqlHostConfig = getValidSqlHostConfig();
  const useSsl = process.env.SQL_SSL === "true";
  return {
    host: sqlHostConfig?.host,
    port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : 5432,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: sqlHostConfig?.database,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    max: isServerless ? 5 : 10,
    idleTimeoutMillis: isServerless ? 10000 : 30000,
    connectionTimeoutMillis: 15000,
  };
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool(buildPoolConfig());

    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};

function getOrCreatePglite(): PGlite {
  if (!global._pgliteClient) {
    const dataDir = getEmbeddedDatabaseDir();
    if (dataDir) {
      fs.mkdirSync(dataDir, { recursive: true });
      global._pgliteClient = new PGlite(dataDir);
    } else {
      global._pgliteClient = new PGlite();
    }
  }
  return global._pgliteClient;
}

let activeMode: "postgres" | "embedded-pglite" = isEmbeddedDatabaseMode()
  ? "embedded-pglite"
  : "postgres";
let activePool: Pool | null = activeMode === "postgres" ? createPool() : null;
let activePgliteClient: PGlite | null =
  activeMode === "embedded-pglite" ? getOrCreatePglite() : null;

let activeDb: NodePgDatabase<typeof schema> =
  activeMode === "embedded-pglite"
    ? (drizzlePglite(activePgliteClient!, { schema }) as unknown as NodePgDatabase<typeof schema>)
    : drizzleNodePg(activePool!, { schema });

export const db: NodePgDatabase<typeof schema> = new Proxy(
  {} as NodePgDatabase<typeof schema>,
  {
    get(_target, prop) {
      const target = activeDb as unknown as Record<PropertyKey, unknown>;
      const value = target[prop];
      return typeof value === "function" ? value.bind(activeDb) : value;
    },
  }
);

export function getDatabaseMode(): { mode: "postgres" | "embedded-pglite"; dataDir?: string } {
  if (activeMode === "embedded-pglite") {
    return {
      mode: "embedded-pglite",
      dataDir: getEmbeddedDatabaseDir() ?? "memory://",
    };
  }
  return { mode: "postgres" };
}

function activateEmbeddedDatabase(): PGlite {
  activeMode = "embedded-pglite";
  const client = getOrCreatePglite();
  activePgliteClient = client;
  activeDb = drizzlePglite(client, { schema }) as unknown as NodePgDatabase<typeof schema>;
  if (activePool) {
    const poolToClose = activePool;
    activePool = null;
    global._postgresPool = undefined;
    poolToClose.end().catch(() => {
      // ignore cleanup error on unreachable pool
    });
  }
  return client;
}

async function ensureEmbeddedSchemaReady(client: PGlite): Promise<void> {
  if (!global._embeddedSchemaReady) {
    global._embeddedSchemaReady = (async () => {
      await client.waitReady;
      const countRes = await client.query<{ cnt: string }>(
        "SELECT count(*)::text AS cnt FROM information_schema.tables WHERE table_schema = 'public'"
      );
      const existingTables = Number(countRes.rows[0]?.cnt ?? 0);
      if (existingTables < 79) {
        for (const stmt of EMBEDDED_SCHEMA_STATEMENTS) {
          await client.exec(stmt);
        }
      }
    })().catch((err) => {
      global._embeddedSchemaReady = undefined;
      throw err;
    });
  }
  return global._embeddedSchemaReady;
}

export async function ensureDatabaseReady(): Promise<void> {
  if (activeMode === "postgres" && activePool) {
    if (!global._postgresVerified) {
      global._postgresVerified = (async () => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            activePool!.query("SELECT 1"),
            new Promise((_, reject) => {
              timer = setTimeout(
                () => reject(new Error("External PostgreSQL connection timed out")),
                4000
              );
            }),
          ]);
        } catch (err) {
          const canFallback =
            !isServerlessRuntime() && process.env.FORCE_EXTERNAL_DB !== "true";
          if (!canFallback) {
            global._postgresVerified = undefined;
            throw err;
          }
          const reason = err instanceof Error ? err.message : String(err);
          console.warn(
            `External PostgreSQL unavailable (${reason}); falling back to embedded PGlite database.`
          );
          const embeddedClient = activateEmbeddedDatabase();
          await ensureEmbeddedSchemaReady(embeddedClient);
        } finally {
          if (timer) clearTimeout(timer);
        }
      })();
    }
    await global._postgresVerified;
    if (activeMode === "postgres") return;
  }

  const client = activePgliteClient ?? activateEmbeddedDatabase();
  await ensureEmbeddedSchemaReady(client);
}

export async function closeDatabase(): Promise<void> {
  if (global._pgliteClient) {
    const client = global._pgliteClient;
    global._pgliteClient = undefined;
    activePgliteClient = null;
    global._embeddedSchemaReady = undefined;
    await client.close();
  }
  if (global._postgresPool) {
    const p = global._postgresPool;
    global._postgresPool = undefined;
    activePool = null;
    global._postgresVerified = undefined;
    await p.end();
  }
}

export async function checkDatabaseHealth(timeoutMs = 3000): Promise<{
  configured: boolean;
  connected: boolean;
  latencyMs: number | null;
  mode: "postgres" | "embedded-pglite";
  dataDir?: string;
  error?: string;
}> {
  if (activeMode === "postgres" && activePool) {
    try {
      await ensureDatabaseReady();
    } catch {
      // Fall through to report health status below
    }
  }

  if (activeMode === "embedded-pglite") {
    const start = Date.now();
    try {
      await ensureDatabaseReady();
      await activePgliteClient!.query("SELECT 1");
      return {
        configured: true,
        connected: true,
        latencyMs: Date.now() - start,
        mode: "embedded-pglite",
        dataDir: getEmbeddedDatabaseDir() ?? "memory://",
      };
    } catch (err) {
      return {
        configured: true,
        connected: false,
        latencyMs: Date.now() - start,
        mode: "embedded-pglite",
        dataDir: getEmbeddedDatabaseDir() ?? "memory://",
        error: err instanceof Error ? err.message : "Embedded database failed to initialize",
      };
    }
  }

  const configured = isDatabaseConfigured();
  if (!configured || !activePool) {
    return {
      configured: false,
      connected: false,
      latencyMs: null,
      mode: "postgres",
      error: "Database environment variables (DATABASE_URL or SQL_HOST/SQL_DB_NAME) are not configured.",
    };
  }

  const start = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      activePool.query("SELECT 1"),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Database health check timed out")), timeoutMs);
      }),
    ]);
    return {
      configured: true,
      connected: true,
      latencyMs: Date.now() - start,
      mode: "postgres",
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      latencyMs: Date.now() - start,
      mode: "postgres",
      error: err instanceof Error ? err.message : "Database connection failed",
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
