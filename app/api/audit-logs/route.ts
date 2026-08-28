import { NextResponse } from 'next/server';
import { getAuditLogsAction } from '@/app/actions/audit-logs';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limitParam = searchParams.get('limit');
  const limit = limitParam ? parseInt(limitParam, 10) : 200;

  const result = await getAuditLogsAction(limit);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json(result.data);
}
