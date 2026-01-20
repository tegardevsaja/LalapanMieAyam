import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";
import { JABATAN } from "@/lib/jabatan";

// Sesuaikan path agar folder data benar-benar ada
const filePath = path.join(process.cwd(), "src/data/users.json");

// Helper untuk membaca data dengan proteksi jika file belum ada
function readData() {
  try {
    if (!fs.existsSync(filePath)) {
      // Jika file belum ada, buat folder dan file awal
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify([], null, 2));
      return [];
    }
    const json = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(json || "[]");
  } catch (error) {
    console.error("Read Error:", error);
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export async function POST(req) {
  try {
    const body = await req.json();
    const users = readData();

    // Validasi Jabatan
    const jabatan = JABATAN.find(j => j.id === Number(body.jabatanId));
    if (!jabatan) {
      return NextResponse.json({ error: "JABATAN TIDAK VALID" }, { status: 400 });
    }

    // Mapping data sesuai field yang ada di Form
    const UserBaru = {
      id: Date.now(),
      name: body.name,
      nik: body.nik,
      jabatan: jabatan.nama,
      periode: body.periode, // Tambahkan periode
      gajiPokok: Number(body.gaji),
      jamLembur: Number(body.jamLembur), // Simpan jumlah jamnya
      nominalLembur: Number(body.nominalLembur), // Simpan hasil rupiah lembur
      totalPenghasilan: Number(body.totalPenghasilan),
      pinjamanKaryawan: Number(body.pinjamanKaryawan),
      totalPotongan: Number(body.totalPotongan),
      gajiBersih: Number(body.gajiBersih),
      createdAt: new Date().toISOString()
    };

    users.push(UserBaru);
    writeData(users);

    return NextResponse.json({ message: "Data berhasil disimpan", data: UserBaru });
  } catch (err) {
    return NextResponse.json({ error: "Gagal memproses data" }, { status: 500 });
  }
}

// Tambahkan fungsi GET agar data bisa ditampilkan di list nantinya
export async function GET(req) {
  const users = readData();
  
  // Parse query parameters untuk pagination
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page')) || 1;
  const limit = parseInt(searchParams.get('limit')) || 10;
  
  // Sort by createdAt descending (newest first)
  const sortedUsers = users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedUsers = sortedUsers.slice(startIndex, endIndex);
  
  return NextResponse.json({
    data: paginatedUsers,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(sortedUsers.length / limit),
      totalItems: sortedUsers.length,
      itemsPerPage: limit
    }
  });
}