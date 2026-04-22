import { NextRequest, NextResponse } from 'next/server';
import { remove } from '@/lib/db';

type P = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: P) {
  const { id } = await params;
  if (!remove('surveys', id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ data: { id } });
}
