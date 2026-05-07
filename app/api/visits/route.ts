// api/visits/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Visit from "@/app/models/Visit";
import Patient from "@/app/models/Patient";
import Poli from "@/app/models/Poli";
import { formatPhone } from "@/lib/utils/phone";

const poliPrefix: Record<string, string> = {
  "Poli Umum": "U",
  "Poli Gigi": "G",
  "Poli Anak": "A",
};

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();
  const today = new Date().toISOString().split("T")[0];

  // ================= PATIENT =================
  const patient = await Patient.findOne({ ktpNumber: body.ktpNumber });
  if (!patient) {
    return NextResponse.json(
      { message: "Pasien tidak ditemukan" },
      { status: 404 },
    );
  }

  // ================= CEK STATUS =================
  const activeCall = await Visit.findOne({
    patientId: patient._id,
    status: "called",
  });

  if (activeCall) {
    return NextResponse.json(
      {
        message:
          "Pasien sedang dipanggil, harap selesaikan panggilan sebelumnya sebelum mendaftar ulang.",
      },
      { status: 409 },
    );
  }

  // ================= POLI =================
  const poli = await Poli.findById(body.poliId);
  if (!poli) {
    return NextResponse.json(
      { message: "Poli tidak ditemukan" },
      { status: 404 },
    );
  }

  // ================= QUEUE =================
  const countToday = await Visit.countDocuments({
    registrationDate: today,
    poliId: body.poliId,
  });

  const queueNumber = countToday + 1;
  const prefix = poliPrefix[poli.name] ?? "X";
  const queueDisplay = `${prefix}-${queueNumber.toString().padStart(3, "0")}`;

  const visit = await Visit.create({
    patientId: patient._id,
    poliId: body.poliId,
    doctorId: body.doctorId,
    registrationDate: today,
    queueNumber,
    queueDisplay,
    status: "waiting",
  });

  // ================= POPULATE =================
  const populatedVisit = await Visit.findById(visit._id)
    .populate("patientId", "name")
    .populate("poliId", "name")
    .populate("doctorId", "name");

  // ================= 🔥 KIRIM WA DI SINI =================
  try {
    const phone = formatPhone(patient.phoneNumber);

    if (phone) {
      const message = `Halo ${patient.name},

Pendaftaran berhasil ✅

Poli: ${poli.name}
Dokter: ${populatedVisit.doctorId.name}
Nomor Antrian: ${queueDisplay}

Silakan datang sesuai jadwal.`;

      await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/send-wa`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: phone,
          message,
        }),
      });

      console.log("WA berhasil dikirim ke:", phone);
    } else {
      console.log("Nomor HP kosong, WA tidak dikirim");
    }
  } catch (err) {
    console.error("WA ERROR:", err);
  }

  // ================= RESPONSE =================
  return NextResponse.json(
    {
      _id: populatedVisit._id,
      name: populatedVisit.patientId.name,
      poli: populatedVisit.poliId.name,
      doctorName: populatedVisit.doctorId.name,
      registrationDate: populatedVisit.registrationDate,
      queueDisplay: populatedVisit.queueDisplay,
      status: populatedVisit.status,
    },
    { status: 201 },
  );
}

export async function GET() {
  await connectDB();

  const visits = await Visit.find()
    .populate("patientId", "name")
    .populate("poliId", "name")
    .populate("doctorId", "name")
    .sort({ createdAt: -1 });

  return NextResponse.json(visits);
}