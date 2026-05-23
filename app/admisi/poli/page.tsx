"use client";

import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import { Layers, Plus, Trash2 } from "lucide-react";
import { Layout } from "@/app/components/Layout";

export default function MasterPoliPage() {
  const [polis, setPolis] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const poliForm = useForm<{ name: string; code: string }>({
    defaultValues: { name: "", code: "" },
  });

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/polis");
      const data = await res.json();
      setPolis(data);
    } catch (error) {
      console.error("Error reloading data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePoli = async (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus poli ini?")) {
      try {
        await fetch(`/api/polis/${id}`, { method: "DELETE" });
        reload();
      } catch (error) {
        console.error("Error deleting poli:", error);
      }
    }
  };

  useEffect(() => {
    reload();
  }, [reload]);

  return (
    <Layout>
      <div className="w-full animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
           <div>
              <h1 className="text-3xl font-black tracking-tight text-foreground">Data Poli</h1>
              <p className="text-muted-foreground font-medium">Manajemen unit poliklinik rumah sakit.</p>
           </div>
           <div className="p-3 bg-primary/10 rounded-2xl">
              <Layers className="w-8 h-8 text-primary" />
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* FORM CARD */}
           <Card className="lg:col-span-1 rounded-3xl border-border/40 shadow-xl glass-panel h-fit">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Tambah Poli</CardTitle>
                <CardDescription>Input data poliklinik baru.</CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={poliForm.handleSubmit(async (d) => {
                    try {
                      await fetch("/api/polis", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(d),
                      });
                      poliForm.reset();
                      reload();
                    } catch (error) {
                      console.error("Error adding poli:", error);
                    }
                  })}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Nama Poli</label>
                    <Input
                      {...poliForm.register("name", { required: "Nama poli wajib diisi" })}
                      placeholder="e.g., Poli Umum"
                      className="h-12 rounded-xl bg-secondary/50 border-transparent focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Kode Poli</label>
                    <Input
                      {...poliForm.register("code", { required: "Kode poli wajib diisi" })}
                      placeholder="e.g., PLU"
                      className="h-12 rounded-xl bg-secondary/50 border-transparent focus:bg-white transition-all"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-primary text-white hover:bg-primary/90 font-bold shadow-lg shadow-primary/20 hover-lift mt-2"
                    disabled={loading}
                  >
                    <Plus className="w-5 h-5 mr-2" /> Simpan Poli
                  </Button>
                </form>
              </CardContent>
           </Card>

           {/* LIST CARD */}
           <Card className="lg:col-span-2 rounded-3xl border-border/40 shadow-xl glass-panel">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Daftar Poliklinik</CardTitle>
                <CardDescription>Seluruh poli yang aktif dalam sistem.</CardDescription>
              </CardHeader>
              <CardContent>
                {polis.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {polis.map((p) => (
                      <div key={p._id} className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-border/50 group hover:border-primary/40 transition-all hover:shadow-md">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-black text-primary">
                             {p.code}
                           </div>
                           <div>
                              <p className="font-bold text-foreground">{p.name}</p>
                              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">ID: {p._id.slice(-6)}</p>
                           </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deletePoli(p._id)}
                          className="w-10 h-10 rounded-xl text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground italic font-medium">Belum ada data poli yang terdaftar.</p>
                  </div>
                )}
              </CardContent>
           </Card>
        </div>
      </div>
    </Layout>
  );
}
