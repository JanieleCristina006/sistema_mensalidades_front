import {
  PanelLeftClose,
  PanelLeftOpen,
  WalletCards,
  LayoutDashboard,
  Users,
  Package,
  CreditCard,
  DollarSign,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import type { PageId } from "../types/navigation";

type SidebarProps = {
  isOpen: boolean;
  activePage: PageId;
  onToggle: () => void;
  onNavigate: (page: PageId) => void;
};

export const Sidebar = ({
  isOpen,
  activePage,
  onToggle,
  onNavigate,
}: SidebarProps) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "planos", label: "Planos", icon: Package },
    { id: "assinaturas", label: "Assinaturas", icon: CreditCard },
    { id: "pagamentos", label: "Pagamentos", icon: DollarSign },
    { id: "administradores", label: "Administradores", icon: ShieldCheck },
  ];

  return (
    <aside
      className={`flex flex-col justify-between min-h-screen shrink-0 bg-[linear-gradient(180deg,var(--color-sidebar-start)_0%,var(--color-sidebar-end)_100%)] text-white transition-[width] duration-300 ${
        isOpen ? "w-64" : "w-16"
      }`}
    >
      {/* HEADER */}
      <div>
        <header
          className={`h-16 border-b border-white/10 flex items-center ${
            isOpen ? "justify-between px-4" : "justify-center"
          }`}
        >
          <div
            className={`flex items-center gap-3 transition-all ${
              isOpen ? "opacity-100" : "opacity-0 w-0 overflow-hidden"
            }`}
          >
            <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center ring-1 ring-white/15">
              <WalletCards className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-sm font-semibold text-white">Mensalidades</h1>
          </div>

          <button
            type="button"
            aria-label={isOpen ? "Fechar sidebar" : "Abrir sidebar"}
            onClick={onToggle}
            className={`h-9 w-9 rounded-lg flex items-center justify-center ${
              isOpen
                ? "text-(--color-sidebar-muted) hover:bg-white/10 hover:text-white"
                : "bg-white/15 text-white hover:bg-white/20"
            }`}
          >
            {isOpen ? (
              <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </header>

       
        <nav className="flex flex-col gap-2 p-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                title={!isOpen ? item.label : ""}
                aria-current={isActive ? "page" : undefined}
                onClick={() => onNavigate(item.id as PageId)}
                className={`flex w-full items-center gap-3 p-2 rounded-lg text-left transition-colors ${
                  isActive
                    ? "bg-(--color-sidebar-active) text-white shadow-sm"
                    : "text-(--color-sidebar-muted) hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />

                <span
                  className={`whitespace-nowrap transition-all ${
                    isOpen ? "opacity-100" : "opacity-0 w-0 overflow-hidden"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

     
      <div className="border-t border-white/10 p-2">
        <div
          className={`flex items-center gap-3 p-2 rounded-lg ${
            isOpen ? "" : "justify-center"
          }`}
        >
          <img
            src="https://i.pravatar.cc/40"
            alt="User"
            className="h-10 w-10 rounded-full"
          />

          <div
            className={`flex flex-col transition-all ${
              isOpen ? "opacity-100" : "opacity-0 w-0 overflow-hidden"
            }`}
          >
            <span className="text-sm font-medium">Janiele</span>
            <span className="text-xs text-(--color-sidebar-muted)">Admin</span>
          </div>
        </div>

        <button
          type="button"
          className={`mt-2 w-full flex items-center gap-3 p-2 rounded-lg text-(--color-error) hover:bg-[#EF4444]/15 transition ${
            isOpen ? "" : "justify-center"
          }`}
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />

          <span
            className={`transition-all ${
              isOpen ? "opacity-100" : "opacity-0 w-0 overflow-hidden"
            }`}
          >
            Sair
          </span>
        </button>
      </div>
    </aside>
  );
};
