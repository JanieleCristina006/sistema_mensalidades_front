const TOKEN_KEY = "token";
const USER_KEY = "auth_user";

export type AuthUser = {
  avatar?: string | null;
  email?: string | null;
  foto?: string | null;
  id?: number | string;
  imagem?: string | null;
  name?: string | null;
  nome?: string | null;
  photo?: string | null;
  role?: string | null;
};

const getStoredUser = (storage: Storage) => {
  const user = storage.getItem(USER_KEY);

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user) as AuthUser;
  } catch {
    storage.removeItem(USER_KEY);
    return null;
  }
};

export const getAuthToken = () => {
  const sessionToken = sessionStorage.getItem(TOKEN_KEY);
  const localToken = localStorage.getItem(TOKEN_KEY);

  if (sessionToken) {
    return sessionToken;
  }

  if (localToken) {
    sessionStorage.setItem(TOKEN_KEY, localToken);
    return localToken;
  }

  return null;
};

export const getAuthUser = () => {
  const sessionUser = getStoredUser(sessionStorage);

  if (sessionUser) {
    return sessionUser;
  }

  const localUser = getStoredUser(localStorage);

  if (localUser) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(localUser));
    return localUser;
  }

  return null;
};

export const isGuestUser = () => {
  const user = getAuthUser();

  return (
    String(user?.id ?? "").toLowerCase() === "guest" ||
    String(user?.role ?? "").toUpperCase() === "VISITANTE"
  );
};

export const setAuthToken = (token: string, user?: AuthUser | null) => {
  sessionStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(TOKEN_KEY, token);

  if (user) {
    const userData = JSON.stringify(user);

    sessionStorage.setItem(USER_KEY, userData);
    localStorage.setItem(USER_KEY, userData);
    return;
  }

  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(USER_KEY);
};

export const clearAuthToken = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(USER_KEY);
};
