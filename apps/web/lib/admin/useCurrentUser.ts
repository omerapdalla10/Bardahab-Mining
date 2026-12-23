"use client";

import { useEffect, useState } from "react";
import type { StaffRole } from "@bardahab/shared";
import { apiFetch } from "./api";

export interface CurrentUser {
  name: string;
  email: string;
  role: StaffRole;
}

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    apiFetch<CurrentUser>("/auth/me")
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // undefined = loading, null = signed out, CurrentUser = signed in
  return user;
}
