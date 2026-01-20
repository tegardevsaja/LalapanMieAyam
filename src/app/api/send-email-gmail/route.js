import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request) {
  try {
    // DEBUG: Log semua environment variables
    console.log('=== DEBUG ENVIRONMENT VARIABLES ===');
    console.log('All env keys:', Object.keys(process.env).filter(key => key.includes('MAIL')));
    console.log('MAIL_USERNAME:', process.env.MAIL_USERNAME);
    console.log('MAIL_PASSWORD:', process.env.MAIL_PASSWORD ? '***EXISTS***' : 'MISSING');
    console.log('MAIL_HOST:', process.env.MAIL_HOST);
    console.log('MAIL_PORT:', process.env.MAIL_PORT);
    console.log('MAIL_FROM_ADDRESS:', process.env.MAIL_FROM_ADDRESS);
    console.log('NODE_ENV:', process.env.NODE_ENV);
    console.log('=====================================');

    const { to, subject, body, pdfBase64 } = await request.json();

    // Validasi input
    if (!to || !subject || !body) {
      return NextResponse.json(
        { error: 'Email, subject, dan body harus diisi' },
        { status: 400 }
      );
    }

    // Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      return NextResponse.json(
        { error: 'Format email tidak valid' },
        { status: 400 }
      );
    }

    // Cek environment variables dengan fallback hardcoded untuk testing
    const username = process.env.MAIL_USERNAME || process.env.NEXT_PUBLIC_MAIL_USERNAME || 'tegardevsjastudio@gmail.com';
    const password = process.env.MAIL_PASSWORD || process.env.NEXT_PUBLIC_MAIL_PASSWORD || 'qefvhexydrtfdyns';
    const host = process.env.MAIL_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.MAIL_PORT) || 587;
    const fromAddress = process.env.MAIL_FROM_ADDRESS || process.env.NEXT_PUBLIC_MAIL_USERNAME || 'tegardevsjastudio@gmail.com';

    console.log('Using credentials:', { username, host, port, hasPassword: !!password });

    // Create transporter dengan Gmail
    const transporter = nodemailer.createTransport({
      host: host,
      port: port,
      secure: false, // true for 465, false for other ports
      auth: {
        user: username,
        pass: password,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    // Verify connection
    await transporter.verify();
    console.log('SMTP server connected successfully');

    // Create email content yang KEREN
    const emailContent = {
      from: fromAddress,
      to: [to],
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Slip Gaji</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5;">
          
          <div style="max-width: 600px; margin: 20px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
            
            <!-- Header Gradient KEREN -->
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
              <div style="background: rgba(255,255,255,0.2); border-radius: 50%; width: 80px; height: 80px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <svg width="40" height="40" fill="white" viewBox="0 0 24 24">
                  <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                  <path fill="white" d="M8,12H16V14H8V12M8,16H13V18H8V16Z"/>
                </svg>
              </div>
              <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700;">Slip Gaji</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Sistem Pengelolaan Gaji Karyawan</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px 30px;">
              <div style="background: #f8f9fa; padding: 30px; border-radius: 8px; border-left: 4px solid #667eea;">
                <h2 style="color: #333; margin-top: 0; font-size: 24px;">Halo 👋</h2>
                <p style="color: #666; line-height: 1.8; font-size: 16px; margin: 20px 0;">${body}</p>
              </div>
              
              ${pdfBase64 ? `
                <div style="background: #e8f5e8; padding: 25px; border-radius: 8px; margin: 30px 0; border: 1px solid #4caf50;">
                  <div style="display: flex; align-items: center; gap: 15px;">
                    <div style="background: #4caf50; color: white; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px;">📎</div>
                    <div>
                      <h3 style="color: #2e7d32; margin: 0; font-size: 18px;">PDF Slip Gaji Terlampir</h3>
                      <p style="color: #666; margin: 5px 0 0 0; font-size: 14px;">File PDF slip gaji telah disertakan dalam email ini</p>
                    </div>
                  </div>
                </div>
              ` : ''}
              
              <!-- Stats Cards -->
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 30px 0;">
                <div style="background: #fff3cd; padding: 20px; border-radius: 8px; text-align: center; border: 1px solid #ffc107;">
                  <div style="font-size: 28px; margin-bottom: 5px;">📅</div>
                  <div style="color: #856404; font-weight: bold;">${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
                <div style="background: #d1ecf1; padding: 20px; border-radius: 8px; text-align: center; border: 1px solid #17a2b8;">
                  <div style="font-size: 28px; margin-bottom: 5px;">⚡</div>
                  <div style="color: #0c5460; font-weight: bold;">Generated Automatically</div>
                </div>
              </div>
            </div>
            
            <!-- Footer -->
            <div style="background: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
              <div style="display: flex; justify-content: center; gap: 30px; margin-bottom: 20px;">
                <a href="#" style="color: #667eea; text-decoration: none;">📧 Contact HRD</a>
                <a href="#" style="color: #667eea; text-decoration: none;">🌐 Website</a>
                <a href="#" style="color: #667eea; text-decoration: none;">📱 Mobile App</a>
              </div>
              <p style="color: #999; font-size: 12px; margin: 0;">
                Email ini dikirim otomatis dari Sistem Slip Gaji<br>
                © 2024 Slip Gaji System. All rights reserved.<br>
                <small>Jangan balas email ini • Untuk bantuan, hubungi HRD</small>
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      // Attachments untuk PDF
      ...(pdfBase64 && {
        attachments: [
          {
            filename: `Slip_Gaji_${new Date().toISOString().split('T')[0]}.pdf`,
            content: Buffer.from(pdfBase64, 'base64'),
            contentType: 'application/pdf'
          }
        ]
      })
    };

    console.log('Sending email via Gmail:', {
      from: username,
      to: to,
      subject: subject,
      hasAttachment: !!pdfBase64,
      mailHost: host,
      mailPort: port,
      credentialsExist: !!(username && password)
    });

    // Kirim email
    const info = await transporter.sendMail(emailContent);
    
    console.log('Email sent successfully:', info.messageId);

    return NextResponse.json(
      { 
        success: true, 
        message: 'Email berhasil dikirim ke ' + to,
        data: {
          messageId: info.messageId,
          preview: nodemailer.getTestMessageUrl(info)
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Gagal mengirim email: ' + error.message },
      { status: 500 }
    );
  }
}
