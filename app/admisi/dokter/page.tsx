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
import { Stethoscope, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Layout } from "@/app/components/Layout";

export default function MasterDokterPage() {
  const [polis, setPolis] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const doctorForm = useForm<{ name: string; poliId: string }>({
    defaultValues: { name: "", poliId: "" },
  });

  const reloadData = useCallback(async () => {
    setLoading(true);
    try {
      const [p, d] = await Promise.all([
        fetch("/api/polis").then((r) => r.json()),
        fetch("/api/doctors").then((r) => r.json()),
      ]);
      setPolis(p);
      setDoctors(d);
    } catch (error) {
      console.error("Error reloading data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteDoctor = async (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus dokter ini?")) {
      try {
        await fetch(`/api/doctors/${id}`, { method: "DELETE" });
        reloadData();
      } catch (error) {
        console.error("Error deleting doctor:", error);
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
              <h1 className="text-3xl font-black tracking-tight text-foreground">Data Dokter</h1>
              <p className="text-muted-foreground font-medium">Manajemen data tenaga medis dokter spesialis.</p>
           </div>
           <div className="p-3 bg-primary/10 rounded-2xl">
              <Stethoscope className="w-8 h-8 text-primary" />
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 rounded-3xl border-border/40 shadow-xl glass-panel h-fit">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Tambah Dokter</CardTitle>
              <CardDescription>Tambah data dokter spesialis baru.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={doctorForm.handleSubmit(async (d) => {
                  try {
                    await fetch("/api/doctors", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(d),
                    });
                    doctorForm.reset();
                    reloadData();
                  } catch (error) {
                    console.error("Error adding doctor:", error);
                  }
                })}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Nama Dokter</label>
                  <Input
                    {...doctorForm.register("name", { required: "Nama dokter wajib diisi" })}
                    placeholder="e.g., dr. Andi Budiman, Sp.A"
                    className="h-12 rounded-xl bg-secondary/50 border-transparent focus:bg-white transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Penempatan Poli</label>
                  <Controller
                    control={doctorForm.control}
                    name="poliId"
                    rules={{ required: "Poli wajib dipilih" }}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="h-12 rounded-xl bg-secondary/50 border-transparent focus:bg-white transition-all">
                          <SelectValue placeholder="Pilih Poliklinik" />
                        </SelectTrigger>
                        <SelectContent className="z-[100] bg-white border border-border shadow-2xl">
                          {polis.map((p) => (
                            <SelectItem key={p._id} value={p._id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-primary text-white hover:bg-primary/90 font-bold shadow-lg shadow-primary/20 hover-lift mt-2"
                  disabled={loading}
                >
                  <Plus className="w-5 h-5 mr-2" /> Simpan Dokter
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 rounded-3xl border-border/40 shadow-xl glass-panel">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Database Dokter</CardTitle>
              <CardDescription>Daftar seluruh dokter yang terdaftar.</CardDescription>
            </CardHeader>
            <CardContent>
              {doctors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctors.map((d) => (
                    <div key={d._id} className="p-5 bg-white/50 rounded-2xl border border-border/50 group hover:border-primary/40 transition-all hover:shadow-md flex justify-between items-start">
                      <div className="flex gap-4">
                         <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <Stethoscope className="w-6 h-6 text-primary" />
                         </div>
                         <div>
                            <p className="font-bold text-foreground text-lg">{d.name}</p>
                            <Badge variant="secondary" className="mt-1 bg-primary/5 text-primary border-primary/10 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                              {d.poliId?.name || "N/A"}
                            </Badge>
                         </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteDoctor(d._id)}
                        className="w-9 h-9 rounded-xl text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground italic font-medium">Belum ada data dokter.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
