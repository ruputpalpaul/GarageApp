import { useState, useEffect } from 'react';
import { Machine, ECO, WorkOrder, Event, Document } from '../types/green-room';
import * as api from '../utils/api';
import { StatusTile } from './StatusTile';
import { FloorMapView } from './FloorMapView';
import { MachineCard } from './MachineCard';
import { MachineTable } from './MachineTable';
import { ContextSidebar } from './ContextSidebar';
import { OldBackupsDialog } from './OldBackupsDialog';
import { DownMachinesDialog } from './DownMachinesDialog';
import { PendingWorkOrdersDialog } from './PendingWorkOrdersDialog';
import { ECOsInReviewDialog } from './ECOsInReviewDialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Server, AlertTriangle, Wrench, Clock, FileText } from 'lucide-react';

interface GreenRoomDashboardProps {
  selectedMachine?: Machine | null;
  onMachineSelect?: (machine: Machine | null) => void;
  onViewMachineDetails?: (machine: Machine) => void;
  onViewECODetails?: (eco: ECO) => void;
  onBackupMachine?: (machine: Machine) => void;
  onViewWorkOrderDetails?: (workOrder: WorkOrder) => void;
}

export function GreenRoomDashboard({ selectedMachine, onMachineSelect, onViewMachineDetails, onViewECODetails, onBackupMachine, onViewWorkOrderDetails }: GreenRoomDashboardProps) {
  const [oldBackupsDialogOpen, setOldBackupsDialogOpen] = useState(false);
  const [downMachinesDialogOpen, setDownMachinesDialogOpen] = useState(false);
  const [pendingWOsDialogOpen, setPendingWOsDialogOpen] = useState(false);
  const [ecosDialogOpen, setEcosDialogOpen] = useState(false);
  
  const [machines, setMachines] = useState<Machine[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [ecos, setECOs] = useState<ECO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [machinesData, categoriesData, eventsData, workOrdersData, documentsData, ecosData] = await Promise.all([
          api.getMachines(),
          api.getCategories(),
          api.getEvents(),
          api.getWorkOrders(),
          api.getDocuments(),
          api.getECOs(),
        ]);
        
        setMachines(machinesData);
        setCategories(categoriesData);
        setEvents(eventsData);
        setWorkOrders(workOrdersData);
        setDocuments(documentsData);
        setECOs(ecosData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadData();
  }, []);

  const activeMachines = machines.filter(m => m.status === 'active').length;
  
  const downMachinesList = machines.filter(m => m.status === 'down' || m.status === 'maintenance');
  const downMachines = downMachinesList.length;
  
  const pendingWOsList = workOrders.filter(wo => wo.status !== 'completed');
  const pendingWOs = pendingWOsList.length;
  
  const ecosInReviewList = ecos.filter(eco => eco.status === 'review');
  const ecosInReview = ecosInReviewList.length;
  
  const oldBackupsMachines = machines.filter(m => 
    m.lastBackup && m.lastBackup !== 'N/A' && 
    new Date(m.lastBackup) < new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
  );
  
  const oldBackups = oldBackupsMachines.length;

  const getMachinesByCategory = (categoryName: string) => {
    return machines.filter(m => m.category === categoryName);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Overview Panel */}
          <div>
            <h2 className="mb-4">Overview</h2>
            
            {/* Status Tiles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
              <StatusTile
                title="Total Machines"
                value={machines.length}
                icon={Server}
                variant="default"
              />
              <StatusTile
                title="Active Machines"
                value={activeMachines}
                icon={Server}
                variant="success"
                subtitle={`${downMachines} down`}
                onClick={() => setDownMachinesDialogOpen(true)}
              />
              <StatusTile
                title="Pending Maintenance"
                value={pendingWOs}
                icon={Wrench}
                variant={pendingWOs > 3 ? 'warning' : 'default'}
                subtitle="Work Orders"
                onClick={() => setPendingWOsDialogOpen(true)}
              />
              <StatusTile
                title="ECOs in Review"
                value={ecosInReview}
                icon={FileText}
                variant="default"
                onClick={() => setEcosDialogOpen(true)}
              />
              <StatusTile
                title="Old Backups"
                value={oldBackups}
                icon={AlertTriangle}
                variant={oldBackups > 0 ? 'danger' : 'success'}
                subtitle=">6 months"
                onClick={() => setOldBackupsDialogOpen(true)}
              />
            </div>

            {/* Floor Map */}
            <FloorMapView
              machines={machines}
              onMachineClick={(machine) => onMachineSelect?.(machine)}
              selectedMachineId={selectedMachine?.id}
            />
          </div>

          {/* Machine Sections */}
          <div>
            <h2 className="mb-4">Machine Sections</h2>
            <Accordion type="multiple" defaultValue={['AXH Assembly', 'AXH Retainer']} className="space-y-2">
              {categories.map(category => {
                const categoryMachines = getMachinesByCategory(category.name);
                const activeCount = categoryMachines.filter(m => m.status === 'active').length;
                const downCount = categoryMachines.filter(m => m.status === 'down').length;
                const maintenanceCount = categoryMachines.filter(m => m.status === 'maintenance').length;

                return (
                  <AccordionItem key={category.name} value={category.name} className="border rounded-lg px-4">
                    <AccordionTrigger>
                      <div className="flex items-center justify-between w-full pr-4">
                        <div className="flex items-center gap-3">
                          <span>{category.name}</span>
                          <Badge variant="secondary">{category.count} machines</Badge>
                        </div>
                        <div className="flex gap-2">
                          {activeCount > 0 && (
                            <Badge variant="default" className="bg-green-500/10 text-green-700 border-green-500/20">
                              {activeCount} active
                            </Badge>
                          )}
                          {maintenanceCount > 0 && (
                            <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20">
                              {maintenanceCount} PM
                            </Badge>
                          )}
                          {downCount > 0 && (
                            <Badge variant="destructive">
                              {downCount} down
                            </Badge>
                          )}
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                        {categoryMachines.map(machine => (
                          <MachineCard
                            key={machine.id}
                            machine={machine}
                            onSelect={(machine) => onMachineSelect?.(machine)}
                          />
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>

          {/* Quick Access Tabs */}
          <div>
            <h2 className="mb-4">Quick Access</h2>
            <Tabs defaultValue="machines" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="machines">Machines</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="events">Events</TabsTrigger>
                <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                <TabsTrigger value="changes">Changes</TabsTrigger>
              </TabsList>

              <TabsContent value="machines" className="mt-4">
                <MachineTable machines={machines} onMachineClick={(machine) => onMachineSelect?.(machine)} />
              </TabsContent>

              <TabsContent value="documents" className="mt-4">
                <div className="space-y-6">
                  {/* Program Backups */}
                  <div>
                    <h3 className="mb-3">Program Backups</h3>
                    <Card className="p-4">
                      <div className="space-y-2">
                        {documents.filter(d => d.type === 'Program Backup').length > 0 ? (
                          documents.filter(d => d.type === 'Program Backup').map(doc => (
                            <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                              <div className="flex items-center gap-3">
                                <FileText className="w-4 h-4 text-blue-600" />
                                <div>
                                  <p className="text-sm">{doc.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {doc.machineName} • {doc.uploadDate}
                                  </p>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm">
                                Download
                              </Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground p-3">No program backups available</p>
                        )}
                      </div>
                    </Card>
                  </div>

                  {/* Operator Manual */}
                  <div>
                    <h3 className="mb-3">Operator Manual</h3>
                    <Card className="p-4">
                      <div className="space-y-2">
                        {documents.filter(d => d.type === 'Operator Manual').length > 0 ? (
                          documents.filter(d => d.type === 'Operator Manual').map(doc => (
                            <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                              <div className="flex items-center gap-3">
                                <FileText className="w-4 h-4 text-orange-600" />
                                <div>
                                  <p className="text-sm">{doc.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {doc.machineName} • {doc.uploadDate}
                                  </p>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm">
                                Download
                              </Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground p-3">No operator manuals available</p>
                        )}
                      </div>
                    </Card>
                  </div>

                  {/* Drawings */}
                  <div>
                    <h3 className="mb-3">Drawings</h3>
                    <Card className="p-4">
                      <div className="space-y-2">
                        {documents.filter(d => d.type === 'Drawings').length > 0 ? (
                          documents.filter(d => d.type === 'Drawings').map(doc => (
                            <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                              <div className="flex items-center gap-3">
                                <FileText className="w-4 h-4 text-green-600" />
                                <div>
                                  <p className="text-sm">{doc.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {doc.machineName} • {doc.uploadDate}
                                  </p>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm">
                                Download
                              </Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground p-3">No drawings available</p>
                        )}
                      </div>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="events" className="mt-4">
                <Card className="p-6">
                  <div className="space-y-3">
                    {events.map(event => (
                      <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm">{event.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {event.machineName} • {event.timestamp}
                            </p>
                          </div>
                        </div>
                        <Badge variant={
                          event.type === 'fault' ? 'destructive' : 
                          event.type === 'downtime' ? 'secondary' : 'default'
                        }>
                          {event.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="maintenance" className="mt-4">
                <Card className="p-6">
                  <div className="space-y-3">
                    {workOrders.map(wo => (
                      <div key={wo.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Wrench className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm">{wo.id}: {wo.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {wo.machineName} • Due: {wo.dueDate}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={wo.type === 'Emergency' ? 'destructive' : 'secondary'}>
                            {wo.type}
                          </Badge>
                          <Badge variant="outline">{wo.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="changes" className="mt-4">
                <Card className="p-6">
                  <div className="space-y-3">
                    {ecos.map(eco => (
                      <div key={eco.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm">{eco.number}: {eco.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {eco.machineName} • {eco.date}
                            </p>
                          </div>
                        </div>
                        <Badge variant={eco.status === 'approved' ? 'default' : 'secondary'}>
                          {eco.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Context Sidebar */}
      {selectedMachine && (
        <ContextSidebar
          machine={selectedMachine}
          onClose={() => onMachineSelect?.(null)}
          onViewDetails={onViewMachineDetails}
        />
      )}

      {/* Old Backups Dialog */}
      <OldBackupsDialog
        machines={oldBackupsMachines}
        open={oldBackupsDialogOpen}
        onOpenChange={setOldBackupsDialogOpen}
        onBackupMachine={(machine) => {
          setOldBackupsDialogOpen(false);
          onBackupMachine?.(machine);
        }}
      />

      {/* Down Machines Dialog */}
      <DownMachinesDialog
        machines={downMachinesList}
        open={downMachinesDialogOpen}
        onOpenChange={setDownMachinesDialogOpen}
        onViewMachineDetails={onViewMachineDetails}
      />

      {/* Pending Work Orders Dialog */}
      <PendingWorkOrdersDialog
        workOrders={pendingWOsList}
        open={pendingWOsDialogOpen}
        onOpenChange={setPendingWOsDialogOpen}
        onViewWorkOrderDetails={onViewWorkOrderDetails}
      />

      {/* ECOs in Review Dialog */}
      <ECOsInReviewDialog
        ecos={ecosInReviewList}
        open={ecosDialogOpen}
        onOpenChange={setEcosDialogOpen}
        onViewDetails={onViewECODetails}
      />
    </div>
  );
}
