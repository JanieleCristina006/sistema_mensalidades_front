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

import { NavLink } from "react-router-dom";

type SidebarProps = {
  isOpen: boolean;
  onToggle: () => void;
};

export const Sidebar = ({
  isOpen,
  onToggle,
}: SidebarProps) => {
  const menuItems = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      path: "/clientes",
      label: "Clientes",
      icon: Users,
    },
    {
      path: "/planos",
      label: "Planos",
      icon: Package,
    },
    {
      path: "/assinaturas",
      label: "Assinaturas",
      icon: CreditCard,
    },
    {
      path: "/pagamentos",
      label: "Pagamentos",
      icon: DollarSign,
    },
    {
      path: "/administradores",
      label: "Administradores",
      icon: ShieldCheck,
    },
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
              <WalletCards className="h-5 w-5" />
            </div>

            <h1 className="text-sm font-semibold text-white">
              Mensalidades
            </h1>
          </div>

          <button
            type="button"
            onClick={onToggle}
            className={`h-9 w-9 rounded-lg flex items-center justify-center ${
              isOpen
                ? "text-(--color-sidebar-muted) hover:bg-white/10 hover:text-white"
                : "bg-white/15 text-white hover:bg-white/20"
            }`}
          >
            {isOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" />
            )}
          </button>
        </header>

        {/* MENU */}
        <nav className="flex flex-col gap-2 p-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={!isOpen ? item.label : ""}
                className={({ isActive }) =>
                  `flex w-full items-center gap-3 p-2 rounded-lg text-left transition-colors ${
                    isActive
                      ? "bg-(--color-sidebar-active) text-white shadow-sm"
                      : "text-(--color-sidebar-muted) hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />

                <span
                  className={`whitespace-nowrap transition-all ${
                    isOpen ? "opacity-100" : "opacity-0 w-0 overflow-hidden"
                  }`}
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* FOOTER */}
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

            <span className="text-xs text-(--color-sidebar-muted)">
              Admin
            </span>
          </div>
        </div>

        <button
          type="button"
          className={`mt-2 w-full flex items-center gap-3 p-2 rounded-lg text-(--color-error) hover:bg-[#EF4444]/15 transition ${
            isOpen ? "" : "justify-center"
          }`}
        >
          <LogOut className="h-5 w-5" />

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