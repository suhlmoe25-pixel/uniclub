import { NextResponse } from "next/server";
import { db } from "@/utils/db";

export async function GET() {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total_clubs FROM clubs"
    );

    return NextResponse.json({
      success: true,
      message: "UniClub database connected successfully!",
      total_clubs: rows[0].total_clubs
    });

  } catch (error) {
    console.error("Database connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed"
      },
      { status: 500 }
    );
  }
}