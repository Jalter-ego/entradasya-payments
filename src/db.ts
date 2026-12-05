import { readFileSync } from 'node:fs';
import pg from 'pg';

export type Db = pg.Pool;

export interface DbOptions {
  connectionString: string;
  ssl?: boolean;
  /** Ruta a un PEM con el CA del servidor (p. ej. el certificado que entrega Supabase). */
  sslCaFile?: string;
  schema?: string;
}

export function createPool({ connectionString, ssl, sslCaFile, schema = 'public' }: DbOptions): Db {
  return new pg.Pool({
    connectionString,
    // Con SSL el certificado del servidor siempre se verifica: contra los CA del sistema
    // o contra el CA indicado en DATABASE_SSL_CA.
    ssl: ssl ? { ca: sslCaFile ? readFileSync(sslCaFile, 'utf8') : undefined } : undefined,
    max: 10,
    connectionTimeoutMillis: 5_000,
    query_timeout: 5_000,
    // Nombre ya validado en config: solo [a-z0-9_].
    options: schema !== 'public' ? `-c search_path=${schema}` : undefined,
  });
}

export const PG = {
  UNIQUE_VIOLATION: '23505',
} as const;
