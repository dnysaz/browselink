// Turso HTTP API client for serverless environments (Vercel, etc.)
// Uses fetch() directly instead of @libsql/client which has native binary issues

const DB_URL = process.env.TURSO_DATABASE_URL!;
const AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN!;

interface Column {
  name: string;
  decltype: string;
}

interface TursoResult {
  cols?: Column[];
  rows: any[][];
  affected_row_count?: number;
  last_insert_rowid?: string;
}

interface ExecuteResult {
  rows: Record<string, any>[];
  rowsAffected?: number;
  lastInsertRowid?: string | bigint | undefined;
}

interface DbClient {
  execute(query: string | { sql: string; args?: any[] }): Promise<ExecuteResult>;
}

let _db: DbClient | null = null;

function convertArg(val: any): { type: string; value: any } {
  if (val === null || val === undefined) return { type: "null", value: null };
  if (typeof val === "number") {
    return Number.isInteger(val)
      ? { type: "integer", value: val }
      : { type: "float", value: val };
  }
  if (typeof val === "boolean") return { type: "integer", value: val ? 1 : 0 };
  return { type: "text", value: String(val) };
}

function createTursoClient(): DbClient {
  return {
    async execute(query) {
      const sql = typeof query === "string" ? query : query.sql;
      const args = typeof query === "string" ? [] : query.args || [];

      const stmt: Record<string, any> = { sql };
      if (args.length > 0) {
        stmt.args = args.map((a) => convertArg(a));
      }

      const body = {
        requests: [
          {
            type: "execute",
            stmt,
          },
        ],
      };

      try {
        const response = await fetch(`${DB_URL}/v2/pipeline`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${AUTH_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Turso HTTP ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        const tursoResponse = data.results[0].response;
        const result: TursoResult = tursoResponse.result;

        // Convert array-based rows to objects with column names as keys
        const rows: Record<string, any>[] = [];
        if (result.cols && result.rows) {
          for (const rowValues of result.rows) {
            const obj: Record<string, any> = {};
            result.cols.forEach((col, i) => {
              // Each cell is { type: string, value: any }
              obj[col.name] = rowValues[i]?.value ?? rowValues[i];
            });
            rows.push(obj);
          }
        }

        return {
          rows,
          rowsAffected: result.affected_row_count,
          lastInsertRowid: result.last_insert_rowid,
        };
      } catch (error) {
        if (error instanceof TypeError && error.message === "fetch failed") {
          throw new Error(
            `Turso connection failed: unable to reach ${DB_URL}. ` +
            "Check your TURSO_DATABASE_URL and TURSO_AUTH_TOKEN environment variables."
          );
        }
        throw error;
      }
    },
  };
}

export function getDb(): DbClient {
  if (!_db) {
    _db = createTursoClient();
  }
  return _db;
}
