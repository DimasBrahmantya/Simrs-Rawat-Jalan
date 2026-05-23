"use client";

import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  User,
  ClipboardCheck,
  CheckCircle2,
  Stethoscope,
  Layers,
  CalendarClock,
} from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/app/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import { Patient } from "../types/patient";
import { Layout } from "../components/Layout";

/* ================= VALIDATION ================= */

const schema = z.object({
  ktpNumber: z.string().length(16),
  poliId: z.string().min(1),
  doctorId: z.string().min(1),
  scheduleId: z.string().min(1),
});

type FormValues = z.infer<typeof schema>;

export function AdmisiForm() {
  const [patient, setPatient] = useState<any>(null);
  const [polis, setPolis] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [registeredPatient, setRegisteredPatient] = useState<Patient | null>(
    null,
  );
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const today = format(new Date(), "yyyy-MM-dd");

  const [searchQuery, setSearchQuery] = useState(""); // State untuk query search
  const [searchLoading, setSearchLoading] = useState(false);

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ktpNumber: "",
      poliId: "",
      doctorId: "",
      scheduleId: "",
    },
  });

  const poliId = watch("poliId");
  const doctorId = watch("doctorId");

  /* ================= LOAD POLI ================= */
  useEffect(() => {
    fetch("/api/polis")
      .then((r) => r.json())
      .then(setPolis);
  }, []);

  /* ================= CARI PASIEN ================= */
  const handleSearchPatient = async () => {
    if (!searchQuery.trim()) return;

    setSearchLoading(true);
    setPatient(null);

    const res = await fetch(
      `/api/patients/search?q=${encodeURIComponent(searchQuery)}`,
    );
    const data = await res.json();

    if (data) {
      setPatient(data);
      setValue("ktpNumber", data.ktpNumber); // Set ktpNumber setelah search
    }
    setSearchLoading(false);
  };

  /* ================= LOAD DOKTER ================= */
  useEffect(() => {
    if (!poliId) return;

    setDoctors([]);
    setValue("doctorId", "");
    setValue("scheduleId", "");

    fetch(`/api/doctors?poliId=${poliId}`)
      .then((r) => r.json())
      .then(setDoctors);
  }, [poliId]);

  /* ================= LOAD JADWAL ================= */
  useEffect(() => {
    if (!doctorId) return;

    setSchedules([]);
    setValue("scheduleId", "");

    fetch(`/api/doctor-schedules?doctorId=${doctorId}&date=${today}`)
      .then((r) => r.json())
      .then(setSchedules);
  }, [doctorId, today]);

  /* ================= SUBMIT VISIT ================= */
  const onSubmit = async (data: FormValues) => {
    setSubmitError(null);

    const res = await fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        visitDate: today,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      setSubmitError(err.message || "Gagal membuat kunjungan");
      return;
    }

    const result = await res.json();
    setRegisteredPatient(result);
    setShowSuccessDialog(true);
    reset();
    setPatient(null);
  };

  /* ================= PRINT ================= */
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    // Menggunakan window.print() untuk kesederhanaan; pertimbangkan react-to-print untuk bagian spesifik
    window.print();
  };

  return (
    <>
      {/* Gunakan container untuk membatasi lebar konten di halaman ini */}
      <div className="w-full py-6 px-6 animate-fade-in">
        <Card className="w-full max-w-2xl mx-auto rounded-3xl border border-white/40 glass-panel shadow-2xl overflow-hidden p-0 relative">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
          {/* HEADER */}
          <CardHeader className="bg-transparent text-foreground px-8 py-8 pb-4 border-b border-border/40">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-primary/10 rounded-2xl ring-1 ring-primary/20 shadow-inner">
                <ClipboardCheck className="w-8 h-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold font-heading tracking-tight">Admisi Pasien Rawat Jalan</CardTitle>
                <CardDescription className="text-muted-foreground mt-1 font-medium">
                  {format(new Date(), "EEEE, dd MMMM yyyy", {
                    locale: idLocale,
                  })}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

        <CardContent className="px-8 pb-8 pt-6">
          <div className="space-y-6">
            <div className="space-y-6">
              {/* KTP */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" /> Cari Pasien (NIK, Nama, atau No RM)
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Masukkan NIK, Nama, atau No RM"
                    className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all"
                  />
                  <Button
                    type="button"
                    onClick={handleSearchPatient}
                    disabled={searchLoading}
                    className="bg-primary hover:bg-primary/90 text-white h-11 px-6 rounded-xl font-bold shadow-lg shadow-primary/20 hover-lift transition-all"
                  >
                    Cari
                  </Button>
                </div>
              </div>

              {/* DATA PASIEN */}
              {patient && (
                <div className="rounded-xl border p-4 bg-secondary/30 border-primary/20 animate-fade-in">
                  <p className="font-bold flex items-center gap-2 text-primary">
                    <User className="w-4 h-4" /> {patient.name}
                  </p>
                  <p className="text-sm font-medium mt-1">
                    NIK: {patient.ktpNumber} | No RM:{" "}
                    {patient.medicalRecordNumber}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {patient.address}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" /> Pilih Poli
                </Label>
                <Select
                  value={poliId}
                  onValueChange={(v) => setValue("poliId", v)}
                >
                  <SelectTrigger className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all">
                    <SelectValue placeholder="Pilih Poli" />
                  </SelectTrigger>
                  <SelectContent className="z-50 bg-white border border-gray-300 shadow-lg">
                    {polis.map((p: any) => (
                      <SelectItem key={p._id} value={p._id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-primary" /> Pilih Dokter
                </Label>
                <Select
                  value={doctorId}
                  onValueChange={(v) => setValue("doctorId", v)}
                  disabled={!poliId}
                >
                  <SelectTrigger className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all">
                    <SelectValue placeholder="Pilih Dokter" />
                  </SelectTrigger>
                  <SelectContent className="z-50 bg-white border border-gray-300 shadow-lg">
                    {doctors.map((d: any) => (
                      <SelectItem key={d._id} value={d._id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-primary" /> Jadwal Praktik
                </Label>
                <Select
                  onValueChange={(v) => setValue("scheduleId", v)}
                  disabled={!doctorId}
                >
                  <SelectTrigger className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all">
                    <SelectValue placeholder="Pilih Jadwal" />
                  </SelectTrigger>
                  <SelectContent className="z-50 bg-white border border-gray-300 shadow-lg">
                    {schedules.map((s: any) => (
                      <SelectItem key={s._id} value={s._id}>
                        {s.day} — {s.startTime} - {s.endTime}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {submitError && (
                <p className="text-sm text-destructive font-medium">{submitError}</p>
              )}

              <div className="pt-4 border-t border-border/40">
                <Button
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting || !patient}
                  className="w-full h-14 rounded-xl font-bold text-white text-base bg-primary hover:bg-primary/90 hover-lift border-0 shadow-lg shadow-primary/30"
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Daftarkan Kunjungan
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
        </Card>

        {/* ================= SUCCESS DIALOG ================= */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="rounded-[2rem] bg-card border border-border/50 shadow-2xl p-0 overflow-hidden sm:max-w-md animate-fade-in">
            <div className="bg-gradient-to-br from-success/15 via-success/5 to-transparent p-6 pb-4">
              <DialogHeader>
                <DialogTitle className="text-center text-success flex flex-col items-center gap-3 text-2xl font-bold font-heading tracking-tight">
                  <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center ring-4 ring-success/10 mb-2">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  Kunjungan Berhasil
                </DialogTitle>
                <DialogDescription className="text-center font-medium text-muted-foreground">
                  Simpan nomor antrian Anda dengan baik
                </DialogDescription>
              </DialogHeader>
            </div>

            {registeredPatient && (
              <div className="px-6 pb-6 space-y-6" ref={printRef}>
                <div className="text-center p-6 rounded-2xl border border-success/20 bg-success/5 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-success/10 rounded-full blur-2xl" />
                  <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-success/10 rounded-full blur-2xl" />
                  <p className="text-sm font-bold text-success uppercase tracking-widest mb-2 relative z-10">Nomor Antrian</p>
                  <p className="text-7xl font-black text-success tracking-tighter relative z-10">
                    {registeredPatient.queueDisplay}
                  </p>
                </div>

                <div className="text-sm space-y-3 bg-secondary/30 p-5 rounded-2xl border border-border/50">
                  <div className="flex justify-between items-center border-b border-border/60 pb-3">
                    <span className="text-muted-foreground font-medium">Nama</span>
                    <strong className="font-semibold text-right text-base">{registeredPatient.name}</strong>
                  </div>
                  <div className="flex justify-between items-center border-b border-border/60 pb-3">
                    <span className="text-muted-foreground font-medium">Poli</span>
                    <strong className="font-semibold text-right">{registeredPatient.poli}</strong>
                  </div>
                  <div className="flex justify-between items-center border-b border-border/60 pb-3">
                    <span className="text-muted-foreground font-medium">Dokter</span>
                    <strong className="font-semibold text-right">{registeredPatient.doctorName}</strong>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-muted-foreground font-medium">Tanggal</span>
                    <strong className="font-semibold text-right">{registeredPatient.registrationDate}</strong>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowSuccessDialog(false)}
                    className="w-full h-12 rounded-xl font-semibold border-border/60"
                  >
                    Tutup
                  </Button>
                  <Button
                    onClick={handlePrint}
                    className="w-full h-12 rounded-xl font-bold bg-success hover:bg-success/90 text-white shadow-lg shadow-success/20"
                  >
                    Cetak Antrian
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}