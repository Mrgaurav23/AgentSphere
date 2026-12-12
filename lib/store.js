const db = {
  tenants: [
    { id: "TEN-001", name: "Acme Workspace", plan: "Pro", status: "Active", members: 8 },
    { id: "TEN-002", name: "Nova Labs", plan: "Starter", status: "Active", members: 3 }
  ],
  agents: [
    { id: "AGT-001", name: "Support Assistant", tenant: "Acme Workspace", model: "Demo Model", status: "Published", runs: 128 },
    { id: "AGT-002", name: "Research Agent", tenant: "Nova Labs", model: "Mock Provider", status: "Draft", runs: 34 }
  ],
  prompts: [
    { id: "PRM-001", name: "Support System Prompt", agent: "Support Assistant", version: "v1.2", status: "Published" }
  ],
  tools: [
    { id: "TOL-001", name: "Knowledge Search", category: "Retrieval", permission: "Read", status: "Enabled" },
    { id: "TOL-002", name: "Create Ticket", category: "External API", permission: "Write", status: "Approval required" }
  ],
  knowledge: [
    { id: "KNW-001", name: "Help Center Guide.pdf", tenant: "Acme Workspace", type: "PDF", chunks: 42, status: "Indexed" }
  ],
  executions: [
    { id: "EXE-001", agent: "Support Assistant", tenant: "Acme Workspace", status: "Completed", duration: "2.4 sec", tokens: 840 },
    { id: "EXE-002", agent: "Research Agent", tenant: "Nova Labs", status: "Waiting approval", duration: "—", tokens: 0 }
  ],
  approvals: [
    { id: "APR-001", action: "Create support ticket", agent: "Support Assistant", tenant: "Acme Workspace", requestedBy: "AI Agent", status: "Pending" },
    { id: "APR-002", action: "Send external email", agent: "Research Agent", tenant: "Nova Labs", requestedBy: "AI Agent", status: "Approved" }
  ],
  usage: [
    { id: "USE-001", tenant: "Acme Workspace", period: "December 2026", requests: 1280, tokens: 84500, cost: "$12.40" }
  ],
  billing: [
    { id: "BIL-001", tenant: "Acme Workspace", plan: "Pro", amount: "$49.00", status: "Paid" },
    { id: "BIL-002", tenant: "Nova Labs", plan: "Starter", amount: "$19.00", status: "Pending" }
  ]
};

const validModules = Object.keys(db);

export function getModules() {
  return validModules;
}
export function getAll(moduleName) {
  return validModules.includes(moduleName) ? db[moduleName] : null;
}
export function getById(moduleName, id) {
  const rows = getAll(moduleName);
  return rows ? rows.find((row) => row.id === id) || null : null;
}
export function create(moduleName, payload) {
  const rows = getAll(moduleName);
  if (!rows) return null;
  const record = { ...payload, id: `${moduleName.slice(0, 3).toUpperCase()}-${Date.now()}` };
  rows.unshift(record);
  return record;
}
export function update(moduleName, id, payload) {
  const rows = getAll(moduleName);
  if (!rows) return null;
  const index = rows.findIndex((row) => row.id === id);
  if (index === -1) return undefined;
  rows[index] = { ...rows[index], ...payload, id };
  return rows[index];
}
export function deleteById(moduleName, id) {
  const rows = getAll(moduleName);
  if (!rows) return null;
  const index = rows.findIndex((row) => row.id === id);
  if (index === -1) return false;
  rows.splice(index, 1);
  return true;
}
export function getDashboard() {
  return {
    tenants: db.tenants.length,
    agents: db.agents.length,
    executions: db.executions.length,
    pendingApprovals: db.approvals.filter((item) => item.status === "Pending").length,
    knowledge: db.knowledge.length,
    tokens: db.usage.reduce((sum, item) => sum + Number(item.tokens || 0), 0),
    recent: db.executions.slice(0, 5)
  };
}
