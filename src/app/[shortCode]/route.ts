import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Url from "@/lib/models/Url";

interface Params {
  shortCode: string; //revert here
}

export async function GET(
  req: Request,
  context: { params: Params | Promise<Params> }
) {
  await connectDB();

  // Unwrap params if it’s a promise
  const params = await context.params;
  const { shortCode } = params;

  const url = await Url.findOne({ shortCode });

  if (!url) {
    return NextResponse.json({ error: "Short URL not found" }, { status: 404 });
  }

  // Check expiry
  if (new Date() > url.expiresAt) {
    return NextResponse.json(
      { error: "Short URL has expired" },
      { status: 410 }
    );
  }

  // Update click counts
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  url.clickCount += 1;

  if (url.lastClickDate === today) {
    url.clicksToday += 1;
  } else {
    url.clicksToday = 1;
    url.lastClickDate = today;
  }

  await url.save();

  // Redirect to original URL
  return NextResponse.redirect(url.originalUrl);
}
