import { createBrowserRouter } from "react-router";
import { PublicDashboard } from "./pages/PublicDashboard";
import { LoginPage } from "./pages/LoginPage";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { MapManagement } from "./pages/admin/MapManagement";
import { DrainageStatus } from "./pages/admin/DrainageStatus";
import { AlertsLogs } from "./pages/admin/AlertsLogs";
import { BatteryMonitoring } from "./pages/admin/BatteryMonitoring";
import { MaintenanceAlerts } from "./pages/admin/MaintenanceAlerts";
import { AdminLayout } from "./components/AdminLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: PublicDashboard,
  },
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboard },
      { path: "map", Component: MapManagement },
      { path: "status", Component: DrainageStatus },
      { path: "alerts", Component: AlertsLogs },
      { path: "battery", Component: BatteryMonitoring },
      { path: "maintenance", Component: MaintenanceAlerts },
    ],
  },
]);
