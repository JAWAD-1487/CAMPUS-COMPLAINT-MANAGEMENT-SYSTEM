import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/knex";

const ALLOWED_STATUSES = ["pending", "in progress", "complete"] as const;
type ComplaintStatus = (typeof ALLOWED_STATUSES)[number];

function isValidStatus(value: unknown): value is ComplaintStatus {
  return (
    typeof value === "string" &&
    (ALLOWED_STATUSES as readonly string[]).includes(value)
  );
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const decodedCode = decodeURIComponent(code).trim();
    const body = await req.json().catch(() => null);

    if (!decodedCode || !body || !isValidStatus(body.status)) {
      return NextResponse.json(
        { error: "Status must be pending, in progress, or complete" },
        { status: 400 }
      );
    }

    const updated = await db("Complaint")
      .where("comp-code", decodedCode)
      .update({ status: body.status });

    if (!updated) {
      return NextResponse.json(
        { error: "Complaint not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { compCode: decodedCode, status: body.status },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating complaint status:", error);
    return NextResponse.json(
      { error: "Failed to update complaint status" },
      { status: 500 }
    );
  }
}
