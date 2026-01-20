import { NextRequest, NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { phoneNumber, message, pdfBase64, employeeData } = await request.json();

    // Validasi input
    if (!phoneNumber || !message) {
      return NextResponse.json(
        { error: 'Nomor WhatsApp dan message harus diisi' },
        { status: 400 }
      );
    }

    // Format nomor WhatsApp untuk Indonesia
    const formattedPhone = phoneNumber.replace(/[^0-9]/g, '');
    const whatsappNumber = formattedPhone.startsWith('0') ? '62' + formattedPhone.substring(1) : formattedPhone;

    // Buat WhatsApp URL dengan info karyawan lengkap
    let whatsappMessage = message;
    
    // Tambahkan info karyawan detail jika ada data
    if (employeeData && employeeData.length > 0) {
      whatsappMessage += '\n\n📋 *INFO KARYAWAN:*\n';
      employeeData.forEach((employee, index) => {
        whatsappMessage += `\n👤 *Nama:* ${employee.name || '-'}\n`;
        whatsappMessage += `🆔 *NIK:* ${employee.nik || '-'}\n`;
        whatsappMessage += `💼 *Jabatan:* ${employee.jabatan || '-'}\n`;
        whatsappMessage += `💰 *Gaji:* ${formatIDR(employee.gajiBersih)}\n`;
        whatsappMessage += `📅 *Periode:* ${employee.periode || '-'}\n`;
        
        if (index < employeeData.length - 1) {
          whatsappMessage += '---\n';
        }
      });
      whatsappMessage += '\n📄 *PDF Slip Gaji terlampir*';
    }
    
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

    console.log('WhatsApp URL generated:', {
      phoneNumber: whatsappNumber,
      messageLength: whatsappMessage.length,
      hasEmployeeData: !!employeeData,
      employeeCount: employeeData ? employeeData.length : 0,
      url: whatsappUrl
    });

    return NextResponse.json({
      success: true,
      data: {
        whatsappUrl: whatsappUrl,
        phoneNumber: phoneNumber,
        formattedNumber: whatsappNumber
      }
    });

  } catch (error) {
    console.error('WhatsApp API Error:', error);
    return NextResponse.json(
      { error: 'Gagal membuat WhatsApp URL' },
      { status: 500 }
    );
  }
}

// Helper function untuk format currency
function formatIDR(val) {
  if (!val) return 'Rp 0';
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(val) || 0);
}
