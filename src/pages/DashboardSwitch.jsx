import React, { lazy } from "react";
import { useLiteMode } from "@/components/lite/LiteMode";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const DashboardLite = lazy(() => import("@/pages/DashboardLite"));

/** Affiche le tableau de bord léger quand le mode léger est activé. */
export default function DashboardSwitch() {
  const { isLiteMode } = useLiteMode();
  return isLiteMode ? <DashboardLite /> : <Dashboard />;
}