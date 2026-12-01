import { NextResponse } from "next/server"
import { getActiveChallenge } from "@/lib/actions/challenge"

export async function GET() {
  try {
    const challenge = await getActiveChallenge()
    return NextResponse.json(challenge)
  } catch {
    return NextResponse.json(null)
  }
}
