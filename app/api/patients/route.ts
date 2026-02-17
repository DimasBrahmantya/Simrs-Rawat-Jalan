// api/patients/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Patient from "@/app/models/Patient";

const poliPrefix: Record<string, string> = {
  "Poli Umum": "U",
  "Poli Gigi": "G",
  "Poli Anak": "A",
};

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();
  const today = new Date().toISOString().split("T")[0];

  // Ambil data pasien TERAKHIR berdasarkan KTP
  const existingPatient = await Patient.findOne({
    ktpNumber: body.ktpNumber,
  }).sort({ createdAt: -1 });

  // ❌ KTP ada tapi nama beda
  if (existingPatient && existingPatient.name !== body.name) {
    return NextResponse.json(
      { message: "Nomor KTP sudah terdaftar dengan nama berbeda" },
      { status: 409 },
    );
  }

  // Jika pasien sudah ada, gunakan data existing (tidak generate No RM baru)
  if (existingPatient) {
    // Update data jika perlu, tapi untuk sekarang, return existing
    return NextResponse.json(existingPatient, { status: 200 });
  }

  // ================= QUEUE =================
  const countToday = await Patient.countDocuments({
    registrationDate: today,
    poli: body.poli,
  });

  const queueNumber = countToday + 1;

  const poliPrefixMap: Record<string, string> = {
    "Poli Umum": "U",
    "Poli Gigi": "G",
    "Poli Anak": "A",
  };

  const prefix = poliPrefixMap[body.poli] ?? "X";
  const queueDisplay = `${prefix}-${queueNumber.toString().padStart(3, "0")}`;

  // ================= GENERATE NO RM =================
  const now = new Date();
  const yearLastDigit = now.getFullYear().toString().slice(-1); // Y
  const month = (now.getMonth() + 1).toString().padStart(2, "0"); // mm
  const day = now.getDate().toString().padStart(2, "0"); // dd
  const poliCode = prefix; // x
  const sequenceNumber = queueNumber; // N (nomor urut per hari per poli)

  const medicalRecordNumber = `${yearLastDigit}${month}${day}${poliCode}${sequenceNumber}`;

  const patient = await Patient.create({
    ...body,
    registrationDate: today,
    queueNumber,
    queueDisplay,
    status: "waiting",
    medicalRecordNumber, // Tambahkan No RM
  });

  return NextResponse.json(patient, { status: 201 });
}

export async function GET() {
  await connectDB();

  const patients = await Patient.find().sort({ createdAt: -1 });

  return NextResponse.json(patients);
}