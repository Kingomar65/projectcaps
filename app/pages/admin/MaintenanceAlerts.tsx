import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { getMaintenanceRecords, getDevices, MaintenanceRecord, Device } from '../../services/api';
import { mockMaintenance, mockDevices } from '../../services/mockData';
import { Wrench, Plus, Calendar, Clock, User, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export function MaintenanceAlerts() {
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [formData, setFormData] = useState({
    device_id: '',
    maintenance_type: '',
    scheduled_date: '',
    technician: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, [useMockData]);

  const fetchData = async () => {
    setLoading(true);
    if (useMockData) {
      setMaintenance(mockMaintenance);
      setDevices(mockDevices);
    } else {
      const [maintenanceData, devicesData] = await Promise.all([
        getMaintenanceRecords(),
        getDevices(),
      ]);
      setMaintenance(maintenanceData);
      setDevices(devicesData);
    }
    setLoading(false);
  };

  const handleAddMaintenance = () => {
    const selectedDevice = devices.find((d) => d.device_id === formData.device_id);
    if (!selectedDevice) {
      toast.error('Please select a device');
      return;
    }

    const newRecord: MaintenanceRecord = {
      id: maintenance.length + 1,
      device_id: formData.device_id,
      location_name: selectedDevice.location_name,
      maintenance_type: formData.maintenance_type,
      status: 'pending',
      scheduled_date: formData.scheduled_date,
      technician: formData.technician,
      notes: formData.notes,
    };

    setMaintenance([newRecord, ...maintenance]);
    toast.success('Maintenance scheduled successfully');
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleStatusChange = (id: number, newStatus: MaintenanceRecord['status']) => {
    setMaintenance(
      maintenance.map((m) =>
        m.id === id
          ? {
              ...m,
              status: newStatus,
              completed_date: newStatus === 'completed' ? new Date().toISOString() : m.completed_date,
            }
          : m
      )
    );
    toast.success(`Status updated to ${newStatus}`);
  };

  const resetForm = () => {
    setFormData({
      device_id: '',
      maintenance_type: '',
      scheduled_date: '',
      technician: '',
      notes: '',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading maintenance records...</p>
        </div>
      </div>
    );
  }

  const filteredMaintenance =
    filterStatus === 'all'
      ? maintenance
      : maintenance.filter((m) => m.status === filterStatus);

  const stats = {
    total: maintenance.length,
    pending: maintenance.filter((m) => m.status === 'pending').length,
    inProgress: maintenance.filter((m) => m.status === 'in_progress').length,
    completed: maintenance.filter((m) => m.status === 'completed').length,
  };

  // Upcoming maintenance (next 7 days)
  const upcoming = maintenance.filter((m) => {
    if (m.status === 'completed') return false;
    const scheduledDate = new Date(m.scheduled_date);
    const now = new Date();
    const diffDays = Math.ceil((scheduledDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  });

  // Overdue maintenance
  const overdue = maintenance.filter((m) => {
    if (m.status === 'completed') return false;
    const scheduledDate = new Date(m.scheduled_date);
    const now = new Date();
    return scheduledDate < now;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Maintenance Management</h1>
          <p className="text-muted-foreground">Schedule and track device maintenance activities</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Schedule Maintenance
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Schedule New Maintenance</DialogTitle>
                <DialogDescription>
                  Create a new maintenance task for a device
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="device">Device</Label>
                  <Select value={formData.device_id} onValueChange={(value) => setFormData({ ...formData, device_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select device" />
                    </SelectTrigger>
                    <SelectContent>
                      {devices.map((device) => (
                        <SelectItem key={device.id} value={device.device_id}>
                          {device.location_name} ({device.device_id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maintenance_type">Maintenance Type</Label>
                  <Select
                    value={formData.maintenance_type}
                    onValueChange={(value) => setFormData({ ...formData, maintenance_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Battery Replacement">Battery Replacement</SelectItem>
                      <SelectItem value="Sensor Calibration">Sensor Calibration</SelectItem>
                      <SelectItem value="Cleaning & Inspection">Cleaning & Inspection</SelectItem>
                      <SelectItem value="Software Update">Software Update</SelectItem>
                      <SelectItem value="Hardware Repair">Hardware Repair</SelectItem>
                      <SelectItem value="Preventive Maintenance">Preventive Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="scheduled_date">Scheduled Date</Label>
                    <Input
                      id="scheduled_date"
                      type="datetime-local"
                      value={formData.scheduled_date}
                      onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="technician">Technician</Label>
                    <Input
                      id="technician"
                      value={formData.technician}
                      onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
                      placeholder="Enter technician name"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes or instructions..."
                    rows={3}
                  />
                </div>

                <Button onClick={handleAddMaintenance} className="w-full">
                  Schedule Maintenance
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <Wrench className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-xs text-muted-foreground mt-1">Total Tasks</div>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
            <div className="text-xs text-muted-foreground mt-1">Pending</div>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
            <div className="text-xs text-muted-foreground mt-1">In Progress</div>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-xs text-muted-foreground mt-1">Completed</div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Alerts */}
      {overdue.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              Overdue Maintenance ({overdue.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdue.map((record) => (
                <MaintenanceCard
                  key={record.id}
                  record={record}
                  onStatusChange={handleStatusChange}
                  isOverdue
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Maintenance */}
      {upcoming.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Maintenance (Next 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {upcoming.map((record) => (
                <MaintenanceCard
                  key={record.id}
                  record={record}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Maintenance Records */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Maintenance Records</CardTitle>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredMaintenance.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Wrench className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No maintenance records found</p>
              </div>
            ) : (
              filteredMaintenance.map((record) => (
                <MaintenanceCard
                  key={record.id}
                  record={record}
                  onStatusChange={handleStatusChange}
                />
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MaintenanceCard({
  record,
  onStatusChange,
  isOverdue = false,
}: {
  record: MaintenanceRecord;
  onStatusChange: (id: number, status: MaintenanceRecord['status']) => void;
  isOverdue?: boolean;
}) {
  return (
    <div
      className={`p-4 border rounded-lg ${
        isOverdue ? 'bg-red-50 border-red-200' : 'bg-background hover:bg-muted/50'
      } transition-colors`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={getStatusVariant(record.status)}>
              {record.status.replace('_', ' ')}
            </Badge>
            <span className="font-semibold">{record.location_name}</span>
            <span className="text-sm text-muted-foreground">({record.device_id})</span>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{record.maintenance_type}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Scheduled: {new Date(record.scheduled_date).toLocaleString()}</span>
            </div>
            {record.technician && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Technician: {record.technician}</span>
              </div>
            )}
            {record.completed_date && (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="h-4 w-4" />
                <span>Completed: {new Date(record.completed_date).toLocaleString()}</span>
              </div>
            )}
            {record.notes && (
              <div className="mt-2 p-2 bg-muted/50 rounded text-xs">
                <strong>Notes:</strong> {record.notes}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-1 ml-4">
          {record.status !== 'completed' && (
            <>
              {record.status === 'pending' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onStatusChange(record.id, 'in_progress')}
                >
                  Start
                </Button>
              )}
              <Button
                size="sm"
                variant="default"
                onClick={() => onStatusChange(record.id, 'completed')}
                className="gap-1"
              >
                <CheckCircle2 className="h-3 w-3" />
                Complete
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function getStatusVariant(status: string): 'default' | 'destructive' | 'outline' | 'secondary' {
  switch (status) {
    case 'pending':
      return 'default';
    case 'in_progress':
      return 'secondary';
    case 'completed':
      return 'outline';
    default:
      return 'outline';
  }
}
