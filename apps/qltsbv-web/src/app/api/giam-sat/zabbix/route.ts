import { NextResponse, type NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(
  /\/+$/,
  '',
);

/**
 * Route dự phòng chuyển tiếp thẳng sang Backend NestJS (/api/v1/giam-sat/zabbix/tong-quan)
 * để giữ tương thích liên kết cũ và đảm bảo duy nhất 1 nguồn dữ liệu + kiểm soát tạm dừng/DB.
 */
export async function GET(request: NextRequest) {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const lamMoi = request.nextUrl.searchParams.get('lamMoi');
  const query = lamMoi ? `?lamMoi=${encodeURIComponent(lamMoi)}` : '';

  try {
    const upstream = await fetch(`${API_BASE_URL}/giam-sat/zabbix/tong-quan${query}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
      cache: 'no-store',
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') ?? 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      {
        thanhCong: false,
        maLoi: 'MAT_KET_NOI_API',
        thongDiep: 'Không thể kết nối tới máy chủ API QLHT-IT.',
      },
      { status: 503 },
    );
  }
}
