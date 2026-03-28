import { Alert } from '../utils/mockApi';
import { AlertCircle, Droplet, Wrench, Activity } from 'lucide-react';

interface AlertFeedProps {
  alerts: Alert[];
  maxHeight?: string;
}

export function AlertFeed({ alerts, maxHeight = '400px' }: AlertFeedProps) {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'flood': return AlertCircle;
      case 'water': return Droplet;
      case 'maintenance': return Wrench;
      default: return Activity;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900">Recent Alerts</h3>
      </div>
      <div className="overflow-y-auto" style={{ maxHeight }}>
        {alerts.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No recent alerts
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {alerts.map((alert) => {
              const Icon = getAlertIcon(alert.type);
              const colorClass = getAlertColor(alert.severity);
              
              return (
                <div 
                  key={alert.id}
                  className={`p-3 rounded-lg border ${colorClass}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{alert.message}</p>
                      <p className="text-xs opacity-75 mt-1">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
