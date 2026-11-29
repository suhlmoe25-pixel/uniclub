import { checkWriteAccess } from "@/utils/writeAccess";
import { NextResponse } from "next/server";
import { db } from "@/utils/db";

// GET: View one member
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const [rows] = await db.query(
      "SELECT * FROM members WHERE member_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to get member" },
      { status: 500 }
    );
  }
}

// PUT: Edit member information
export async function PUT(request, { params }) {
  const denied = checkWriteAccess();
  if (denied) return denied;
  try {
    const { id } = await params;
    const data = await request.json();

    const validRoles = [
      "President",
      "Vice President",
      "Secretary",
      "Treasurer",
      "Member",
    ];

    const clubId = Number(data.club_id);

    if (
      !Number.isSafeInteger(clubId) ||
      clubId <= 0 ||
      typeof data.student_name !== "string" ||
      !data.student_name.trim() ||
      !/^\d{7}$/.test(String(data.student_id)) ||
      !validRoles.includes(data.role)
    ) {
      return NextResponse.json(
        { error: "Please provide valid member information." },
        { status: 400 }
      );
    }

    const [existing] = await db.query(
      "SELECT role, club_id FROM members WHERE member_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }

    // Avoid changing the existing club president accidentally.
    if (
      existing[0].role === "President" &&
      (data.role !== "President" ||
        clubId !== Number(existing[0].club_id))
    ) {
      return NextResponse.json(
        { error: "Cannot change the president's club or role." },
        { status: 409 }
      );
    }

    const [result] = await db.query(
      `UPDATE members
       SET club_id = ?,
           student_name = ?,
           student_id = ?,
           email = ?,
           role = ?
       WHERE member_id = ?`,
      [
        clubId,
        data.student_name.trim(),
        String(data.student_id),
        data.email?.trim() || "",
        data.role,
        id,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Member updated successfully",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update member" },
      { status: 500 }
    );
  }
}

// DELETE: Remove a member
export async function DELETE(request, { params }) {
  const denied = checkWriteAccess();
  if (denied) return denied;
  try {
    const { id } = await params;

    const [rows] = await db.query(
      "SELECT role FROM members WHERE member_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }

    if (rows[0].role === "President") {
      return NextResponse.json(
        { error: "Cannot delete a club president." },
        { status: 409 }
      );
    }

    await db.query(
      "DELETE FROM members WHERE member_id = ?",
      [id]
    );

    return NextResponse.json({
      success: true,
      message: "Member deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to delete member" },
      { status: 500 }
    );
  }
}
