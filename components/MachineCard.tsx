import { useState } from 'react';
import { Machine } from '../types/green-room';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { FileText, Wrench, AlertCircle, GitBranch } from 'lucide-react';
import { MachineDocumentsDialog } from './MachineDocumentsDialog';
import { MachineEventsDialog } from './MachineEventsDialog';
import { MachineWorkOrdersDialog } from './MachineWorkOrdersDialog';
import { MachineECOsDialog } from './MachineECOsDialog';

interface MachineCardProps {
  machine: Machine;
  onSelect?: (machine: Machine) => void;
}

export function MachineCard({ machine, onSelect }: MachineCardProps) {
  const [docsDialogOpen, setDocsDialogOpen] = useState(false);
  const [eventsDialogOpen, setEventsDialogOpen] = useState(false);
  const [workOrdersDialogOpen, setWorkOrdersDialogOpen] = useState(false);
  const [ecosDialogOpen, setEcosDialogOpen] = useState(false);

  const handleCardClick = (e: React.MouseEvent) => {
    // Only trigger onSelect if clicking directly on the card, not on interactive elements
    const target = e.target as HTMLElement;
    if (target.closest('button')) {
      return;
    }
    onSelect?.(machine);
  };

  const getStatusVariant = (status: Machine['status']) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'down':
        return 'destructive';
      case 'maintenance':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusText = (status: Machine['status']) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'down':
        return 'Down';
      case 'maintenance':
        return 'Maintenance';
      default:
        return 'Unknown';
    }
  };

  const getCriticalityColor = (criticality?: string) => {
    switch (criticality) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const isBackupOld = machine.lastBackup && machine.lastBackup !== 'N/A' ? 
    new Date(machine.lastBackup) < new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) : false;

  return (
    <Card
      className="p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="mb-1">{machine.name}</h4>
          <p className="text-sm text-muted-foreground">{machine.type}</p>
        </div>
        <Badge variant={getStatusVariant(machine.status)}>
          {getStatusText(machine.status)}
        </Badge>
      </div>

      <div className="space-y-2 mb-4">
        {machine.todayTarget !== undefined && machine.todayActual !== undefined && (
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Production Today:</span>
              <span className={
                machine.todayActual >= machine.todayTarget 
                  ? 'text-green-600' 
                  : machine.todayActual >= machine.todayTarget * 0.9 
                    ? 'text-yellow-600' 
                    : 'text-red-600'
              }>
                {machine.todayActual} / {machine.todayTarget}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5">
              <div 
                className={`h-1.5 rounded-full ${
                  machine.todayActual >= machine.todayTarget 
                    ? 'bg-green-600' 
                    : machine.todayActual >= machine.todayTarget * 0.9 
                      ? 'bg-yellow-600' 
                      : 'bg-red-600'
                }`}
                style={{ width: `${Math.min((machine.todayActual / machine.todayTarget) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}
        {machine.oem && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">OEM:</span>
            <span>{machine.oem}</span>
          </div>
        )}
        {machine.controller && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Controller:</span>
            <span>{machine.controller}</span>
          </div>
        )}
        {machine.criticality && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Criticality:</span>
            <span className={getCriticalityColor(machine.criticality)}>
              {machine.criticality.toUpperCase()}
            </span>
          </div>
        )}
        {machine.lastBackup && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Last Backup:</span>
            <span className={isBackupOld ? 'text-red-600' : ''}>
              {machine.lastBackup}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 min-w-[calc(50%-0.25rem)]"
          onClick={(e) => {
            e.stopPropagation();
            setDocsDialogOpen(true);
          }}
        >
          <FileText className="w-4 h-4 mr-1" />
          Docs
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 min-w-[calc(50%-0.25rem)]"
          onClick={(e) => {
            e.stopPropagation();
            setEventsDialogOpen(true);
          }}
        >
          <Wrench className="w-4 h-4 mr-1" />
          Events
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 min-w-[calc(50%-0.25rem)]"
          onClick={(e) => {
            e.stopPropagation();
            setWorkOrdersDialogOpen(true);
          }}
        >
          <AlertCircle className="w-4 h-4 mr-1" />
          WOs
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 min-w-[calc(50%-0.25rem)]"
          onClick={(e) => {
            e.stopPropagation();
            setEcosDialogOpen(true);
          }}
        >
          <GitBranch className="w-4 h-4 mr-1" />
          ECOs
        </Button>
      </div>

      {/* Quick View Dialogs */}
      <MachineDocumentsDialog 
        machine={machine}
        open={docsDialogOpen}
        onOpenChange={setDocsDialogOpen}
      />
      <MachineEventsDialog 
        machine={machine}
        open={eventsDialogOpen}
        onOpenChange={setEventsDialogOpen}
      />
      <MachineWorkOrdersDialog 
        machine={machine}
        open={workOrdersDialogOpen}
        onOpenChange={setWorkOrdersDialogOpen}
      />
      <MachineECOsDialog 
        machine={machine}
        open={ecosDialogOpen}
        onOpenChange={setEcosDialogOpen}
      />
    </Card>
  );
}
