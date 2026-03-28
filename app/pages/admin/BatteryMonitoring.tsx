import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { getDevices, Device } from '../../services/api';
import { mockDevices } from '../../services/mockData';
import { Battery, BatteryLow, BatteryWarning, Download, RefreshCw, TrendingDown, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export function BatteryMonitoring() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(true);

  useEffect(() => {
    fetchDevices();
  }, [useMockData]);

  const fetchDevices = async () => {
    setLoading(true);
    if (useMockData) {
      setDevices(mockDevices);
    } else {
      const data = await getDevices();
      setDevices(data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading battery data...</p>
        </div>
      </div>
    );
  }

  // Sort devices by battery level (lowest first)
  const sortedDevices = [...devices].sort((a, b) => a.battery_level - b.battery_level);

  // Categorize devices by battery level
  const critical = devices.filter((d) => d.battery_level < 20);
  const low = devices.filter((d) => d.battery_level >= 20 && d.battery_level < 40);
  const medium = devices.filter((d) => d.battery_level >= 40 && d.battery_level < 70);
  const good = devices.filter((d) => d.battery_level >= 70);

  const avgBattery = devices.reduce((sum, d) => sum + d.battery_level, 0) / devices.length;

  // Chart data
  const chartData = sortedDevices.map((device) => ({
    name: device.device_id,
    battery: device.battery_level,
    location: device.location_name,
  }));

  const exportToCSV = () => {
    const headers = ['Device ID', 'Location', 'Battery Level (%)', 'Status', 'Last Update'];
    const rows = sortedDevices.map((device) => [
      device.device_id,
      device.location_name,
      device.battery_level,
      getBatteryStatus(device.battery_level),
      new Date(device.last_update).toLocaleString(),
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `battery-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Battery Monitoring</h1>
          <p className="text-muted-foreground">Track device battery levels and replacement schedules</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchDevices} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={exportToCSV} className="gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <Battery className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">{Math.round(avgBattery)}%</div>
            <div className="text-xs text-muted-foreground mt-1">Average Battery</div>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-green-600">{good.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Good (≥70%)</div>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-blue-600">{medium.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Medium (40-69%)</div>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-amber-600">{low.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Low (20-39%)</div>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-red-600">{critical.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Critical (<20%)</div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Battery Alert */}
      {critical.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Critical Battery Levels - Immediate Replacement Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {critical.map((device) => (
                <div
                  key={device.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200"
                >
                  <div className="flex items-center gap-3">
                    <BatteryLow className="h-5 w-5 text-red-600" />
                    <div>
                      <div className="font-semibold">{device.location_name}</div>
                      <div className="text-sm text-muted-foreground">{device.device_id}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={device.battery_level} className="w-32" />
                    <Badge variant="destructive">{device.battery_level}%</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Battery Level Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Battery Levels Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border border-border rounded-lg shadow-lg">
                        <p className="font-semibold">{payload[0].payload.location}</p>
                        <p className="text-sm text-muted-foreground">{payload[0].payload.name}</p>
                        <p className="text-sm">
                          Battery: <span className="font-bold">{payload[0].value}%</span>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="battery" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBatteryColor(entry.battery)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Device List */}
      <Card>
        <CardHeader>
          <CardTitle>All Devices - Battery Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sortedDevices.map((device) => (
              <div
                key={device.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className={`p-2 rounded-lg ${getBatteryIconBg(device.battery_level)}`}>
                    {getBatteryIcon(device.battery_level)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">{device.location_name}</span>
                      <Badge variant="outline" className="text-xs">
                        {device.device_id}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 max-w-xs">
                        <Progress value={device.battery_level} />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">{device.battery_level}%</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={getBatteryBadgeVariant(device.battery_level)}>
                    {getBatteryStatus(device.battery_level)}
                  </Badge>
                  <div className="text-xs text-muted-foreground mt-1">
                    Updated {formatTimestamp(device.last_update)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getBatteryStatus(level: number): string {
  if (level < 20) return 'Critical';
  if (level < 40) return 'Low';
  if (level < 70) return 'Medium';
  return 'Good';
}

function getBatteryColor(level: number): string {
  if (level < 20) return '#ef4444';
  if (level < 40) return '#f59e0b';
  if (level < 70) return '#3b82f6';
  return '#10b981';
}

function getBatteryIcon(level: number) {
  if (level < 20) return <BatteryLow className="h-5 w-5 text-red-600" />;
  if (level < 40) return <BatteryWarning className="h-5 w-5 text-amber-600" />;
  return <Battery className="h-5 w-5 text-green-600" />;
}

function getBatteryIconBg(level: number): string {
  if (level < 20) return 'bg-red-100';
  if (level < 40) return 'bg-amber-100';
  if (level < 70) return 'bg-blue-100';
  return 'bg-green-100';
}

function getBatteryBadgeVariant(level: number): 'default' | 'destructive' | 'outline' | 'secondary' {
  if (level < 20) return 'destructive';
  if (level < 40) return 'default';
  return 'secondary';
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return date.toLocaleDateString();
}
