
import { useState } from "react";
import { Bell, LayoutDashboard, Sun } from "lucide-react";
import { Sidebar } from "../components/Sidebar";
import type { PageId } from "../types/navigation";

type Props = {
  children: React.ReactNode;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
};

const pageTitles: Record<PageId, string> = {
  dashboard: "Dashboard",
  clientes: "Clientes",
  planos: "Planos",
  assinaturas: "Assinaturas",
  pagamentos: "Pagamentos",
  administradores: "Administradores",
};

export const MainLayout = ({ children, activePage, onNavigate }: Props) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen bg-[var(--color-background)]">
      <Sidebar
        isOpen={sidebarOpen}
        activePage={activePage}
        onToggle={() => setSidebarOpen((isOpen) => !isOpen)}
        onNavigate={onNavigate}
      />
      <main className="flex-1 bg-[var(--color-background)] min-h-screen">
        <header className="sticky top-0 z-10 h-16 border-b border-(--color-border) bg-(--color-surface) px-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <LayoutDashboard
              className="h-5 w-5 text-(--color-primary)"
              aria-hidden="true"
            />
            <h1 className="text-lg font-semibold text-(--color-text-primary)">
              {pageTitles[activePage]}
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
