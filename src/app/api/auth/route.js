import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";

const authFilePath = path.join(process.cwd(), "src/data/users-auth.json");

function getAuthData() {
  try {
    if (!fs.existsSync(authFilePath)) {
      const dir = path.dirname(authFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(authFilePath, JSON.stringify([], null, 2));
      return [];
    }
    const json = fs.readFileSync(authFilePath, "utf-8");
    return JSON.parse(json || "[]");
  } catch (error) {
    return [];
  }
}

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    const users = getAuthData();

    // Cari apakah user sudah ada
    const userExist = users.find((u) => u.email === email);

    if (userExist) {
      // Jika user ada, cek password
      if (userExist.password === password) {
        return NextResponse.json({ success: true, message: "Login Berhasil" });
      } else {
        return NextResponse.json({ error: "Sandi salah!" }, { status: 401 });
      }
    } else {
      // Jika user tidak ada, otomatis buat akun baru (Auto-Register)
      const newUser = {
        id: Date.now(),
        email,
        password,
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      fs.writeFileSync(authFilePath, JSON.stringify(users, null, 2));
      return NextResponse.json({ success: true, message: "Akun baru dibuat dan berhasil masuk" });
    }
  } catch (err) {
    return NextResponse.json({ error: "Gagal memproses autentikasi" }, { status: 500 });
  }
}