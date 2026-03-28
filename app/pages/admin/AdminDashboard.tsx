import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { StatsCard } from '../../components/StatsCard';
import { Map } from '../../components/Map';
import { Weather } from '../../components/Weather';
import { AlertsList } from '../../components/AlertsList';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Badge } from '../../components/ui/badge';
import { getDevices, getStats, getAlerts, Device, SystemStats, Alert } from '../../services/api';
import { mockDevices, mockStats, mockAlerts } from '../../services/mockData';
import { 
  Droplets, 
  Activity, 
  AlertTriangle, 
  Battery, 
  RefreshCw,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

export function AdminDashboard() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [useMockData, setUseMockData] = useState(true);

  const fetchData = async () => {
    const isInitialLoad = loading;
    if (!isInitialLoad) setRefreshing(true);

    if (useMockData) {
      setDevices(mockDevices);
      setStats(mockStats);
      setAlerts(mockAlerts.filter(a => !a.resolved));
    } else {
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
    setRefreshing(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [useMockData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const criticalDevices = devices.filter(d => d.status === 'critical');
  const lowBatteryDevices = devices.filter(d => d.battery_level < 30);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Real-time monitoring and system management
          </p>
        </div>
        <Button
          onClick={fetchData}
          disabled={refreshing}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

      {/* Device Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Normal</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">{stats?.normal_devices || 0}</div>
            <Progress value={(stats?.normal_devices || 0) / (stats?.total_devices || 1) * 100} className="mt-3" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Warning</span>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </div>
            <div className="text-3xl font-bold text-amber-600">{stats?.warning_devices || 0}</div>
            <Progress value={(stats?.warning_devices || 0) / (stats?.total_devices || 1) * 100} className="mt-3" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Critical</span>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </div>
            <div className="text-3xl font-bold text-red-600">{stats?.critical_devices || 0}</div>
            <Progress value={(stats?.critical_devices || 0) / (stats?.total_devices || 1) * 100} className="mt-3" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Offline</span>
              <Activity className="h-4 w-4 text-gray-600" />
            </div>
            <div className="text-3xl font-bold text-gray-600">{stats?.offline_devices || 0}</div>
            <Progress value={(stats?.offline_devices || 0) / (stats?.total_devices || 1) * 100} className="mt-3" />
          </CardContent>
        </Card>
      </div>

      {/* Critical Alerts */}
      {criticalDevices.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Critical Devices Requiring Immediate Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {criticalDevices.map(device => (
                <div key={device.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200">
                  <div>
                    <div className="font-semibold">{device.location_name}</div>
                    <div className="text-sm text-muted-foreground">
                      Water Level: {device.water_level}% | Battery: {device.battery_level}%
                    </div>
                  </div>
                  <Badge variant="destructive">Critical</Badge>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link to="/admin/status">
                <Button variant="outline" className="w-full">
                  View All Devices
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Map */}
          <Card>
            <CardHeader>
              <CardTitle>Device Locations</CardTitle>
            </CardHeader>
            <CardContent>
              <Map devices={devices} height="450px" />
            </CardContent>
          </Card>

          {/* Recent Alerts */}
          <AlertsList alerts={alerts} maxHeight="400px" />
        </div>

        <div className="space-y-6">
          {/* Weather */}
          <Weather />

          {/* Low Battery Devices */}
          {lowBatteryDevices.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Battery className="h-5 w-5" />
                  Low Battery Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lowBatteryDevices.map(device => (
                    <div key={device.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div className="flex-1">
                        <div className="font-semibold text-sm">{device.location_name}</div>
                        <Progress value={device.battery_level} className="mt-2" />
                      </div>
                      <Badge variant="destructive" className="ml-3">
                        {device.battery_level}%
                      </Badge>
                    </div>
                  ))}
                </div>
                <Link to="/admin/battery">
                  <Button variant="outline" className="w-full mt-4">
                    Battery Dashboard
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link to="/admin/map">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Droplets className="h-4 w-4" />
                  Add New Device
                </Button>
              </Link>
              <Link to="/admin/maintenance">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Activity className="h-4 w-4" />
                  Schedule Maintenance
                </Button>
              </Link>
              <Link to="/admin/alerts">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  View All Alerts
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
