import { getById, update, deleteById, getModules } from "../../../../lib/store";

export async function GET(_request, { params }) {
  if (!getModules().includes(params.module)) {
    return Response.json({ error: "Module not found" }, { status: 404 });
  }
  const record = getById(params.module, params.id);
  return record ? Response.json(record) : Response.json({ error: "Record not found" }, { status: 404 });
}

export async function PUT(request, { params }) {
  if (!getModules().includes(params.module)) {
    return Response.json({ error: "Module not found" }, { status: 404 });
  }
  try {
    const payload = await request.json();
    const record = update(params.module, params.id, payload);
    if (record === null) return Response.json({ error: "Module not found" }, { status: 404 });
    return record ? Response.json(record) : Response.json({ error: "Record not found" }, { status: 404 });
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

export async function DELETE(_request, { params }) {
  if (!getModules().includes(params.module)) {
    return Response.json({ error: "Module not found" }, { status: 404 });
  }
  const deleted = deleteById(params.module, params.id);
  if (deleted === null) return Response.json({ error: "Module not found" }, { status: 404 });
  return deleted ? Response.json({ success: true }) : Response.json({ error: "Record not found" }, { status: 404 });
}
