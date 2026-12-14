import { v2 as cloudinary } from 'cloudinary';
import { NextResponse } from 'next/server';
import { checkRateLimit, createRateLimitExceededResponse, getClientIp } from '@/lib/ratelimit';

export async function GET(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateLimit = checkRateLimit(`cloudinary_url:${ip}`, { limit: 60, windowSeconds: 60 });

    if (!rateLimit.success) {
      return createRateLimitExceededResponse(rateLimit);
    }

    const { searchParams } = new URL(request.url);
    const publicId = searchParams.get('public_id');
    const resourceType = searchParams.get('resource_type') || 'raw';

    if (!publicId) {
      return NextResponse.json({ error: 'Missing public_id parameter' }, { status: 400 });
    }

    if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || !process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return NextResponse.json({ error: 'Cloudinary environment variables are missing on the server' }, { status: 500 });
    }

    // Cloudinary config
    cloudinary.config({
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    // Generate secure, signed URL expiring in 1 hour (3600 seconds)
    const expiration = Math.floor(Date.now() / 1000) + 3600;
    const signedUrl = cloudinary.url(publicId, {
      resource_type: resourceType,
      type: 'authenticated',
      sign_url: true,
      expires_at: expiration
    });

    return NextResponse.json({ url: signedUrl });
  } catch (error: any) {
    console.error('Error generating signed URL:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
