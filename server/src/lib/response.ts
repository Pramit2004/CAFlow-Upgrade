import type { Context } from 'hono'

export function ok<T>(c: Context, data: T, status = 200) {
  return c.json({ success: true, data }, status as any)
}

export function err(c: Context, code: string, message: string, status = 400) {
  return c.json({ success: false, error: { code, message } }, status as any)
}

export function paginated<T>(items: T[], total: number, page: number, pageSize: number) {
  return {
    items,
    total,
    page,
    pageSize,
    hasMore: page * pageSize < total,
  }
}
