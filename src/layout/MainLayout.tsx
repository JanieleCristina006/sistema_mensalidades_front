import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { LayoutDashboard, Menu, Moon, Sun } from "lucide-react";

import { Sidebar } from "../components/Sidebar";
import { getInitials } from "../components/ui/AvatarInitials";
import { useTheme } from "../context/ThemeContext";
import { getAuthUser } from "../utils/authToken";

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

const getFirstText = (...values: Array<string | null | undefined>) =>
  values.find((value) => value?.trim())?.trim() ?? "";

const getFirstName = (name: string) => name.split(/\s+/)[0] || name;

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Bom dia";
  }

  if (hour < 18) {
    return "Boa tarde";
  }

  return "Boa noite";
};

const getTodayLabel = () =>
  new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    weekday: "long",
  }).format(new Date());

const formatUserRole = (role?: string | null) => {
  const normalizedRole = role?.trim();

  if (!normalizedRole) {
    return "Admin";
  }

  if (normalizedRole.toUpperCase() === "VISITANTE") {
    return "Visitante";
  }

  if (normalizedRole.toUpperCase() === "ADMIN") {
    return "Admin";
  }

  return normalizedRole;
};

type HeaderAvatarProps = {
  avatar: string;
  name: string;
};

const HeaderAvatar = ({ avatar, name }: HeaderAvatarProps) => {
  const [hasImageError, setHasImageError] = useState(false);

  if (avatar && !hasImageError) {
    return (
      <img
        src={avatar}
        alt={name}
        onError={() => setHasImageError(true)}
        className="h-8 w-8 shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--color-primary-soft) text-xs font-bold text-(--color-primary)">
      {getInitials(name) || "AD"}
    </div>
  );
};

export const MainLayout = ({ children }: Props) => {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window === "undefined" ? true : window.innerWidth >= 768,
  );
  const { isDarkMode, toggleTheme } = useTheme();

  const location = useLocation();
  const authUser = getAuthUser();

  const currentTitle =
    pageTitles[location.pathname] || "Dashboard";
  const adminName =
    getFirstText(authUser?.nome, authUser?.name) ||
    authUser?.email?.split("@")[0] ||
    "Administrador";
  const adminAvatar = getFirstText(
    authUser?.avatar,
    authUser?.foto,
    authUser?.imagem,
    authUser?.photo,
  );
  const adminRole = formatUserRole(authUser?.role);
  const welcomeMessage = `${getGreeting()}, ${getFirstName(adminName)}`;
  const todayLabel = getTodayLabel();

  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, [location.pathname]);

  return (
    <div className="flex h-dvh overflow-hidden bg-[var(--color-background)]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Fechar menu"
          className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-[1px] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((isOpen) => !isOpen)}
      />

      <main className="flex h-dvh min-w-0 flex-1 flex-col overflow-hidden bg-[var(--color-background)]">
        <header className="z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              aria-label="Abrir menu"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-(--color-text-primary) transition-colors hover:bg-(--color-background) md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <LayoutDashboard
              className="hidden h-5 w-5 shrink-0 text-(--color-primary) sm:block"
              aria-hidden="true"
            />

            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold text-(--color-text-primary)">
                {currentTitle}
              </h1>
              <p className="hidden truncate text-xs font-medium text-(--color-text-secondary) sm:block">
                {welcomeMessage} - {todayLabel}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-(--color-text-primary) sm:gap-4">
            <button
              type="button"
              aria-label={
                isDarkMode ? "Ativar modo claro" : "Ativar modo noturno"
              }
              title={isDarkMode ? "Modo claro" : "Modo noturno"}
              onClick={toggleTheme}
              className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-(--color-background) transition-colors"
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <div className="flex items-center gap-3 border-l border-(--color-border) pl-3 sm:pl-4">
              <div className="hidden min-w-0 text-right leading-tight sm:block">
                <p className="text-sm font-semibold text-(--color-text-primary)">
                  {adminName}
                </p>
                <p className="text-xs font-medium text-(--color-text-secondary)">
                  {adminRole}
                </p>
              </div>

              <HeaderAvatar avatar={adminAvatar} name={adminName} />
            </div>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[var(--color-background)]">
          {children}
        </div>
      </main>
    </div>
  );
};
