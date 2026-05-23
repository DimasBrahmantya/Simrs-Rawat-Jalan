"use client";

import { useState, useMemo, useEffect } from "react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  Monitor,
  Phone,
  CheckCircle2,
  Clock,
  Users,
  Stethoscope,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/app/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Badge } from "@/app/components/ui/badge";
import { cn } from "@/lib/utils";

import { PatientStatus } from "@/app/types/patient";

/* ================= STATUS CONFIG ================= */

const statusConfig: Record<
  PatientStatus,
  {
    label: string;
    className: string;
    bgClass: string;
    icon: React.ReactNode;
  }
> = {
  waiting: {
    label: "Menunggu",
    className: "text-waiting border-waiting",
    bgClass: "bg-waiting/10 border-waiting/30",
    icon: <Clock className="w-5 h-5" />,
  },
  called: {
    label: "Dipanggil",
    className: "text-called border-called",
    bgClass: "bg-called/10 border-called/30 animate-pulse-soft",
    icon: <Phone className="w-5 h-5" />,
  },
  completed: {
    label: "Selesai",
    className: "text-completed border-completed",
    bgClass: "bg-completed/10 border-completed/30",
    icon: <CheckCircle2 className="w-5 h-5" />,
  },
};

export function QueueDashboard() {
  const [visits, setVisits] = useState<any[]>([]);
  const [filterPoli, setFilterPoli] = useState("all");

  const today = new Date().toISOString().split("T")[0];

  /* ================= FETCH DB ================= */
  useEffect(() => {
    const fetchQueue = async () => {
      const res = await fetch("/api/visits", { cache: "no-store" });
      const data = await res.json();
      setVisits(data);
    };

    fetchQueue(); // load awal

    const interval = setInterval(fetchQueue, 2000); // ⏱ polling 2 detik

    return () => clearInterval(interval);
  }, []);

  const todayVisits = useMemo(() => {
    return visits
      .filter((v) => v.registrationDate === today)
      .filter((v) => filterPoli === "all" || v.poliId?.name === filterPoli)
      .sort((a, b) => {
        const priority: Record<PatientStatus, number> = {
          called: 0,
          waiting: 1,
          completed: 2,
        };
        if (priority[a.status as PatientStatus] !== priority[b.status as PatientStatus]) {
          return priority[a.status as PatientStatus] - priority[b.status as PatientStatus];
        }
        return a.queueNumber - b.queueNumber;
      });
  }, [visits, today, filterPoli]);

  const [lastSpokenId, setLastSpokenId] = useState<string | null>(null);
  const calledVisit = todayVisits.find((v) => v.status === "called");
  useEffect(() => {
    if (!calledVisit) return;

    if (calledVisit._id === lastSpokenId) return;

    const speak = () => {
      if (!("speechSynthesis" in window)) return;

      window.speechSynthesis.cancel(); // stop suara sebelumnya

      const text = `
        Nomor antrian ${calledVisit.queueDisplay},
        atas nama ${calledVisit.patientId?.name},
        silakan menuju ${calledVisit.poliId?.name}
      `;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.rate = 0.9; // kecepatan
      utterance.pitch = 1;
      utterance.volume = 1;

      window.speechSynthesis.speak(utterance);
      setLastSpokenId(calledVisit._id);
    };

    // workaround browser (Safari / Chrome)
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = speak;
    } else {
      speak();
    }
  }, [calledVisit, lastSpokenId]);

  const stats = {
    waiting: todayVisits.filter((v) => v.status === "waiting").length,
    called: todayVisits.filter((v) => v.status === "called").length,
    completed: todayVisits.filter((v) => v.status === "completed").length,
    total: todayVisits.length,
  };

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const polis = useMemo(
    () => [...new Set(visits.map((v) => v.poliId?.name).filter(Boolean))],
    [visits]
  );
  if (!mounted) return null;

  return (
    /* ================= WRAPPER (SPACING KONSISTEN) ================= */
    <div className="px-2 sm:px-4 space-y-8 animate-fade-in">
      {/* ================= HEADER ================= */
      <Card className="overflow-hidden border-0 shadow-xl glass-panel p-0 rounded-3xl relative">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
        <CardHeader className="bg-transparent text-foreground px-8 py-8 border-b border-border/40">
          <div className="flex items-center justify-between flex-wrap gap-6">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-primary/10 rounded-2xl ring-1 ring-primary/20 shadow-inner">
                <Monitor className="w-8 h-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-3xl font-bold font-heading tracking-tight">
                  Dashboard Antrian
                </CardTitle>
                <CardDescription className="text-muted-foreground mt-1 font-medium">
                  {format(new Date(), "EEEE, dd MMMM yyyy", {
                    locale: idLocale,
                  })}
                </CardDescription>
              </div>
            </div>

            <Select value={filterPoli} onValueChange={setFilterPoli}>
              <SelectTrigger className="w-[220px] bg-background/50 border-white/40 h-12 rounded-xl text-foreground font-medium shadow-sm">
                <Stethoscope className="w-4 h-4 mr-2 text-primary" />
                <SelectValue placeholder="Semua Poli" />
              </SelectTrigger>
              <SelectContent className="bg-card/90 backdrop-blur-xl border border-white/20 shadow-2xl rounded-xl">
                <SelectItem value="all">Semua Poli</SelectItem>
                {polis.map((poli) => (
                  <SelectItem key={poli} value={poli}>
                    {poli}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      /* ================= STATS ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard icon={Users} label="Total Hari Ini" value={stats.total} color="text-primary" bgClass="bg-primary/10" />
        <StatCard
          icon={Clock}
          label="Menunggu"
          value={stats.waiting}
          color="text-amber-500"
          bgClass="bg-amber-500/10"
        />
        <StatCard
          icon={Phone}
          label="Dipanggil"
          value={stats.called}
          color="text-sky-500"
          bgClass="bg-sky-500/10"
        />
        <StatCard
          icon={CheckCircle2}
          label="Selesai"
          value={stats.completed}
          color="text-emerald-500"
          bgClass="bg-emerald-500/10"
        />
      </div>

      {/* ================= CALLED ================= */}
      {calledVisit && (
        <Card className="border-0 shadow-2xl rounded-3xl overflow-hidden relative group animate-slide-up">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 animate-pulse-soft blur-xl opacity-50" />
          <CardContent className="p-10 relative z-10 glass-panel h-full border border-white/40">
            <div className="flex items-center gap-3 text-primary mb-6">
              <div className="p-2 bg-primary/20 rounded-full animate-bounce-soft">
                <Phone className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold uppercase tracking-widest">
                Sedang Dipanggil
              </span>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-center md:text-left space-y-2">
                <p className="text-8xl font-black text-primary tracking-tighter drop-shadow-sm">
                  {calledVisit.queueDisplay}
                </p>
                <p className="text-3xl font-semibold text-foreground tracking-tight">{calledVisit.patientId?.name}</p>
              </div>

              <div className="text-center md:text-right space-y-3">
                <Badge variant="outline" className="text-xl px-5 py-2.5 rounded-xl border-primary/30 bg-primary/5 text-primary font-semibold">
                  {calledVisit.poliId?.name}
                </Badge>
                <p className="text-lg text-muted-foreground font-medium flex items-center justify-center md:justify-end gap-2">
                  <Stethoscope className="w-5 h-5" />
                  {calledVisit.doctorId?.name}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ================= HELPER ================= */

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  bgClass,
}: {
  icon: any;
  label: string;
  value: number;
  color?: string;
  bgClass?: string;
}) {
  return (
    <Card className="border border-white/40 shadow-xl glass-panel rounded-3xl hover-lift overflow-hidden">
      <CardContent className="p-6 text-center relative z-10">
        <div className={cn("w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-inner", bgClass || "bg-secondary")}>
          <Icon className={cn("w-7 h-7", color)} />
        </div>
        <p className={cn("text-4xl font-black tracking-tight mb-1", color)}>{value}</p>
        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{label}</p>
      </CardContent>
    </Card>
  );
}