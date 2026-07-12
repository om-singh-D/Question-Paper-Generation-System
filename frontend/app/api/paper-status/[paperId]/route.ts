import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = 'http://127.0.0.1:8001';

export async function GET(
  request: NextRequest,
  { params }: { params: { paperId: string } }
) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/paper-status/${params.paperId}`);
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('[proxy] paper-status error:', error);
    return NextResponse.json({ error: 'Backend unreachable' }, { status: 502 });
  }
}
