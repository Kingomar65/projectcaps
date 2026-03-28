import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Map } from '../components/Map';
import { Weather } from '../components/Weather';
import { StatsCard } from '../components/StatsCard';
import { AlertsList } from '../components/AlertsList';
import { Button } from '../components/ui/button';
import { getDevices, getStats, getAlerts, Device, SystemStats, Alert } from '../services/api';
import { mockDevices, mockStats, mockAlerts } from '../services/mockData';
import { Droplets, Activity, AlertTriangle, Battery, Lock } from 'lucide-react';

export function PublicDashboard() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(true); // Toggle for mock/real data

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      
      if (useMockData) {
        // Use mock data for development
        setDevices(mockDevices);
        setStats(mockStats);
        setAlerts(mockAlerts.filter(a => !a.resolved));
      } else {
        // Fetch from real API
        const [devicesData, statsData, alertsData] = await Promise.all([
          getDevices(),
          getStats(),
          getAlerts(10),
        ]);
        setDevices(devicesData);
        setStats(statsData);
        setAlerts(alertsData.filter(a => !a.resolved));
      }
      
      setLoading(false);
    }

    fetchData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [useMockData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Droplets className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Smart Drainage Monitor</h1>
                <p className="text-sm text-muted-foreground">Real-time IoT Infrastructure Monitoring</p>
              </div>
            </div>
            <Link to="/login">
              <Button variant="outline" className="gap-2">
                <Lock className="h-4 w-4" />
                Admin Login
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Devices"
            value={stats?.total_devices || 0}
            icon={Activity}
            color="blue"
          />
          <StatsCard
            title="Active Alerts"
            value={stats?.active_alerts || 0}
            icon={AlertTriangle}
            color="amber"
          />
          <StatsCard
            title="Avg Water Level"
            value={`${stats?.avg_water_level || 0}%`}
            icon={Droplets}
            color={stats && stats.avg_water_level > 60 ? 'amber' : 'green'}
          />
          <StatsCard
            title="Avg Battery"
            value={`${stats?.avg_battery_level || 0}%`}
            icon={Battery}
            color={stats && stats.avg_battery_level < 30 ? 'red' : 'green'}
          />
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-border rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-600">{stats?.normal_devices || 0}</div>
            <div className="text-sm text-muted-foreground mt-1">Normal</div>
          </div>
          <div className="bg-white border border-border rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-amber-600">{stats?.warning_devices || 0}</div>
            <div className="text-sm text-muted-foreground mt-1">Warning</div>
          </div>
          <div className="bg-white border border-border rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-red-600">{stats?.critical_devices || 0}</div>
            <div className="text-sm text-muted-foreground mt-1">Critical</div>
          </div>
          <div className="bg-white border border-border rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-gray-600">{stats?.offline_devices || 0}</div>
            <div className="text-sm text-muted-foreground mt-1">Offline</div>
          </div>
        </div>

        {/* Map and Weather */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-border p-4">
              <h2 className="text-lg font-semibold mb-4">Device Locations</h2>
              <Map devices={devices} height="500px" />
            </div>
          </div>
          <div>
            <Weather />
          </div>
        </div>

        {/* Alerts */}
        <AlertsList alerts={alerts} />

        {/* Footer Note */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>ℹ️ Public Dashboard:</strong> This is a read-only view of the drainage monitoring system. 
            For device management and system administration, please <Link to="/login" className="underline font-semibold">log in to the admin panel</Link>.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>© 2026 Smart Drainage Monitoring System. All rights reserved.</p>
          <p className="mt-2">Powered by IoT Technology, Leaflet.js & Open-Meteo API</p>
        </div>
      </footer>
    </div>
  );
}
