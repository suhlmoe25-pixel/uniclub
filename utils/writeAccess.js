import { NextResponse } from "next/server";

export function checkWriteAccess() {
  if (process.env.ALLOW_DB_WRITES !== "true") {
    return NextResponse.json(
      {
        error: "Database modifications are disabled.",
      },
      { status: 403 }
    );
  }

  return null;
}