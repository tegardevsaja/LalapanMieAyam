import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

// Inisialisasi Resend dengan API Key dari environment variable
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request) {
  try {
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

    // Cek apakah API key tersedia
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY tidak ditemukan di environment variables');
      return NextResponse.json(
        { error: 'Server configuration error: API Key tidak tersedia' },
        { status: 500 }
      );
    }

    // Email dari environment variable atau default
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@slipgaji.com';

    // Buat email content dengan PDF attachment
    const emailContent = {
      from: fromEmail,
      to: [to],
      subject: subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; color: white; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 28px;">Slip Gaji</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Sistem Pengelolaan Gaji Karyawan</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 20px;">
            <h2 style="color: #333; margin-top: 0;">Halo,</h2>
            <p style="color: #666; line-height: 1.6;">${body}</p>
          </div>
          
          ${pdfBase64 ? `
            <div style="background: #e3f2fd; padding: 20px; border-radius: 10px; border-left: 4px solid #2196f3;">
              <p style="margin: 0; color: #1976d2; font-weight: bold;">
                📎 PDF slip gaji terlampir dalam email ini
              </p>
            </div>
          ` : ''}
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              Email ini dikirim otomatis dari Sistem Slip Gaji<br>
              Jangan balas email ini. Untuk pertanyaan, hubungi HRD.
            </p>
          </div>
        </div>
      `,
      // Attachments hanya tersedia di plan berbayar Resend
      // Untuk plan gratis, kita gunakan link download
      ...(pdfBase64 && {
        attachments: [
          {
            filename: `Slip_Gaji_${new Date().toISOString().split('T')[0]}.pdf`,
            content: pdfBase64,
            encoding: 'base64'
          }
        ]
      })
    };

    console.log('Mengirim email via Resend:', { 
      from: fromEmail, 
      to, 
      subject, 
      hasAttachment: !!pdfBase64,
      apiKeyExists: !!process.env.RESEND_API_KEY
    });

    // Kirim email via Resend
    const { data, error } = await resend.emails.send(emailContent);

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json(
        { error: 'Gagal mengirim email: ' + error.message },
        { status: 500 }
      );
    }

    console.log('Email berhasil dikirim:', data);

    return NextResponse.json(
      { 
        success: true, 
        message: 'Email berhasil dikirim ke ' + to,
        data: data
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
