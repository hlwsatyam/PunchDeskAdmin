'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { toast } from 'sonner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import {
  Activity, Users, Building2, Briefcase, MapPin, Clock, LogOut, Shield, Crown,
  UserCog, UserCircle, Rocket, Layers, Calendar, FileText,
  Plus, Trash2, CheckCircle2, XCircle, DollarSign, Zap, Settings, Camera,
  Video, Target, ChevronRight, Sparkles, Bell, Upload, History, Radio, Wifi
} from 'lucide-react'

const LiveMap = dynamic(() => import('@/components/LiveMap'), { ssr: false, loading: () => <div className="glass flex items-center justify-center" style={{ height: 520 }}><div className="text-yellow-400">Loading map...</div></div> })

const api = async (path, { method = 'GET', body, token } = {}) => {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

const Landing = ({ onAuth }) => {
  const [email, setEmail] = useState('superadmin@punchdesk.tech')
  const [password, setPassword] = useState('Admin@123')
  const [loading, setLoading] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const seed = async () => {
    setSeeding(true)
    try {
      const r = await api('/seed', { method: 'POST' })
      toast.success(`Seeded! ${r.users} users, ${r.teams} teams, ${r.attendance} attendance logs`)
    } catch (e) { toast.error(e.message) }
    setSeeding(false)
  }

  const login = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const r = await api('/auth/login', { method: 'POST', body: { email, password } })
      localStorage.setItem('pd_token', r.token)
      localStorage.setItem('pd_user', JSON.stringify(r.user))
      toast.success(`Welcome, ${r.user.name}`)
      onAuth(r.token, r.user)
    } catch (e) { toast.error(e.message) }
    setLoading(false)
  }

  const quick = (e, p) => { setEmail(e); setPassword(p) }

  return (
    <div className="min-h-screen bg-app">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-yellow-400 flex items-center justify-center shadow-lg shadow-yellow-400/30">
              <Zap className="w-6 h-6 text-black" />
            </div>
            <div>
              <div className="text-2xl font-black tracking-tight">PunchDesk</div>
              <div className="text-xs text-gray-400 -mt-0.5">Field Team SaaS</div>
            </div>
          </div>
          <div className="chip chip-yellow"><Sparkles className="w-3 h-3 mr-1" /> Multi-Tenant Platform</div>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="animate-fade">
            <div className="chip chip-yellow mb-5">v1.0 · Production Ready</div>
            <h1 className="text-5xl lg:text-6xl font-black leading-[1.05] mb-5">
              Field teams, <br/>
              <span className="glow-text">tracked the smart way</span>
            </h1>
            <p className="text-lg text-gray-400 mb-8 leading-relaxed max-w-xl">
              Enterprise-grade attendance, GPS tracking, visit logs and HRMS — built for companies
              that run their business in the field. Onboard instantly with one-click demo data.
            </p>
            <div className="grid grid-cols-2 gap-3 max-w-md mb-8">
              {[
                { i: Clock, t: 'Punch-in / Punch-out' },
                { i: MapPin, t: 'Live GPS Tracking' },
                { i: FileText, t: 'Dynamic Visit Logs' },
                { i: Shield, t: 'Role-based Access' },
              ].map((f, i) => (
                <div key={i} className="glass p-3 flex items-center gap-2">
                  <f.i className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm">{f.t}</span>
                </div>
              ))}
            </div>
            <button onClick={seed} disabled={seeding} className="btn-yellow inline-flex items-center gap-2">
              <Rocket className="w-4 h-4" />
              {seeding ? 'Seeding demo data...' : '1-Click Seed Demo Data'}
            </button>
            <p className="text-xs text-gray-500 mt-3">Creates 1 SuperAdmin · 1 Company · 3 Teams · 3 Managers · 7 Employees · 7 days of attendance · sample visits</p>
          </div>

          <div className="glass p-8 animate-fade">
            <div className="mb-6">
              <div className="text-xs uppercase tracking-wider text-yellow-400 mb-2">Sign In</div>
              <h2 className="text-2xl font-bold">Access your workspace</h2>
            </div>
            <form onSubmit={login} className="space-y-3">
              <input className="input-dark" type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
              <input className="input-dark" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
              <button className="btn-yellow w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
            </form>
            <div className="my-6 h-px bg-white/10" />
            <div className="text-xs uppercase tracking-wider text-gray-500 mb-3">Quick-Login (after seeding)</div>
            <div className="space-y-2">
              {[
                { r: 'SuperAdmin', e: 'superadmin@punchdesk.tech', i: Crown, c: 'text-yellow-400' },
                { r: 'Admin (Demo Co.)', e: 'admin@demo.com', i: Shield, c: 'text-blue-400' },
                { r: 'Manager', e: 'sales.manager@demo.com', i: UserCog, c: 'text-green-400' },
                { r: 'Employee', e: 'rahul@demo.com', i: UserCircle, c: 'text-purple-400' },
              ].map(x => (
                <button key={x.e} onClick={()=>quick(x.e, 'Admin@123')} className="w-full glass glass-hover p-3 flex items-center justify-between text-left">
                  <div className="flex items-center gap-3">
                    <x.i className={`w-4 h-4 ${x.c}`} />
                    <div>
                      <div className="text-sm font-semibold">{x.r}</div>
                      <div className="text-xs text-gray-400">{x.e}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-4 text-center">Password for all demo accounts: <span className="text-yellow-400 font-mono">Admin@123</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}

const Sidebar = ({ role, active, setActive, user, onLogout }) => {
  const menus = {
    superadmin: [
      { k: 'overview', label: 'Overview', icon: Activity },
      { k: 'companies', label: 'Companies', icon: Building2 },
      { k: 'plans', label: 'Plans', icon: Layers },
    ],
    admin: [
      { k: 'overview', label: 'Overview', icon: Activity },
      { k: 'livemap', label: 'Live Map', icon: Radio },
      { k: 'teams', label: 'Teams', icon: Briefcase },
      { k: 'users', label: 'Users', icon: Users },
      { k: 'attendance', label: 'Attendance', icon: Clock },
      { k: 'visits', label: 'Visit Logs', icon: MapPin },
      { k: 'leaves', label: 'Leaves', icon: Calendar },
      { k: 'audit', label: 'Audit Logs', icon: History },
    ],
    manager: [
      { k: 'overview', label: 'Overview', icon: Activity },
      { k: 'livemap', label: 'Live Map', icon: Radio },
      { k: 'attendance', label: 'Attendance', icon: Clock },
      { k: 'visits', label: 'Visit Logs', icon: MapPin },
      { k: 'employees', label: 'Employees', icon: Users },
    ],
    employee: [
      { k: 'overview', label: 'My Dashboard', icon: Activity },
      { k: 'punch', label: 'Punch In/Out', icon: Clock },
      { k: 'visit', label: 'Submit Visit', icon: MapPin },
      { k: 'leave', label: 'Apply Leave', icon: Calendar },
    ],
  }
  const RoleI = { superadmin: Crown, admin: Shield, manager: UserCog, employee: UserCircle }[role]
  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 border-r border-white/5 bg-black/40 backdrop-blur-md flex flex-col">
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-yellow-400 flex items-center justify-center shadow-md shadow-yellow-400/30">
            <Zap className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="text-lg font-black leading-none">PunchDesk</div>
            <div className="text-[10px] uppercase tracking-widest text-yellow-400 mt-0.5">{role}</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-auto">
        {menus[role].map(m => {
          const Ico = m.icon
          const on = active === m.k
          return (
            <button key={m.k} onClick={() => setActive(m.k)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${on ? 'bg-yellow-400/15 text-yellow-400 border border-yellow-400/30' : 'text-gray-300 hover:bg-white/5 border border-transparent'}`}>
              <Ico className="w-4 h-4" />
              <span className="font-medium">{m.label}</span>
            </button>
          )
        })}
      </nav>
      <div className="p-3 border-t border-white/5">
        <div className="glass p-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-yellow-400/20 border border-yellow-400/40 flex items-center justify-center">
              <RoleI className="w-4 h-4 text-yellow-400" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{user.name}</div>
              <div className="text-[11px] text-gray-400 truncate">{user.email}</div>
            </div>
          </div>
        </div>
        <button onClick={onLogout} className="btn-ghost w-full text-sm flex items-center justify-center gap-2">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  )
}

const StatCard = ({ icon: Icon, label, value, sub }) => (
  <div className="glass p-5 glass-hover">
    <div className="flex items-start justify-between mb-3">
      <div className="text-xs uppercase tracking-wider text-gray-400">{label}</div>
      <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-yellow-400/15">
        <Icon className="w-4 h-4 text-yellow-400" />
      </div>
    </div>
    <div className="text-3xl font-black">{value}</div>
    {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
  </div>
)

const PageHeader = ({ title, subtitle }) => (
  <div>
    <h1 className="text-3xl font-black tracking-tight">{title}</h1>
    {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
  </div>
)

const Modal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
    <div className="glass w-full max-w-md p-6 animate-fade" onClick={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose} className="text-gray-400 hover:text-white"><XCircle className="w-5 h-5"/></button></div>
      {children}
    </div>
  </div>
)

const ToggleRow = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between py-2 border-b border-white/5">
    <span className="text-sm">{label}</span>
    <button type="button" onClick={()=>onChange(!checked)} className={`w-11 h-6 rounded-full relative transition-all ${checked ? 'bg-yellow-400' : 'bg-white/10'}`}>
      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  </div>
)

const LiveMapPanel = ({ token, endpoint }) => {
  const [pings, setPings] = useState([])
  const [loading, setLoading] = useState(true)
  const load = async () => {
    try { const r = await api(endpoint, { token }); setPings(r.pings || []) } catch (e) { toast.error(e.message) }
    setLoading(false)
  }
  useEffect(() => {
    load()
    const id = setInterval(load, 15000) // poll every 15s as a safety net (SSE also updates)
    return () => clearInterval(id)
  }, [endpoint])
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader title="Live Map" subtitle={`${pings.length} employees tracked · auto-refreshes every 15s`} />
        <div className="flex items-center gap-2 chip chip-green"><Wifi className="w-3 h-3 mr-1 pulse-dot" /> LIVE</div>
      </div>
      {loading && !pings.length ? <div className="glass flex items-center justify-center" style={{ height: 520 }}><div className="text-yellow-400">Loading map...</div></div> : <LiveMap pings={pings} />}
      <div className="glass p-4">
        <div className="text-xs uppercase tracking-wider text-gray-400 mb-3">Active Employees ({pings.length})</div>
        <div className="grid md:grid-cols-3 gap-3">
          {pings.map(p => (
            <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
              <div className="w-9 h-9 rounded-full bg-yellow-400/20 border border-yellow-400/40 flex items-center justify-center"><UserCircle className="w-4 h-4 text-yellow-400" /></div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold truncate">{p.userName}</div>
                <div className="text-xs text-gray-400 truncate">{p.teamName || 'No team'} · 🔋 {p.battery ?? '—'}%</div>
              </div>
              <div className="text-[10px] text-gray-500">{Math.max(0, Math.round((Date.now() - new Date(p.createdAt).getTime()) / 60000))}m</div>
            </div>
          ))}
          {!pings.length && <div className="text-sm text-gray-500 col-span-3 text-center py-6">No recent location data. Employees will appear here as they punch in.</div>}
        </div>
      </div>
    </div>
  )
}

const AuditPanel = ({ token, endpoint = '/admin/audit' }) => {
  const [logs, setLogs] = useState([])
  useEffect(() => {
    api(endpoint, { token }).then(r => setLogs(r.logs || [])).catch(e => toast.error(e.message))
  }, [endpoint])
  const badgeColor = (a) => a?.startsWith('punch') ? 'chip-yellow' : a?.startsWith('visit') ? 'chip-green' : a?.includes('delete') || a?.includes('suspend') ? 'chip-red' : 'chip-gray'
  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle={`${logs.length} recent events — full trail of platform activity`} />
      <div className="glass overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-white/5 text-left text-xs uppercase text-gray-400"><th className="p-3">When</th><th className="p-3">Actor</th><th className="p-3">Action</th><th className="p-3">Target</th><th className="p-3">Details</th></tr></thead>
          <tbody>
            {logs.map(l => (
              <tr key={l.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                <td className="p-3 text-gray-300 whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="p-3 font-semibold">{l.userName || 'System'}</td>
                <td className="p-3"><span className={`chip ${badgeColor(l.action)}`}>{l.action}</span></td>
                <td className="p-3 text-gray-300">{l.target || '—'}</td>
                <td className="p-3 text-xs text-gray-400 font-mono">{l.meta && Object.keys(l.meta).length ? JSON.stringify(l.meta).slice(0, 80) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const FileUpload = ({ token, label = 'Upload', accept = 'image/*', onUpload }) => {
  const ref = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [url, setUrl] = useState(null)
  const pick = () => ref.current?.click()
  const onChange = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', f)
      const r = await fetch('/api/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: fd })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      setUrl(data.url)
      onUpload?.(data.url)
      toast.success('Uploaded')
    } catch (err) { toast.error(err.message) }
    setUploading(false)
  }
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-white/15 bg-white/[0.02]">
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={onChange} />
      <button type="button" onClick={pick} className="btn-ghost !py-2 !px-3 text-xs flex items-center gap-2" disabled={uploading}>
        <Upload className="w-3.5 h-3.5" />{uploading ? 'Uploading...' : label}
      </button>
      {url ? (
        <div className="flex items-center gap-2 text-xs text-green-400"><CheckCircle2 className="w-3.5 h-3.5" /> Uploaded</div>
      ) : (
        <div className="text-xs text-gray-500">No file selected</div>
      )}
      {url && <img src={url} alt="preview" className="w-10 h-10 rounded object-cover border border-white/10" />}
    </div>
  )
}

const SuperAdmin = ({ active, token }) => {
  const [stats, setStats] = useState(null)
  const [companies, setCompanies] = useState([])
  const [plans, setPlans] = useState([])
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ name: '', adminName: '', adminEmail: '', adminPassword: 'Admin@123', planId: '' })

  const load = async () => {
    try {
      const [s, c, p] = await Promise.all([
        api('/superadmin/stats', { token }),
        api('/superadmin/companies', { token }),
        api('/superadmin/plans', { token })
      ])
      setStats(s); setCompanies(c.companies); setPlans(p.plans)
      if (p.plans[0] && !form.planId) setForm(f => ({ ...f, planId: p.plans[0].id }))
    } catch (e) { toast.error(e.message) }
  }
  useEffect(() => { load() }, [active])

  const toggleActive = async (c) => {
    try { await api(`/superadmin/companies/${c.id}`, { method: 'PUT', body: { active: !c.active }, token }); toast.success(`${!c.active ? 'Activated' : 'Suspended'} ${c.name}`); load() } catch (e) { toast.error(e.message) }
  }
  const changePlan = async (c, planId) => {
    try { await api(`/superadmin/companies/${c.id}`, { method: 'PUT', body: { planId }, token }); toast.success('Plan updated'); load() } catch (e) { toast.error(e.message) }
  }
  const createCompany = async (e) => {
    e.preventDefault()
    try { await api('/superadmin/companies', { method: 'POST', body: form, token }); toast.success('Company created'); setShowNew(false); setForm({ name: '', adminName: '', adminEmail: '', adminPassword: 'Admin@123', planId: plans[0]?.id || '' }); load() } catch (e) { toast.error(e.message) }
  }

  if (active === 'overview') {
    return (
      <div className="space-y-6">
        <PageHeader title="Platform Overview" subtitle="Global analytics across all tenants" />
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard icon={Building2} label="Companies" value={stats.totalCompanies} />
            <StatCard icon={Users} label="Total Users" value={stats.totalUsers} />
            <StatCard icon={Activity} label="Active Users" value={stats.activeUsers} />
            <StatCard icon={DollarSign} label="Monthly Revenue" value={`₹${(stats.revenue).toLocaleString()}`} />
          </div>
        )}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass p-5">
            <h3 className="font-bold mb-4">Companies by Plan</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={plans.map(p => ({ name: p.name, value: companies.filter(c => c.planId === p.id).length }))} dataKey="value" outerRadius={90} label>
                  {plans.map((_, i) => <Cell key={i} fill={['#FFD600','#FFA500','#FF7B00'][i % 3]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#111', border: '1px solid #333' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="glass p-5">
            <h3 className="font-bold mb-4">Companies</h3>
            <div className="space-y-2">
              {companies.slice(0, 5).map(c => (
                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-yellow-400/15 flex items-center justify-center"><Building2 className="w-4 h-4 text-yellow-400" /></div>
                    <div>
                      <div className="text-sm font-semibold">{c.name}</div>
                      <div className="text-xs text-gray-400">{c.userCount} users · {c.planName}</div>
                    </div>
                  </div>
                  <span className={`chip ${c.active ? 'chip-green' : 'chip-red'}`}>{c.active ? 'active' : 'suspended'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (active === 'companies') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <PageHeader title="Companies" subtitle="Manage all tenant workspaces" />
          <button className="btn-yellow flex items-center gap-2" onClick={()=>setShowNew(true)}><Plus className="w-4 h-4" /> New Company</button>
        </div>
        <div className="glass overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/5 text-left text-xs uppercase tracking-wider text-gray-400">
                <th className="p-3">Company</th><th className="p-3">Admin</th><th className="p-3">Plan</th><th className="p-3">Users</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map(c => (
                <tr key={c.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                  <td className="p-3 font-semibold">{c.name}</td>
                  <td className="p-3 text-gray-300">{c.admin?.email || '—'}</td>
                  <td className="p-3">
                    <select className="input-dark py-1 text-xs w-32" value={c.planId} onChange={e => changePlan(c, e.target.value)}>
                      {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </td>
                  <td className="p-3">{c.userCount} / {c.planLimits?.maxUsers}</td>
                  <td className="p-3"><span className={`chip ${c.active ? 'chip-green' : 'chip-red'}`}>{c.active ? 'active' : 'suspended'}</span></td>
                  <td className="p-3 text-right">
                    <button className="btn-ghost !py-1 !px-3 text-xs" onClick={() => toggleActive(c)}>{c.active ? 'Suspend' : 'Activate'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {showNew && (
          <Modal onClose={()=>setShowNew(false)} title="Create Company">
            <form onSubmit={createCompany} className="space-y-3">
              <input className="input-dark" placeholder="Company name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required />
              <input className="input-dark" placeholder="Admin name" value={form.adminName} onChange={e=>setForm({...form, adminName:e.target.value})} />
              <input className="input-dark" type="email" placeholder="Admin email" value={form.adminEmail} onChange={e=>setForm({...form, adminEmail:e.target.value})} required />
              <input className="input-dark" placeholder="Admin password" value={form.adminPassword} onChange={e=>setForm({...form, adminPassword:e.target.value})} required />
              <select className="input-dark" value={form.planId} onChange={e=>setForm({...form, planId:e.target.value})}>
                {plans.map(p => <option key={p.id} value={p.id}>{p.name} — ₹{p.price}/mo</option>)}
              </select>
              <button className="btn-yellow w-full">Create</button>
            </form>
          </Modal>
        )}
      </div>
    )
  }

  if (active === 'plans') {
    return (
      <div className="space-y-6">
        <PageHeader title="Subscription Plans" subtitle="Platform pricing tiers" />
        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((p, i) => (
            <div key={p.id} className={`${i === 1 ? 'glass-yellow' : 'glass'} p-6 relative`}>
              {i === 1 && <div className="absolute -top-3 right-4 chip chip-yellow">Most Popular</div>}
              <div className="text-xs uppercase tracking-wider text-gray-400">{p.name}</div>
              <div className="text-4xl font-black mt-2">₹{p.price}<span className="text-sm text-gray-400 font-normal">/mo</span></div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-yellow-400"/> Up to {p.maxUsers} users</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-yellow-400"/> {p.storageMB} MB storage</div>
                {Object.entries(p.features).map(([k,v]) => (
                  <div key={k} className="flex items-center gap-2">
                    {v ? <CheckCircle2 className="w-4 h-4 text-yellow-400"/> : <XCircle className="w-4 h-4 text-gray-500"/>}
                    <span className={v ? '' : 'text-gray-500 line-through'}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

const Admin = ({ active, token, company }) => {
  const [data, setData] = useState(null)
  const [users, setUsers] = useState([])
  const [teams, setTeams] = useState([])
  const [attendance, setAttendance] = useState([])
  const [visits, setVisits] = useState([])
  const [leaves, setLeaves] = useState([])
  const [showNewUser, setShowNewUser] = useState(false)
  const [showNewTeam, setShowNewTeam] = useState(false)
  const [editTeam, setEditTeam] = useState(null)
  const [userForm, setUserForm] = useState({ name: '', email: '', password: 'Admin@123', role: 'employee', teamId: '' })
  const [teamForm, setTeamForm] = useState({ name: '', managerId: '' })

  useEffect(() => {
    const load = async () => {
      try {
        if (active === 'overview') setData(await api('/admin/overview', { token }))
        if (active === 'users') { setUsers((await api('/admin/users', { token })).users); setTeams((await api('/admin/teams', { token })).teams) }
        if (active === 'teams') { setTeams((await api('/admin/teams', { token })).teams); setUsers((await api('/admin/users', { token })).users) }
        if (active === 'attendance') setAttendance((await api('/admin/attendance', { token })).attendance)
        if (active === 'visits') setVisits((await api('/admin/visits', { token })).visits)
        if (active === 'leaves') setLeaves((await api('/admin/leaves', { token })).leaves)
      } catch (e) { toast.error(e.message) }
    }
    load()
  }, [active])

  const createUser = async (e) => {
    e.preventDefault()
    try { await api('/admin/users', { method: 'POST', body: userForm, token }); toast.success('User created'); setShowNewUser(false); setUserForm({ name:'', email:'', password:'Admin@123', role:'employee', teamId:'' }); setUsers((await api('/admin/users', { token })).users) } catch (e) { toast.error(e.message) }
  }
  const delUser = async (id) => { try { await api(`/admin/users/${id}`, { method: 'DELETE', token }); toast.success('Deleted'); setUsers((await api('/admin/users', { token })).users) } catch (e) { toast.error(e.message) } }

  const createTeam = async (e) => {
    e.preventDefault()
    try { await api('/admin/teams', { method: 'POST', body: teamForm, token }); toast.success('Team created'); setShowNewTeam(false); setTeamForm({ name:'', managerId:'' }); setTeams((await api('/admin/teams', { token })).teams) } catch (e) { toast.error(e.message) }
  }

  const saveTeamSettings = async () => {
    try { await api(`/admin/teams/${editTeam.id}`, { method: 'PUT', body: { settings: editTeam.settings }, token }); toast.success('Settings saved'); setEditTeam(null); setTeams((await api('/admin/teams', { token })).teams) } catch (e) { toast.error(e.message) }
  }

  const exportCSV = (rows, filename) => {
    if (!rows.length) return toast.error('Nothing to export')
    const keys = Object.keys(rows[0])
    const csv = [keys.join(','), ...rows.map(r => keys.map(k => JSON.stringify(r[k] ?? '')).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click()
  }

  const updateLeave = async (id, status) => { try { await api(`/admin/leaves/${id}`, { method: 'PUT', body: { status }, token }); toast.success(`Leave ${status}`); setLeaves((await api('/admin/leaves', { token })).leaves) } catch (e) { toast.error(e.message) } }

  if (active === 'overview' && data) {
    return (
      <div className="space-y-6">
        <PageHeader title={company?.name || 'Workspace'} subtitle={`Plan: ${company?.planName || '—'} · ${company?.planLimits?.maxUsers || 0} user limit`} />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard icon={Briefcase} label="Teams" value={data.stats.teams} />
          <StatCard icon={Users} label="Users" value={data.stats.users} />
          <StatCard icon={Clock} label="Today Attendance" value={data.stats.todayAtt} />
          <StatCard icon={MapPin} label="Total Visits" value={data.stats.totalVisits} />
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="glass p-5 md:col-span-2">
            <h3 className="font-bold mb-4">Attendance — Last 7 Days</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={[...data.byDay].reverse()}>
                <CartesianGrid stroke="#222" strokeDasharray="3 3" />
                <XAxis dataKey="_id" stroke="#888" tick={{ fontSize: 11 }} />
                <YAxis stroke="#888" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#111', border: '1px solid #333' }} />
                <Bar dataKey="present" fill="#FFD600" radius={[6,6,0,0]} />
                <Bar dataKey="half" fill="#FFA500" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="glass p-5">
            <h3 className="font-bold mb-4">Recent Visits</h3>
            <div className="space-y-2.5">
              {data.recentVisits.map(v => (
                <div key={v.id} className="border-b border-white/5 pb-2 last:border-0">
                  <div className="text-sm font-semibold flex items-center gap-2"><Target className="w-3 h-3 text-yellow-400"/>{v.clientName}</div>
                  <div className="text-xs text-gray-400">{v.agenda} · {new Date(v.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (active === 'users') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <PageHeader title="Users" subtitle="Managers & employees in your workspace" />
          <button className="btn-yellow flex items-center gap-2" onClick={()=>setShowNewUser(true)}><Plus className="w-4 h-4"/> Add User</button>
        </div>
        <div className="glass overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/5 text-left text-xs uppercase tracking-wider text-gray-400">
                <th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Team</th><th className="p-3">Status</th><th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                  <td className="p-3 font-semibold">{u.name}</td>
                  <td className="p-3 text-gray-300">{u.email}</td>
                  <td className="p-3"><span className={`chip ${u.role === 'manager' ? 'chip-yellow' : 'chip-gray'}`}>{u.role}</span></td>
                  <td className="p-3 text-gray-300">{teams.find(t => t.id === u.teamId)?.name || '—'}</td>
                  <td className="p-3"><span className={`chip ${u.active ? 'chip-green' : 'chip-red'}`}>{u.active ? 'active' : 'inactive'}</span></td>
                  <td className="p-3"><button className="btn-ghost !py-1 !px-2" onClick={()=>delUser(u.id)}><Trash2 className="w-3.5 h-3.5"/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {showNewUser && (
          <Modal onClose={()=>setShowNewUser(false)} title="Add User">
            <form onSubmit={createUser} className="space-y-3">
              <input className="input-dark" placeholder="Full name" value={userForm.name} onChange={e=>setUserForm({...userForm, name:e.target.value})} required />
              <input className="input-dark" type="email" placeholder="Email" value={userForm.email} onChange={e=>setUserForm({...userForm, email:e.target.value})} required />
              <input className="input-dark" placeholder="Password" value={userForm.password} onChange={e=>setUserForm({...userForm, password:e.target.value})} required />
              <select className="input-dark" value={userForm.role} onChange={e=>setUserForm({...userForm, role:e.target.value})}>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
              </select>
              <select className="input-dark" value={userForm.teamId} onChange={e=>setUserForm({...userForm, teamId:e.target.value})}>
                <option value="">— No team —</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <button className="btn-yellow w-full">Create</button>
            </form>
          </Modal>
        )}
      </div>
    )
  }

  if (active === 'teams') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <PageHeader title="Teams" subtitle="Configure attendance rules, GPS, visit logs per team" />
          <button className="btn-yellow flex items-center gap-2" onClick={()=>setShowNewTeam(true)}><Plus className="w-4 h-4"/> New Team</button>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {teams.map(t => (
            <div key={t.id} className="glass p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-lg font-bold">{t.name}</div>
                  <div className="text-xs text-gray-400">Manager: {t.manager?.name || '—'} · {t.employees?.length || 0} employees</div>
                </div>
                <button className="btn-ghost !py-1.5 !px-3 text-xs flex items-center gap-1" onClick={()=>setEditTeam(JSON.parse(JSON.stringify(t)))}><Settings className="w-3 h-3"/> Configure</button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3 text-yellow-400"/> GPS: {t.settings?.gpsRequired ? 'Required' : 'Off'}</div>
                <div className="flex items-center gap-1.5"><Activity className="w-3 h-3 text-yellow-400"/> Live: {t.settings?.liveTracking ? 'On' : 'Off'}</div>
                <div className="flex items-center gap-1.5"><Camera className="w-3 h-3 text-yellow-400"/> Selfie In: {t.settings?.selfieCheckIn ? 'Yes' : 'No'}</div>
                <div className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-yellow-400"/> Min hrs: {t.settings?.minHoursPresent}</div>
                <div className="flex items-center gap-1.5"><FileText className="w-3 h-3 text-yellow-400"/> Visit Log: {t.settings?.visitLogRequired ? 'Required' : 'Optional'}</div>
                <div className="flex items-center gap-1.5"><Video className="w-3 h-3 text-yellow-400"/> Video: {t.settings?.visitVideoRequired ? 'Required' : 'No'}</div>
              </div>
              <div className="mt-4">
                <div className="text-xs text-gray-400 mb-2">Employees</div>
                <div className="flex flex-wrap gap-1.5">
                  {t.employees?.slice(0,6).map(e => <span key={e.id} className="chip chip-gray">{e.name}</span>)}
                  {t.employees?.length > 6 && <span className="chip chip-yellow">+{t.employees.length - 6}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
        {showNewTeam && (
          <Modal onClose={()=>setShowNewTeam(false)} title="Create Team">
            <form onSubmit={createTeam} className="space-y-3">
              <input className="input-dark" placeholder="Team name" value={teamForm.name} onChange={e=>setTeamForm({...teamForm, name:e.target.value})} required />
              <select className="input-dark" value={teamForm.managerId} onChange={e=>setTeamForm({...teamForm, managerId:e.target.value})}>
                <option value="">— Select manager —</option>
                {users.filter(u => u.role === 'manager').map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <button className="btn-yellow w-full">Create Team</button>
            </form>
          </Modal>
        )}
        {editTeam && (
          <Modal onClose={()=>setEditTeam(null)} title={`Configure: ${editTeam.name}`}>
            <div className="space-y-3 max-h-[60vh] overflow-auto">
              <ToggleRow label="GPS Required" checked={editTeam.settings.gpsRequired} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, gpsRequired:v}})} />
              <ToggleRow label="Live Tracking" checked={editTeam.settings.liveTracking} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, liveTracking:v}})} />
              <ToggleRow label="Background Tracking" checked={editTeam.settings.backgroundTracking} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, backgroundTracking:v}})} />
              <ToggleRow label="Selfie on Check-in" checked={editTeam.settings.selfieCheckIn} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, selfieCheckIn:v}})} />
              <ToggleRow label="Selfie on Check-out" checked={editTeam.settings.selfieCheckOut} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, selfieCheckOut:v}})} />
              <ToggleRow label="Visit Log Required" checked={editTeam.settings.visitLogRequired} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, visitLogRequired:v}})} />
              <ToggleRow label="Visit Image Required" checked={editTeam.settings.visitImageRequired} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, visitImageRequired:v}})} />
              <ToggleRow label="Visit Video Required" checked={editTeam.settings.visitVideoRequired} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, visitVideoRequired:v}})} />
              <ToggleRow label="Geo Fencing" checked={editTeam.settings.geoFencing} onChange={v=>setEditTeam({...editTeam, settings:{...editTeam.settings, geoFencing:v}})} />
              <div className="flex gap-2">
                <label className="text-xs text-gray-400 flex-1">Min hours (Present) <input type="number" className="input-dark mt-1" value={editTeam.settings.minHoursPresent} onChange={e=>setEditTeam({...editTeam, settings:{...editTeam.settings, minHoursPresent: +e.target.value}})} /></label>
                <label className="text-xs text-gray-400 flex-1">Max hours (Half day) <input type="number" className="input-dark mt-1" value={editTeam.settings.maxHoursHalfDay} onChange={e=>setEditTeam({...editTeam, settings:{...editTeam.settings, maxHoursHalfDay: +e.target.value}})} /></label>
              </div>
              <button className="btn-yellow w-full" onClick={saveTeamSettings}>Save Settings</button>
            </div>
          </Modal>
        )}
      </div>
    )
  }

  if (active === 'attendance') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <PageHeader title="Attendance" subtitle={`${attendance.length} records`} />
          <button className="btn-ghost flex items-center gap-2 text-sm" onClick={()=>exportCSV(attendance.map(a=>({ user:a.userName, date:a.date, checkIn:a.checkIn?.time, checkOut:a.checkOut?.time, hours:a.workHours, status:a.status })), 'attendance.csv')}><FileText className="w-4 h-4"/> Export CSV</button>
        </div>
        <div className="glass overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-white/5 text-left text-xs uppercase text-gray-400"><th className="p-3">Employee</th><th className="p-3">Date</th><th className="p-3">Check In</th><th className="p-3">Check Out</th><th className="p-3">Hours</th><th className="p-3">Status</th></tr></thead>
            <tbody>
              {attendance.slice(0,50).map(a => (
                <tr key={a.id} className="border-t border-white/5">
                  <td className="p-3 font-semibold">{a.userName}</td>
                  <td className="p-3">{a.date}</td>
                  <td className="p-3 text-gray-300">{a.checkIn ? new Date(a.checkIn.time).toLocaleTimeString() : '—'}</td>
                  <td className="p-3 text-gray-300">{a.checkOut ? new Date(a.checkOut.time).toLocaleTimeString() : '—'}</td>
                  <td className="p-3">{a.workHours}</td>
                  <td className="p-3"><span className={`chip ${a.status === 'present' ? 'chip-green' : a.status === 'half-day' ? 'chip-yellow' : 'chip-red'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (active === 'visits') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <PageHeader title="Visit Logs" subtitle={`${visits.length} field visits logged`} />
          <button className="btn-ghost flex items-center gap-2 text-sm" onClick={()=>exportCSV(visits.map(v=>({ user:v.userName, client:v.clientName, notes:v.notes, agenda:v.agenda, date:v.createdAt })), 'visits.csv')}><FileText className="w-4 h-4"/> Export CSV</button>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {visits.map(v => (
            <div key={v.id} className="glass p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-yellow-400/15 flex items-center justify-center"><Target className="w-4 h-4 text-yellow-400"/></div>
                  <div>
                    <div className="font-semibold">{v.clientName}</div>
                    <div className="text-xs text-gray-400">{v.userName} · {new Date(v.createdAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>
              <div className="text-sm text-gray-300 mt-2">{v.notes}</div>
              <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                <div className="flex items-center gap-1"><MapPin className="w-3 h-3"/>{v.location ? `${v.location.lat?.toFixed(3)}, ${v.location.lng?.toFixed(3)}` : '—'}</div>
                <div className="flex items-center gap-1"><FileText className="w-3 h-3"/>{v.agenda}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (active === 'leaves') {
    return (
      <div className="space-y-6">
        <PageHeader title="Leave Requests" subtitle="Approve or reject time-off requests" />
        <div className="glass overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-white/5 text-left text-xs uppercase text-gray-400"><th className="p-3">Employee</th><th className="p-3">From</th><th className="p-3">To</th><th className="p-3">Reason</th><th className="p-3">Status</th><th className="p-3"></th></tr></thead>
            <tbody>
              {leaves.map(l => (
                <tr key={l.id} className="border-t border-white/5">
                  <td className="p-3 font-semibold">{l.userName}</td>
                  <td className="p-3">{l.from}</td>
                  <td className="p-3">{l.to}</td>
                  <td className="p-3 text-gray-300">{l.reason}</td>
                  <td className="p-3"><span className={`chip ${l.status === 'approved' ? 'chip-green' : l.status === 'rejected' ? 'chip-red' : 'chip-yellow'}`}>{l.status}</span></td>
                  <td className="p-3">
                    {l.status === 'pending' && (
                      <div className="flex gap-1">
                        <button className="btn-ghost !py-1 !px-2 text-xs" onClick={()=>updateLeave(l.id, 'approved')}>Approve</button>
                        <button className="btn-ghost !py-1 !px-2 text-xs" onClick={()=>updateLeave(l.id, 'rejected')}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }
  if (active === 'livemap') return <LiveMapPanel token={token} endpoint="/admin/livemap" />
  if (active === 'audit') return <AuditPanel token={token} endpoint="/admin/audit" />
  return <div className="text-gray-400">Loading...</div>
}

const Manager = ({ active, token }) => {
  const [ov, setOv] = useState(null)
  const [att, setAtt] = useState([])
  const [vis, setVis] = useState([])
  const [emps, setEmps] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        if (active === 'overview') setOv(await api('/manager/overview', { token }))
        if (active === 'attendance') setAtt((await api('/manager/attendance', { token })).attendance)
        if (active === 'visits') setVis((await api('/manager/visits', { token })).visits)
        if (active === 'employees') setEmps((await api('/manager/employees', { token })).employees)
      } catch (e) { toast.error(e.message) }
    }
    load()
  }, [active])

  if (active === 'overview' && ov) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manager Dashboard" subtitle={`${ov.teams.length} team(s) assigned to you`} />
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon={Users} label="Team Employees" value={ov.stats.empCount} />
          <StatCard icon={Clock} label="Today Attendance" value={ov.stats.todayAtt} />
          <StatCard icon={MapPin} label="Total Visits" value={ov.stats.visits} />
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {ov.teams.map(t => (
            <div key={t.id} className="glass p-5">
              <div className="text-lg font-bold mb-1">{t.name}</div>
              <div className="text-xs text-gray-400 mb-3">{t.employeeIds?.length || 0} employees</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3 text-yellow-400"/> GPS: {t.settings?.gpsRequired ? 'Required' : 'Off'}</div>
                <div className="flex items-center gap-1.5"><Activity className="w-3 h-3 text-yellow-400"/> Live: {t.settings?.liveTracking ? 'On' : 'Off'}</div>
                <div className="flex items-center gap-1.5"><Camera className="w-3 h-3 text-yellow-400"/> Selfie: {t.settings?.selfieCheckIn ? 'Yes' : 'No'}</div>
                <div className="flex items-center gap-1.5"><FileText className="w-3 h-3 text-yellow-400"/> Visit logs: {t.settings?.visitLogRequired ? 'Required' : 'Optional'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (active === 'attendance') return (
    <div className="space-y-6">
      <PageHeader title="Team Attendance" subtitle={`${att.length} records`} />
      <div className="glass overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-white/5 text-left text-xs uppercase text-gray-400"><th className="p-3">Employee</th><th className="p-3">Date</th><th className="p-3">Hours</th><th className="p-3">Status</th></tr></thead>
          <tbody>{att.slice(0,100).map(a => (<tr key={a.id} className="border-t border-white/5"><td className="p-3 font-semibold">{a.userName}</td><td className="p-3">{a.date}</td><td className="p-3">{a.workHours}</td><td className="p-3"><span className={`chip ${a.status==='present'?'chip-green':a.status==='half-day'?'chip-yellow':'chip-red'}`}>{a.status}</span></td></tr>))}</tbody>
        </table>
      </div>
    </div>
  )
  if (active === 'visits') return (
    <div className="space-y-6">
      <PageHeader title="Team Visit Logs" subtitle={`${vis.length} visits`} />
      <div className="grid md:grid-cols-2 gap-4">
        {vis.map(v => (
          <div key={v.id} className="glass p-4">
            <div className="flex items-center gap-2 mb-1"><Target className="w-4 h-4 text-yellow-400"/><div className="font-semibold">{v.clientName}</div></div>
            <div className="text-xs text-gray-400 mb-2">{v.userName} · {new Date(v.createdAt).toLocaleString()}</div>
            <div className="text-sm text-gray-300">{v.notes}</div>
          </div>
        ))}
      </div>
    </div>
  )
  if (active === 'employees') return (
    <div className="space-y-6">
      <PageHeader title="My Employees" subtitle={`${emps.length} team member(s)`} />
      <div className="grid md:grid-cols-3 gap-4">
        {emps.map(e => (
          <div key={e.id} className="glass p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-yellow-400/15 border border-yellow-400/30 flex items-center justify-center"><UserCircle className="w-5 h-5 text-yellow-400"/></div>
            <div><div className="font-semibold">{e.name}</div><div className="text-xs text-gray-400">{e.email}</div></div>
          </div>
        ))}
      </div>
    </div>
  )
  if (active === 'livemap') return <LiveMapPanel token={token} endpoint="/manager/livemap" />
  return <div className="text-gray-400">Loading...</div>
}

const Employee = ({ active, token, user }) => {
  const [ov, setOv] = useState(null)
  const [visitForm, setVisitForm] = useState({ clientName: '', notes: '', agenda: '', followUp: '', imageUrl: null })
  const [leaveForm, setLeaveForm] = useState({ from: '', to: '', reason: '' })
  const [selfieUrl, setSelfieUrl] = useState(null)

  const load = async () => { try { setOv(await api('/employee/overview', { token })) } catch (e) { toast.error(e.message) } }
  useEffect(() => { load() }, [active])

  const getLocation = () => new Promise(res => {
    if (!navigator.geolocation) return res(null)
    navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude }), () => res(null), { timeout: 5000 })
  })

  const punchIn = async () => {
    const loc = await getLocation()
    try { await api('/employee/punch-in', { method: 'POST', body: { ...(loc || {}), selfieUrl }, token }); toast.success('Punched in!'); setSelfieUrl(null); load() } catch (e) { toast.error(e.message) }
  }
  const punchOut = async () => {
    const loc = await getLocation()
    try { await api('/employee/punch-out', { method: 'POST', body: { ...(loc || {}), selfieUrl }, token }); toast.success('Punched out!'); setSelfieUrl(null); load() } catch (e) { toast.error(e.message) }
  }
  const submitVisit = async (e) => {
    e.preventDefault()
    const location = await getLocation()
    try { await api('/employee/visit', { method: 'POST', body: { ...visitForm, location }, token }); toast.success('Visit submitted'); setVisitForm({ clientName:'', notes:'', agenda:'', followUp:'', imageUrl: null }); load() } catch (err) { toast.error(err.message) }
  }
  const submitLeave = async (e) => {
    e.preventDefault()
    try { await api('/employee/leave', { method: 'POST', body: leaveForm, token }); toast.success('Leave requested'); setLeaveForm({ from:'', to:'', reason:'' }) } catch (err) { toast.error(err.message) }
  }

  if (active === 'overview' && ov) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Hello, ${user.name}`} subtitle="Your activity dashboard" />
        <div className="grid md:grid-cols-3 gap-4">
          <div className={`${ov.todayAtt ? 'glass-yellow' : 'glass'} p-5`}>
            <div className="text-xs uppercase tracking-wider text-gray-300 mb-2">Today's Status</div>
            <div className="text-2xl font-black">{ov.todayAtt ? (ov.todayAtt.checkOut ? 'Completed' : 'Punched In') : 'Not Punched'}</div>
            {ov.todayAtt?.checkIn && <div className="text-xs mt-1 text-gray-300">In: {new Date(ov.todayAtt.checkIn.time).toLocaleTimeString()}</div>}
            {ov.todayAtt?.checkOut && <div className="text-xs text-gray-300">Out: {new Date(ov.todayAtt.checkOut.time).toLocaleTimeString()}</div>}
          </div>
          <StatCard icon={Calendar} label="Attendance Records" value={ov.myAttendance.length} />
          <StatCard icon={MapPin} label="My Visits" value={ov.myVisits.length} />
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          <div className="glass p-5">
            <h3 className="font-bold mb-3">Recent Attendance</h3>
            <div className="space-y-2">
              {ov.myAttendance.slice(0,7).map(a => (
                <div key={a.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div className="text-sm">{a.date}</div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{a.workHours}h</span>
                    <span className={`chip ${a.status === 'present' ? 'chip-green' : a.status === 'half-day' ? 'chip-yellow' : 'chip-red'}`}>{a.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass p-5">
            <h3 className="font-bold mb-3">Recent Visits</h3>
            <div className="space-y-2">
              {ov.myVisits.slice(0,5).map(v => (
                <div key={v.id} className="py-2 border-b border-white/5 last:border-0">
                  <div className="text-sm font-semibold">{v.clientName}</div>
                  <div className="text-xs text-gray-400">{v.agenda} · {new Date(v.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
              {!ov.myVisits.length && <div className="text-sm text-gray-500">No visits yet</div>}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (active === 'punch') {
    return (
      <div className="space-y-6">
        <PageHeader title="Attendance" subtitle="Punch in / out with GPS" />
        <div className="glass p-8 text-center max-w-md mx-auto">
          <div className="w-24 h-24 rounded-full bg-yellow-400/15 border border-yellow-400/40 flex items-center justify-center mx-auto mb-5">
            <Clock className="w-10 h-10 text-yellow-400" />
          </div>
          {ov?.todayAtt ? (
            ov.todayAtt.checkOut ? (
              <><div className="text-xl font-bold mb-2">Completed for today</div><div className="text-sm text-gray-400">In: {new Date(ov.todayAtt.checkIn.time).toLocaleTimeString()} · Out: {new Date(ov.todayAtt.checkOut.time).toLocaleTimeString()}</div></>
            ) : (
              <><div className="text-xl font-bold mb-2">You&apos;re punched in</div><div className="text-sm text-gray-400 mb-5">Since {new Date(ov.todayAtt.checkIn.time).toLocaleTimeString()}</div><button className="btn-yellow w-full" onClick={punchOut}>Punch Out Now</button></>
            )
          ) : (
            <><div className="text-xl font-bold mb-2">Ready to start?</div><div className="text-sm text-gray-400 mb-4">Your location will be captured securely</div><FileUpload token={token} label="Capture Selfie (optional)" accept="image/*" onUpload={setSelfieUrl} /><button className="btn-yellow w-full mt-4" onClick={punchIn}>Punch In Now</button></>
          )}
        </div>
      </div>
    )
  }

  if (active === 'visit') {
    return (
      <div className="space-y-6">
        <PageHeader title="Submit Visit Log" subtitle="Log a client visit with notes & location" />
        <form onSubmit={submitVisit} className="glass p-6 max-w-xl space-y-3">
          <input className="input-dark" placeholder="Client name" value={visitForm.clientName} onChange={e=>setVisitForm({...visitForm, clientName:e.target.value})} required />
          <input className="input-dark" placeholder="Agenda (e.g. Demo + Pricing)" value={visitForm.agenda} onChange={e=>setVisitForm({...visitForm, agenda:e.target.value})} />
          <textarea className="input-dark min-h-[100px]" placeholder="Notes from the visit..." value={visitForm.notes} onChange={e=>setVisitForm({...visitForm, notes:e.target.value})} />
          <input className="input-dark" placeholder="Follow-up action" value={visitForm.followUp} onChange={e=>setVisitForm({...visitForm, followUp:e.target.value})} />
          <div>
            <div className="text-xs text-gray-400 mb-2">Visit proof (photo)</div>
            <FileUpload token={token} label="Attach Photo" accept="image/*,video/*" onUpload={(url)=>setVisitForm(f=>({...f, imageUrl: url}))} />
          </div>
          <button className="btn-yellow w-full flex items-center justify-center gap-2"><MapPin className="w-4 h-4"/> Submit with GPS</button>
        </form>
      </div>
    )
  }

  if (active === 'leave') {
    return (
      <div className="space-y-6">
        <PageHeader title="Apply Leave" subtitle="Request time off" />
        <form onSubmit={submitLeave} className="glass p-6 max-w-xl space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-gray-400">From<input type="date" className="input-dark mt-1" value={leaveForm.from} onChange={e=>setLeaveForm({...leaveForm, from:e.target.value})} required /></label>
            <label className="text-xs text-gray-400">To<input type="date" className="input-dark mt-1" value={leaveForm.to} onChange={e=>setLeaveForm({...leaveForm, to:e.target.value})} required /></label>
          </div>
          <textarea className="input-dark min-h-[80px]" placeholder="Reason" value={leaveForm.reason} onChange={e=>setLeaveForm({...leaveForm, reason:e.target.value})} required />
          <button className="btn-yellow w-full">Submit Request</button>
        </form>
      </div>
    )
  }
  return <div className="text-gray-400">Loading...</div>
}

function App() {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [company, setCompany] = useState(null)
  const [active, setActive] = useState('overview')
  const [ready, setReady] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notifOpen, setNotifOpen] = useState(false)

  useEffect(() => {
    const t = localStorage.getItem('pd_token')
    if (t) {
      api('/auth/me', { token: t }).then(r => { setToken(t); setUser(r.user); setCompany(r.company); setReady(true) }).catch(() => { localStorage.clear(); setReady(true) })
    } else setReady(true)
  }, [])

  // SSE real-time event stream
  useEffect(() => {
    if (!token || !user) return
    const es = new EventSource(`/api/events?token=${encodeURIComponent(token)}`)
    es.onmessage = (e) => {
      try {
        const d = JSON.parse(e.data)
        if (d.type === 'punch.in') toast.success(`🟢 ${d.userName} punched IN`)
        else if (d.type === 'punch.out') toast.info(`🔴 ${d.userName} punched OUT (${d.hours}h · ${d.status})`)
        else if (d.type === 'visit') toast.success(`📍 ${d.userName} logged visit: ${d.clientName}`)
        else if (d.type === 'leave.request') toast.info(`🏖️ ${d.userName} requested leave (${d.from} → ${d.to})`)
        else if (d.type === 'location') { /* silent */ }
        else if (d.type === 'audit') { /* silent unless needed */ }
        setNotifications(prev => [{ id: Date.now() + Math.random(), ...d, at: new Date() }, ...prev].slice(0, 30))
      } catch {}
    }
    es.onerror = () => { /* auto-reconnects */ }
    return () => es.close()
  }, [token, user?.id])

  const onAuth = (t, u) => { setToken(t); setUser(u); setActive('overview'); api('/auth/me', { token: t }).then(r => setCompany(r.company)).catch(()=>{}) }
  const logout = () => { localStorage.clear(); setToken(null); setUser(null); setCompany(null); setActive('overview'); setNotifications([]) }

  if (!ready) return <div className="min-h-screen bg-app flex items-center justify-center"><div className="text-yellow-400">Loading...</div></div>
  if (!token || !user) return <Landing onAuth={onAuth} />

  return (
    <div className="min-h-screen bg-app flex">
      <Sidebar role={user.role} active={active} setActive={setActive} user={user} onLogout={logout} />
      <main className="flex-1 p-8 overflow-auto relative">
        <button onClick={() => setNotifOpen(o => !o)} className="fixed top-5 right-5 z-30 w-11 h-11 rounded-full bg-yellow-400 text-black flex items-center justify-center shadow-lg shadow-yellow-400/30 hover:scale-105 transition">
          <Bell className="w-5 h-5" />
          {notifications.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">{notifications.length > 9 ? '9+' : notifications.length}</span>}
        </button>
        {notifOpen && (
          <div className="fixed top-20 right-5 z-30 glass w-80 p-3 max-h-[70vh] overflow-auto animate-fade">
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="text-xs uppercase tracking-wider text-yellow-400 font-bold">Live Activity</div>
              <button onClick={() => setNotifications([])} className="text-[11px] text-gray-400 hover:text-white">Clear</button>
            </div>
            {notifications.length === 0 && <div className="text-xs text-gray-500 text-center py-6">No events yet. Actions will appear here in real-time.</div>}
            {notifications.map(n => (
              <div key={n.id} className="p-2 rounded-lg hover:bg-white/5 border-b border-white/5 last:border-0">
                <div className="text-xs font-semibold">
                  {n.type === 'punch.in' && `🟢 ${n.userName} punched in`}
                  {n.type === 'punch.out' && `🔴 ${n.userName} punched out · ${n.hours}h (${n.status})`}
                  {n.type === 'visit' && `📍 ${n.userName} → ${n.clientName}`}
                  {n.type === 'leave.request' && `🏖️ ${n.userName} leave request`}
                  {n.type === 'leave.updated' && `✅ Leave ${n.status}`}
                  {n.type === 'user.created' && `👤 ${n.user?.name} added`}
                  {n.type === 'location' && `📡 ${n.userName} location ping`}
                  {n.type === 'audit' && `📋 ${n.entry?.action}`}
                </div>
                <div className="text-[10px] text-gray-500">{new Date(n.at).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        )}
        <div className="animate-fade">
          {user.role === 'superadmin' && <SuperAdmin active={active} token={token} />}
          {user.role === 'admin' && <Admin active={active} token={token} company={company} />}
          {user.role === 'manager' && <Manager active={active} token={token} />}
          {user.role === 'employee' && <Employee active={active} token={token} user={user} />}
        </div>
      </main>
    </div>
  )
}

export default App
