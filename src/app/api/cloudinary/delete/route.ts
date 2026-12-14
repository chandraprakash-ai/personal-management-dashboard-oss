import { NextResponse } from 'next/server';
import { deleteFromCloudinary } from '@/lib/cloudinary/server';
import { checkRateLimit, createRateLimitExceededResponse, getClientIp } from '@/lib/ratelimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateLimit = checkRateLimit(`cloudinary_delete:${ip}`, { limit: 30, windowSeconds: 60 });
    
    if (!rateLimit.success) {
      return createRateLimitExceededResponse(rateLimit);
    }

    const { publicId, resourceType } = await request.json();

    if (!publicId) {
      return NextResponse.json({ error: 'publicId is required' }, { status: 400 });
    }

    const result = await deleteFromCloudinary(publicId, resourceType || 'raw');
    return NextResponse.json({ success: true, result }, { headers: rateLimit.headers });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete file from Cloudinary' }, { status: 500 });
  }
}
