import { Router } from "express";
import { prisma } from "../prisma.js";
import { auth, requireAdmin } from "../middleware/auth.js";
import { asyncHandler, error } from "../utils.js";
import { statusSchema, taskSchema, taskUpdateSchema, validate } from "../validation.js";

const router = Router();
const include = {
  project: { select: { id: true, name: true } },
  assignedTo: { select: { id: true, name: true, email: true, role: true } }
};

function visibleTaskWhere(user) {
  return user.role === "ADMIN" ? {} : { project: { members: { some: { userId: user.id } } } };
}

async function ensureTaskVisible(taskId, user) {
  const task = await prisma.task.findFirst({ where: { id: taskId, ...visibleTaskWhere(user) }, include });
  if (!task) throw error(404, "Task not found");
  return task;
}

async function ensureValidAssignment(data) {
  if (!data.projectId || !data.assignedToId) return;
  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId: data.projectId, userId: data.assignedToId } }
  });
  if (!membership) throw error(400, "Assignee must be a member of the project");
}

router.use(auth);

router.get("/", asyncHandler(async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: visibleTaskWhere(req.user),
    include,
    orderBy: [{ status: "asc" }, { dueDate: "asc" }]
  });
  res.json({ tasks });
}));

router.post("/", requireAdmin, asyncHandler(async (req, res) => {
  const data = validate(taskSchema, req.body);
  await ensureValidAssignment(data);
  const task = await prisma.task.create({ data, include });
  res.status(201).json({ task });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const task = await ensureTaskVisible(req.params.id, req.user);
  res.json({ task });
}));

router.put("/:id", requireAdmin, asyncHandler(async (req, res) => {
  const data = validate(taskUpdateSchema, req.body);
  if (data.assignedToId) {
    const current = await prisma.task.findUnique({ where: { id: req.params.id } });
    await ensureValidAssignment({ projectId: data.projectId || current?.projectId, assignedToId: data.assignedToId });
  }
  const task = await prisma.task.update({ where: { id: req.params.id }, data, include });
  res.json({ task });
}));

router.delete("/:id", requireAdmin, asyncHandler(async (req, res) => {
  await prisma.task.delete({ where: { id: req.params.id } });
  res.json({ message: "Task deleted" });
}));

router.patch("/:id/status", asyncHandler(async (req, res) => {
  const { status } = validate(statusSchema, req.body);
  const current = await ensureTaskVisible(req.params.id, req.user);
  if (req.user.role !== "ADMIN" && current.assignedTo?.id !== req.user.id) {
    throw error(403, "Members can update only their own assigned tasks");
  }
  const task = await prisma.task.update({ where: { id: req.params.id }, data: { status }, include });
  res.json({ task });
}));

export default router;
