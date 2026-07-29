export function apiError(error, fallback = "Something went wrong.") {
  console.error(error);
  return Response.json(
    { error: error.message || fallback },
    { status: Number.isInteger(error.status) ? error.status : 500 },
  );
}
