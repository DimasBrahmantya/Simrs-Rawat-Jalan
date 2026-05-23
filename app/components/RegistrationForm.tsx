"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  CalendarIcon,
  User,
  CreditCard,
  MapPin,
  Stethoscope,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Calendar } from "@/app/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/app/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import { cn } from "@/lib/utils";

import { Patient } from "../types/patient";

/* ================= VALIDATION ================= */
const registrationSchema = z.object({
  name: z
    .string()
    .regex(/^[A-Za-z\s]+$/, "Nama hanya boleh huruf")
    .min(3),
  ktpNumber: z
    .string()
    .length(16)
    .regex(/^\d{16}$/),
  birthDate: z.string().min(1, "Tanggal lahir wajib diisi"),
  address: z.string().min(10).max(500),
  poliId: z.string().min(1, "Poli wajib dipilih"),
  doctorId: z.string().min(1, "Dokter wajib dipilih"),
  scheduleId: z.string().min(1, "Jadwal wajib dipilih"),
  phoneNumber: z.string().regex(/^08\d{8,11}$/, "Nomor HP tidak valid"),
});

type FormValues = z.infer<typeof registrationSchema>;

export function RegistrationForm() {
  const [polis, setPolis] = useState<any[]>([]);
  const [doctorsByPoli, setDoctorsByPoli] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [birthDateOpen, setBirthDateOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [registeredPatient, setRegisteredPatient] = useState<Patient | null>(
    null,
  );
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [today, setToday] = useState("");

  /* ================= INIT ================= */
  useEffect(() => {
    setToday(format(new Date(), "yyyy-MM-dd"));

    fetch("/api/polis")
      .then((res) => res.json())
      .then(setPolis);
  }, []);

  /* ================= FORM ================= */
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(registrationSchema),
  });

  const selectedPoliId = watch("poliId");
  const selectedDoctorId = watch("doctorId");
  const ktp = watch("ktpNumber");

  /* ================= POLI → DOKTER ================= */
  useEffect(() => {
    if (!selectedPoliId) return;

    fetch(`/api/doctors?poliId=${selectedPoliId}`)
      .then((res) => res.json())
      .then(setDoctorsByPoli);

    setValue("doctorId", "");
    setValue("scheduleId", "");
    setSchedules([]);
  }, [selectedPoliId, setValue]);

  /* ================= DOKTER → JADWAL ================= */
  useEffect(() => {
    if (!selectedDoctorId) return;

    fetch(`/api/doctor-schedules?doctorId=${selectedDoctorId}`)
      .then((res) => res.json())
      .then((data) => {
        // Filter jadwal berdasarkan hari pendaftaran (hari ini)
        const currentDay = format(new Date(), "EEEE", { locale: idLocale }); // e.g., "Senin"
        const filteredSchedules = data.filter((s: any) => s.day === currentDay);
        setSchedules(filteredSchedules);
      });

    setValue("scheduleId", "");
  }, [selectedDoctorId, setValue]);

  /* ================= KTP AUTOFILL ================= */
  useEffect(() => {
    if (ktp?.length !== 16) return;

    fetch(`/api/patients/by-ktp?ktp=${ktp}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data) return;

        reset({
          name: data.name || "",
          address: data.address || "",
          phoneNumber: data.phoneNumber || "",
          birthDate: data.birthDate || "",
          ktpNumber: ktp,
        });

        if (data.birthDate) {
          const [day, month, year] = data.birthDate.split("-");
          setSelectedDate(new Date(+year, +month - 1, +day));
        }
      });
  }, [ktp, reset]);

  /* ================= HANDLERS ================= */
  const handleKtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 16);
    setValue("ktpNumber", value, { shouldValidate: true });
  };
  
  const onSubmit = async (data: FormValues) => {
    setSubmitError(null);

    // Cek jika tidak ada jadwal untuk dokter yang dipilih
    if (schedules.length === 0) {
      setSubmitError(
        "Tidak ada jadwal untuk dokter ini pada hari ini. Silakan pilih dokter lain.",
      );
      return;
    }

    const selectedPoli = polis.find((p) => p._id === data.poliId);
    const selectedDoctor = doctorsByPoli.find((d) => d._id === data.doctorId);

    // Buat patient baru
    const patientRes = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        poli: selectedPoli?.name,
        doctorName: selectedDoctor?.name,
      }),
    });

    const patientResult = await patientRes.json();

    if (!patientRes.ok) {
      setSubmitError(patientResult.message || "Pendaftaran gagal");
      return;
    }

    // Buat visit untuk patient yang baru dibuat
    const visitRes = await fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ktpNumber: data.ktpNumber,
        poliId: data.poliId,
        doctorId: data.doctorId,
        scheduleId: data.scheduleId,
      }),
    });

    const visitResult = await visitRes.json();

    if (!visitRes.ok) {
      setSubmitError(visitResult.message || "Kunjungan gagal dibuat");
      return;
    }

    // Gunakan data dari visit untuk dialog
    setRegisteredPatient({
      ...visitResult,
      name: visitResult.name,
      poli: visitResult.poli,
      doctorName: visitResult.doctorName,
      registrationDate: visitResult.registrationDate,
      queueDisplay: visitResult.queueDisplay,
    });
  
    setShowSuccessDialog(true);
    reset();
    setSelectedDate(undefined);
  };

  /* ================= PRINT ================= */
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Card className="w-full max-w-2xl mx-auto rounded-3xl border border-white/40 glass-panel shadow-2xl overflow-hidden p-0 relative animate-fade-in">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
        {
          /* ================= HEADER ================= */
          <CardHeader className="bg-transparent text-foreground px-8 py-8 pb-4 border-b border-border/40">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-primary/10 rounded-2xl ring-1 ring-primary/20 shadow-inner">
                <Stethoscope className="w-8 h-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold font-heading tracking-tight">
                  Form Pendaftaran Pasien
                </CardTitle>
                {today && (
                  <CardDescription className="text-muted-foreground mt-1 font-medium">
                    Rawat Jalan —{" "}
                    {format(new Date(), "EEEE, dd MMMM yyyy", {
                      locale: idLocale,
                    })}
                  </CardDescription>
                )}
              </div>
            </div>
          </CardHeader>

          /* ================= CONTENT ================= */
        }
        <CardContent className="px-8 pb-8 pt-6">
          <div className="space-y-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Nama */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" /> Nama Lengkap
                </Label>
                <Input
                  {...register("name")}
                  placeholder="Masukkan nama sesuai KTP"
                  className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all"
                />
                {errors.name && (
                  <p className="text-sm text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* KTP */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary" /> No KTP (NIK)
                </Label>
                <Input
                  {...register("ktpNumber")}
                  inputMode="numeric"
                  placeholder="16 digit angka"
                  className="h-11 font-mono tracking-wider rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all"
                  onChange={handleKtpChange}
                />
                {submitError && (
                  <p className="text-sm text-destructive font-medium">
                    {submitError}
                  </p>
                )}

                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    Format: 16 digit angka
                  </span>
                  <span
                    className={cn(
                      watch("ktpNumber")?.length === 16
                        ? "text-emerald-600"
                        : "text-muted-foreground",
                    )}
                  >
                    {watch("ktpNumber")?.length || 0}/16
                  </span>
                </div>
              </div>

              {/* Tanggal Lahir */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-primary" /> Tanggal
                  Lahir
                </Label>
                <Popover open={birthDateOpen} onOpenChange={setBirthDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full h-11 justify-start rounded-lg",
                        !selectedDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate
                        ? format(selectedDate, "dd-MM-yyyy")
                        : "Pilih tanggal lahir"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="start"
                    side="bottom"
                    sideOffset={8}
                    className="w-auto rounded-xl border bg-white shadow-2xl z-50"
                  >
                    <Calendar
                      className="bg-white scale-95"
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        setSelectedDate(date);
                        if (date)
                          setValue("birthDate", format(date, "dd-MM-yyyy"), {
                            shouldValidate: true,
                          });
                        setBirthDateOpen(false);
                      }}
                      disabled={(date) => date > new Date()}
                      captionLayout="dropdown"
                      fromYear={1900}
                      toYear={new Date().getFullYear()}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              {/* No HP */}
              <div className="space-y-2">
                <Label>Nomor HP</Label>
                <Input
                  {...register("phoneNumber")}
                  placeholder="08xxxxxxxxxx"
                  className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all"
                />
                {errors.phoneNumber && (
                  <p className="text-sm text-destructive">
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>

              {/* Alamat */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" /> Alamat
                </Label>
                <Textarea
                  {...register("address")}
                  placeholder="Alamat lengkap sesuai KTP"
                  className="min-h-24 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all"
                />
              </div>

              <div className="space-y-2">
                <Label>Pilih Poli</Label>
                <Select onValueChange={(v) => setValue("poliId", v)}>
                  <SelectTrigger className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all">
                    <SelectValue placeholder="Pilih poli" />
                  </SelectTrigger>
                  <SelectContent className="z-50 bg-white border border-gray-300 shadow-lg">
                    {polis.map((p) => (
                      <SelectItem key={p._id} value={p._id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedPoliId && (
                <div className="space-y-2">
                  <Label>Pilih Dokter</Label>
                  <Select onValueChange={(v) => setValue("doctorId", v)}>
                    <SelectTrigger className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all">
                      <SelectValue placeholder="Pilih dokter" />
                    </SelectTrigger>
                    <SelectContent className="z-50 bg-white border border-gray-300 shadow-lg">
                      {doctorsByPoli.map((d) => (
                        <SelectItem key={d._id} value={d._id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedDoctorId && (
                <div className="space-y-2">
                  <Label>Jadwal Dokter</Label>
                  {schedules.length > 0 ? (
                    <Select onValueChange={(v) => setValue("scheduleId", v)}>
                      <SelectTrigger className="h-11 rounded-lg bg-secondary/30 border-white/40 focus:bg-background transition-all">
                        <SelectValue placeholder="Pilih jadwal" />
                      </SelectTrigger>
                      <SelectContent className="z-50 bg-white border border-gray-300 shadow-lg">
                        {schedules.map((s) => (
                          <SelectItem key={s._id} value={s._id}>
                            {s.day} ({s.startTime} - {s.endTime})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Tidak ada jadwal untuk dokter ini pada hari ini.
                    </p>
                  )}
                </div>
              )}

              {/* Submit */}
              <div className="pt-4 border-t border-border/40">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-xl font-bold text-white text-base bg-primary hover:bg-primary/90 hover-lift border-0 shadow-lg shadow-primary/30"
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Daftar & Ambil Nomor Antrian
                </Button>
              </div>
            </form>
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
                Pendaftaran Berhasil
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
    </>
  );
}
