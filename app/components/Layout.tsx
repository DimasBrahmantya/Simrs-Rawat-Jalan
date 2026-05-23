"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  ClipboardList,
  Monitor,
  FileText,
  Building2,
  ClipboardCheck,
  Users,
  Stethoscope,
  Layers,
  LogOut,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  CalendarClock,
} from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Pendaftaran", href: "/", icon: ClipboardList, roles: ["patient", "admin"] },
  { name: "Admisi", href: "/admisi", icon: ClipboardCheck, roles: ["admin"] },
  { name: "Data Pasien", href: "/admisi/pasien", icon: Users, roles: ["admin"] },
  { name: "Data Poli", href: "/admisi/poli", icon: Layers, roles: ["admin"] },
  { name: "Data Dokter", href: "/admisi/dokter", icon: Stethoscope, roles: ["admin"] },
  { name: "Jadwal Praktik", href: "/admisi/jadwal", icon: CalendarClock, roles: ["admin"] },
  { name: "Monitoring", href: "/monitoring", icon: FileText, roles: ["admin"] },
  { name: "Dashboard Antrian", href: "/dashboard", icon: Monitor, roles: ["admin", "patient"] },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setIsAdmin(data.role === "admin");
        } else {
          setIsAdmin(false);
        }
      } catch {
        setIsAdmin(false);
      }
    };

    checkAuth();
  }, []);

  // For non-admin (patient), use a simplified top layout or a centered one
  if (!isAdmin && pathname === "/") {
    return (
      <div className="min-h-screen bg-background font-sans relative overflow-x-hidden">
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        <header className="w-full h-20 flex items-center justify-between px-6 md:px-12 glass border-b border-border/40 sticky top-0 z-50">
          <Link href="/" className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-xl shadow-lg shadow-primary/20">
              <Building2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-heading font-bold text-xl leading-tight text-foreground">SIMRS</h1>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Rawat Jalan</p>
            </div>
          </Link>
          <div className="flex items-center gap-4">
             <Link href="/dashboard" className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">Cek Antrian</Link>
             <Link href="/login" className="bg-primary/10 text-primary px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary hover:text-white transition-all">Login Staff</Link>
          </div>
        </header>
        <main className="w-full max-w-7xl mx-auto py-8 px-4 sm:px-6 relative z-10 animate-fade-in">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex font-sans relative overflow-hidden">
      {/* BACKGROUND DECOR */}
      <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-5%] left-[-5%] w-[300px] h-[300px] bg-primary/3 rounded-full blur-[80px] pointer-events-none" />

      {/* MOBILE HEADER */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b border-border/50 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Building2 className="w-6 h-6 text-primary" />
          <span className="font-bold tracking-tight">SIMRS ADMIN</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </Button>
      </header>

      {/* SIDEBAR (Desktop) */}
      <aside 
        className={cn(
          "hidden lg:flex flex-col h-screen sticky top-0 transition-all duration-300 z-50 border-r border-border/40 glass-panel",
          sidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 animate-fade-in">
              <div className="p-2 bg-primary rounded-xl shadow-lg shadow-primary/20">
                <Building2 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-heading font-black text-lg leading-tight text-foreground">SIMRS</h1>
                <p className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">Administrator</p>
              </div>
            </div>
          ) : (
            <div className="p-2 bg-primary rounded-xl shadow-lg shadow-primary/20 mx-auto">
              <Building2 className="w-5 h-5 text-primary-foreground" />
            </div>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-1.5 mt-4">
          {navigation
            .filter((item) => (isAdmin ? item.roles.includes("admin") : item.roles.includes("patient")))
            .map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
                    active 
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("w-5 h-5 transition-transform", !active && "group-hover:scale-110")} />
                  {sidebarOpen && (
                    <span className="font-semibold text-sm animate-fade-in">{item.name}</span>
                  )}
                  {!sidebarOpen && (
                    <div className="absolute left-16 px-2 py-1 bg-foreground text-background text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                      {item.name}
                    </div>
                  )}
                  {active && sidebarOpen && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-foreground/50" />
                  )}
                </Link>
              );
            })}
        </nav>

        <div className="p-4 mt-auto border-t border-border/40">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              "w-full rounded-xl flex items-center gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors",
              sidebarOpen ? "justify-start px-3" : "justify-center px-0"
            )}
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="font-bold text-sm">Logout</span>}
          </Button>
          
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mt-4 w-full h-8 flex items-center justify-center hover:bg-secondary rounded-lg transition-colors text-muted-foreground/60"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* MOBILE NAV PANEL */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-background/80 backdrop-blur-md z-[60] animate-fade-in">
          <div className="w-[280px] h-full glass-panel border-r border-border/50 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Building2 className="w-6 h-6 text-primary" />
                <span className="font-bold text-lg">SIMRS Admin</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X />
              </Button>
            </div>
            <nav className="flex-1 space-y-2">
              {navigation
                .filter((item) => (isAdmin ? item.roles.includes("admin") : item.roles.includes("patient")))
                .map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-4 px-4 py-3 rounded-2xl font-bold transition-all",
                      pathname === item.href
                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                        : "text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                ))}
            </nav>
            <Button
              variant="destructive"
              onClick={handleLogout}
              className="mt-auto h-12 rounded-2xl flex items-center gap-2 font-bold"
            >
              <LogOut className="w-5 h-5" /> Logout
            </Button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className={cn(
          "flex-1 overflow-y-auto p-4 md:p-8 pt-20 lg:pt-8 transition-all duration-300",
          isAdmin && "bg-secondary/20"
        )}>
          <div className="mx-auto max-w-7xl animate-fade-in h-full">
            {children}
          </div>
        </main>
        
        {isAdmin && (
           <footer className="h-12 flex items-center justify-center px-8 border-t border-border/40 text-[10px] text-muted-foreground font-medium uppercase tracking-widest bg-background/50 backdrop-blur-sm">
             © 2026 Hospital Management System • Administration Suite
           </footer>
        )}
      </div>
    </div>
  );
}
