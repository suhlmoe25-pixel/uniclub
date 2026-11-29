import { checkWriteAccess } from "@/utils/writeAccess";
import { NextResponse } from "next/server";
import { db } from "@/utils/db";

// GET - Retrieve all clubs
export async function GET() {
  try {
    const [rows] = await db.query(
      "SELECT * FROM clubs ORDER BY club_id ASC"
    );

    return NextResponse.json(rows);

  } catch (error) {
    console.error("GET Clubs Error:", error);

    return NextResponse.json(
      { error: "Failed to fetch clubs" },
      { status: 500 }
    );
  }
}

// POST - Create a new club
export async function POST(request) {
  const denied = checkWriteAccess();
  if (denied) return denied;
  try {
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
      `INSERT INTO clubs
       (club_name, category, description, president, image_url)
       VALUES (?, ?, ?, ?, ?)`,
      [
        club_name.trim(),
        category.trim(),
        description || "",
        president || "",
        image_url || ""
      ]
    );

    const [rows] = await db.query(
      "SELECT * FROM clubs WHERE club_id = ?",
      [result.insertId]
    );

    return NextResponse.json(rows[0], { status: 201 });

  } catch (error) {
    console.error("POST Clubs Error:", error);

    return NextResponse.json(
      { error: "Failed to create club" },
      { status: 500 }
    );
  }
}