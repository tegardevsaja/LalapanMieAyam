import { NextResponse } from 'next/server';

export async function GET() {
  console.log('=== ENVIRONMENT TEST ===');
  console.log('MAIL_USERNAME:', process.env.MAIL_USERNAME);
  console.log('MAIL_PASSWORD:', process.env.MAIL_PASSWORD ? '***EXISTS***' : 'MISSING');
  console.log('MAIL_HOST:', process.env.MAIL_HOST);
  console.log('MAIL_PORT:', process.env.MAIL_PORT);
  console.log('All MAIL env keys:', Object.keys(process.env).filter(key => key.includes('MAIL')));
  console.log('===================');

  return NextResponse.json({
    envVars: {
      MAIL_USERNAME: process.env.MAIL_USERNAME,
      MAIL_PASSWORD: process.env.MAIL_PASSWORD ? 'EXISTS' : 'MISSING',
      MAIL_HOST: process.env.MAIL_HOST,
      MAIL_PORT: process.env.MAIL_PORT,
      MAIL_FROM_ADDRESS: process.env.MAIL_FROM_ADDRESS,
    },
    allMailKeys: Object.keys(process.env).filter(key => key.includes('MAIL')),
    nodeEnv: process.env.NODE_ENV
  });
}
