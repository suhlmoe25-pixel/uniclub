import { checkWriteAccess } from "@/utils/writeAccess";
import { NextResponse } from "next/server";
import { db } from "@/utils/db";

// GET: Retrieve all events
export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT
        events.event_id,
        events.club_id,
        events.event_name,
        events.event_date,
        events.location,
        events.description,
        clubs.club_name
      FROM events
      JOIN clubs ON events.club_id = clubs.club_id
      ORDER BY events.event_date ASC
    `);

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET Events Error:", error);

    return NextResponse.json(
      { error: "Failed to load events" },
      { status: 500 }
    );
  }
}

// POST: Add a new event
export async function POST(request) {
  const denied = checkWriteAccess();
  if (denied) return denied;
  try {
    const data = await request.json();

    const clubId = Number(data.club_id);
    const eventName = String(data.event_name || "").trim();
    const eventDate = String(data.event_date || "").trim();
    const location = String(data.location || "").trim();
    const description = String(data.description || "").trim();

    if (
      !Number.isSafeInteger(clubId) ||
      clubId <= 0 ||
      !eventName ||
      !eventDate ||
      !location
    ) {
      return NextResponse.json(
        { error: "Club, event name, date, and location are required." },
        { status: 400 }
      );
    }

    // Check whether the selected club exists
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

    const [result] = await db.query(
      `INSERT INTO events
       (club_id, event_name, event_date, location, description)
       VALUES (?, ?, ?, ?, ?)`,
      [
        clubId,
        eventName,
        eventDate,
        location,
        description,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Event added successfully!",
        event_id: result.insertId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Events Error:", error);

    return NextResponse.json(
      { error: "Failed to add event" },
      { status: 500 }
    );
  }
}