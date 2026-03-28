import { useEffect, useState } from 'react';
import { Map } from '../../components/Map';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Badge } from '../../components/ui/badge';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { getDevices, addDevice, updateDevice, deleteDevice, Device } from '../../services/api';
import { mockDevices } from '../../services/mockData';
import { Plus, Edit, Trash2, MapPin, AlertCircle, Check } from 'lucide-react';
import { toast } from 'sonner';

export function MapManagement() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(true);

  const [formData, setFormData] = useState({
    device_id: '',
    location_name: '',
    latitude: '',
    longitude: '',
    status: 'normal' as Device['status'],
    water_level: '0',
    battery_level: '100',
  });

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

  const handleAdd = async () => {
    try {
      const newDevice = {
        device_id: formData.device_id,
        location_name: formData.location_name,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        status: formData.status,
        water_level: parseInt(formData.water_level),
        battery_level: parseInt(formData.battery_level),
      };

      if (useMockData) {
        // Mock add
        const mockDevice: Device = {
          ...newDevice,
          id: devices.length + 1,
          last_update: new Date().toISOString(),
        };
        setDevices([...devices, mockDevice]);
        toast.success('Device added successfully');
      } else {
        const result = await addDevice(newDevice);
        if (result.success) {
          toast.success('Device added successfully');
          fetchDevices();
        } else {
          toast.error(result.message || 'Failed to add device');
        }
      }

      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Failed to add device');
    }
  };

  const handleEdit = async () => {
    if (!selectedDevice) return;

    try {
      const updates = {
        device_id: formData.device_id,
        location_name: formData.location_name,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        status: formData.status,
        water_level: parseInt(formData.water_level),
        battery_level: parseInt(formData.battery_level),
      };

      if (useMockData) {
        // Mock update
        setDevices(devices.map(d => 
          d.id === selectedDevice.id 
            ? { ...d, ...updates, last_update: new Date().toISOString() }
            : d
        ));
        toast.success('Device updated successfully');
      } else {
        const result = await updateDevice(selectedDevice.id, updates);
        if (result.success) {
          toast.success('Device updated successfully');
          fetchDevices();
        } else {
          toast.error(result.message || 'Failed to update device');
        }
      }

      setIsEditDialogOpen(false);
      setSelectedDevice(null);
      resetForm();
    } catch (error) {
      toast.error('Failed to update device');
    }
  };

  const handleDelete = async (device: Device) => {
    if (!confirm(`Are you sure you want to delete ${device.location_name}?`)) return;

    try {
      if (useMockData) {
        // Mock delete
        setDevices(devices.filter(d => d.id !== device.id));
        toast.success('Device deleted successfully');
      } else {
        const result = await deleteDevice(device.id);
        if (result.success) {
          toast.success('Device deleted successfully');
          fetchDevices();
        } else {
          toast.error(result.message || 'Failed to delete device');
        }
      }
    } catch (error) {
      toast.error('Failed to delete device');
    }
  };

  const openEditDialog = (device: Device) => {
    setSelectedDevice(device);
    setFormData({
      device_id: device.device_id,
      location_name: device.location_name,
      latitude: device.latitude.toString(),
      longitude: device.longitude.toString(),
      status: device.status,
      water_level: device.water_level.toString(),
      battery_level: device.battery_level.toString(),
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      device_id: '',
      location_name: '',
      latitude: '',
      longitude: '',
      status: 'normal',
      water_level: '0',
      battery_level: '100',
    });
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
          <h1 className="text-3xl font-bold">Map Management</h1>
          <p className="text-muted-foreground">
            Add, edit, or remove drainage monitoring devices
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Device
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Device</DialogTitle>
              <DialogDescription>
                Enter the device details to add it to the monitoring system
              </DialogDescription>
            </DialogHeader>
            <DeviceForm formData={formData} setFormData={setFormData} onSubmit={handleAdd} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Map View */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Device Locations ({devices.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Map 
            devices={devices} 
            height="500px"
            onDeviceClick={(device) => openEditDialog(device)}
          />
          <Alert className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Click on any marker on the map to edit that device's details
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Device List */}
      <Card>
        <CardHeader>
          <CardTitle>All Devices</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {devices.map((device) => (
              <div
                key={device.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold">{device.location_name}</h3>
                    <Badge variant={getStatusVariant(device.status)}>
                      {device.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">ID:</span> {device.device_id}
                    </div>
                    <div>
                      <span className="font-medium">Water:</span> {device.water_level}%
                    </div>
                    <div>
                      <span className="font-medium">Battery:</span> {device.battery_level}%
                    </div>
                    <div>
                      <span className="font-medium">Location:</span> {device.latitude.toFixed(4)}, {device.longitude.toFixed(4)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(device)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(device)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Device</DialogTitle>
            <DialogDescription>
              Update the device details
            </DialogDescription>
          </DialogHeader>
          <DeviceForm formData={formData} setFormData={setFormData} onSubmit={handleEdit} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DeviceForm({ formData, setFormData, onSubmit }: any) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="device_id">Device ID</Label>
          <Input
            id="device_id"
            value={formData.device_id}
            onChange={(e) => setFormData({ ...formData, device_id: e.target.value })}
            placeholder="DRN-001"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="location_name">Location Name</Label>
          <Input
            id="location_name"
            value={formData.location_name}
            onChange={(e) => setFormData({ ...formData, location_name: e.target.value })}
            placeholder="Manila City Hall"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="latitude">Latitude</Label>
          <Input
            id="latitude"
            type="number"
            step="0.0001"
            value={formData.latitude}
            onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
            placeholder="14.5995"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="longitude">Longitude</Label>
          <Input
            id="longitude"
            type="number"
            step="0.0001"
            value={formData.longitude}
            onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
            placeholder="120.9842"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="water_level">Water Level (%)</Label>
          <Input
            id="water_level"
            type="number"
            min="0"
            max="100"
            value={formData.water_level}
            onChange={(e) => setFormData({ ...formData, water_level: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="battery_level">Battery (%)</Label>
          <Input
            id="battery_level"
            type="number"
            min="0"
            max="100"
            value={formData.battery_level}
            onChange={(e) => setFormData({ ...formData, battery_level: e.target.value })}
            required
          />
        </div>
      </div>

      <Button onClick={onSubmit} className="w-full gap-2">
        <Check className="h-4 w-4" />
        Save Device
      </Button>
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
