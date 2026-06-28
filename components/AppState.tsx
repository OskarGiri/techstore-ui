"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = { id: string; name: string; email: string } | null;

type AppStateValue = {
  model: string | null;
  setModel: (model: string) => void;
  clearModel: () => void;
  user: User;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
  cartCount: number;
  refreshCart: () => Promise<void>;
};

const AppStateContext = createContext<AppStateValue | null>(null);

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}`;
}

export function AppStateProvider({
  initialModel,
  initialUser,
  children,
}: {
  initialModel: string | null;
  initialUser: User;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [model, setModelState] = useState<string | null>(initialModel);
  const [user, setUser] = useState<User>(initialUser);
  const [cartCount, setCartCount] = useState(0);

  const refreshCart = useCallback(async () => {
    const res = await fetch("/api/cart");
    if (res.ok) {
      const data = await res.json();
      setCartCount(data.items?.length ?? 0);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    fetch("/api/cart")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ignore && data) setCartCount(data.items?.length ?? 0);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const setModel = useCallback(
    (value: string) => {
      writeCookie("model", value, 60 * 60 * 24 * 30);
      setModelState(value);
      router.refresh();
    },
    [router]
  );

  const clearModel = useCallback(() => {
    writeCookie("model", "", 0);
    setModelState(null);
    router.refresh();
  }, [router]);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.refresh();
  }, [router]);

  return (
    <AppStateContext.Provider
      value={{ model, setModel, clearModel, user, refreshUser, signOut, cartCount, refreshCart }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}

export function readModelCookieClient() {
  return readCookie("model");
}
