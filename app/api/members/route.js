import { checkWriteAccess } from "@/utils/writeAccess";
import { NextResponse } from "next/server";
import { db } from "@/utils/db";

// GET - Display all members
export async function GET() {
    try {
        const [rows] = await db.query(`
      SELECT
        members.*,
        clubs.club_name
      FROM members
      JOIN clubs
      ON members.club_id = clubs.club_id
      ORDER BY
  members.club_id ASC,
  CASE members.role
    WHEN 'President' THEN 1
    WHEN 'Vice President' THEN 2
    WHEN 'Secretary' THEN 3
    WHEN 'Treasurer' THEN 4
    WHEN 'Member' THEN 5
    ELSE 6
  END,
  members.student_name ASC
    `);

        return NextResponse.json(rows);

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "Failed to load members" },
            { status: 500 }
        );
    }
}

// POST - Add a new member
export async function POST(request) {
    const denied = checkWriteAccess();
    if (denied) return denied;
    try {
        const data = await request.json();

        const clubId = Number(data.club_id);

        if (
            !Number.isSafeInteger(clubId) ||
            clubId <= 0 ||
            typeof data.student_name !== "string" ||
            !data.student_name.trim() ||
            typeof data.student_id !== "string" ||
            !data.student_id.trim()
        ) {
            return NextResponse.json(
                { error: "Valid club, student name and ID are required" },
                { status: 400 }
            );
        }

        const [result] = await db.query(
            `INSERT INTO members
       (club_id, student_name, student_id, email, role)
       VALUES (?, ?, ?, ?, ?)`,
            [
                clubId,
                data.student_name.trim(),
                data.student_id.trim(),
                data.email || "",
                data.role || "Member"
            ]
        );

        return NextResponse.json(
            {
                success: true,
                member_id: result.insertId
            },
            { status: 201 }
        );

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "Failed to add member" },
            { status: 500 }
        );
    }
}