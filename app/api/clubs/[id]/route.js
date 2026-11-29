import { checkWriteAccess } from "@/utils/writeAccess";
import { NextResponse } from "next/server";
import { db } from "@/utils/db";

// GET - Retrieve one club
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const [rows] = await db.query(
      "SELECT * FROM clubs WHERE club_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Club not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);

  } catch (error) {
    console.error("GET Club Error:", error);

    return NextResponse.json(
      { error: "Failed to fetch club" },
      { status: 500 }
    );
  }
}

// PUT - Update club
export async function PUT(request, { params }) {
  const denied = checkWriteAccess();
  if (denied) return denied;
  try {
    const { id } = await params;
    const body = await request.json();

    const {
      club_name,
      category,
      description,
      president,
      image_url
    } = body;

    if (
      typeof club_name !== "string" ||
      !club_name.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return NextResponse.json(
        { error: "Club name and category are required" },
        { status: 400 }
      );
    }

    const [result] = await db.query(
      `UPDATE clubs
       SET club_name = ?,
           category = ?,
           description = ?,
           president = ?,
           image_url = ?
       WHERE club_id = ?`,
      [
        club_name.trim(),
        category.trim(),
        description || "",
        president || "",
        image_url || "",
        id
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Club not found" },
        { status: 404 }
      );
    }

    const [rows] = await db.query(
      "SELECT * FROM clubs WHERE club_id = ?",
      [id]
    );

    return NextResponse.json(rows[0]);

  } catch (error) {
    console.error("UPDATE Club Error:", error);

    return NextResponse.json(
      { error: "Failed to update club" },
      { status: 500 }
    );
  }
}

// DELETE - Delete club
export async function DELETE(request, { params }) {
  const denied = checkWriteAccess();
  if (denied) return denied;
  try {
    const { id } = await params;

    // Check if club exists
    const [clubs] = await db.query(
      "SELECT club_id FROM clubs WHERE club_id = ?",
      [id]
    );

    if (clubs.length === 0) {
      return NextResponse.json(
        { error: "Club not found" },
        { status: 404 }
      );
    }

    // Check related members and events
    const [members] = await db.query(
      "SELECT COUNT(*) AS total FROM members WHERE club_id = ?",
      [id]
    );

    const [events] = await db.query(
      "SELECT COUNT(*) AS total FROM events WHERE club_id = ?",
      [id]
    );

    if (members[0].total > 0 || events[0].total > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete a club with existing members or events"
        },
        { status: 409 }
      );
    }

    await db.query(
      "DELETE FROM clubs WHERE club_id = ?",
      [id]
    );

    return NextResponse.json({
      success: true,
      message: "Club deleted successfully"
    });

  } catch (error) {
    console.error("DELETE Club Error:", error);

    return NextResponse.json(
      { error: "Failed to delete club" },
      { status: 500 }
    );
  }
}