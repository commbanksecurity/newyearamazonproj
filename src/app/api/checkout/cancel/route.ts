import { NextRequest } from "next/server";
import { livePilotCancel } from "@/lib/live-pilot";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  return livePilotCancel(request);
}
