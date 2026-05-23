"use client";

import { useEffect, useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/app/components/ui/select";
import { CalendarClock, Plus, Trash2, Clock } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Layout } from "@/app/components/Layout";

export default function MasterJadwalPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const scheduleForm = useForm<{
    doctorId: string;
    day: string;
    startTime: string;
    endTime: string;
  }>({
    defaultValues: { doctorId: "", day: "", startTime: "", endTime: "" },
  });

  const reloadData = useCallback(async () => {
    setLoading(true);
    try {
      const [d, s] = await Promise.all([
        fetch("/api/doctors").then((r) => r.json()),
        fetch("/api/doctor-schedules").then((r) => r.json()),
      ]);
      setDoctors(d);
      setSchedules(s);
    } catch (error) {
      console.error("Error reloading data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteSchedule = async (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus jadwal ini?")) {
      try {
        await fetch(`/api/doctor-schedules/${id}`, { method: "DELETE" });
        reloadData();
      } catch (error) {
        console.error("Error deleting schedule:", error);
      }
    }
  };

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  return (
    <Layout>
      <div className="w-full animate-fade-in pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
           <div>
              <h1 className="text-3xl font-black tracking-tight text-foreground">Jadwal Praktik</h1>
              <p className="text-muted-foreground font-medium">Manajemen jadwal operasional dokter spesialis.</p>
           </div>
           <div className="p-3 bg-primary/10 rounded-2xl">
              <CalendarClock className="w-8 h-8 text-primary" />
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 rounded-3xl border-border/40 shadow-xl glass-panel h-fit">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Set Jadwal Baru</CardTitle>
              <CardDescription>Atur hari dan jam praktik dokter.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={scheduleForm.handleSubmit(async (d) => {
                  try {
                    await fetch("/api/doctor-schedules", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(d),
                    });
                    scheduleForm.reset();
                    reloadData();
                  } catch (error) {
                    console.error("Error adding schedule:", error);
                  }
                })}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Pilih Dokter</label>
                  <Controller
                    control={scheduleForm.control}
                    name="doctorId"
                    rules={{ required: "Dokter wajib dipilih" }}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="h-12 rounded-xl bg-secondary/50 border-transparent focus:bg-white transition-all">
                          <SelectValue placeholder="Pilih Dokter" />
                        </SelectTrigger>
                        <SelectContent className="z-[100] bg-white border border-border shadow-2xl">
                          {doctors.map((d) => (
                            <SelectItem key={d._id} value={d._id}>
                              {d.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Hari Praktik</label>
                  <Input
                    {...scheduleForm.register("day", { required: "Hari wajib diisi" })}
                    placeholder="e.g., Senin"
                    className="h-12 rounded-xl bg-secondary/50 border-transparent focus:bg-white transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1 text-xs">Jam Mulai</label>
                    <Input
                      {...scheduleForm.register("startTime", { required: true })}
                      placeholder="08:00"
                      className="h-11 rounded-xl bg-secondary/50 border-transparent"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1 text-xs">Jam Selesai</label>
                    <Input
                      {...scheduleForm.register("endTime", { required: true })}
                      placeholder="12:00"
                      className="h-11 rounded-xl bg-secondary/50 border-transparent"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-primary text-white hover:bg-primary/90 font-bold shadow-lg shadow-primary/20 hover-lift mt-2"
                  disabled={loading}
                >
                  <Plus className="w-5 h-5 mr-2" /> Konfirmasi Jadwal
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 rounded-3xl border-border/40 shadow-xl glass-panel">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Log Jadwal Aktif</CardTitle>
              <CardDescription>Daftar seluruh jadwal praktik yang sedang berjalan.</CardDescription>
            </CardHeader>
            <CardContent>
              {schedules.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {schedules.map((s) => (
                    <div key={s._id} className="p-5 bg-white/50 rounded-2xl border border-border/50 group hover:border-primary/40 transition-all hover:shadow-md">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-secondary rounded-lg">
                             <CalendarClock className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                             <p className="font-bold text-foreground">{s.doctorId?.name || "Dokter N/A"}</p>
                             <div className="flex items-center gap-2 mt-1">
                                <Badge className="bg-primary text-white border-0 text-[9px] px-1.5 py-0 rounded">
                                  {s.day}
                                </Badge>
                                <div className="flex items-center gap-1 text-xs text-muted-foreground font-semibold">
                                   <Clock className="w-3 h-3" />
                                   {s.startTime} - {s.endTime}
                                </div>
                             </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteSchedule(s._id)}
                          className="w-8 h-8 rounded-lg text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground italic font-medium">Belum ada jadwal yang diatur.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
