import bcrypt from "bcryptjs";
import { createUser, serializeUser } from "@/models/user.model";
import { findUserByEmail, insertUser } from "@/repositories/user.repository";

export async function registerUser({ name, email, password }) {
  if (await findUserByEmail(email)) {
    const error = new Error("An account with this email already exists.");
    error.status = 409;
    throw error;
  }
  const user = await insertUser(createUser({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
  }));
  return { user, publicUser: serializeUser(user) };
}

export async function authenticateUser({ email, password }) {
  const user = await findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    const error = new Error("Invalid email or password.");
    error.status = 401;
    throw error;
  }
  return { user, publicUser: serializeUser(user) };
}
