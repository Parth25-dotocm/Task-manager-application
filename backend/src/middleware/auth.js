import jwt from "jsonwebtoken";
import { prisma } from "../prisma.js";
import { asyncHandler, error } from "../utils.js";

export const auth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw error(401, "Authentication token is required");

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw error(401, "User no longer exists");
    req.user = user;
    next();
  } catch {
    throw error(401, "Invalid or expired authentication token");
  }
});

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== "ADMIN") throw error(403, "Admin access required");
  next();
}
