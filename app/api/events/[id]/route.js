import { checkWriteAccess } from "@/utils/writeAccess";
import { NextResponse } from "next/server";
import { db } from "@/utils/db";

// GET: Retrieve one event
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const [rows] = await db.query(
      "SELECT * FROM events WHERE event_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("GET Event Error:", error);

    return NextResponse.json(
      { error: "Failed to retrieve event" },
      { status: 500 }
    );
  }
}

// PUT: Update an existing event
export async function PUT(request, { params }) {
  const denied = checkWriteAccess();
  if (denied) return denied;

  try {
    const { id } = await params;
    const data = await request.json();

    const clubId = Number(data.club_id);
    const eventName = String(data.event_name || "").trim();
    const eventDate = String(data.event_date || "").trim();
    const location = String(data.location || "").trim();
    const description = String(data.description || "").trim();

    // Validate event information
    if (
      !Number.isSafeInteger(clubId) ||
      clubId <= 0 ||
      !eventName ||
      !/^\d{4}-\d{2}-\d{2}$/.test(eventDate) ||
      !location
    ) {
      return NextResponse.json(
        { error: "Please provide valid event information." },
        { status: 400 }
      );
    }

    // Check if the selected club exists
    const [clubRows] = await db.query(
      "SELECT club_id FROM clubs WHERE club_id = ?",
      [clubId]
    );

    if (clubRows.length === 0) {
      return NextResponse.json(
        { error: "Selected club does not exist." },
        { status: 404 }
      );
    }

    // Update event in TiDB
    const [result] = await db.query(
      `UPDATE events
       SET club_id = ?,
           event_name = ?,
           event_date = ?,
           location = ?,
           description = ?
       WHERE event_id = ?`,
      [
        clubId,
        eventName,
        eventDate,
        location,
        description,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Event updated successfully!",
    });
  } catch (error) {
    console.error("PUT Event Error:", error);

    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    );
  }
}

// DELETE: Remove an event
export async function DELETE(request, { params }) {
  const denied = checkWriteAccess();
  if (denied) return denied;
  try {
    const { id } = await params;

    const [result] = await db.query(
      "DELETE FROM events WHERE event_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Event deleted successfully!",
    });
  } catch (error) {
    console.error("DELETE Event Error:", error);

    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    );
  }
}