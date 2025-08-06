import { NextResponse } from 'next/server';

// POST /api/newsletter - Subscribe to newsletter
export async function POST(request) {
  try {
    const { email } = await request.json();
    
    if (!email) {
      return NextResponse.json({
        success: false,
        message: 'Email is required'
      }, { status: 400 });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({
        success: false,
        message: 'Please enter a valid email address'
      }, { status: 400 });
    }

    // Here you would typically save to database
    // For now, we'll just log it and return success
    console.log('📧 Newsletter signup:', email);
    
    // In a real application, you would:
    // 1. Save to your newsletter database
    // 2. Send welcome email
    // 3. Integrate with email service provider (Mailchimp, ConvertKit, etc.)
    
    return NextResponse.json({
      success: true,
      message: 'Successfully subscribed to newsletter!'
    });

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to subscribe. Please try again.'
    }, { status: 500 });
  }
}