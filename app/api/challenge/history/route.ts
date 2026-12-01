import { NextResponse } from "next/server"
import { getChallengeHistory } from "@/lib/actions/challenge"

export async function GET() {
  try {
    const history = await getChallengeHistory()
    return NextResponse.json(history)
  } catch {
    return NextResponse.json([])
  }
}
