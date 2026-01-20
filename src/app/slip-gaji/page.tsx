"use client";
import { JABATAN } from "@/lib/jabatan";
import { useState, useEffect, useCallback } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";

export default function SlipGajiPage() {
  // ... state lainnya tetap sama ...
  const [name, setName] = useState("");
  const [nik, setNik] = useState("");
  const [jabatanId, setJabatanId] = useState("");
  const [gaji, setGaji] = useState(""); 
  const [jamLembur, setJamLembur] = useState(""); 
  const [nominalLembur, setNominalLembur] = useState(0); 
  const [pinjamanKaryawan, setPinjamanKaryawan] = useState("");
  const [totalPenghasilan, setTotalPenghasilan] = useState(0);
  const [totalPotongan, setTotalPotongan] = useState(0);
  const [gajiBersih, setGajiBersih] = useState(0);
  const [periode, setPeriode] = useState("");

  // State Captcha Baru
  const [captchaQuest, setCaptchaQuest] = useState({ a: 0, b: 0, operator: "+" });
  const [captchaInput, setCaptchaInput] = useState("");

  const TARIF_LEMBUR_PER_JAM = 75000;

  // Fungsi Generate Captcha (Tambah, Kurang, Kali)
  const generateCaptcha = useCallback(() => {
    const operators = ["+", "-", "*"];
    const op = operators[Math.floor(Math.random() * operators.length)];
    let a = Math.floor(Math.random() * 10) + 1;
    let b = Math.floor(Math.random() * 10) + 1;

    // Pastikan hasil pengurangan tidak negatif agar user tidak bingung
    if (op === "-" && a < b) {
      [a, b] = [b, a]; 
    }

    setCaptchaQuest({ a, b, operator: op });
    setCaptchaInput("");
  }, []);

  useEffect(() => {
    generateCaptcha();
    // ... logika periode ...
  }, [generateCaptcha]);

  // Logika Perhitungan Gaji & Validasi Pinjaman
  useEffect(() => {
    const valGaji = Number(gaji) || 0;
    const jam = Number(jamLembur) || 0;
    const totalLembur = jam * TARIF_LEMBUR_PER_JAM;
    setNominalLembur(totalLembur);

    const penghasilanKotor = valGaji + totalLembur;
    setTotalPenghasilan(penghasilanKotor);

    const valPinjaman = Number(pinjamanKaryawan) || 0;

    if (valPinjaman > penghasilanKotor && penghasilanKotor > 0) {
      alert(`Pinjaman tidak boleh melebihi total penghasilan!`);
      setPinjamanKaryawan(""); 
    } else {
      setTotalPotongan(valPinjaman);
      setGajiBersih(penghasilanKotor - valPinjaman);
    }
  }, [gaji, jamLembur, pinjamanKaryawan]);

  const handleNumberOnly = (value, setter) => {
    const cleanValue = value.replace(/[^0-9-]/g, ""); // Izinkan tanda minus jika diperlukan
    setter(cleanValue);
  };

  // Validasi Submit
  const handleSubmit = async () => { // Tambahkan async di sini
    if (!name || !nik || !jabatanId) {
      alert("Harap lengkapi data karyawan!");
      return;
    }

    // Hitung jawaban yang benar berdasarkan operator
    let jawabanBenar;
    switch (captchaQuest.operator) {
      case "+": jawabanBenar = captchaQuest.a + captchaQuest.b; break;
      case "-": jawabanBenar = captchaQuest.a - captchaQuest.b; break;
      case "*": jawabanBenar = captchaQuest.a * captchaQuest.b; break;
      default: jawabanBenar = 0;
    }

    if (parseInt(captchaInput) !== jawabanBenar) {
      alert("Jawaban captcha salah!");
      generateCaptcha(); 
      return;
    }

    // --- BAGIAN YANG DIPERBAIKI: MEMANGGIL API ---
    const payload = {
      name,
      nik,
      jabatanId,
      gaji,
      jamLembur,
      nominalLembur,
      pinjamanKaryawan,
      totalPenghasilan,
      totalPotongan,
      gajiBersih,
      periode
    };

    try {
      const response = await fetch("/api/users", { // Pastikan path ini sesuai dengan folder api Anda
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        alert("Data Berhasil Disimpan ke JSON!");
        // Reset form setelah sukses (opsional)
        setName("");
        setNik("");
        setJabatanId("");
        setJamLembur("");
        setPinjamanKaryawan("");
        generateCaptcha();
      } else {
        alert("Gagal menyimpan: " + result.error);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      alert("Terjadi kesalahan koneksi ke server.");
    }
  };

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="min-h-screen bg-white flex items-center justify-center p-4 text-gray-800 font-sans text-sm">
        <div className="w-full max-w-4xl border p-8 shadow-sm">
          {/* Header & Identitas (Sama seperti sebelumnya) */}
          <div className="text-center mb-10">
            <h1 className="font-bold text-xl tracking-[0.2em]">SLIP GAJI KARYAWAN</h1>
            <p className="text-sm uppercase tracking-wider">PERIODE {periode}</p>
          </div>

          <div className="max-w-md mb-10 space-y-2">
          <div className="grid grid-cols-[100px_10px_1fr] items-center">
            <label className="font-semibold">NAMA</label>
            <span>:</span>
            <input className="border border-orange-400 px-2 py-1 outline-none" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid grid-cols-[100px_10px_1fr] items-center">
            <label className="font-semibold">NIK</label>
            <span>:</span>
            <input className="border border-orange-400 px-2 py-1 outline-none" value={nik} onChange={(e) => setNik(e.target.value)} />
          </div>
          <div className="grid grid-cols-[100px_10px_1fr] items-center">
            <label className="font-semibold">JABATAN</label>
            <span>:</span>
            <select className="border border-orange-400 px-2 py-1 outline-none bg-white" value={jabatanId} onChange={(e) => {
                const id = Number(e.target.value);
                setJabatanId(id);
                const selected = JABATAN.find((j) => j.id === id);
                setGaji(selected ? selected.gaji.toString() : "");
            }}>
              <option value="">Pilih Jabatan</option>
              {JABATAN.map((j) => <option key={j.id} value={j.id}>{j.nama}</option>)}
            </select>
          </div>
        </div>

        {/* Tabel Penghasilan & Potongan */}
        <div className="grid grid-cols-2 gap-x-12">
          <div>
            <div className="bg-[#c5e0b4] py-1 px-4 font-bold text-center mb-4 border border-gray-400 uppercase">Penghasilan</div>
            <div className="space-y-4">
              <div className="grid grid-cols-[130px_1fr] items-center">
                <span>Gaji Pokok</span>
                <input type="text" className="border border-orange-400 px-2 py-1 bg-gray-50 font-bold" value={Number(gaji).toLocaleString('id-ID')} readOnly />
              </div>
              <div className="grid grid-cols-[130px_1fr] items-center gap-2">
                <span>Lembur (Jam)</span>
                <div className="flex items-center gap-2">
                  <input type="text" className="border border-orange-400 px-2 py-1 w-20 text-center outline-none" placeholder="0" value={jamLembur} onChange={(e) => handleNumberOnly(e.target.value, setJamLembur)} />
                  <span className="text-[10px] text-gray-500 font-medium">@ 75k</span>
                </div>
              </div>
              <div className="grid grid-cols-[130px_1fr] items-center pt-8 font-bold">
                <span>Total Penghasilan</span>
                <input type="text" className="border border-orange-400 px-2 py-1 bg-gray-50" value={totalPenghasilan.toLocaleString('id-ID')} readOnly />
              </div>
            </div>
          </div>

          <div>
            <div className="bg-[#c5e0b4] py-1 px-4 font-bold text-center mb-4 border border-gray-400 uppercase">Potongan</div>
            <div className="space-y-4">
              <div className="grid grid-cols-[140px_1fr] items-center">
                <span>Pinjaman Karyawan</span>
                <input type="text" className="border border-orange-400 px-2 py-1 outline-none" value={pinjamanKaryawan} onChange={(e) => handleNumberOnly(e.target.value, setPinjamanKaryawan)} />
              </div>
              <div className="pt-[90px] grid grid-cols-[140px_1fr] items-center font-bold">
                <span>Total Potongan</span>
                <input type="text" className="border border-orange-400 px-2 py-1 bg-gray-50" value={totalPotongan.toLocaleString('id-ID')} readOnly />
              </div>
            </div>
          </div>
        </div>

        {/* Gaji Bersih */}
        <div className="mt-12 bg-[#c5e0b4] border border-gray-400 p-2 flex items-center">
          <span className="px-4 font-bold w-1/2 text-lg uppercase">Gaji Bersih</span>
          <div className="w-1/2 flex justify-center">
            <input type="text" className="border border-orange-400 px-4 py-2 w-3/4 bg-white text-center font-black text-xl text-blue-800" value={gajiBersih.toLocaleString('id-ID')} readOnly />
          </div>
        </div>

        {/* Captcha & Submit */}
        <div className="mt-10 flex justify-between items-end">
          <div className="space-y-2">
            <div className="flex items-center gap-2 bg-gray-200 p-1 border border-gray-300">
               <span className="px-2 py-1 font-mono text-xs font-bold">
                 Captcha : {captchaQuest.a} {captchaQuest.operator === "*" ? "x" : captchaQuest.operator} {captchaQuest.b}
               </span>
               <button type="button" onClick={generateCaptcha} className="hover:rotate-180 transition-transform duration-300 px-1">🔄</button>
            </div>
            <input 
              className="border border-orange-400 px-2 py-1 w-64 outline-none text-sm" 
              placeholder="Input hasil perhitungan" 
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
            />
          </div>
          <button onClick={handleSubmit} className="w-64 bg-[#4472c4] text-white py-3 font-bold uppercase shadow hover:brightness-110 active:scale-95 transition-all">
            Submit
          </button>
        </div>
      </div>
      </div>
    </ProtectedRoute>
  );
}