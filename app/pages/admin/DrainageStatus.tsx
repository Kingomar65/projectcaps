import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Progress } from '../../components/ui/progress';
import { Button } from '../../components/ui/button';
import { getDevices, Device } from '../../services/api';
import { mockDevices } from '../../services/mockData';
import { Search, Filter, Download, RefreshCw } from 'lucide-react';

export function DrainageStatus() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [filteredDevices, setFilteredDevices] = useState<Device[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('location');
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(true);

  useEffect(() => {
    fetchDevices();
  }, [useMockData]);

  useEffect(() => {
    filterAndSortDevices();
  }, [devices, searchTerm, statusFilter, sortBy]);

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

  const filterAndSortDevices = () => {
    let filtered = devices;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (device) =>
          device.location_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          device.device_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter((device) => device.status === statusFilter);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'location':
          return a.location_name.localeCompare(b.location_name);
        case 'water_level':
          return b.water_level - a.water_level;
        case 'battery_level':
          return a.battery_level - b.battery_level;
        case 'status':
          return getStatusPriority(b.status) - getStatusPriority(a.status);
        default:
          return 0;
      }
    });

    setFilteredDevices(filtered);
  };

  const exportToCSV = () => {
    const headers = ['Device ID', 'Location', 'Status', 'Water Level (%)', 'Battery (%)', 'Last Update'];
    const rows = filteredDevices.map((device) => [
      device.device_id,
      device.location_name,
      device.status,
      device.water_level,
      device.battery_level,
      new Date(device.last_update).toLocaleString(),
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `drainage-status-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading devices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Drainage Status</h1>
          <p className="text-muted-foreground">Monitor all device water levels and status</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchDevices} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={exportToCSV} className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by location or device ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="location">Location</SelectItem>
                <SelectItem value="water_level">Water Level</SelectItem>
                <SelectItem value="battery_level">Battery Level</SelectItem>
                <SelectItem value="status">Status Priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Device Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            All Devices ({filteredDevices.length} {filteredDevices.length === 1 ? 'device' : 'devices'})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Device ID</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Water Level</TableHead>
                  <TableHead>Battery</TableHead>
                  <TableHead>Last Update</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No devices found matching your filters
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDevices.map((device) => (
                    <TableRow key={device.id}>
                      <TableCell className="font-mono">{device.device_id}</TableCell>
                      <TableCell className="font-semibold">{device.location_name}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(device.status)}>{device.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span>{device.water_level}%</span>
                            <span className={getWaterLevelColor(device.water_level)}>
                              {getWaterLevelLabel(device.water_level)}
                            </span>
                          </div>
                          <Progress
                            value={device.water_level}
                            className={getWaterLevelProgressClass(device.water_level)}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span>{device.battery_level}%</span>
                          </div>
                          <Progress value={device.battery_level} />
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatTimestamp(device.last_update)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getStatusVariant(status: string): 'default' | 'destructive' | 'outline' | 'secondary' {
  switch (status) {
    case 'normal':
      return 'secondary';
    case 'warning':
      return 'default';
    case 'critical':
      return 'destructive';
    case 'offline':
      return 'outline';
    default:
      return 'outline';
  }
}

function getStatusPriority(status: string): number {
  switch (status) {
    case 'critical':
      return 4;
    case 'offline':
      return 3;
    case 'warning':
      return 2;
    case 'normal':
      return 1;
    default:
      return 0;
  }
}

function getWaterLevelLabel(level: number): string {
  if (level >= 80) return 'Critical';
  if (level >= 60) return 'High';
  if (level >= 40) return 'Moderate';
  return 'Normal';
}

function getWaterLevelColor(level: number): string {
  if (level >= 80) return 'text-red-600 font-semibold';
  if (level >= 60) return 'text-amber-600 font-semibold';
  return 'text-green-600';
}

function getWaterLevelProgressClass(level: number): string {
  if (level >= 80) return '[&>div]:bg-red-500';
  if (level >= 60) return '[&>div]:bg-amber-500';
  return '[&>div]:bg-green-500';
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return date.toLocaleString();
}
