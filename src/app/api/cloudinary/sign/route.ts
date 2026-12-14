import { v2 as cloudinary } from 'cloudinary';
import { NextResponse } from 'next/server';
import { checkRateLimit, createRateLimitExceededResponse, getClientIp } from '@/lib/ratelimit';

export async function POST(request: Request) {
  try {
    // Rate limit: 20 signature requests per minute per IP
    const ip = getClientIp(request);
    const rateLimit = checkRateLimit(`cloudinary_sign:${ip}`, { limit: 20, windowSeconds: 60 });
    
    if (!rateLimit.success) {
      return createRateLimitExceededResponse(rateLimit);
    }

    const body = await request.json();
    const { paramsToSign } = body;

    if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || !process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        throw new Error('Cloudinary environment variables are missing');
    }

    // Cloudinary config
    cloudinary.config({
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    const timestamp = Math.round((new Date()).getTime() / 1000).toString();
    const paramsWithTimestamp = { ...paramsToSign, timestamp };

    const signature = cloudinary.utils.api_sign_request(
      paramsWithTimestamp,
      process.env.CLOUDINARY_API_SECRET
    );

    return NextResponse.json(
      { 
        signature, 
        timestamp, 
        apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY 
      },
      {
        headers: rateLimit.headers,
      }
    );
  } catch (error: any) {
    console.error('Error generating signature:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
