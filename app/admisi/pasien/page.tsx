"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import { Users, Search, Trash2, Calendar, Phone, CreditCard, Activity } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Layout } from "@/app/components/Layout";
import { cn } from "@/lib/utils";

export default function MasterPasienPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/patients");
      const data = await res.json();
      setPatients(data);
    } catch (error) {
      console.error("Error reloading data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePatient = async (id: string) => {
    if (window.confirm("Hapus data pasien ini? Tindakan ini tidak dapat dibatalkan.")) {
      try {
        await fetch(`/api/patients?id=${id}`, { method: "DELETE" });
        reload();
      } catch (error) {
        console.error("Error deleting patient:", error);
      }
    }
  };

  useEffect(() => {
    reload();
  }, [reload]);

  const filteredPatients = patients.filter((p) => 
    p.name?.toLowerCase().includes(search.toLowerCase()) || 
    p.ktpNumber?.includes(search) ||
    p.medicalRecordNumber?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="w-full animate-fade-in pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
           <div>
              <h1 className="text-3xl font-black tracking-tight text-foreground">Database Pasien</h1>
              <p className="text-muted-foreground font-medium">Data rekam medis dan pendaftaran pasien terpusat.</p>
           </div>
           <div className="p-3 bg-primary/10 rounded-2xl">
              <Users className="w-8 h-8 text-primary" />
           </div>
        </div>

        <div className="flex flex-col gap-6">
           {/* SEARCH BAR */}
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari berdasarkan Nama, NIK, atau No. RM..."
                className="pl-12 h-14 rounded-2xl glass-panel border-border/40 text-lg shadow-xl focus:ring-primary/20"
              />
           </div>

           {/* LIST AREA */}
           <div className="grid grid-cols-1 gap-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                   <Activity className="w-10 h-10 animate-pulse text-primary mb-4" />
                   <p className="font-bold">Memuat data pasien...</p>
                </div>
              ) : filteredPatients.length > 0 ? (
                filteredPatients.map((p) => (
                  <Card key={p._id} className="rounded-2xl border-border/40 shadow-sm glass-panel hover:shadow-md hover:border-primary/30 transition-all group overflow-hidden">
                    <CardContent className="p-6">
                       <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                          <div className="flex items-center gap-5">
                             <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center font-black text-2xl text-primary">
                                {p.name?.charAt(0)}
                             </div>
                             <div>
                                <div className="flex items-center gap-3">
                                   <h3 className="text-xl font-black text-foreground">{p.name}</h3>
                                   <Badge className="bg-primary/10 text-primary border-0 rounded-lg py-0 px-2 font-black text-[10px] uppercase">
                                     {p.medicalRecordNumber || "NEW"}
                                   </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-y-2 gap-x-4 mt-2">
                                   <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                                      <CreditCard className="w-4 h-4" />
                                      NIK: {p.ktpNumber}
                                   </div>
                                   <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                                      <Calendar className="w-4 h-4" />
                                      {p.birthDate}
                                   </div>
                                   <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                                      <Phone className="w-4 h-4" />
                                      {p.phoneNumber}
                                   </div>
                                </div>
                             </div>
                          </div>

                          <div className="flex items-center justify-between lg:justify-end gap-10 lg:w-[40%]">
                             <div className="text-right">
                                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Kunjungan Terakhir</p>
                                <p className="font-bold text-foreground">{p.registrationDate || "-"}</p>
                                <p className="text-xs text-primary font-bold mt-0.5">{p.poli || "N/A"}</p>
                             </div>
                             
                             <div className="flex items-center gap-2">
                                <Badge variant={p.status === "completed" ? "default" : "secondary"} className={cn(
                                   "rounded-xl px-4 py-1.5 font-bold uppercase text-[10px] tracking-tighter",
                                   p.status === "completed" ? "bg-green-500 hover:bg-green-600" : "bg-primary/5 text-primary border-primary/20"
                                )}>
                                   {p.status || "waiting"}
                                </Badge>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deletePatient(p._id)}
                                  className="w-10 h-10 rounded-xl text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </Button>
                             </div>
                          </div>
                       </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="bg-white/40 border border-dashed border-border p-20 rounded-3xl text-center">
                   <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                   <p className="text-muted-foreground font-medium">Tidak ada data pasien yang ditemukan.</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </Layout>
  );
}
