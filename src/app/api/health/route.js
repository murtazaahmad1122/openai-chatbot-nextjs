import { getDatabase } from "@/lib/mongodb";

export async function GET() {
  try {
    const database = await getDatabase();
    await database.command({ ping: 1 });
    return Response.json({
      status: "healthy",
      services: { application: "up", database: "up" },
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return Response.json(
      {
        status: "unhealthy",
        services: { application: "up", database: "down" },
      },
      { status: 503 },
    );
  }
}
