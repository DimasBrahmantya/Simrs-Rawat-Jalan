import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Patient from "@/app/models/Patient";

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q"); // Query pencarian

  if (!query) {
    return NextResponse.json({ message: "Query required" }, { status: 400 });
  }

  // Cari berdasarkan NIK, Nama, atau No RM (case-insensitive)
  const patient = await Patient.findOne({
    $or: [
      { ktpNumber: query },
      { name: { $regex: query, $options: "i" } },
      { medicalRecordNumber: query },
    ],
  }).sort({ createdAt: -1 });

  if (!patient) {
    return NextResponse.json(null);
  }

  return NextResponse.json({
    _id: patient._id,
    name: patient.name,
    ktpNumber: patient.ktpNumber,
    birthDate: patient.birthDate,
    address: patient.address,
    medicalRecordNumber: patient.medicalRecordNumber,
    phoneNumber: patient.phoneNumber,
  });
}