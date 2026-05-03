import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { prisma } from "../prisma.js";
import { auth } from "../middleware/auth.js";
import { asyncHandler, error, publicUser } from "../utils.js";
import { loginSchema, signupSchema, validate } from "../validation.js";

const router = Router();

function tokenFor(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/signup", asyncHandler(async (req, res) => {
  const data = validate(signupSchema, req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw error(409, "Email is already registered");

  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: { name: data.name, email: data.email, passwordHash, role: "MEMBER" }
  });

  res.status(201).json({ user: publicUser(user), token: tokenFor(user) });
}));

router.post("/login", asyncHandler(async (req, res) => {
  const data = validate(loginSchema, req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) throw error(401, "Invalid email or password");

  const ok = await bcrypt.compare(data.password, user.passwordHash);
  if (!ok) throw error(401, "Invalid email or password");

  res.json({ user: publicUser(user), token: tokenFor(user) });
}));

router.get("/me", auth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
