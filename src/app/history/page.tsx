"use client";
import { useState, useEffect } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";

// Simple SVG Icons
const FileTextIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const PrinterIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.149-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.219-.346.247-.521.05-.174-.099-.67-.247-1.277-.786-.472-.447-.79-1-.883-1.172-.099-.174-.025-.268.075-.416.083-.099.67-.743.67-.743s.223-.297.247-.471c.025-.174-.025-.371-.075-.521-.05-.149-.446-1.075-.611-1.473-.165-.397-.322-.347-.446-.347-.124 0-.247-.025-.371-.025-.124 0-.322.05-.49.247-.167.198-.67.644-.67 1.573 0 .929.677 1.823.771 1.947.099.124 1.322 2.022 3.204 2.837.447.198.795.322 1.074.416.447.149.856.124 1.179.074.36-.05 1.104-.447 1.259-.879.165-.432.165-.795.124-.879-.041-.099-.149-.149-.347-.297z"/>
    <path d="M20.52 3.449C18.38 1.299 15.54.021 12.48.021 6.2.021.979 5.241.979 11.521c0 2.04.749 3.909 1.997 5.358L1.979 21l4.171-1.122c1.397.765 2.987 1.179 4.607 1.179h.004c6.28 0 11.5-5.22 11.5-11.5 0-3.06-1.299-5.86-3.541-8.009zM12.48 19.578h-.003c-1.464 0-2.896-.395-4.144-1.141l-.297-.179-3.074.805.819-2.996-.194-.314c-.817-1.309-1.249-2.819-1.249-4.386 0-4.514 3.674-8.188 8.188-8.188 2.184 0 4.237.851 5.784 2.398 1.547 1.547 2.398 3.6 2.398 5.784 0 4.514-3.674 8.188-8.188 8.188z"/>
  </svg>
);

const EmailIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printData, setPrintData] = useState<any[]>([]);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("08123456789"); // Default nomor HP
  const [printMethod, setPrintMethod] = useState<"download" | "whatsapp" | "email">("download");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  });

  const safeNum = (val: any) => {
    const num = Number(val);
    return isNaN(num) ? 0 : num;
  };

  const formatIDR = (val: any) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(safeNum(val));
  };

  const fetchHistory = async (page = 1) => {
    try {
      const response = await fetch(`/api/users?page=${page}&limit=10`);
      const data = await response.json();
      setHistory(data.data || []);
      setPagination(data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const generatePDF = async (): Promise<string | null> => {
    const dataToProcess = history.filter((item) => selectedIds.includes(item.id));
    if (dataToProcess.length === 0) {
      alert("Pilih data terlebih dahulu!");
      return null;
    }

    setPrintData(dataToProcess);
    setIsPrinting(true);

    await new Promise((r) => setTimeout(r, 1000));

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const elements = document.querySelectorAll(".slip-pdf-container");

      if (elements.length === 0) {
        throw new Error("Elemen slip tidak ditemukan");
      }

      for (let i = 0; i < elements.length; i++) {
        const element = elements[i] as HTMLElement;
        
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: "#ffffff",
          windowWidth: 794,
          windowHeight: 1123,
          onclone: (clonedDoc) => {
            const clonedElement = clonedDoc.querySelector('.slip-pdf-container');
            if (clonedElement) {
              const allElements = clonedElement.querySelectorAll('*');
              allElements.forEach((el: any) => {
                const computed = window.getComputedStyle(el);
                if (computed.color) {
                  el.style.color = computed.color;
                }
                if (computed.backgroundColor) {
                  el.style.backgroundColor = computed.backgroundColor;
                }
              });
            }
          }
        });

        const imgData = canvas.toDataURL("image/png", 1.0);
        
        if (i > 0) {
          pdf.addPage();
        }
        
        pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
      }

      // Return PDF as base64 string
      return pdf.output('datauristring').split(',')[1];
      
    } catch (error) {
      console.error("Error saat membuat PDF:", error);
      alert("Gagal membuat PDF. Silakan coba lagi.");
      return null;
    }
  };

  const handleDownload = async () => {
    const pdfBase64 = await generatePDF();
    if (pdfBase64) {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${pdfBase64}`;
      link.download = `Slip_Gaji_${new Date().toISOString().split('T')[0]}.pdf`;
      link.click();
      alert("PDF berhasil diunduh!");
    }
    setIsPrinting(false);
    setPrintData([]);
  };

  const handleWhatsAppShare = async () => {
    if (!phoneNumber) {
      alert(" Masukkan nomor WhatsApp terlebih dahulu!");
      return;
    }

    const pdfBase64 = await generatePDF();
    if (pdfBase64) {
      try {
        // Tampilkan loading
        setIsPrinting(true);
        
        // Generate WhatsApp URL via API
        const response = await fetch('/api/send-whatsapp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phoneNumber: phoneNumber,
            message: `Halo, berikut slip gaji Anda (${selectedIds.length} slip).`,
            pdfBase64: pdfBase64,
            employeeData: history.filter(item => selectedIds.includes(item.id)).map(item => ({
              name: item.name,
              nik: item.nik,
              jabatan: item.jabatan,
              gajiBersih: item.gajiBersih,
              periode: item.periode
            }))
          })
        });

        if (response.ok) {
          const data = await response.json();
          // Alert sukses dengan informasi lengkap
          alert(`✅ **WHATSAPP LANGSUNG TERBUKA!**\n\n📱 Nomor: ${phoneNumber}\n📊 Jumlah Slip: ${selectedIds.length}\n📅 Tanggal: ${new Date().toLocaleDateString('id-ID')}\n📎 PDF: Terlampir\n\nWhatsApp akan terbuka otomatis.`);
          
          // Langsung redirect ke WhatsApp tanpa popup
          const whatsappUrl = data.data.whatsappUrl;
          window.location.href = whatsappUrl;
          
          // Reset form
          setPhoneNumber("");
          setShowPrintModal(false);
        } else {
          throw new Error('Gagal membuat WhatsApp URL');
        }
      } catch (error) {
        console.error('Error:', error);
        // Alert error yang jelas
        alert(`❌ **GAGAL MEMBUKA WHATSAPP**\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}\n\nSolusi:\n1. Pastikan nomor WhatsApp valid\n2. Cek koneksi internet\n3. Coba lagi dalam beberapa saat`);
      } finally {
        setIsPrinting(false);
        setPrintData([]);
      }
    }
  };

  const handleEmailShare = async () => {
    if (!email) {
      alert(" Masukkan email terlebih dahulu!");
      return;
    }

    const pdfBase64 = await generatePDF();
    if (pdfBase64) {
      try {
        // Tampilkan loading
        setIsPrinting(true);
        
        // Kirim email via Gmail API
        const response = await fetch('/api/send-email-gmail', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: email,
            subject: `Slip Gaji - ${new Date().toLocaleDateString('id-ID')}`,
            body: `Berikut slip gaji karyawan yang telah diproses:\n\nTotal: ${selectedIds.length} slip gaji\nTanggal: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\n\nSilakan cek lampiran PDF untuk detail lengkap.`,
            pdfBase64: pdfBase64
          })
        });

        if (response.ok) {
          const data = await response.json();
          // Alert sukses yang informatif
          alert(`✅ **EMAIL BERHASIL TERKIRM!**\n\n📧 Kepada: ${email}\n📊 Jumlah Slip: ${selectedIds.length}\n📅 Tanggal: ${new Date().toLocaleDateString('id-ID')}\n📎 PDF Terlampir: Ya\n\nSilakan cek inbox email Anda (termasuk folder spam/promotions).`);
          console.log('Email sent successfully:', data.data);
          
          // Reset form
          setEmail("");
          setShowPrintModal(false);
        } else {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Gagal mengirim email');
        }
      } catch (error) {
        console.error('Error:', error);
        // Alert error yang jelas
        alert(`❌ **GAGAL MENGIRIM EMAIL**\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}\n\nSolusi:\n1. Pastikan koneksi internet stabil\n2. Cek konfigurasi Gmail di .env.local\n3. Coba lagi dalam beberapa saat`);
      } finally {
        setIsPrinting(false);
        setPrintData([]);
      }
    }
  };

  const handlePrint = async () => {
    if (selectedIds.length === 0) {
      alert("Pilih data terlebih dahulu!");
      return;
    }
    setShowPrintModal(true);
  };

  const handlePrintSubmit = () => {
    setShowPrintModal(false);
    
    switch (printMethod) {
      case "download":
        handleDownload();
        break;
      case "whatsapp":
        handleWhatsAppShare();
        break;
      case "email":
        handleEmailShare();
        break;
    }
  };

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <FileTextIcon />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Slip Gaji</h1>
              <p className="text-sm text-gray-500 mt-0.5">Kelola dan cetak slip gaji karyawan</p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded border border-gray-100 overflow-hidden">
          {/* Action Bar */}
          <div className="px-6 py-4 bg-gray-500 flex justify-between items-center">
            <div className="flex items-center gap-2 text-white">
              <CheckIcon />
              <span className="font-semibold">
                {selectedIds.length} dari {pagination.totalItems} terpilih
              </span>
            </div>
            <button 
              onClick={() => handlePrint()}
              disabled={isPrinting || selectedIds.length === 0}
              className="flex items-center gap-2 bg-white text-indigo-600 px-5 py-2.5 rounded font-semibold hover:bg-indigo-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-all cursor-pointer hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isPrinting ? (
                <>
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <DownloadIcon />
                  Cetak PDF ({selectedIds.length})
                </>
              )}
            </button>
          </div>

          {/* Table Section */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left w-12">
                    <input 
                      type="checkbox" 
                      onChange={(e) => setSelectedIds(e.target.checked ? history.map(h => h.id) : [])}
                      checked={selectedIds.length === history.length && history.length > 0}
                      className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Karyawan
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Jabatan
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Gaji Bersih
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="p-4 bg-gray-100 rounded-full">
                          <FileTextIcon />
                        </div>
                        <p className="text-gray-500 font-medium">Belum ada data slip gaji</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  history.map((item) => (
                    <tr key={item.id} className="hover:bg-indigo-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <input 
                          type="checkbox" 
                          checked={selectedIds.includes(item.id)}
                          onChange={() => setSelectedIds(prev => 
                            prev.includes(item.id) 
                              ? prev.filter(id => id !== item.id) 
                              : [...prev, item.id]
                          )}
                          className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {item.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.nik}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {item.jabatan || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-lg text-indigo-600">
                          {formatIDR(item.gajiBersih)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => {
                            setSelectedIds([item.id]);
                            handlePrint();
                          }} 
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                          disabled={isPrinting}
                        >
                          <PrinterIcon />
                          Cetak
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Menampilkan {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} hingga {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} dari {pagination.totalItems} data
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchHistory(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => fetchHistory(page)}
                        className={`px-3 py-2 text-sm font-medium rounded-md ${
                          page === pagination.currentPage
                            ? 'bg-indigo-600 text-white'
                            : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => fetchHistory(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PDF RENDER AREA - Hidden */}
      {isPrinting && (
        <div 
          className="fixed pointer-events-none" 
          style={{ 
            top: '-9999px',
            left: '-9999px',
            position: 'absolute'
          }}
        >
          {printData.map((data, idx) => (
            <div 
              key={idx} 
              className="slip-pdf-container bg-white"
              style={{
                width: '210mm',
                height: '297mm',
                padding: '12mm',
                boxSizing: 'border-box'
              }}
            >
              <div className="h-full flex flex-col" style={{ padding: '8mm', border: '3px solid #1e40af' }}>
                
                {/* Header */}
                <div className="text-center pb-6 mb-6" style={{ borderBottom: '3px solid #1e40af' }}>
                  <div className="inline-block px-6 py-2 mb-3" style={{ backgroundColor: '#1e40af', color: '#ffffff', borderRadius: '8px' }}>
                    <h1 className="text-2xl font-black uppercase tracking-wide">
                      SLIP GAJI KARYAWAN
                    </h1>
                  </div>
                  <p className="text-sm font-semibold mt-2" style={{ color: '#64748b' }}>
                    Periode: {data.periode || new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" })}
                  </p>
                </div>

                {/* Info Karyawan */}
                <div className="mb-6 p-4" style={{ backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                    <div className="flex">
                      <span className="font-bold min-w-24" style={{ color: '#475569' }}>Nama:</span>
                      <span className="font-semibold" style={{ color: '#0f172a' }}>{data.name}</span>
                    </div>
                    <div className="flex">
                      <span className="font-bold min-w-24" style={{ color: '#475569' }}>NIK:</span>
                      <span className="font-semibold" style={{ color: '#0f172a' }}>{data.nik}</span>
                    </div>
                    <div className="flex">
                      <span className="font-bold min-w-24" style={{ color: '#475569' }}>Jabatan:</span>
                      <span className="font-semibold" style={{ color: '#0f172a' }}>{data.jabatan || "-"}</span>
                    </div>
                    <div className="flex">
                      <span className="font-bold min-w-24" style={{ color: '#475569' }}>Tanggal:</span>
                      <span className="font-semibold" style={{ color: '#0f172a' }}>
                        {new Date(data.createdAt || Date.now()).toLocaleDateString("id-ID")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tabel Penghasilan & Potongan */}
                <div className="flex-grow mb-6" style={{ border: '2px solid #1e40af', borderRadius: '8px', overflow: 'hidden' }}>
                  <div className="grid grid-cols-2 font-bold text-center p-3 text-sm" style={{ backgroundColor: '#dbeafe', borderBottom: '2px solid #1e40af', color: '#1e40af' }}>
                    <div style={{ borderRight: '2px solid #1e40af' }}>PENGHASILAN</div>
                    <div>POTONGAN</div>
                  </div>
                  
                  <div className="grid grid-cols-2" style={{ minHeight: '150px' }}>
                    {/* Kolom Penghasilan */}
                    <div className="p-4 flex flex-col justify-between" style={{ borderRight: '2px solid #1e40af', backgroundColor: '#ffffff' }}>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center">
                          <span style={{ color: '#64748b' }}>Gaji Pokok</span>
                          <span className="font-bold" style={{ color: '#0f172a' }}>
                            {formatIDR(data.gajiPokok || data.gaji || 0)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span style={{ color: '#64748b' }}>Lembur ({safeNum(data.jamLembur)} jam)</span>
                          <span className="font-bold" style={{ color: '#0f172a' }}>
                            {formatIDR(data.nominalLembur || 0)}
                          </span>
                        </div>
                      </div>
                      <div className="pt-3 mt-3" style={{ borderTop: '2px dashed #cbd5e1' }}>
                        <div className="flex justify-between font-bold text-sm">
                          <span style={{ color: '#475569' }}>Subtotal</span>
                          <span style={{ color: '#059669' }}>
                            {formatIDR(safeNum(data.gajiPokok || data.gaji) + safeNum(data.nominalLembur))}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Kolom Potongan */}
                    <div className="p-4 flex flex-col justify-between" style={{ backgroundColor: '#ffffff' }}>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center">
                          <span style={{ color: '#64748b' }}>Pinjaman</span>
                          <span className="font-bold" style={{ color: '#dc2626' }}>
                            -{formatIDR(data.pinjamanKaryawan || 0)}
                          </span>
                        </div>
                      </div>
                      <div className="pt-3 mt-3" style={{ borderTop: '2px dashed #cbd5e1' }}>
                        <div className="flex justify-between font-bold text-sm">
                          <span style={{ color: '#475569' }}>Subtotal</span>
                          <span style={{ color: '#dc2626' }}>
                            -{formatIDR(data.pinjamanKaryawan || 0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Total Gaji Bersih */}
                <div className="p-5 flex justify-between items-center mb-6" style={{ backgroundColor: '#1e40af', borderRadius: '8px' }}>
                  <span className="text-base font-bold" style={{ color: '#ffffff' }}>
                    TOTAL GAJI BERSIH (NETTO)
                  </span>
                  <span className="text-3xl font-black" style={{ color: '#fbbf24' }}>
                    {formatIDR(data.gajiBersih || 0)}
                  </span>
                </div>

                {/* Tanda Tangan */}
                <div className="mt-auto pt-6 grid grid-cols-2 gap-8 text-center text-sm">
                  <div>
                    <p style={{ color: '#475569' }} className="mb-16 font-medium">Penerima,</p>
                    <div>
                      <p className="font-bold inline-block px-8 pt-2" style={{ borderTop: '2px solid #1e40af', color: '#0f172a' }}>
                        {data.name}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p style={{ color: '#475569' }} className="mb-16 font-medium">Bagian Keuangan,</p>
                    <div>
                      <p className="font-bold inline-block px-8 pt-2" style={{ borderTop: '2px solid #1e40af', color: '#0f172a' }}>
                        Finance Dept.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Print Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded shadow-2xl max-w-md w-full p-6 transform transition-all">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <DownloadIcon />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Pilih Metode Cetak</h2>
                <p className="text-sm text-gray-500 mt-0.5">Pilih cara Anda ingin berbagi slip gaji</p>
              </div>
            </div>

            {/* Metode Options */}
            <div className="space-y-3 mb-6">
              <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all">
                <input
                  type="radio"
                  name="printMethod"
                  value="download"
                  checked={printMethod === "download"}
                  onChange={(e) => setPrintMethod(e.target.value as "download" | "whatsapp" | "email")}
                  className="w-4 h-4 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex items-center gap-3 flex-1">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <DownloadIcon />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Download Local</div>
                    <div className="text-sm text-gray-500">Simpan PDF ke perangkat</div>
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all">
                <input
                  type="radio"
                  name="printMethod"
                  value="whatsapp"
                  checked={printMethod === "whatsapp"}
                  onChange={(e) => setPrintMethod(e.target.value as "download" | "whatsapp" | "email")}
                  className="w-4 h-4 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex items-center gap-3 flex-1">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <WhatsAppIcon />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">WhatsApp</div>
                    <div className="text-sm text-gray-500">Kirim via WhatsApp</div>
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all">
                <input
                  type="radio"
                  name="printMethod"
                  value="email"
                  checked={printMethod === "email"}
                  onChange={(e) => setPrintMethod(e.target.value as "download" | "whatsapp" | "email")}
                  className="w-4 h-4 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex items-center gap-3 flex-1">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <EmailIcon />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Email</div>
                    <div className="text-sm text-gray-500">Kirim via Email</div>
                  </div>
                </div>
              </label>
            </div>

            {/* Input Fields */}
            {printMethod === "whatsapp" && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Contoh: 08123456789"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            )}

            {printMethod === "email" && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Tujuan
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Contoh: email@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowPrintModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold transition-all"
              >
                Batal
              </button>
              <button
                onClick={handlePrintSubmit}
                disabled={isPrinting || (printMethod === "whatsapp" && !phoneNumber) || (printMethod === "email" && !email)}
                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-semibold transition-all flex items-center justify-center gap-2"
              >
                {isPrinting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <DownloadIcon />
                    Proses
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </ProtectedRoute>
  );
}