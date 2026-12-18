import { NextResponse } from 'next/server';
import { readState, writeState, clearState } from '../../../lib/store';

export const dynamic = 'force-dynamic';

// Current saved state
export async function GET() {
  return NextResponse.json((await readState()) ?? {});
}

// Save the whole state
export async function POST(request) {
  const state = await request.json();
  await writeState(state);
  return NextResponse.json({ ok: true });
}

// "Start over" - remove all saved data
export async function DELETE() {
  await clearState();
  return NextResponse.json({ ok: true });
}
