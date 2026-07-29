export function createUser({ name, email, passwordHash, role = "user" }) {
  return { name, email, passwordHash, role, createdAt: new Date(), updatedAt: new Date() };
}

export function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}
