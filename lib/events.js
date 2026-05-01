// Simple in-memory pub-sub for SSE (dev + single-process prod)
const listeners = new Map() // key: companyId -> Set of writer functions

export function subscribe(companyId, writer) {
  if (!listeners.has(companyId)) listeners.set(companyId, new Set())
  listeners.get(companyId).add(writer)
  return () => { listeners.get(companyId)?.delete(writer) }
}

export function publish(companyId, event) {
  const set = listeners.get(companyId)
  if (!set) return
  const payload = `data: ${JSON.stringify(event)}\n\n`
  for (const w of set) { try { w(payload) } catch {} }
  // also broadcast to 'ALL' listeners (for superadmin)
  const all = listeners.get('__ALL__')
  if (all) for (const w of all) { try { w(payload) } catch {} }
}
