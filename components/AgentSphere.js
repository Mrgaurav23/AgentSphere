 "use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Bot, BrainCircuit, CheckCircle2, ClipboardCheck, Database, FileText, Gauge, LayoutDashboard, Plus, Search, Settings2, ShieldCheck, Trash2, Users, Wrench, X, Pencil, Menu } from "lucide-react";

const modules = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["tenants", "Tenants", Users],
  ["agents", "AI Agents", Bot],
  ["prompts", "Prompts", FileText],
  ["tools", "Tool Registry", Wrench],
  ["knowledge", "Knowledge Base", Database],
  ["executions", "Executions", Activity],
  ["approvals", "Approvals", ClipboardCheck],
  ["usage", "Usage & Limits", Gauge],
  ["billing", "Billing", Settings2]
];

const schema = {
  tenants: { title: "Tenants", fields: ["name", "plan", "status", "members"], labels: ["Organization", "Plan", "Status", "Members"], defaults: { name: "", plan: "Starter", status: "Active", members: 1 } },
  agents: { title: "AI Agents", fields: ["name", "tenant", "model", "status", "runs"], labels: ["Agent name", "Tenant", "Model", "Status", "Runs"], defaults: { name: "", tenant: "", model: "Demo Model", status: "Draft", runs: 0 } },
  prompts: { title: "Prompts", fields: ["name", "agent", "version", "status"], labels: ["Prompt name", "Agent", "Version", "Status"], defaults: { name: "", agent: "", version: "v1.0", status: "Draft" } },
  tools: { title: "Tool Registry", fields: ["name", "category", "permission", "status"], labels: ["Tool name", "Category", "Permission", "Status"], defaults: { name: "", category: "Internal", permission: "Read", status: "Enabled" } },
  knowledge: { title: "Knowledge Base", fields: ["name", "tenant", "type", "chunks", "status"], labels: ["Document", "Tenant", "Type", "Chunks", "Status"], defaults: { name: "", tenant: "", type: "PDF", chunks: 0, status: "Uploaded" } },
  executions: { title: "Executions", fields: ["agent", "tenant", "status", "duration", "tokens"], labels: ["Agent", "Tenant", "Status", "Duration", "Tokens"], defaults: { agent: "", tenant: "", status: "Queued", duration: "—", tokens: 0 } },
  approvals: { title: "Approvals", fields: ["action", "agent", "tenant", "requestedBy", "status"], labels: ["Action", "Agent", "Tenant", "Requested by", "Status"], defaults: { action: "", agent: "", tenant: "", requestedBy: "Operator", status: "Pending" } },
  usage: { title: "Usage & Limits", fields: ["tenant", "period", "requests", "tokens", "cost"], labels: ["Tenant", "Period", "Requests", "Tokens", "Cost"], defaults: { tenant: "", period: "December 2026", requests: 0, tokens: 0, cost: "$0.00" } },
  billing: { title: "Billing", fields: ["tenant", "plan", "amount", "status"], labels: ["Tenant", "Plan", "Amount", "Status"], defaults: { tenant: "", plan: "Starter", amount: "$19.00", status: "Pending" } }
};

function Metric({ label, value, icon: Icon, note }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between text-sm text-slate-500">{label}<span className="rounded-xl bg-indigo-50 p-2 text-indigo-600"><Icon size={18} /></span></div>
    <div className="mt-3 text-3xl font-bold">{value ?? 0}</div>
    <div className="mt-1 text-xs text-slate-400">{note}</div>
  </div>;
}

export default function AgentSphere() {
  const [page, setPage] = useState("dashboard");
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const current = schema[page];

  async function loadDashboard() {
    const response = await fetch("/api/dashboard");
    setStats(await response.json());
  }
  async function loadRows(moduleName) {
    const response = await fetch(`/api/${moduleName}`);
    setRows(await response.json());
  }
  useEffect(() => { loadDashboard(); }, []);
  useEffect(() => {
    if (page !== "dashboard") {
      setSearch("");
      loadRows(page);
    }
  }, [page]);

  function openCreate() {
    setEditing(null);
    setForm({ ...current.defaults });
    setModal(true);
  }
  function openEdit(row) {
    setEditing(row.id);
    const values = {};
    current.fields.forEach((field) => { values[field] = row[field] ?? ""; });
    setForm(values);
    setModal(true);
  }
  async function saveRecord(event) {
    event.preventDefault();
    const response = await fetch(`/api/${page}${editing ? `/${editing}` : ""}`, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    if (response.ok) {
      setModal(false);
      setMessage(editing ? "Record updated successfully." : "Record created successfully.");
      await loadRows(page);
      await loadDashboard();
    } else {
      setMessage("Unable to save record. Please check the values.");
    }
  }
  async function deleteRecord(row) {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    const response = await fetch(`/api/${page}/${row.id}`, { method: "DELETE" });
    setMessage(response.ok ? "Record deleted successfully." : "Delete failed.");
    await loadRows(page);
    await loadDashboard();
  }

  const filtered = useMemo(() => rows.filter((row) =>
    Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase())
  ), [rows, search]);

  return <div className="min-h-screen lg:flex">
    <aside className={`${mobileMenu ? "block" : "hidden"} fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-200 bg-white p-5 lg:block`}>
      <div className="mb-1 flex items-center gap-2 text-2xl font-black text-indigo-700"><BrainCircuit /> AgentSphere</div>
      <div className="mb-8 ml-9 text-[10px] font-semibold tracking-widest text-slate-400">AI WORKSPACE</div>
      <div className="mb-3 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Workspace</div>
      {modules.map(([id, label, Icon]) => <button key={id} onClick={() => { setPage(id); setMobileMenu(false); }} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${page === id ? "bg-indigo-50 font-semibold text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}><Icon size={18} />{label}</button>)}
      <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-500"><ShieldCheck size={15} className="mb-1 text-emerald-600" /> Demo workspace<br />Sample data · Local prototype</div>
    </aside>
    {mobileMenu && <button aria-label="Close menu" className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setMobileMenu(false)} />}
    <main className="min-w-0 flex-1 lg:ml-64">
      <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
        <div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setMobileMenu(true)}><Menu /></button><div><div className="text-xs text-slate-400">Workspace / {page === "dashboard" ? "Overview" : current.title}</div><div className="text-lg font-bold">{page === "dashboard" ? "Dashboard" : current.title}</div></div></div>
        <div className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Demo environment <span className="ml-2 rounded-full bg-indigo-100 px-3 py-2 font-bold text-indigo-700">DR</span></div>
      </header>
      <div className="mx-auto max-w-7xl p-5 md:p-8">
        {message && <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}<button onClick={() => setMessage("")}><X size={16} /></button></div>}
        {page === "dashboard" ? <Dashboard stats={stats} setPage={setPage} /> : <section>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="text-2xl font-bold">{current.title}</h1><p className="mt-1 text-sm text-slate-500">Create, view, update and delete {current.title.toLowerCase()}.</p></div><button onClick={openCreate} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"><Plus size={17} /> Add new</button></div>
          <div className="mb-4 flex max-w-sm items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5"><Search size={17} className="text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search records..." className="w-full bg-transparent text-sm outline-none" /></div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{current.labels.map((label) => <th key={label} className="px-5 py-4">{label}</th>)}<th className="px-5 py-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((row) => <tr key={row.id} className="hover:bg-slate-50">{current.fields.map((field, index) => <td key={field} className="px-5 py-4 text-slate-600">{field === "status" ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{row[field]}</span> : <span className={index === 0 ? "font-semibold text-slate-800" : ""}>{row[field] ?? "—"}</span>}</td>)}<td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={() => openEdit(row)} className="rounded-lg border p-2 text-indigo-600 hover:bg-indigo-50" title="Edit"><Pencil size={15} /></button><button onClick={() => deleteRecord(row)} className="rounded-lg border p-2 text-red-600 hover:bg-red-50" title="Delete"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>{filtered.length === 0 && <div className="p-10 text-center text-sm text-slate-400">No records found.</div>}<div className="border-t px-5 py-3 text-xs text-slate-400">Showing {filtered.length} records</div></div>
        </section>}
      </div>
    </main>
    {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><form onSubmit={saveRecord} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold">{editing ? "Edit" : "Add"} {current.title}</h2><p className="text-xs text-slate-400">Enter the details below.</p></div><button type="button" onClick={() => setModal(false)}><X /></button></div><div className="grid gap-4 sm:grid-cols-2">{current.fields.map((field, index) => <label key={field} className="text-xs font-semibold text-slate-600">{current.labels[index]}<input required={["name", "action", "agent", "tenant"].includes(field)} value={form[field] ?? ""} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-indigo-500" /></label>)}</div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setModal(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button><button className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white">Save record</button></div></form></div>}
  </div>;
}

function Dashboard({ stats, setPage }) {
  return <div>
    <div className="mb-7"><div className="mb-2 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">✦ AI WORKSPACE OVERVIEW</div><h1 className="text-3xl font-bold">Welcome to AgentSphere</h1><p className="mt-2 text-sm text-slate-500">Manage AI agents, knowledge, workflows and usage in one workspace.</p></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Organizations" value={stats.tenants} icon={Users} note="Configured tenants" /><Metric label="AI Agents" value={stats.agents} icon={Bot} note="Created agents" /><Metric label="Executions" value={stats.executions} icon={Activity} note="Recorded runs" /><Metric label="Pending approvals" value={stats.pendingApprovals} icon={ClipboardCheck} note="Awaiting review" /></div>
    <div className="mt-6 grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border bg-white p-5"><h2 className="font-bold">Recent executions</h2><p className="mb-4 mt-1 text-xs text-slate-400">Latest agent activity</p>{(stats.recent || []).map((item) => <div key={item.id} className="flex items-center justify-between border-b py-3 last:border-0"><div><div className="text-sm font-semibold">{item.agent}</div><div className="mt-1 text-xs text-slate-400">{item.tenant}</div></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">{item.status}</span></div>)}</div><div className="rounded-2xl border bg-white p-5"><h2 className="font-bold">Platform snapshot</h2><p className="mt-1 text-xs text-slate-400">Knowledge and usage</p><div className="mt-6 flex justify-between text-sm text-slate-500">Knowledge sources <b className="text-slate-800">{stats.knowledge ?? 0}</b></div><div className="mt-4 flex justify-between text-sm text-slate-500">Tokens used <b className="text-slate-800">{Number(stats.tokens || 0).toLocaleString()}</b></div><div className="mt-6 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="mr-2 inline" size={16} /> Demo API operational</div></div></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">{[["agents","Create an AI agent","Set up an agent profile."],["knowledge","Manage knowledge","View uploaded knowledge sources."],["approvals","Review approvals","Check actions awaiting approval."]].map(([id,title,desc]) => <button key={id} onClick={() => setPage(id)} className="rounded-2xl border bg-white p-5 text-left hover:border-indigo-300"><b className="text-sm">{title}</b><p className="mt-2 text-xs text-slate-400">{desc}</p></button>)}</div>
  </div>;
}
