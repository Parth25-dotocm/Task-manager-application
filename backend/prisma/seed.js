import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [adminHash, memberHash] = await Promise.all([
    bcrypt.hash("Admin@123", 12),
    bcrypt.hash("Member@123", 12)
  ]);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { passwordHash: adminHash, role: "ADMIN", name: "Avery Admin" },
    create: { name: "Avery Admin", email: "admin@example.com", passwordHash: adminHash, role: "ADMIN" }
  });

  const member = await prisma.user.upsert({
    where: { email: "member@example.com" },
    update: { passwordHash: memberHash, role: "MEMBER", name: "Mira Member" },
    create: { name: "Mira Member", email: "member@example.com", passwordHash: memberHash, role: "MEMBER" }
  });

  const project = await prisma.project.upsert({
    where: { id: "sample-project" },
    update: {},
    create: {
      id: "sample-project",
      name: "Launch Command Center",
      description: "A premium workspace for coordinating product launch tasks.",
      ownerId: admin.id,
      members: {
        create: [{ userId: admin.id }, { userId: member.id }]
      }
    }
  });

  const tasks = [
    {
      id: "sample-task-1",
      title: "Finalize launch checklist",
      description: "Review release gates, owner assignments, and launch readiness.",
      priority: "HIGH",
      status: "IN_PROGRESS",
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      projectId: project.id,
      assignedToId: member.id
    },
    {
      id: "sample-task-2",
      title: "Publish team dashboard",
      description: "Prepare executive metrics and task progress visuals.",
      priority: "MEDIUM",
      status: "TODO",
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      projectId: project.id,
      assignedToId: admin.id
    },
    {
      id: "sample-task-3",
      title: "Archive completed QA notes",
      description: "Move signed-off QA artifacts into the launch project record.",
      priority: "LOW",
      status: "DONE",
      dueDate: new Date(Date.now() - 1000 * 60 * 60 * 24),
      projectId: project.id,
      assignedToId: member.id
    }
  ];

  for (const task of tasks) {
    await prisma.task.upsert({
      where: { id: task.id },
      update: task,
      create: task
    });
  }
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
