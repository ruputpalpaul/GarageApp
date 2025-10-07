import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GreenRoomDashboard } from './components/GreenRoomDashboard';
import { MachineDetailsPage } from './components/MachineDetailsPage';
import { ECODetailsPage } from './components/ECODetailsPage';
import { WorkOrderDetailsPage } from './components/WorkOrderDetailsPage';
import { UploadDocumentDialog } from './components/UploadDocumentDialog';
import { AddNoteDialog } from './components/AddNoteDialog';
import { LogEventDialog } from './components/LogEventDialog';
import { CreateWorkOrderDialog } from './components/CreateWorkOrderDialog';
import { Machine, ECO, WorkOrder } from './types/green-room';
import * as mockData from './data/mock-data';
import * as api from './utils/api';
import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarFooter } from './components/ui/sidebar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from './components/ui/breadcrumb';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Separator } from './components/ui/separator';
import { Toaster } from './components/ui/sonner';
import { Home, Factory, FileUp, FileText, AlertCircle, ClipboardList, Search } from 'lucide-react';

export default function App() {
  const [selectedMachineDetails, setSelectedMachineDetails] = useState<Machine | null>(null);
  const [selectedECODetails, setSelectedECODetails] = useState<ECO | null>(null);
  const [selectedWorkOrderDetails, setSelectedWorkOrderDetails] = useState<WorkOrder | null>(null);
  const [selectedSidebarMachine, setSelectedSidebarMachine] = useState<Machine | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [workOrderDialogOpen, setWorkOrderDialogOpen] = useState(false);
  const [prefilledECO, setPrefilledECO] = useState<ECO | null>(null);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [prefilledBackupMachine, setPrefilledBackupMachine] = useState<Machine | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    async function initializeApp() {
      try {
        // Initialize the database with mock data
        await api.initializeDatabase({
          machines: mockData.machines,
          events: mockData.events,
          workOrders: mockData.workOrders,
          documents: mockData.documents,
          ecos: mockData.ecos,
          components: mockData.components,
          machineSettings: mockData.machineSettings,
          productionData: mockData.productionData,
          categories: mockData.categories,
        });
        
        // Load work orders
        const workOrdersData = await api.getWorkOrders();
        setWorkOrders(workOrdersData);
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsInitializing(false);
      }
    }
    
    initializeApp();
  }, []);

  const handleAddWorkOrder = async (workOrder: WorkOrder) => {
    try {
      await api.createWorkOrder(workOrder);
      setWorkOrders(prev => [...prev, workOrder]);
    } catch (error) {
      console.error('Error creating work order:', error);
    }
  };

  if (isInitializing) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="text-center">
          <h2 className="mb-2">Initializing THK-MOM</h2>
          <p className="text-muted-foreground">Loading manufacturing data...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        {/* Left Sidebar */}
        <Sidebar>
          <SidebarHeader className="border-b border-sidebar-border p-4">
            <div>
              <h2>THK-MOM</h2>
              <p className="text-xs text-muted-foreground mt-1">Manufacturing Overview Model</p>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <Home className="w-4 h-4" />
                      <span>Home</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Areas</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive>
                      <Factory className="w-4 h-4" />
                      <span>Green Room</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <Factory className="w-4 h-4" />
                      <span>Assembly Area</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <Factory className="w-4 h-4" />
                      <span>Quality Control</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <Factory className="w-4 h-4" />
                      <span>Warehouse</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-sidebar-border p-4">
            <p className="text-xs text-muted-foreground">THK-MOM v1.0.0 • Green Room</p>
          </SidebarFooter>
        </Sidebar>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <AnimatePresence mode="wait">
            {!selectedMachineDetails && !selectedECODetails && !selectedWorkOrderDetails && (
              <motion.header 
                key="dashboard-header"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="border-b border-border bg-background"
              >
                <div className="p-4 space-y-4">
                  {/* Breadcrumbs */}
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem>
                        <BreadcrumbLink href="#">Home</BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbLink href="#">Areas</BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>Green Room</BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb>

                  {/* Search and Quick Actions */}
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by machine, component, doc, fault code..."
                        className="pl-9"
                      />
                    </div>
                    <Separator orientation="vertical" className="h-8" />
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setUploadDialogOpen(true)}>
                        <FileUp className="w-4 h-4 mr-2" />
                        Upload Document
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setNoteDialogOpen(true)}>
                        <FileText className="w-4 h-4 mr-2" />
                        Add Note
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setEventDialogOpen(true)}>
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Log Event
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setWorkOrderDialogOpen(true)}>
                        <ClipboardList className="w-4 h-4 mr-2" />
                        Create Work Order
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.header>
            )}
          </AnimatePresence>

          {/* Content */}
          <main className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait" initial={false}>
              {selectedMachineDetails ? (
                <motion.div
                  key="machine-details-page"
                  initial={{ x: '100%', opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: '100%', opacity: 0 }}
                  transition={{ 
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    opacity: { duration: 0.2 }
                  }}
                  className="absolute inset-0"
                >
                  <MachineDetailsPage 
                    machine={selectedMachineDetails}
                    onBack={() => {
                      setSelectedMachineDetails(null);
                    }}
                  />
                </motion.div>
              ) : selectedECODetails ? (
                <motion.div
                  key="eco-details-page"
                  initial={{ x: '100%', opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: '100%', opacity: 0 }}
                  transition={{ 
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    opacity: { duration: 0.2 }
                  }}
                  className="absolute inset-0"
                >
                  <ECODetailsPage 
                    eco={selectedECODetails}
                    workOrders={workOrders}
                    onBack={() => {
                      setSelectedECODetails(null);
                    }}
                    onCreateWorkOrder={(eco) => {
                      setPrefilledECO(eco);
                      setWorkOrderDialogOpen(true);
                    }}
                  />
                </motion.div>
              ) : selectedWorkOrderDetails ? (
                <motion.div
                  key="workorder-details-page"
                  initial={{ x: '100%', opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: '100%', opacity: 0 }}
                  transition={{ 
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    opacity: { duration: 0.2 }
                  }}
                  className="absolute inset-0"
                >
                  <WorkOrderDetailsPage 
                    workOrder={selectedWorkOrderDetails}
                    onBack={() => {
                      setSelectedWorkOrderDetails(null);
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="dashboard"
                  initial={{ x: '-20%', opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: '-20%', opacity: 0 }}
                  transition={{ 
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    opacity: { duration: 0.2 }
                  }}
                  className="absolute inset-0"
                >
                  <GreenRoomDashboard 
                    selectedMachine={selectedSidebarMachine}
                    onMachineSelect={setSelectedSidebarMachine}
                    onViewMachineDetails={(machine) => {
                      setSelectedSidebarMachine(machine);
                      setSelectedMachineDetails(machine);
                    }}
                    onViewECODetails={(eco) => {
                      setSelectedECODetails(eco);
                    }}
                    onBackupMachine={(machine) => {
                      setPrefilledBackupMachine(machine);
                      setUploadDialogOpen(true);
                    }}
                    onViewWorkOrderDetails={(workOrder) => {
                      setSelectedWorkOrderDetails(workOrder);
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Dialogs */}
      <UploadDocumentDialog 
        open={uploadDialogOpen}
        onOpenChange={(open) => {
          setUploadDialogOpen(open);
          if (!open) {
            setPrefilledBackupMachine(null); // Clear pre-filled data when dialog closes
          }
        }}
        prefilledMachineId={prefilledBackupMachine?.id}
        prefilledType={prefilledBackupMachine ? 'Program Backup' : undefined}
      />
      <AddNoteDialog 
        open={noteDialogOpen}
        onOpenChange={setNoteDialogOpen}
      />
      <LogEventDialog 
        open={eventDialogOpen}
        onOpenChange={setEventDialogOpen}
      />
      <CreateWorkOrderDialog 
        open={workOrderDialogOpen}
        onOpenChange={(open) => {
          setWorkOrderDialogOpen(open);
          if (!open) {
            setPrefilledECO(null); // Clear pre-filled data when dialog closes
          }
        }}
        prefilledECO={prefilledECO}
        onWorkOrderCreated={handleAddWorkOrder}
      />

      {/* Toast Notifications */}
      <Toaster />
    </SidebarProvider>
  );
}
