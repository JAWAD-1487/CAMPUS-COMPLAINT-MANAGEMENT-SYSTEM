import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/knex";

const PAGE_SIZE = 10;

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get("code")?.trim();

    if (code) {
      const complaint = await db("Complaint")
        .select("comp-code", "catagory", "description", "status", "created_at")
        .where("comp-code", code)
        .first();

      if (!complaint) {
        return NextResponse.json(
          { error: "No complaint found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ complaint }, { status: 200 });
    }

    const rawPage = Number(req.nextUrl.searchParams.get("page") ?? "1");
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const statusFilter = req.nextUrl.searchParams.get("status")?.trim();

    const baseQuery = db("Complaint");
    if (statusFilter && statusFilter !== "all") {
      baseQuery.where("status", statusFilter);
    }

    const countRow = await baseQuery.clone().count({ total: "*" }).first();
    const total = Number(countRow?.total ?? 0);
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const offset = (page - 1) * PAGE_SIZE;

    const complaints = await baseQuery
      .clone()
      .select("comp-code", "catagory", "description", "status", "created_at")
      .limit(PAGE_SIZE)
      .offset(offset);

    return NextResponse.json(
      {
        complaints,
        pagination: {
          page,
          pageSize: PAGE_SIZE,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching complaints:", error);
    return NextResponse.json(
      { error: "Failed to fetch complaints" },
      { status: 500 }
    );
  }
}
