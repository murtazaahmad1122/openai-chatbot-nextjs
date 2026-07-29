import { createSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { authenticateUser } from "@/services/auth.service";
import { credentialsSchema } from "@/validations/auth.validation";

export async function POST(request) {
  try {
    const parsed = credentialsSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }
    const { user, publicUser } = await authenticateUser(parsed.data);
    await createSession(user);
    return Response.json({ user: publicUser });
  } catch (error) {
    return apiError(error, "Could not sign in.");
  }
}
