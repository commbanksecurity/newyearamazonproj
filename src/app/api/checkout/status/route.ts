import { livePilotStatus } from "@/lib/live-pilot";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  return livePilotStatus(request);
}