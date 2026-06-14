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
  UserCog,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { clearAuthToken } from "../utils/authToken";
import { Tooltip } from "./ui/Tooltip";

type SidebarProps = {
  isOpen: boolean;
  onToggle: () => void;
};

export const Sidebar = ({
  isOpen,
  onToggle,
}: SidebarProps) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuthToken();
    toast.success("Sessão encerrada com sucesso.");
    navigate("/", { replace: true });
  };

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
      path: "/pagamentos",
      label: "Pagamentos",
      icon: DollarSign,
    },
    {
      path: "/assinaturas",
      label: "Assinaturas",
      icon: CreditCard,
    },
    {
      path: "/administradores",
      label: "Administradores",
      icon: ShieldCheck,
    },
    {
      path: "/minha-conta",
      label: "Minha conta",
      icon: UserCog,
    },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-64 shrink-0 flex-col justify-between overflow-hidden bg-[linear-gradient(180deg,var(--color-sidebar-start)_0%,var(--color-sidebar-end)_100%)] text-white shadow-2xl transition-[transform,width] duration-300 xl:static xl:z-auto xl:h-screen xl:translate-x-0 xl:shadow-none ${
        isOpen ? "translate-x-0 xl:w-64" : "-translate-x-full xl:w-16"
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

          <Tooltip
            content={isOpen ? "Recolher menu" : "Expandir menu"}
            side={isOpen ? "bottom" : "right"}
          >
            <button
              type="button"
              aria-label={isOpen ? "Recolher menu" : "Expandir menu"}
              onClick={onToggle}
              className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                isOpen
                  ? "text-(--color-sidebar-muted) hover:bg-(--color-sidebar-hover) hover:text-white"
                  : "bg-white/15 text-white hover:bg-white/20"
              }`}
            >
              {isOpen ? (
                <PanelLeftClose className="h-5 w-5" />
              ) : (
                <PanelLeftOpen className="h-5 w-5" />
              )}
            </button>
          </Tooltip>
        </header>

        {/* MENU */}
        <nav className="flex flex-col gap-2 p-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Tooltip
                key={item.path}
                content={item.label}
                side="right"
                disabled={isOpen}
              >
                <NavLink
                  to={item.path}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    `flex w-full items-center gap-3 p-2 rounded-lg text-left transition-colors ${
                      isActive
                        ? "bg-(--color-sidebar-active) text-white shadow-sm"
                        : "text-(--color-sidebar-muted) hover:bg-(--color-sidebar-hover) hover:text-white"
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
              </Tooltip>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-2">
        <Tooltip
          content="Sair"
          side="right"
          disabled={isOpen}
        >
          <button
            type="button"
            aria-label="Sair"
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 p-2 rounded-lg text-(--color-error) hover:bg-[#EF4444]/15 transition ${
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
        </Tooltip>
      </div>
    </aside>
  );
};
