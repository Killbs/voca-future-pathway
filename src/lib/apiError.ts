/** Erro HTTP do backend (ou do modo demo) — separado de api.ts para não puxar o cliente Supabase. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
