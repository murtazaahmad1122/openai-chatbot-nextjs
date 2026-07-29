import { createSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { registerUser } from "@/services/auth.service";
import { registrationSchema } from "@/validations/auth.validation";

export async function POST(request) {
  try {
    const parsed = registrationSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json(
        { error: "Enter a valid name, email, and password of at least 8 characters." },
        { status: 400 },
      );
    }
    const { user, publicUser } = await registerUser(parsed.data);
    await createSession(user);
    return Response.json({ user: publicUser });
  } catch (error) {
    return apiError(error, "Could not create the account.");
  }
}
