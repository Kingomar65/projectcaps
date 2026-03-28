// Mock API functions - simulates backend PHP/MySQL responses
// In production, these would be actual API calls to PHP endpoints

export interface DrainageDevice {
  id: number;
  drainage_id: string;
  name: string;
  latitude: number;
  longitude: number;
  water_detected: number;
  float_switch: number;
  motor_status: string;
  battery_level: number;
  last_update: string;
  description?: string;
  status: 'normal' | 'warning' | 'critical';
}

export interface Alert {
  id: number;
  drainage_id: string;
  type: 'flood' | 'water' | 'maintenance' | 'system';
  message: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface MaintenanceAlert {
  id: number;
  drainage_id: string;
  issue: string;
  severity: 'low' | 'medium' | 'high';
  date_detected: string;
  status: 'pending' | 'fixed';
}

export interface WeatherData {
  temperature: number;
  windspeed: number;
  rain_probability?: number;
  rain_forecast?: string;
}

// Mock drainage devices data
const mockDevices: DrainageDevice[] = [
  {
    id: 1,
    drainage_id: "DRN-001",
    name: "Main Street Drainage",
    latitude: 14.6042,
    longitude: 121.0954,
    water_detected: 0,
    float_switch: 0,
    motor_status: "Idle",
    battery_level: 85,
    last_update: "2026-03-08 14:30:00",
    description: "Primary drainage system on Main Street",
    status: 'normal'
  },
  {
    id: 2,
    drainage_id: "DRN-002",
    name: "Central Park Drainage",
    latitude: 14.5995,
    longitude: 121.0988,
    water_detected: 1,
    float_switch: 0,
    motor_status: "Running",
    battery_level: 45,
    last_update: "2026-03-08 14:28:00",
    description: "Drainage near Central Park",
    status: 'warning'
  },
  {
    id: 3,
    drainage_id: "DRN-003",
    name: "River Side Drainage",
    latitude: 14.6080,
    longitude: 121.1020,
    water_detected: 1,
    float_switch: 1,
    motor_status: "Running",
    battery_level: 92,
    last_update: "2026-03-08 14:32:00",
    description: "Flood-prone area near river",
    status: 'critical'
  },
  {
    id: 4,
    drainage_id: "DRN-004",
    name: "Market Area Drainage",
    latitude: 14.6020,
    longitude: 121.1040,
    water_detected: 0,
    float_switch: 0,
    motor_status: "Idle",
    battery_level: 28,
    last_update: "2026-03-08 14:25:00",
    description: "Drainage in market district",
    status: 'warning'
  },
  {
    id: 5,
    drainage_id: "DRN-005",
    name: "School Zone Drainage",
    latitude: 14.6055,
    longitude: 121.0970,
    water_detected: 0,
    float_switch: 0,
    motor_status: "Idle",
    battery_level: 78,
    last_update: "2026-03-08 14:31:00",
    description: "Near elementary school",
    status: 'normal'
  }
];

// Mock alerts data
const mockAlerts: Alert[] = [
  {
    id: 1,
    drainage_id: "DRN-003",
    type: "flood",
    message: "Flood alert detected at River Side Drainage",
    timestamp: "2026-03-08 14:32:00",
    severity: "critical"
  },
  {
    id: 2,
    drainage_id: "DRN-002",
    type: "water",
    message: "Water detected at Central Park Drainage",
    timestamp: "2026-03-08 14:28:00",
    severity: "warning"
  },
  {
    id: 3,
    drainage_id: "DRN-003",
    type: "system",
    message: "Robotic cleaning mechanism activated",
    timestamp: "2026-03-08 14:18:00",
    severity: "info"
  },
  {
    id: 4,
    drainage_id: "DRN-004",
    type: "maintenance",
    message: "Low battery alert at Market Area Drainage",
    timestamp: "2026-03-08 14:10:00",
    severity: "warning"
  },
  {
    id: 5,
    drainage_id: "DRN-001",
    type: "system",
    message: "System check completed successfully",
    timestamp: "2026-03-08 13:55:00",
    severity: "info"
  }
];

// Mock maintenance alerts
const mockMaintenanceAlerts: MaintenanceAlert[] = [
  {
    id: 1,
    drainage_id: "DRN-004",
    issue: "Battery level critical - maintenance required",
    severity: "high",
    date_detected: "2026-03-08 14:10:00",
    status: "pending"
  },
  {
    id: 2,
    drainage_id: "DRN-002",
    issue: "Battery level below 50%",
    severity: "medium",
    date_detected: "2026-03-08 12:30:00",
    status: "pending"
  }
];

// API functions
export const getDevices = async (): Promise<DrainageDevice[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  return [...mockDevices];
};

export const getAlerts = async (): Promise<Alert[]> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  return [...mockAlerts];
};

export const getMaintenanceAlerts = async (): Promise<MaintenanceAlert[]> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  return [...mockMaintenanceAlerts];
};

export const getWeather = async (): Promise<WeatherData> => {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=14.60&longitude=121.10&current_weather=true"
    );
    const data = await response.json();
    const w = data.current_weather;
    
    return {
      temperature: w.temperature,
      windspeed: w.windspeed,
      rain_probability: Math.floor(Math.random() * 100),
      rain_forecast: w.temperature > 30 ? "Low chance of rain" : "Possible rain expected"
    };
  } catch (error) {
    // Fallback data if API fails
    return {
      temperature: 28,
      windspeed: 12,
      rain_probability: 45,
      rain_forecast: "Possible rain expected"
    };
  }
};

export const getSystemStats = async () => {
  const devices = await getDevices();
  const alerts = await getAlerts();
  
  const activeDevices = devices.filter(d => d.battery_level > 30).length;
  const floodAlertsToday = alerts.filter(a => a.type === 'flood').length;
  const maintenanceNeeded = devices.filter(d => d.battery_level < 30).length;
  const lowBattery = devices.filter(d => d.battery_level < 30).length;
  
  return {
    totalDevices: devices.length,
    activeDevices,
    floodAlerts: floodAlertsToday,
    maintenanceAlerts: maintenanceNeeded,
    lowBattery
  };
};

// Admin functions
export const addDevice = async (device: Omit<DrainageDevice, 'id'>): Promise<DrainageDevice> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const newDevice = { ...device, id: mockDevices.length + 1 };
  mockDevices.push(newDevice);
  return newDevice;
};

export const updateDevice = async (id: number, updates: Partial<DrainageDevice>): Promise<DrainageDevice> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const index = mockDevices.findIndex(d => d.id === id);
  if (index !== -1) {
    mockDevices[index] = { ...mockDevices[index], ...updates };
    return mockDevices[index];
  }
  throw new Error('Device not found');
};

export const deleteDevice = async (id: number): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const index = mockDevices.findIndex(d => d.id === id);
  if (index !== -1) {
    mockDevices.splice(index, 1);
  }
};

export const login = async (username: string, password: string): Promise<boolean> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  // Mock authentication - in production this would call PHP backend
  return username === "admin" && password === "admin123";
};
