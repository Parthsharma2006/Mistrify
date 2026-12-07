"use client";

import React, { useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { useRouter } from "next/navigation";

function CapacitorBackHandler() {
  const router = useRouter();

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    async function setupCapacitor() {
      try {
        const { Capacitor } = await import("@capacitor/core");
        if (!Capacitor.isNativePlatform()) return;
        const { App } = await import("@capacitor/app");
        const handle = await App.addListener("backButton", ({ canGoBack }) => {
          if (canGoBack) {
            router.back();
          } else {
            App.exitApp();
          }
        });
        cleanup = () => {
          handle.remove();
        };
      } catch {
        // Running in web browser; Capacitor native listener not needed
      }
    }

    setupCapacitor();
    return () => {
      cleanup?.();
    };
  }, [router]);

  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CapacitorBackHandler />
      {children}
    </SessionProvider>
  );
}
