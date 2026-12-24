import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { WIN_POINTS } from "@/lib/scoring";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const assignee = searchParams.get("assignee");
    const mine = searchParams.get("mine");
    const search = searchParams.get("search");

    const where: any = { organizationId: orgId };
    if (status && status !== "ALL") where.status = status;
    if (priority && priority !== "ALL") where.priority = priority;
    if (mine === "true") {
      where.assignedToId = session.id;
    } else if (assignee && assignee !== "ALL") {
      where.assignedToId = assignee;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { lead: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [tasks, users, leads, myPendingCount, allOrgCount] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          lead: { select: { id: true, name: true, company: true, channel: true, stage: true, dealValue: true } },
          assignedTo: { select: { id: true, name: true, email: true, points: true, role: true } },
        },
        orderBy: [
          { status: "asc" },
          { priority: "asc" },
          { createdAt: "desc" },
        ],
      }),
      prisma.user.findMany({
        where: { organizationId: orgId, active: true },
        select: { id: true, name: true, email: true, points: true, role: true },
        orderBy: { name: "asc" },
      }),
      prisma.lead.findMany({
        where: { organizationId: orgId },
        select: { id: true, name: true, company: true, dealValue: true, stage: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.task.count({
        where: { organizationId: orgId, assignedToId: session.id, status: { not: "COMPLETED" } },
      }),
      prisma.task.count({
        where: { organizationId: orgId },
      }),
    ]);

    // Calculate quick stats
    const totalCount = tasks.length;
    const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;
    const urgentCount = tasks.filter((t) => t.priority === "URGENT" && t.status !== "COMPLETED").length;
    const pointsAwarded = completedCount * WIN_POINTS.TASK_COMPLETED_ON_TIME;

    return NextResponse.json({
      tasks,
      users,
      leads,
      currentUser: {
        id: session.id,
        name: session.name,
        role: session.role,
      },
      stats: {
        totalCount,
        allOrgCount,
        myPendingCount,
        completedCount,
        urgentCount,
        pointsAwarded,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const body = await req.json();

    if (!body.title || !body.title.trim()) {
      return NextResponse.json({ error: "Task title is required" }, { status: 400 });
    }

    let assignedToId: string | null = body.assignedToId || null;
    if (session.role === "REP") {
      // REPs create tasks assigned to themselves unless admin/manager assigns others
      assignedToId = session.id;
    } else if (assignedToId) {
      const validUser = await prisma.user.findFirst({
        where: { id: assignedToId, organizationId: orgId, active: true },
        select: { id: true },
      });
      assignedToId = validUser ? validUser.id : null;
    }

    let leadId: string | null = body.leadId || null;
    if (leadId) {
      const validLead = await prisma.lead.findFirst({
        where: { id: leadId, organizationId: orgId },
        select: { id: true },
      });
      leadId = validLead ? validLead.id : null;
    }

    const task = await prisma.task.create({
      data: {
        title: body.title.trim(),
        description: body.description?.trim() || null,
        priority: body.priority || "HIGH",
        status: body.status || "TODO",
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        leadId,
        assignedToId,
        organizationId: orgId,
      },
      include: {
        lead: true,
        assignedTo: true,
      },
    });

    if (task.status === "COMPLETED" && task.assignedToId) {
      await prisma.user.update({
        where: { id: task.assignedToId },
        data: { points: { increment: WIN_POINTS.TASK_COMPLETED_ON_TIME } },
      });
    }

    return NextResponse.json(task, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const body = await req.json();
    const { id, status, priority, assignedToId, title, description } = body;

    const existing = await prisma.task.findFirst({
      where: { id, organizationId: orgId },
      include: { assignedTo: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // REP can only update their own or unassigned tasks
    if (
      session.role === "REP" &&
      existing.assignedToId &&
      existing.assignedToId !== session.id
    ) {
      return NextResponse.json(
        { error: "Forbidden: You can only update tasks assigned to you" },
        { status: 403 }
      );
    }

    const updateData: any = {};
    if (status !== undefined) {
      updateData.status = status;
      updateData.completedAt = status === "COMPLETED" ? new Date() : null;
    }
    if (session.role !== "REP") {
      if (priority !== undefined) updateData.priority = priority;
      if (assignedToId !== undefined) updateData.assignedToId = assignedToId || null;
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
    }

    const updated = await prisma.task.update({
      where: { id },
      data: updateData,
      include: { lead: true, assignedTo: true },
    });

    // Gamification Points Engine:
    // 1. Transitioned to COMPLETED -> Award +15 Win Points to rep
    if (status === "COMPLETED" && existing.status !== "COMPLETED" && existing.assignedToId) {
      await prisma.user.update({
        where: { id: existing.assignedToId },
        data: { points: { increment: WIN_POINTS.TASK_COMPLETED_ON_TIME } },
      });
    }
    // 2. Reverted from COMPLETED back to TODO / IN_PROGRESS -> Remove points to prevent duplicate reward exploit
    else if (status && status !== "COMPLETED" && existing.status === "COMPLETED" && existing.assignedToId) {
      await prisma.user.update({
        where: { id: existing.assignedToId },
        data: { points: { decrement: WIN_POINTS.TASK_COMPLETED_ON_TIME } },
      });
    }

    return NextResponse.json({
      task: updated,
      pointsAwarded:
        status === "COMPLETED" && existing.status !== "COMPLETED"
          ? WIN_POINTS.TASK_COMPLETED_ON_TIME
          : 0,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role === "REP") {
      return NextResponse.json(
        { error: "Forbidden: Only Admin or Manager can delete tasks" },
        { status: 403 }
      );
    }
    const orgId = session.organizationId || "org_digislash_master";

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing task id" }, { status: 400 });
    }

    const existing = await prisma.task.findFirst({
      where: { id, organizationId: orgId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    await prisma.task.delete({
      where: { id },
    });

    return NextResponse.json({ ok: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
