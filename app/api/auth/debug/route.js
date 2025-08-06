import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const debug = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      
      // Check environment variables (without exposing secrets)
      envCheck: {
        GOOGLE_CLIENT_ID: !!process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID.length > 0,
        GOOGLE_CLIENT_SECRET: !!process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CLIENT_SECRET.length > 0,
        NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_SECRET.length > 0,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'Not set',
        
        // Show partial values for debugging (first 10 and last 4 characters)
        GOOGLE_CLIENT_ID_PARTIAL: process.env.GOOGLE_CLIENT_ID ? 
          `${process.env.GOOGLE_CLIENT_ID.slice(0, 10)}...${process.env.GOOGLE_CLIENT_ID.slice(-4)}` : 
          'Not set',
      },
      
      // NextAuth URLs
      nextAuthUrls: {
        signIn: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/signin`,
        callback: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/callback/google`,
        session: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/session`,
      },
      
      // Configuration status
      status: {
        ready: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.NEXTAUTH_SECRET),
        missing: []
      }
    };
    
    // Check for missing required environment variables
    if (!process.env.GOOGLE_CLIENT_ID) debug.status.missing.push('GOOGLE_CLIENT_ID');
    if (!process.env.GOOGLE_CLIENT_SECRET) debug.status.missing.push('GOOGLE_CLIENT_SECRET');
    if (!process.env.NEXTAUTH_SECRET) debug.status.missing.push('NEXTAUTH_SECRET');
    
    return NextResponse.json({
      success: true,
      debug,
      message: debug.status.ready ? 
        'NextAuth configuration appears to be ready' : 
        `Missing required environment variables: ${debug.status.missing.join(', ')}`
    });
    
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}