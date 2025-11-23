import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Url from "@/lib/models/Url";
import crypto from "crypto";

export async function POST(req: Request) {
  await connectDB();

  try {
    const { originalUrl, customCode } = await req.json();

    if (!originalUrl) {
      return NextResponse.json({ error: "URL required" }, { status: 400 });
    }

    let shortCode = customCode?.trim();

    if (shortCode) {
      const exists = await Url.findOne({ shortCode });
      if (exists)
        return NextResponse.json(
          { error: "Custom code already taken" },
          { status: 400 }
        );
    } else {
      shortCode = crypto.randomBytes(3).toString("hex");
    }

    const newEntry = await Url.create({ originalUrl, shortCode });

    return NextResponse.json({
      shortCode: newEntry.shortCode,
      originalUrl: newEntry.originalUrl,
      expiresAt: newEntry.expiresAt,
    });
  } catch (err: unknown) {
    if (err instanceof Error)
      return NextResponse.json({ error: err.message }, { status: 500 });
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
