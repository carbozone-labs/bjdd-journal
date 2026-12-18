import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@backend/utils/prisma";
import { requirePermission } from "@backend/auth/rbac";

const assignSchema = z.object({
  reviewerId: z.string().uuid(),
  roundNumber: z.coerce.number().int().min(1).max(20).optional(),
  dueDate: z.string().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("REVIEWS_ASSIGN");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = assignSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Valid reviewerId is required." },
      { status: 400 }
    );
  }

  try {
    const submission = await prisma.submission.findUnique({
      where: { id },
      select: { id: true, currentRound: true },
    });
    if (!submission) {
      return NextResponse.json(
        { success: false, message: "Submission not found." },
        { status: 404 }
      );
    }

    const roundNumber = parsed.data.roundNumber ?? submission.currentRound;
    const dueDate = parsed.data.dueDate
      ? new Date(parsed.data.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const assignment = await prisma.$transaction(async (tx) => {
      const created = await tx.reviewAssignment.upsert({
        where: {
          submissionId_reviewerId_roundNumber: {
            submissionId: id,
            reviewerId: parsed.data.reviewerId,
            roundNumber,
          },
        },
        update: {
          dueDate,
        },
        create: {
          submissionId: id,
          reviewerId: parsed.data.reviewerId,
          roundNumber,
          invitationStatus: "INVITED",
          dueDate,
          invitedAt: new Date(),
          status: "PENDING",
        },
        include: {
          reviewer: { select: { fullName: true, email: true } },
        },
      });

      await tx.submission.updateMany({
        where: {
          id,
          status: { in: ["SUBMITTED", "SCREENING", "REVISION_SUBMITTED"] },
        },
        data: { status: "UNDER_REVIEW" },
      });

      await tx.auditLog.create({
        data: {
          actorId: auth.user.sub,
          entityType: "SUBMISSION",
          entityId: id,
          action: "ASSIGN_REVIEWER",
          details: {
            reviewerId: parsed.data.reviewerId,
            roundNumber,
            dueDate: dueDate.toISOString(),
          },
        },
      });

      return created;
    });

    return NextResponse.json({ success: true, assignment }, { status: 201 });
  } catch (error) {
    console.error("POST assign error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to assign reviewer." },
      { status: 500 }
    );
  }
}
