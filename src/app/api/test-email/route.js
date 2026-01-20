import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    console.log('=== TEST EMAIL API ===');
    
    const body = await request.json();
    console.log('Request body:', body);
    
    // Test basic response
    return NextResponse.json({
      success: true,
      message: 'Test API working',
      received: body
    });
    
  } catch (error) {
    console.error('Test API error:', error);
    return NextResponse.json({
      error: 'Test API failed',
      message: error.message
    }, { status: 500 });
  }
}
