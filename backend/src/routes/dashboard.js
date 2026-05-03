import { Router } from "express";
import { prisma } from "../prisma.js";
import { auth } from "../middleware/auth.js";
import { asyncHandler } from "../utils.js";

const router = Router();
router.use(auth);

router.get("/", asyncHandler(async (req, res) => {
  const projectWhere = req.user.role === "ADMIN" ? {} : { members: { some: { userId: req.user.id } } };
  const taskWhere = req.user.role === "ADMIN" ? {} : { project: { members: { some: { userId: req.user.id } } } };
  const now = new Date();

  const [projects, tasks, recentTasks, myTasks] = await Promise.all([
    prisma.project.findMany({ where: projectWhere, include: { tasks: true, members: true } }),
    prisma.task.findMany({ where: taskWhere }),
    prisma.task.findMany({
      where: taskWhere,
      include: { project: { select: { id: true, name: true } }, assignedTo: { select: { id: true, name: true, email: true } } },
      orderBy: { updatedAt: "desc" },
      take: 6
    }),
    prisma.task.findMany({
      where: { ...taskWhere, assignedToId: req.user.id },
      include: { project: { select: { id: true, name: true } } },
      orderBy: { dueDate: "asc" },
      take: 8
    })
  ]);

  const statusCounts = ["TODO", "IN_PROGRESS", "DONE"].map((status) => ({
    name: status.replace("_", " "),
    value: tasks.filter((task) => task.status === status).length
  }));

  const priorityCounts = ["LOW", "MEDIUM", "HIGH"].map((priority) => ({
    name: priority,
    value: tasks.filter((task) => task.priority === priority).length
  }));

  res.json({
    stats: {
      totalProjects: projects.length,
      totalTasks: tasks.length,
      pending: tasks.filter((task) => task.status !== "DONE").length,
      completed: tasks.filter((task) => task.status === "DONE").length,
      overdue: tasks.filter((task) => task.status !== "DONE" && task.dueDate < now).length
    },
    charts: { statusCounts, priorityCounts },
    recentTasks,
    myTasks
  });
}));

export default router;
