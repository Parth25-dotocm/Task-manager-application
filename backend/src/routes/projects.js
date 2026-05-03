import { Router } from "express";
import { prisma } from "../prisma.js";
import { auth, requireAdmin } from "../middleware/auth.js";
import { asyncHandler, error } from "../utils.js";
import { memberSchema, projectSchema, validate } from "../validation.js";

const router = Router();
const include = {
  members: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
  tasks: { include: { assignedTo: { select: { id: true, name: true, email: true, role: true } } } }
};

async function ensureProjectAccess(projectId, user) {
  if (user.role === "ADMIN") return;
  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: user.id } }
  });
  if (!membership) throw error(403, "You do not have access to this project");
}

router.use(auth);

router.get("/", asyncHandler(async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { members: { some: { userId: req.user.id } } };
  const projects = await prisma.project.findMany({ where, include, orderBy: { updatedAt: "desc" } });
  res.json({ projects });
}));

router.post("/", requireAdmin, asyncHandler(async (req, res) => {
  const data = validate(projectSchema, req.body);
  const project = await prisma.project.create({
    data: {
      ...data,
      ownerId: req.user.id,
      members: { create: { userId: req.user.id } }
    },
    include
  });
  res.status(201).json({ project });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  await ensureProjectAccess(req.params.id, req.user);
  const project = await prisma.project.findUnique({ where: { id: req.params.id }, include });
  if (!project) throw error(404, "Project not found");
  res.json({ project });
}));

router.put("/:id", requireAdmin, asyncHandler(async (req, res) => {
  const data = validate(projectSchema, req.body);
  const project = await prisma.project.update({ where: { id: req.params.id }, data, include });
  res.json({ project });
}));

router.delete("/:id", requireAdmin, asyncHandler(async (req, res) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ message: "Project deleted" });
}));

router.post("/:id/members", requireAdmin, asyncHandler(async (req, res) => {
  const data = validate(memberSchema, req.body);
  const user = data.userId
    ? await prisma.user.findUnique({ where: { id: data.userId } })
    : await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) throw error(404, "User not found");

  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: req.params.id, userId: user.id } },
    update: {},
    create: { projectId: req.params.id, userId: user.id },
    include: { user: { select: { id: true, name: true, email: true, role: true } } }
  });
  res.status(201).json({ member });
}));

router.delete("/:id/members/:userId", requireAdmin, asyncHandler(async (req, res) => {
  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId: req.params.id, userId: req.params.userId } }
  });
  res.json({ message: "Member removed" });
}));

export default router;
