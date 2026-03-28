import { Alert } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertTriangle, Info, AlertCircle, Clock } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface AlertsListProps {
  alerts: Alert[];
  maxHeight?: string;
  showAll?: boolean;
}

export function AlertsList({ alerts, maxHeight = '400px', showAll = false }: AlertsListProps) {
  const displayAlerts = showAll ? alerts : alerts.slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Recent Alerts</span>
          {!showAll && alerts.length > 5 && (
            <span className="text-sm font-normal text-muted-foreground">
              Showing 5 of {alerts.length}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea style={{ height: maxHeight }}>
          <div className="space-y-3">
            {displayAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No alerts to display
              </p>
            ) : (
              displayAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {getAlertIcon(alert.alert_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={getAlertVariant(alert.alert_type)}>
                          {alert.alert_type}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {alert.location_name}
                        </span>
                      </div>
                      <p className="text-sm text-foreground mb-2">
                        {alert.message}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatTimestamp(alert.timestamp)}
                        {alert.resolved && (
                          <Badge variant="outline" className="ml-2">
                            Resolved
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function getAlertIcon(type: string) {
  switch (type) {
    case 'critical':
      return <AlertCircle className="h-5 w-5 text-red-600" />;
    case 'warning':
      return <AlertTriangle className="h-5 w-5 text-amber-600" />;
    case 'info':
      return <Info className="h-5 w-5 text-blue-600" />;
    default:
      return <Info className="h-5 w-5 text-gray-600" />;
  }
}

function getAlertVariant(type: string): 'default' | 'destructive' | 'outline' | 'secondary' {
  switch (type) {
    case 'critical':
      return 'destructive';
    case 'warning':
      return 'default';
    case 'info':
      return 'secondary';
    default:
      return 'outline';
  }
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString();
}
