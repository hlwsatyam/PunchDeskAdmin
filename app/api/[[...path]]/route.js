import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { signToken, hashPassword, verifyPassword, authUser } from '@/lib/auth'
import { publish, subscribe } from '@/lib/events'
import { audit } from '@/lib/audit'
import fs from 'fs/promises'
import path from 'path'

// ---- Expo Push Notifications ----
async function getCompanyTokens(db, companyId, roles = ['admin', 'manager']) {
  if (!companyId) return []
  const users = await db.collection('users').find({ companyId, role: { $in: roles }, pushToken: { $exists: true, $ne: null } }).toArray()
  return users.map(u => u.pushToken).filter(t => typeof t === 'string' && t.startsWith('ExponentPushToken'))
}

async function getUserToken(db, userId) {
  const u = await db.collection('users').findOne({ id: userId })
  if (u?.pushToken && typeof u.pushToken === 'string' && u.pushToken.startsWith('ExponentPushToken')) return [u.pushToken]
  return []
}

async function sendExpoPush(tokens, { title, body, data }) {
  if (!tokens.length) return
  const messages = tokens.map(to => ({ to, sound: 'default', title, body, data: data || {}, channelId: 'default', priority: 'high' }))
  try {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(messages),
    })
  } catch (e) { console.error('Expo push failed:', e.message) }
}

function cors(res) {
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return res
}
function ok(data, status = 200) { return cors(NextResponse.json(data, { status })) }
function err(message, status = 400) { return cors(NextResponse.json({ error: message }, { status })) }

export async function OPTIONS() { return cors(new NextResponse(null, { status: 200 })) }

function clean(doc) {
  if (!doc) return doc
  if (Array.isArray(doc)) return doc.map(clean)
  const { _id, passwordHash, ...rest } = doc
  return rest
}

// --------- SEED ----------
async function runSeed(db) {
  const cols = ['users','companies','teams','plans','attendance','visitlogs','leaves','holidays','locationpings','auditlogs']
  for (const c of cols) await db.collection(c).deleteMany({})

  const plans = [
    { id: uuidv4(), name: 'Basic', price: 499, maxUsers: 10, storageMB: 500, features: { gps: true, liveTracking: false, visitLogs: true, videoUpload: false, geoFencing: false, reports: true } },
    { id: uuidv4(), name: 'Pro', price: 1499, maxUsers: 50, storageMB: 5000, features: { gps: true, liveTracking: true, visitLogs: true, videoUpload: true, geoFencing: true, reports: true } },
    { id: uuidv4(), name: 'Enterprise', price: 4999, maxUsers: 500, storageMB: 50000, features: { gps: true, liveTracking: true, visitLogs: true, videoUpload: true, geoFencing: true, reports: true, audit: true, sso: true } }
  ]
  await db.collection('plans').insertMany(plans)
  const premium = plans[2]

  const superPwd = await hashPassword('Admin@123')
  const superAdmin = { id: uuidv4(), email: 'superadmin@punchdesk.tech', name: 'Super Admin', role: 'superadmin', passwordHash: superPwd, active: true, createdAt: new Date() }
  await db.collection('users').insertOne(superAdmin)

  const adminId = uuidv4()
  const companyId = uuidv4()
  const company = { id: companyId, name: 'PunchDesk Demo Pvt Ltd', planId: premium.id, planName: premium.name, planLimits: premium, active: true, adminId, revenue: premium.price, createdAt: new Date() }
  await db.collection('companies').insertOne(company)
  const adminPwd = await hashPassword('Admin@123')
  const admin = { id: adminId, email: 'admin@demo.com', name: 'Demo Admin', role: 'admin', companyId, passwordHash: adminPwd, active: true, createdAt: new Date() }
  await db.collection('users').insertOne(admin)

  const mkMgr = async (name, email) => { const id = uuidv4(); const p = await hashPassword('Admin@123'); await db.collection('users').insertOne({ id, email, name, role: 'manager', companyId, passwordHash: p, active: true, createdAt: new Date() }); return id }
  const salesMgr = await mkMgr('Sales Manager', 'sales.manager@demo.com')
  const fieldMgr = await mkMgr('Field Manager', 'field.manager@demo.com')
  const itMgr = await mkMgr('IT Manager', 'it.manager@demo.com')

  const mkEmp = async (name, email, teamId) => { const id = uuidv4(); const p = await hashPassword('Admin@123'); await db.collection('users').insertOne({ id, email, name, role: 'employee', companyId, teamId, passwordHash: p, active: true, createdAt: new Date() }); return id }

  const defaultSettings = (overrides = {}) => ({ gpsRequired: true, liveTracking: true, backgroundTracking: false, selfieCheckIn: true, selfieCheckOut: false, minHoursPresent: 8, maxHoursHalfDay: 4, visitLogRequired: true, visitImageRequired: true, visitVideoRequired: false, geoFencing: false, visitFields: ['clientName','notes','followUp','agenda'], ...overrides })

  const salesTeamId = uuidv4()
  const fieldTeamId = uuidv4()
  const itTeamId = uuidv4()

  const salesEmpIds = []
  salesEmpIds.push(await mkEmp('Rahul Kumar', 'rahul@demo.com', salesTeamId))
  salesEmpIds.push(await mkEmp('Amit Singh', 'amit@demo.com', salesTeamId))
  salesEmpIds.push(await mkEmp('Neha Sharma', 'neha@demo.com', salesTeamId))

  const fieldEmpIds = []
  fieldEmpIds.push(await mkEmp('Priya Patel', 'priya@demo.com', fieldTeamId))
  fieldEmpIds.push(await mkEmp('Vikram Rao', 'vikram@demo.com', fieldTeamId))

  const itEmpIds = []
  itEmpIds.push(await mkEmp('Sanjay Gupta', 'sanjay@demo.com', itTeamId))
  itEmpIds.push(await mkEmp('Anjali Mehta', 'anjali@demo.com', itTeamId))

  await db.collection('teams').insertMany([
    { id: salesTeamId, companyId, name: 'Sales Team', managerId: salesMgr, employeeIds: salesEmpIds, settings: defaultSettings(), createdAt: new Date() },
    { id: fieldTeamId, companyId, name: 'Field Team', managerId: fieldMgr, employeeIds: fieldEmpIds, settings: defaultSettings({ geoFencing: true }), createdAt: new Date() },
    { id: itTeamId, companyId, name: 'IT Team', managerId: itMgr, employeeIds: itEmpIds, settings: defaultSettings({ gpsRequired: false, visitLogRequired: false, selfieCheckIn: false }), createdAt: new Date() }
  ])

  const allEmps = [...salesEmpIds.map(id => ({ id, teamId: salesTeamId })), ...fieldEmpIds.map(id => ({ id, teamId: fieldTeamId })), ...itEmpIds.map(id => ({ id, teamId: itTeamId }))]
  const now = new Date()

  // attendance (last 7 days)
  const att = []
  for (let d = 0; d < 7; d++) {
    const date = new Date(now); date.setDate(date.getDate() - d); date.setHours(0,0,0,0)
    for (const e of allEmps) {
      const rand = Math.random()
      if (rand < 0.1) continue
      const ci = new Date(date); ci.setHours(9, Math.floor(Math.random()*30))
      const hours = rand < 0.25 ? 4 + Math.random()*2 : 8 + Math.random()*2
      const co = new Date(ci.getTime() + hours * 3600 * 1000)
      att.push({ id: uuidv4(), companyId, teamId: e.teamId, userId: e.id, date: date.toISOString().slice(0,10), checkIn: { time: ci, lat: 12.97 + Math.random()*0.1, lng: 77.59 + Math.random()*0.1 }, checkOut: { time: co, lat: 12.97 + Math.random()*0.1, lng: 77.59 + Math.random()*0.1 }, workHours: +hours.toFixed(2), status: hours >= 8 ? 'present' : 'half-day', createdAt: ci })
    }
  }
  if (att.length) await db.collection('attendance').insertMany(att)

  // visit logs
  const clients = ['Acme Corp', 'Globex Ltd', 'Initech', 'Stark Industries', 'Wayne Enterprises', 'Umbrella Co', 'Hooli', 'Pied Piper']
  const visits = []
  for (let d = 0; d < 10; d++) {
    const e = allEmps[Math.floor(Math.random()*allEmps.length)]
    const t = new Date(now); t.setDate(t.getDate() - Math.floor(Math.random()*7)); t.setHours(10 + Math.floor(Math.random()*6), Math.floor(Math.random()*60))
    visits.push({ id: uuidv4(), companyId, teamId: e.teamId, userId: e.id, clientName: clients[Math.floor(Math.random()*clients.length)], notes: 'Discussed product demo and pricing', followUp: 'Schedule call next week', agenda: 'Demo + Pricing', location: { lat: 12.97 + Math.random()*0.1, lng: 77.59 + Math.random()*0.1 }, imageUrl: null, videoUrl: null, createdAt: t })
  }
  await db.collection('visitlogs').insertMany(visits)

  // LIVE LOCATION PINGS - latest ping per employee (within ~20 min)
  const pings = []
  // Bangalore tech park clusters
  const clusters = [
    { lat: 12.9716, lng: 77.5946, label: 'MG Road' },
    { lat: 12.9352, lng: 77.6245, label: 'Koramangala' },
    { lat: 12.9784, lng: 77.6408, label: 'Indiranagar' },
    { lat: 13.0358, lng: 77.5970, label: 'Hebbal' },
    { lat: 12.8452, lng: 77.6602, label: 'Electronic City' },
  ]
  for (const e of allEmps) {
    const cl = clusters[Math.floor(Math.random()*clusters.length)]
    const minsAgo = Math.floor(Math.random() * 18)
    pings.push({
      id: uuidv4(), companyId, teamId: e.teamId, userId: e.id,
      lat: cl.lat + (Math.random() - 0.5) * 0.02,
      lng: cl.lng + (Math.random() - 0.5) * 0.02,
      speed: Math.random() * 40,
      battery: Math.floor(50 + Math.random()*50),
      createdAt: new Date(now.getTime() - minsAgo * 60000)
    })
  }
  await db.collection('locationpings').insertMany(pings)

  await db.collection('holidays').insertMany([
    { id: uuidv4(), companyId, teamId: null, date: '2025-08-15', name: 'Independence Day', blockLogin: false },
    { id: uuidv4(), companyId, teamId: null, date: '2025-10-02', name: 'Gandhi Jayanti', blockLogin: false }
  ])

  await db.collection('leaves').insertMany([
    { id: uuidv4(), companyId, userId: salesEmpIds[0], from: '2025-07-10', to: '2025-07-12', reason: 'Family function', status: 'pending', createdAt: new Date() },
    { id: uuidv4(), companyId, userId: fieldEmpIds[0], from: '2025-07-05', to: '2025-07-05', reason: 'Medical', status: 'approved', createdAt: new Date() }
  ])

  // sample audit logs
  const sampleAudits = [
    { action: 'seed.run', target: 'system', userName: 'System' },
    { action: 'company.create', target: company.name, userName: 'Super Admin' },
    { action: 'user.create', target: 'Demo Admin', userName: 'Super Admin' },
    { action: 'team.create', target: 'Sales Team', userName: 'Demo Admin' },
    { action: 'team.create', target: 'Field Team', userName: 'Demo Admin' },
    { action: 'team.create', target: 'IT Team', userName: 'Demo Admin' },
  ]
  await db.collection('auditlogs').insertMany(sampleAudits.map((a, i) => ({ id: uuidv4(), companyId, createdAt: new Date(now.getTime() - i * 3600000), meta: {}, ...a })))

  return { companies: 1, users: await db.collection('users').countDocuments(), teams: 3, attendance: att.length, visits: visits.length, pings: pings.length, credentials: { superadmin: 'superadmin@punchdesk.tech / Admin@123', admin: 'admin@demo.com / Admin@123', manager: 'sales.manager@demo.com / Admin@123', employee: 'rahul@demo.com / Admin@123' } }
}

async function saveUpload(file, companyId, userId) {
  const ext = (file.name || 'bin').split('.').pop().toLowerCase().slice(0, 6)
  const fname = `${Date.now()}-${uuidv4().slice(0, 8)}.${ext}`
  const dir = path.join(process.cwd(), 'public', 'uploads', companyId || 'anon', userId || 'anon')
  await fs.mkdir(dir, { recursive: true })
  const buf = Buffer.from(await file.arrayBuffer())
  await fs.writeFile(path.join(dir, fname), buf)
  return `/uploads/${companyId || 'anon'}/${userId || 'anon'}/${fname}`
}

async function handle(request, { params }) {
  const { path: pathParts = [] } = params
  const route = '/' + pathParts.join('/')
  const method = request.method

  try {
    const db = await getDb()

    if (route === '/' && method === 'GET') return ok({ message: 'PunchDesk API running', version: '1.0' })

    if (route === '/seed' && method === 'POST') {
      const result = await runSeed(db)
      return ok({ ok: true, ...result })
    }

    // ---- SSE EVENTS STREAM ----
    if (route === '/events' && method === 'GET') {
      const url = new URL(request.url)
      const token = url.searchParams.get('token')
      const u = token ? (await import('@/lib/auth')).verifyToken(token) : null
      if (!u) return err('unauthorized', 401)
      const channel = u.role === 'superadmin' ? '__ALL__' : (u.companyId || '__ALL__')
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(controller) {
          const write = (s) => { try { controller.enqueue(encoder.encode(s)) } catch {} }
          write(`event: hello\ndata: ${JSON.stringify({ ok: true, ts: Date.now() })}\n\n`)
          const unsub = subscribe(channel, write)
          const ping = setInterval(() => write(`: ping\n\n`), 25000)
          request.signal.addEventListener('abort', () => { clearInterval(ping); unsub(); try { controller.close() } catch {} })
        }
      })
      return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' } })
    }

    // ---- UPLOAD ----
    if (route === '/upload' && method === 'POST') {
      const u = authUser(request); if (!u) return err('unauthorized', 401)
      const form = await request.formData()
      const file = form.get('file')
      if (!file || typeof file === 'string') return err('file required')
      const url = await saveUpload(file, u.companyId, u.id)
      await audit(db, { userId: u.id, userName: u.name, companyId: u.companyId, action: 'file.upload', target: file.name, meta: { url, size: file.size, type: file.type } })
      return ok({ url })
    }

    // ---- AUTH ----
    if (route === '/auth/login' && method === 'POST') {
      const { email, password } = await request.json()
      if (!email || !password) return err('email and password required')
      const user = await db.collection('users').findOne({ email: email.toLowerCase().trim() })
      if (!user) return err('Invalid credentials', 401)
      if (!user.active) return err('Account suspended', 403)
      const okPwd = await verifyPassword(password, user.passwordHash)
      if (!okPwd) return err('Invalid credentials', 401)
      const token = signToken({ id: user.id, role: user.role, companyId: user.companyId || null, email: user.email, name: user.name })
      await audit(db, { userId: user.id, userName: user.name, companyId: user.companyId, action: 'auth.login', target: user.email })
      return ok({ token, user: clean(user) })
    }

    if (route === '/auth/me' && method === 'GET') {
      const u = authUser(request); if (!u) return err('unauthorized', 401)
      const user = await db.collection('users').findOne({ id: u.id })
      if (!user) return err('not found', 404)
      let company = null
      if (user.companyId) company = await db.collection('companies').findOne({ id: user.companyId })
      return ok({ user: clean(user), company: clean(company) })
    }

    // ---- PUSH TOKEN REGISTRATION (any authenticated user) ----
    if (route === '/me/push-token' && method === 'POST') {
      const u = authUser(request); if (!u) return err('unauthorized', 401)
      const { token: pushToken, platform } = await request.json()
      if (!pushToken) return err('token required')
      await db.collection('users').updateOne({ id: u.id }, { $set: { pushToken, pushPlatform: platform || 'unknown', pushTokenAt: new Date() } })
      return ok({ ok: true })
    }

    // ---- SUPERADMIN ----
    if (route.startsWith('/superadmin/')) {
      const u = authUser(request); if (!u || u.role !== 'superadmin') return err('forbidden', 403)

      if (route === '/superadmin/stats' && method === 'GET') {
        const companies = await db.collection('companies').find({}).toArray()
        const users = await db.collection('users').countDocuments({ role: { $ne: 'superadmin' } })
        const active = await db.collection('users').countDocuments({ active: true, role: { $ne: 'superadmin' } })
        const revenue = companies.reduce((s, c) => s + (c.active ? (c.revenue || 0) : 0), 0)
        return ok({ totalCompanies: companies.length, totalUsers: users, activeUsers: active, revenue })
      }

      if (route === '/superadmin/companies' && method === 'GET') {
        const companies = await db.collection('companies').find({}).toArray()
        const withAdmins = await Promise.all(companies.map(async c => {
          const admin = await db.collection('users').findOne({ id: c.adminId })
          const userCount = await db.collection('users').countDocuments({ companyId: c.id })
          return { ...clean(c), admin: clean(admin), userCount }
        }))
        return ok({ companies: withAdmins })
      }

      if (route === '/superadmin/companies' && method === 'POST') {
        const { name, adminName, adminEmail, adminPassword, planId } = await request.json()
        if (!name || !adminEmail || !adminPassword) return err('missing fields')
        const plan = await db.collection('plans').findOne({ id: planId })
        if (!plan) return err('invalid plan')
        const adminId = uuidv4(), companyId = uuidv4()
        const hash = await hashPassword(adminPassword)
        await db.collection('companies').insertOne({ id: companyId, name, planId: plan.id, planName: plan.name, planLimits: plan, active: true, adminId, revenue: plan.price, createdAt: new Date() })
        await db.collection('users').insertOne({ id: adminId, email: adminEmail.toLowerCase(), name: adminName || name, role: 'admin', companyId, passwordHash: hash, active: true, createdAt: new Date() })
        await audit(db, { userId: u.id, userName: u.name, companyId: null, action: 'company.create', target: name, meta: { plan: plan.name } })
        return ok({ ok: true })
      }

      if (route.match(/^\/superadmin\/companies\/[^/]+$/) && method === 'PUT') {
        const id = route.split('/').pop()
        const body = await request.json()
        const update = {}
        if (typeof body.active === 'boolean') update.active = body.active
        if (body.planId) { const plan = await db.collection('plans').findOne({ id: body.planId }); if (plan) { update.planId = plan.id; update.planName = plan.name; update.planLimits = plan; update.revenue = plan.price } }
        await db.collection('companies').updateOne({ id }, { $set: update })
        if (typeof body.active === 'boolean') {
          await db.collection('users').updateMany({ companyId: id }, { $set: { active: body.active } })
        }
        await audit(db, { userId: u.id, userName: u.name, companyId: null, action: body.active === false ? 'company.suspend' : (body.active === true ? 'company.activate' : 'company.update'), target: id, meta: update })
        return ok({ ok: true })
      }

      if (route === '/superadmin/plans' && method === 'GET') {
        const plans = await db.collection('plans').find({}).toArray()
        return ok({ plans: clean(plans) })
      }

      if (route === '/superadmin/audit' && method === 'GET') {
        const logs = await db.collection('auditlogs').find({}).sort({ createdAt: -1 }).limit(200).toArray()
        return ok({ logs: clean(logs) })
      }
    }

    // ---- ADMIN ----
    if (route.startsWith('/admin/')) {
      const u = authUser(request); if (!u || u.role !== 'admin') return err('forbidden', 403)
      const cid = u.companyId

      if (route === '/admin/overview' && method === 'GET') {
        const teams = await db.collection('teams').countDocuments({ companyId: cid })
        const users = await db.collection('users').countDocuments({ companyId: cid, role: { $ne: 'admin' } })
        const today = new Date().toISOString().slice(0,10)
        const todayAtt = await db.collection('attendance').countDocuments({ companyId: cid, date: today })
        const totalVisits = await db.collection('visitlogs').countDocuments({ companyId: cid })
        const recentVisits = await db.collection('visitlogs').find({ companyId: cid }).sort({ createdAt: -1 }).limit(5).toArray()
        const recentAttendance = await db.collection('attendance').find({ companyId: cid }).sort({ createdAt: -1 }).limit(10).toArray()
        const byDay = await db.collection('attendance').aggregate([
          { $match: { companyId: cid } },
          { $group: { _id: '$date', present: { $sum: { $cond: [{ $eq: ['$status','present'] }, 1, 0] } }, half: { $sum: { $cond: [{ $eq: ['$status','half-day'] }, 1, 0] } } } },
          { $sort: { _id: -1 } }, { $limit: 7 }
        ]).toArray()
        return ok({ stats: { teams, users, todayAtt, totalVisits }, recentVisits: clean(recentVisits), recentAttendance: clean(recentAttendance), byDay })
      }

      if (route === '/admin/users' && method === 'GET') {
        const users = await db.collection('users').find({ companyId: cid, role: { $ne: 'admin' } }).sort({ createdAt: -1 }).toArray()
        return ok({ users: clean(users) })
      }

      if (route === '/admin/users' && method === 'POST') {
        const { name, email, password, role, teamId } = await request.json()
        if (!name || !email || !password || !role) return err('missing fields')
        if (!['manager','employee'].includes(role)) return err('invalid role')
        const exists = await db.collection('users').findOne({ email: email.toLowerCase() })
        if (exists) return err('email already exists')
        const hash = await hashPassword(password)
        const id = uuidv4()
        await db.collection('users').insertOne({ id, email: email.toLowerCase(), name, role, companyId: cid, teamId: teamId || null, passwordHash: hash, active: true, createdAt: new Date() })
        if (role === 'employee' && teamId) await db.collection('teams').updateOne({ id: teamId, companyId: cid }, { $addToSet: { employeeIds: id } })
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'user.create', target: name, meta: { email, role } })
        publish(cid, { type: 'user.created', user: { id, name, role, email } })
        return ok({ ok: true, id })
      }

      if (route.match(/^\/admin\/users\/[^/]+$/) && method === 'DELETE') {
        const id = route.split('/').pop()
        const victim = await db.collection('users').findOne({ id, companyId: cid })
        await db.collection('users').deleteOne({ id, companyId: cid })
        await db.collection('teams').updateMany({ companyId: cid }, { $pull: { employeeIds: id } })
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'user.delete', target: victim?.name || id })
        return ok({ ok: true })
      }

      if (route === '/admin/teams' && method === 'GET') {
        const teams = await db.collection('teams').find({ companyId: cid }).toArray()
        const enriched = await Promise.all(teams.map(async t => {
          const manager = t.managerId ? await db.collection('users').findOne({ id: t.managerId }) : null
          const employees = await db.collection('users').find({ companyId: cid, teamId: t.id, role: 'employee' }).toArray()
          return { ...clean(t), manager: clean(manager), employees: clean(employees) }
        }))
        return ok({ teams: enriched })
      }

      if (route === '/admin/teams' && method === 'POST') {
        const { name, managerId } = await request.json()
        if (!name) return err('name required')
        const id = uuidv4()
        const defaultSettings = { gpsRequired: true, liveTracking: true, backgroundTracking: false, selfieCheckIn: true, selfieCheckOut: false, minHoursPresent: 8, maxHoursHalfDay: 4, visitLogRequired: true, visitImageRequired: true, visitVideoRequired: false, geoFencing: false, visitFields: ['clientName','notes','followUp','agenda'] }
        await db.collection('teams').insertOne({ id, companyId: cid, name, managerId: managerId || null, employeeIds: [], settings: defaultSettings, createdAt: new Date() })
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'team.create', target: name })
        return ok({ ok: true, id })
      }

      if (route.match(/^\/admin\/teams\/[^/]+$/) && method === 'PUT') {
        const id = route.split('/').pop()
        const body = await request.json()
        const update = {}
        if (body.name) update.name = body.name
        if (body.managerId !== undefined) update.managerId = body.managerId
        if (body.settings) update.settings = body.settings
        await db.collection('teams').updateOne({ id, companyId: cid }, { $set: update })
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'team.update', target: id, meta: update })
        return ok({ ok: true })
      }

      if (route.match(/^\/admin\/teams\/[^/]+$/) && method === 'DELETE') {
        const id = route.split('/').pop()
        await db.collection('teams').deleteOne({ id, companyId: cid })
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'team.delete', target: id })
        return ok({ ok: true })
      }

      if (route === '/admin/attendance' && method === 'GET') {
        const url = new URL(request.url)
        const teamId = url.searchParams.get('teamId')
        const q = { companyId: cid }
        if (teamId) q.teamId = teamId
        const list = await db.collection('attendance').find(q).sort({ createdAt: -1 }).limit(500).toArray()
        const users = await db.collection('users').find({ companyId: cid }).toArray()
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]))
        return ok({ attendance: list.map(a => ({ ...clean(a), userName: userMap[a.userId] })) })
      }

      if (route === '/admin/visits' && method === 'GET') {
        const list = await db.collection('visitlogs').find({ companyId: cid }).sort({ createdAt: -1 }).limit(500).toArray()
        const users = await db.collection('users').find({ companyId: cid }).toArray()
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]))
        return ok({ visits: list.map(v => ({ ...clean(v), userName: userMap[v.userId] })) })
      }

      if (route === '/admin/leaves' && method === 'GET') {
        const list = await db.collection('leaves').find({ companyId: cid }).sort({ createdAt: -1 }).toArray()
        const users = await db.collection('users').find({ companyId: cid }).toArray()
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]))
        return ok({ leaves: list.map(l => ({ ...clean(l), userName: userMap[l.userId] })) })
      }

      if (route.match(/^\/admin\/leaves\/[^/]+$/) && method === 'PUT') {
        const id = route.split('/').pop()
        const { status } = await request.json()
        const leave = await db.collection('leaves').findOne({ id, companyId: cid })
        await db.collection('leaves').updateOne({ id, companyId: cid }, { $set: { status } })
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: `leave.${status}`, target: id })
        publish(cid, { type: 'leave.updated', id, status })
        if (leave) {
          const empToken = await getUserToken(db, leave.userId)
          sendExpoPush(empToken, { title: status === 'approved' ? '✅ Leave Approved' : '❌ Leave Rejected', body: `Your leave from ${leave.from} to ${leave.to} was ${status}`, data: { type: 'leave.updated', leaveId: id, status } })
        }
        return ok({ ok: true })
      }

      // LIVE MAP for admin
      if (route === '/admin/livemap' && method === 'GET') {
        const since = new Date(Date.now() - 60 * 60 * 1000) // last hour
        const pings = await db.collection('locationpings').aggregate([
          { $match: { companyId: cid, createdAt: { $gte: since } } },
          { $sort: { createdAt: -1 } },
          { $group: { _id: '$userId', ping: { $first: '$$ROOT' } } },
          { $replaceRoot: { newRoot: '$ping' } }
        ]).toArray()
        const users = await db.collection('users').find({ companyId: cid }).toArray()
        const teams = await db.collection('teams').find({ companyId: cid }).toArray()
        const uMap = Object.fromEntries(users.map(u => [u.id, u]))
        const tMap = Object.fromEntries(teams.map(t => [t.id, t.name]))
        return ok({ pings: pings.map(p => ({ ...clean(p), userName: uMap[p.userId]?.name, teamName: tMap[p.teamId] })) })
      }

      if (route === '/admin/audit' && method === 'GET') {
        const logs = await db.collection('auditlogs').find({ companyId: cid }).sort({ createdAt: -1 }).limit(200).toArray()
        return ok({ logs: clean(logs) })
      }
    }

    // ---- MANAGER ----
    if (route.startsWith('/manager/')) {
      const u = authUser(request); if (!u || u.role !== 'manager') return err('forbidden', 403)
      const cid = u.companyId
      const teams = await db.collection('teams').find({ companyId: cid, managerId: u.id }).toArray()
      const teamIds = teams.map(t => t.id)

      if (route === '/manager/overview' && method === 'GET') {
        const empCount = await db.collection('users').countDocuments({ companyId: cid, teamId: { $in: teamIds }, role: 'employee' })
        const today = new Date().toISOString().slice(0,10)
        const todayAtt = await db.collection('attendance').countDocuments({ companyId: cid, teamId: { $in: teamIds }, date: today })
        const visits = await db.collection('visitlogs').countDocuments({ companyId: cid, teamId: { $in: teamIds } })
        return ok({ teams: clean(teams), stats: { empCount, todayAtt, visits } })
      }

      if (route === '/manager/attendance' && method === 'GET') {
        const list = await db.collection('attendance').find({ companyId: cid, teamId: { $in: teamIds } }).sort({ createdAt: -1 }).limit(300).toArray()
        const users = await db.collection('users').find({ companyId: cid }).toArray()
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]))
        return ok({ attendance: list.map(a => ({ ...clean(a), userName: userMap[a.userId] })) })
      }

      if (route === '/manager/visits' && method === 'GET') {
        const list = await db.collection('visitlogs').find({ companyId: cid, teamId: { $in: teamIds } }).sort({ createdAt: -1 }).limit(300).toArray()
        const users = await db.collection('users').find({ companyId: cid }).toArray()
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]))
        return ok({ visits: list.map(v => ({ ...clean(v), userName: userMap[v.userId] })) })
      }

      if (route === '/manager/employees' && method === 'GET') {
        const list = await db.collection('users').find({ companyId: cid, teamId: { $in: teamIds }, role: 'employee' }).toArray()
        return ok({ employees: clean(list) })
      }

      if (route === '/manager/livemap' && method === 'GET') {
        const since = new Date(Date.now() - 60 * 60 * 1000)
        const pings = await db.collection('locationpings').aggregate([
          { $match: { companyId: cid, teamId: { $in: teamIds }, createdAt: { $gte: since } } },
          { $sort: { createdAt: -1 } },
          { $group: { _id: '$userId', ping: { $first: '$$ROOT' } } },
          { $replaceRoot: { newRoot: '$ping' } }
        ]).toArray()
        const users = await db.collection('users').find({ companyId: cid }).toArray()
        const teamList = await db.collection('teams').find({ companyId: cid }).toArray()
        const uMap = Object.fromEntries(users.map(u => [u.id, u]))
        const tMap = Object.fromEntries(teamList.map(t => [t.id, t.name]))
        return ok({ pings: pings.map(p => ({ ...clean(p), userName: uMap[p.userId]?.name, teamName: tMap[p.teamId] })) })
      }
    }

    // ---- EMPLOYEE ----
    if (route.startsWith('/employee/')) {
      const u = authUser(request); if (!u || u.role !== 'employee') return err('forbidden', 403)
      const cid = u.companyId
      const user = await db.collection('users').findOne({ id: u.id })

      if (route === '/employee/overview' && method === 'GET') {
        const today = new Date().toISOString().slice(0,10)
        const todayAtt = await db.collection('attendance').findOne({ userId: u.id, date: today })
        const myAttendance = await db.collection('attendance').find({ userId: u.id }).sort({ createdAt: -1 }).limit(30).toArray()
        const myVisits = await db.collection('visitlogs').find({ userId: u.id }).sort({ createdAt: -1 }).limit(20).toArray()
        return ok({ todayAtt: clean(todayAtt), myAttendance: clean(myAttendance), myVisits: clean(myVisits) })
      }

      if (route === '/employee/punch-in' && method === 'POST') {
        const body = await request.json()
        const today = new Date().toISOString().slice(0,10)
        const existing = await db.collection('attendance').findOne({ userId: u.id, date: today })
        if (existing) return err('already punched in today')
        const att = { id: uuidv4(), companyId: cid, teamId: user.teamId, userId: u.id, date: today, checkIn: { time: new Date(), lat: body.lat || null, lng: body.lng || null, selfieUrl: body.selfieUrl || null }, checkOut: null, workHours: 0, status: 'present', createdAt: new Date() }
        await db.collection('attendance').insertOne(att)
        // also create a location ping
        if (body.lat && body.lng) {
          await db.collection('locationpings').insertOne({ id: uuidv4(), companyId: cid, teamId: user.teamId, userId: u.id, lat: body.lat, lng: body.lng, battery: 100, createdAt: new Date() })
        }
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'punch.in', target: today, meta: { lat: body.lat, lng: body.lng } })
        publish(cid, { type: 'punch.in', userId: u.id, userName: u.name, at: new Date(), location: body.lat ? { lat: body.lat, lng: body.lng } : null })
        sendExpoPush(await getCompanyTokens(db, cid), { title: '🟢 Employee Punched In', body: `${u.name} just punched in${body.lat ? ' at GPS location' : ''}`, data: { type: 'punch.in', userId: u.id } })
        return ok({ ok: true, attendance: clean(att) })
      }

      if (route === '/employee/punch-out' && method === 'POST') {
        const body = await request.json()
        const today = new Date().toISOString().slice(0,10)
        const att = await db.collection('attendance').findOne({ userId: u.id, date: today })
        if (!att) return err('no punch-in today')
        const coTime = new Date()
        const hours = (coTime - new Date(att.checkIn.time)) / 3600000
        const team = user.teamId ? await db.collection('teams').findOne({ id: user.teamId }) : null
        const min = team?.settings?.minHoursPresent || 8
        const half = team?.settings?.maxHoursHalfDay || 4
        const status = hours >= min ? 'present' : (hours >= half ? 'half-day' : 'absent')
        await db.collection('attendance').updateOne({ id: att.id }, { $set: { checkOut: { time: coTime, lat: body.lat || null, lng: body.lng || null, selfieUrl: body.selfieUrl || null }, workHours: +hours.toFixed(2), status } })
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'punch.out', target: today, meta: { hours: +hours.toFixed(2), status } })
        publish(cid, { type: 'punch.out', userId: u.id, userName: u.name, at: coTime, hours: +hours.toFixed(2), status })
        sendExpoPush(await getCompanyTokens(db, cid), { title: '🔴 Employee Punched Out', body: `${u.name} worked ${hours.toFixed(1)}h today (${status})`, data: { type: 'punch.out', userId: u.id } })
        return ok({ ok: true })
      }

      if (route === '/employee/ping' && method === 'POST') {
        const { lat, lng, battery, speed } = await request.json()
        if (lat == null || lng == null) return err('lat, lng required')
        const p = { id: uuidv4(), companyId: cid, teamId: user.teamId, userId: u.id, lat, lng, battery: battery || null, speed: speed || 0, createdAt: new Date() }
        await db.collection('locationpings').insertOne(p)
        publish(cid, { type: 'location', userId: u.id, userName: u.name, lat, lng, battery, at: p.createdAt })
        return ok({ ok: true })
      }

      if (route === '/employee/visit' && method === 'POST') {
        const body = await request.json()
        const v = { id: uuidv4(), companyId: cid, teamId: user.teamId, userId: u.id, clientName: body.clientName || '', notes: body.notes || '', followUp: body.followUp || '', agenda: body.agenda || '', location: body.location || null, imageUrl: body.imageUrl || null, videoUrl: body.videoUrl || null, createdAt: new Date() }
        await db.collection('visitlogs').insertOne(v)
        if (body.location?.lat && body.location?.lng) {
          await db.collection('locationpings').insertOne({ id: uuidv4(), companyId: cid, teamId: user.teamId, userId: u.id, lat: body.location.lat, lng: body.location.lng, createdAt: new Date() })
        }
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'visit.submit', target: v.clientName, meta: { agenda: v.agenda, hasImage: !!v.imageUrl } })
        publish(cid, { type: 'visit', userId: u.id, userName: u.name, clientName: v.clientName, at: v.createdAt, location: v.location })
        sendExpoPush(await getCompanyTokens(db, cid), { title: '📍 New Visit Logged', body: `${u.name} visited ${v.clientName}${v.agenda ? ' · ' + v.agenda : ''}`, data: { type: 'visit', userId: u.id } })
        return ok({ ok: true, visit: clean(v) })
      }

      if (route === '/employee/leave' && method === 'POST') {
        const { from, to, reason } = await request.json()
        const l = { id: uuidv4(), companyId: cid, userId: u.id, from, to, reason, status: 'pending', createdAt: new Date() }
        await db.collection('leaves').insertOne(l)
        await audit(db, { userId: u.id, userName: u.name, companyId: cid, action: 'leave.request', target: `${from} to ${to}` })
        publish(cid, { type: 'leave.request', userId: u.id, userName: u.name, from, to })
        sendExpoPush(await getCompanyTokens(db, cid, ['admin', 'manager']), { title: '🏖️ Leave Request', body: `${u.name} requested leave from ${from} to ${to}`, data: { type: 'leave.request', userId: u.id } })
        return ok({ ok: true })
      }
    }

    return err(`Route ${route} not found`, 404)
  } catch (e) {
    console.error('API error:', e)
    return err('Internal server error: ' + e.message, 500)
  }
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const DELETE = handle
export const PATCH = handle
