"use client";

import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { AppProvider } from "@/lib/store";
import { AnalyticsEvents } from "./AnalyticsEvents";
import { PushProvider } from "./PushProvider";
import { ToastProvider } from "./Toast";

/** Keys of the retired Phone/Web toggle: the layout follows the screen now. */
const RETIRED_LAYOUT_KEYS = ["matinee-layout-v1"];

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    try {
      for (const key of RETIRED_LAYOUT_KEYS) localStorage.removeItem(key);
    } catch {
      // Storage blocked: there is nothing to clean up anyway.
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <PushProvider>
          <ToastProvider>{children}</ToastProvider>
          <AnalyticsEvents />
        </PushProvider>
      </AppProvider>
    </MotionConfig>
  );
}
