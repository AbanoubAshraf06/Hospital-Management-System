import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  authFetch,
  clearAuthStorage,
  getAccessToken,
  logoutRequest,
  refreshAccessToken,
  setAccessToken,
} from "../utils/auth";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());
  const [isCheckingAuth, setIsCheckingAuth] = useState(() => Boolean(readStoredUser()));

  useEffect(() => {
    let active = true;
    const storedUser = readStoredUser();

    if (!storedUser) {
      return;
    }

    (async () => {
      try {
        await refreshAccessToken();
        if (active) {
          setUser(storedUser);
        }
      } catch {
        if (active) {
          clearAuthStorage();
          setUser(null);
        }
      } finally {
        if (active) {
          setIsCheckingAuth(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const loginSuccess = useCallback((token, userData) => {
    setAccessToken(token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && getAccessToken()),
        isCheckingAuth,
        loginSuccess,
        logout,
        authFetch,
        refreshAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
