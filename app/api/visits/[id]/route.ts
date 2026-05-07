import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Visit from "@/app/models/Visit";
import { formatPhone } from "@/lib/utils/phone";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await connectDB();

  const { action } = await req.json();

  let update: any = {};

  if (action === "call") {
    update.status = "called";
  } else if (action === "complete") {
    update.status = "completed";
  } else {
    return NextResponse.json({ message: "Action invalid" }, { status: 400 });
  }

  // 🔥 ambil visit SETELAH update
  const visit = await Visit.findByIdAndUpdate(id, update, { new: true })
    .populate("patientId", "name phoneNumber")
    .populate("poliId", "name")
    .populate("doctorId", "name");

  if (!visit) {
    return NextResponse.json({ message: "Visit not found" }, { status: 404 });
  }

  // ================= 🔥 KIRIM WA =================
  try {
    const patient = visit.patientId as any;
    const phone = formatPhone(patient.phoneNumber);

    if (phone) {
      let message = "";

      // ================= CALL =================
      if (action === "call") {
        message = `Halo ${patient.name},

Nomor antrian Anda sedang dipanggil 🔊

🎟 ${visit.queueDisplay}
📍 Poli: ${visit.poliId.name}

Silakan segera menuju ruang pemeriksaan.`;
      }

      // ================= COMPLETE =================
      if (action === "complete") {
        message = `Halo ${patient.name},

Pelayanan Anda telah selesai ✅

🎟 Nomor Antrian: ${visit.queueDisplay}
📍 Poli: ${visit.poliId.name}

Terima kasih 🙏`;
      }

      if (message) {
        const formData = new URLSearchParams();
        formData.append("target", phone);
        formData.append("message", message);

        await fetch("https://api.fonnte.com/send", {
          method: "POST",
          headers: {
            Authorization: process.env.FONNTE_TOKEN!,
          },
          body: formData,
        });

        console.log(`WA ${action.toUpperCase()} terkirim:`, phone);
      }
    }
  } catch (err) {
    console.error("WA ERROR:", err);
  }

  return NextResponse.json(visit);
}