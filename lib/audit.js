import { v4 as uuidv4 } from 'uuid'
import { publish } from '@/lib/events'

export async function audit(db, { userId, userName, companyId, action, target, meta }) {
  const entry = { id: uuidv4(), userId: userId || null, userName: userName || null, companyId: companyId || null, action, target: target || null, meta: meta || {}, createdAt: new Date() }
  await db.collection('auditlogs').insertOne(entry)
  if (companyId) publish(companyId, { type: 'audit', entry })
  return entry
}
