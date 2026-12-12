import { getAll, create, getModules } from "../../../lib/store";

export async function GET(_request, { params }) {
  if (!getModules().includes(params.module)) {
    return Response.json({ error: "Module not found" }, { status: 404 });
  }
  return Response.json(getAll(params.module));
}

export async function POST(request, { params }) {
  if (!getModules().includes(params.module)) {
    return Response.json({ error: "Module not found" }, { status: 404 });
  }
  try {
    const payload = await request.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return Response.json({ error: "A record object is required" }, { status: 400 });
    }
    return Response.json(create(params.module, payload), { status: 201 });
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
