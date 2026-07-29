import { requireSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { getAdminUsers } from "@/services/admin.service";

export async function GET() {
  const session = await requireSession("admin");
  if (!session) return Response.json({ error: "Forbidden." }, { status: 403 });
  try {
    return Response.json({ users: await getAdminUsers() });
  } catch (error) {
    return apiError(error);
  }
}
