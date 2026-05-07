import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { phoneNumber, message } = body;

    if (!process.env.FONNTE_TOKEN) {
      return NextResponse.json(
        { message: "Token tidak ditemukan" },
        { status: 500 }
      );
    }

    if (!phoneNumber || !message) {
      return NextResponse.json(
        { message: "Data tidak lengkap" },
        { status: 400 }
      );
    }

    const formData = new URLSearchParams();
    formData.append("target", phoneNumber);
    formData.append("message", message);

    const res = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: process.env.FONNTE_TOKEN!,
      },
      body: formData,
    });

    let result;
    try {
      result = await res.json();
    } catch {
      result = await res.text();
    }

    console.log("FONNTE RESULT:", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("SEND WA ERROR:", error);
    return NextResponse.json(
      { message: "Gagal kirim WA" },
      { status: 500 }
    );
  }
}