import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Bell, LayoutDashboard, Sun } from "lucide-react";

import { Sidebar } from "../components/Sidebar";

type Props = {
  children: React.ReactNode;
};

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/clientes": "Clientes",
  "/planos": "Planos",
  "/assinaturas": "Assinaturas",
  "/pagamentos": "Pagamentos",
  "/administradores": "Administradores",
};

export const MainLayout = ({ children }: Props) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const location = useLocation();

  const currentTitle =
    pageTitles[location.pathname] || "Dashboard";

  return (
    <div className="flex min-h-screen bg-[var(--color-background)]">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((isOpen) => !isOpen)}
      />

      <main className="flex-1 bg-[var(--color-background)] min-h-screen">
        <header className="sticky top-0 z-10 h-16 border-b border-(--color-border) bg-(--color-surface) px-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <LayoutDashboard
              className="h-5 w-5 text-(--color-primary)"
              aria-hidden="true"
            />

            <h1 className="text-lg font-semibold text-(--color-text-primary)">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 text-(--color-text-primary)">
            <button
              type="button"
              aria-label="Notificacoes"
              className="relative h-9 w-9 rounded-lg flex items-center justify-center hover:bg-(--color-background) transition-colors"
            >
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-(--color-success)" />

              <Bell className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Alternar tema"
              className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-(--color-background) transition-colors"
            >
              <Sun className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
};
