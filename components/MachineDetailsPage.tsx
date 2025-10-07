import { useState, useEffect } from 'react';
import { Machine, Event, WorkOrder, ECO, Component, MachineSetting, ProductionData, Document } from '../types/green-room';
import * as api from '../utils/api';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import { 
  ArrowLeft, 
  FileUp, 
  FileText, 
  AlertCircle, 
  ClipboardList, 
  GitBranch,
  Download,
  ExternalLink,
  Settings,
  Package,
  Wrench,
  Clock,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Activity
} from 'lucide-react';

interface MachineDetailsPageProps {
  machine: Machine;
  onBack: () => void;
}

export function MachineDetailsPage({ machine, onBack }: MachineDetailsPageProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [ecos, setECOs] = useState<ECO[]>([]);
  const [components, setComponents] = useState<Component[]>([]);
  const [machineSettings, setMachineSettings] = useState<MachineSetting[]>([]);
  const [productionData, setProductionData] = useState<ProductionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [documentsData, eventsData, workOrdersData, ecosData, componentsData, settingsData, prodData] = await Promise.all([
          api.getDocuments(),
          api.getEvents(),
          api.getWorkOrders(),
          api.getECOs(),
          api.getComponents(),
          api.getMachineSettings(),
          api.getProductionData(),
        ]);
        
        setDocuments(documentsData);
        setEvents(eventsData);
        setWorkOrders(workOrdersData);
        setECOs(ecosData);
        setComponents(componentsData);
        setMachineSettings(settingsData);
        setProductionData(prodData);
      } catch (error) {
        console.error('Error loading machine details data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadData();
  }, [machine.id]);

  const machineDocs = documents.filter(d => d.machineId === machine.id);
  const machineEvents = events.filter(e => e.machineId === machine.id);
  const machineWOs = workOrders.filter(wo => wo.machineId === machine.id);
  const machineECOs = ecos.filter(eco => eco.machineId === machine.id);
  const machineComponents = components.filter(c => c.machineId === machine.id);
  const machineSettingsData = machineSettings.filter(s => s.machineId === machine.id);
  const todayProduction = productionData.find(p => p.machineId === machine.id && p.date === '2024-10-02');

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Loading machine details...</p>
      </div>
    );
  }

  const getStatusBadge = (status: Machine['status']) => {
    const variants = {
      active: 'default',
      down: 'destructive',
      maintenance: 'secondary'
    } as const;
    return <Badge variant={variants[status]}>{status.toUpperCase()}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      critical: 'destructive',
      high: 'destructive',
      medium: 'secondary',
      low: 'outline'
    };
    return <Badge variant={colors[priority] as any}>{priority}</Badge>;
  };

  const getECOStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'outline',
      review: 'secondary',
      approved: 'default',
      effective: 'default',
      closed: 'outline'
    };
    return <Badge variant={colors[status] as any}>{status}</Badge>;
  };

  // Build component hierarchy
  const topLevelComponents = machineComponents.filter(c => !c.parentComponentId);
  const getChildComponents = (parentId: string) => 
    machineComponents.filter(c => c.parentComponentId === parentId);

  const ComponentTree = ({ component, depth = 0 }: { component: typeof machineComponents[0], depth?: number }) => {
    const children = getChildComponents(component.id);
    const hasChildren = children.length > 0;

    return (
      <div className={`${depth > 0 ? 'ml-6 border-l-2 border-border pl-4' : ''}`}>
        <Card className="p-4 mb-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-muted-foreground" />
                <h4>{component.name}</h4>
                <Badge variant="outline" className="text-xs">{component.type}</Badge>
                <Badge 
                  variant={component.criticality >= 4 ? 'destructive' : 'secondary'}
                  className="text-xs"
                >
                  Criticality {component.criticality}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {component.vendor && (
                  <div className="text-muted-foreground">
                    Vendor: <span className="text-foreground">{component.vendor}</span>
                  </div>
                )}
                {component.partNumber && (
                  <div className="text-muted-foreground">
                    P/N: <span className="text-foreground">{component.partNumber}</span>
                  </div>
                )}
                {component.serial && (
                  <div className="text-muted-foreground">
                    S/N: <span className="text-foreground">{component.serial}</span>
                  </div>
                )}
                {component.assetTag && (
                  <div className="text-muted-foreground">
                    Asset: <span className="text-foreground">{component.assetTag}</span>
                  </div>
                )}
                {component.spareQty !== undefined && (
                  <div className="text-muted-foreground">
                    Spares: <span className={component.spareQty === 0 ? 'text-destructive' : 'text-foreground'}>
                      {component.spareQty} @ {component.spareLocation}
                    </span>
                  </div>
                )}
                {component.expectedLife && (
                  <div className="text-muted-foreground">
                    Life: <span className="text-foreground">{component.expectedLife}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
        {hasChildren && (
          <div className="mt-2">
            {children.map(child => (
              <ComponentTree key={child.id} component={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-border bg-background p-6">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        <div className="space-y-4">
          {/* Machine Title and Status */}
          <div className="flex items-start justify-between">
            <div>
              <h1>{machine.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-muted-foreground">Green Room</span>
                <ChevronRight className="w-3 h-3 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{machine.category}</span>
              </div>
            </div>
            {getStatusBadge(machine.status)}
          </div>

          {/* Machine Info */}
          <div className="grid grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Type</p>
              <p className="text-sm">{machine.type}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">OEM</p>
              <p className="text-sm">{machine.oem || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Controller</p>
              <p className="text-sm">{machine.controller || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Commissioned</p>
              <p className="text-sm">{machine.commissionedDate || 'N/A'}</p>
            </div>
          </div>

          {/* KPIs */}
          <div className="flex gap-6">
            {machine.lastBackup && (
              <div>
                <p className="text-xs text-muted-foreground">Last Backup</p>
                <p className="text-sm">{machine.lastBackup}</p>
              </div>
            )}
            {machine.mtbf && (
              <div>
                <p className="text-xs text-muted-foreground">MTBF</p>
                <p className="text-sm">{machine.mtbf} hrs</p>
              </div>
            )}
            {machine.mttr && (
              <div>
                <p className="text-xs text-muted-foreground">MTTR</p>
                <p className="text-sm">{machine.mttr} hrs</p>
              </div>
            )}
            {machine.oee && (
              <div>
                <p className="text-xs text-muted-foreground">OEE</p>
                <p className="text-sm">{machine.oee}%</p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <FileUp className="w-4 h-4 mr-2" />
              Upload Doc
            </Button>
            <Button variant="outline" size="sm">
              <FileText className="w-4 h-4 mr-2" />
              New Note
            </Button>
            <Button variant="outline" size="sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              Log Event
            </Button>
            <Button variant="default" size="sm">
              <ClipboardList className="w-4 h-4 mr-2" />
              Create WO
            </Button>
            <Button variant="outline" size="sm">
              <GitBranch className="w-4 h-4 mr-2" />
              New ECO
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs Content */}
      <div className="flex-1 overflow-auto p-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="components">Components</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="ecos">ECOs</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Down Machine Alert - Only shown if machine status is 'down' */}
            {machine.status === 'down' && (
              <>
                {/* Down Reason Card */}
                <Card className="p-6 border-red-500/50 bg-red-50/50 dark:bg-red-900/10">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                      <AlertCircle className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-red-900 dark:text-red-100 mb-2">Machine Down</h3>
                      <p className="text-sm text-red-800 dark:text-red-200 mb-3">
                        {machine.downReason || 'Reason not specified'}
                      </p>
                      <div className="flex gap-4 text-sm">
                        {machine.lastDowntime && (
                          <div>
                            <span className="text-red-700 dark:text-red-300">Down Since:</span>
                            <span className="ml-2 text-red-900 dark:text-red-100">
                              {new Date(machine.lastDowntime).toLocaleString()}
                            </span>
                          </div>
                        )}
                        {machine.diagnosed !== undefined && (
                          <div>
                            <span className="text-red-700 dark:text-red-300">Diagnosis Status:</span>
                            <span className="ml-2">
                              <Badge variant={machine.diagnosed ? 'default' : 'destructive'}>
                                {machine.diagnosed ? 'Completed' : 'Pending'}
                              </Badge>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Diagnostic Checklist - Only shown if machine hasn't been diagnosed */}
                {!machine.diagnosed && (
                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="mb-1">Initial Diagnostic Checklist</h3>
                        <p className="text-sm text-muted-foreground">
                          Complete these diagnostic steps to identify the root cause
                        </p>
                      </div>
                      <Button variant="default">
                        Mark Diagnosis Complete
                      </Button>
                    </div>
                    <Separator className="my-4" />
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className="text-sm">Verify safety lockout/tagout procedures completed</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Ensure machine is properly locked out before any diagnostic work
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className="text-sm">Check air pressure supply to affected zone</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Verify main air line pressure (should be ~90 PSI)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className="text-sm">Inspect pneumatic connections for leaks</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Check all quick-disconnect fittings and hoses for air leaks
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className="text-sm">Test gripper actuation manually</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Use manual override to verify gripper movement
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className="text-sm">Check solenoid valve operation</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Verify electrical signal to valve and listen for actuation click
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className="text-sm">Review PLC fault codes and logs</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Check for any error codes or warnings in the controller
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className="text-sm">Document findings and create RCA if needed</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Record all observations and initiate root cause analysis
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}
              </>
            )}

            {/* Production Today */}
            {todayProduction && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3>Production - Today</h3>
                  <Badge variant="outline">
                    <Activity className="w-3 h-3 mr-1" />
                    Live
                  </Badge>
                </div>
                <div className="grid grid-cols-4 gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Target</p>
                    <p className="text-2xl">{todayProduction.target}</p>
                    <p className="text-xs text-muted-foreground">units</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Actual</p>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl">{todayProduction.actual}</p>
                      {todayProduction.actual >= todayProduction.target ? (
                        <TrendingUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-orange-600" />
                      )}
                    </div>
                    <Progress 
                      value={(todayProduction.actual / todayProduction.target) * 100} 
                      className="mt-2 h-2"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Scrap</p>
                    <p className="text-2xl">{todayProduction.scrap}</p>
                    <p className="text-xs text-muted-foreground">
                      {((todayProduction.scrap / todayProduction.actual) * 100).toFixed(1)}% rate
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Downtime</p>
                    <p className="text-2xl">{todayProduction.downtime}</p>
                    <p className="text-xs text-muted-foreground">minutes</p>
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="flex items-center gap-6 text-sm">
                  <div>
                    <span className="text-muted-foreground">Cycle Time:</span>
                    <span className="ml-2">{todayProduction.cycleTime}s</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Efficiency:</span>
                    <span className="ml-2">{((todayProduction.actual / todayProduction.target) * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">First Pass Yield:</span>
                    <span className="ml-2">{(((todayProduction.actual - todayProduction.scrap) / todayProduction.actual) * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-2 gap-6">
              {/* System Info */}
              <Card className="p-6">
                <h3 className="mb-4">System Information</h3>
                <div className="space-y-3">
                  {machine.power && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Power:</span>
                      <span className="text-sm">{machine.power}</span>
                    </div>
                  )}
                  {machine.air && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Air:</span>
                      <span className="text-sm">{machine.air}</span>
                    </div>
                  )}
                  {machine.network && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Network:</span>
                      <span className="text-sm">{machine.network}</span>
                    </div>
                  )}
                  {machine.criticality && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Criticality:</span>
                      <Badge variant={machine.criticality === 'high' ? 'destructive' : 'secondary'}>
                        {machine.criticality}
                      </Badge>
                    </div>
                  )}
                </div>
              </Card>

              {/* Recent Events */}
              <Card className="p-6">
                <h3 className="mb-4">Recent Events</h3>
                <div className="space-y-2">
                  {machineEvents.slice(0, 5).map(event => (
                    <div key={event.id} className="flex items-start gap-2 p-2 border rounded">
                      <AlertCircle className="w-4 h-4 mt-0.5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{event.description}</p>
                        <p className="text-xs text-muted-foreground">{event.timestamp}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">{event.type}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Component Summary */}
            <Card className="p-6">
              <h3 className="mb-4">Component Summary</h3>
              <p className="text-sm text-muted-foreground">
                {topLevelComponents.length} top-level assemblies • {machineComponents.length} total components
              </p>
            </Card>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-6">
            {/* Program Backups */}
            <div>
              <h3 className="mb-3">Program Backups</h3>
              <Card className="p-4">
                <div className="space-y-2">
                  {machineDocs.filter(d => d.type === 'Program Backup').length > 0 ? (
                    machineDocs.filter(d => d.type === 'Program Backup').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <div>
                            <p className="text-sm">{doc.name}</p>
                            <p className="text-xs text-muted-foreground">{doc.uploadDate}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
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
                  {machineDocs.filter(d => d.type === 'Operator Manual').length > 0 ? (
                    machineDocs.filter(d => d.type === 'Operator Manual').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-orange-600" />
                          <div>
                            <p className="text-sm">{doc.name}</p>
                            <p className="text-xs text-muted-foreground">{doc.uploadDate}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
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
                  {machineDocs.filter(d => d.type === 'Drawings').length > 0 ? (
                    machineDocs.filter(d => d.type === 'Drawings').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-green-600" />
                          <div>
                            <p className="text-sm">{doc.name}</p>
                            <p className="text-xs text-muted-foreground">{doc.uploadDate}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground p-3">No drawings available</p>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Components Tab */}
          <TabsContent value="components">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3>Component Hierarchy</h3>
                <p className="text-sm text-muted-foreground">
                  {machineComponents.length} components total
                </p>
              </div>
              {topLevelComponents.map(component => (
                <ComponentTree key={component.id} component={component} />
              ))}
              {topLevelComponents.length === 0 && (
                <Card className="p-6">
                  <p className="text-sm text-muted-foreground text-center">No components defined for this machine</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            {/* Safety Settings */}
            <div>
              <h3 className="mb-3">Safety Settings</h3>
              <Card className="p-4">
                <div className="space-y-2">
                  {machineSettingsData.filter(s => s.category === 'Safety').map(setting => (
                    <div key={setting.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm">{setting.key}</p>
                          {setting.subcategory && (
                            <Badge variant="outline" className="text-xs">{setting.subcategory}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Changed by {setting.changedBy} on {setting.effectiveFrom}
                        </p>
                      </div>
                      <p className="text-sm">
                        {setting.value} {setting.unit}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Process Settings */}
            <div>
              <h3 className="mb-3">Process Settings</h3>
              <Card className="p-4">
                <div className="space-y-2">
                  {machineSettingsData.filter(s => s.category === 'Process').map(setting => (
                    <div key={setting.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm">{setting.key}</p>
                          {setting.subcategory && (
                            <Badge variant="outline" className="text-xs">{setting.subcategory}</Badge>
                          )}
                          {setting.linkedECO && (
                            <Badge variant="secondary" className="text-xs">ECO: {setting.linkedECO}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Changed by {setting.changedBy} on {setting.effectiveFrom}
                        </p>
                      </div>
                      <p className="text-sm">
                        {setting.value} {setting.unit}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Communication Settings */}
            <div>
              <h3 className="mb-3">Communication Settings</h3>
              <Card className="p-4">
                <div className="space-y-2">
                  {machineSettingsData.filter(s => s.category === 'Communication').map(setting => (
                    <div key={setting.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex-1">
                        <p className="text-sm">{setting.key}</p>
                        <p className="text-xs text-muted-foreground">
                          Changed by {setting.changedBy} on {setting.effectiveFrom}
                        </p>
                      </div>
                      <p className="text-sm font-mono">{setting.value}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* ECOs Tab */}
          <TabsContent value="ecos">
            <div className="space-y-4">
              {machineECOs.map(eco => (
                <Card key={eco.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3>{eco.number}</h3>
                        {getECOStatusBadge(eco.status)}
                        <Badge variant="outline">{eco.type}</Badge>
                      </div>
                      <h4>{eco.title}</h4>
                    </div>
                  </div>
                  <p className="text-sm mb-4">{eco.description}</p>
                  <Separator className="my-4" />
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Reason:</span>
                      <span className="ml-2">{eco.reason}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Requested By:</span>
                      <span className="ml-2">{eco.requestedBy}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Date:</span>
                      <span className="ml-2">{eco.date}</span>
                    </div>
                  </div>
                </Card>
              ))}
              {machineECOs.length === 0 && (
                <Card className="p-6">
                  <p className="text-sm text-muted-foreground text-center">No ECOs for this machine</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Maintenance Tab */}
          <TabsContent value="maintenance">
            <div className="space-y-4">
              {machineWOs.map(wo => (
                <Card key={wo.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3>{wo.id}</h3>
                        <Badge variant="outline">{wo.type}</Badge>
                        {getPriorityBadge(wo.priority)}
                        <Badge variant={wo.status === 'completed' ? 'default' : 'secondary'}>{wo.status}</Badge>
                      </div>
                      <p className="text-sm">{wo.description}</p>
                    </div>
                  </div>
                  <Separator className="my-4" />
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Requested By:</span>
                      <span className="ml-2">{wo.requestedBy}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Assignee:</span>
                      <span className="ml-2">{wo.assignee}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Due Date:</span>
                      <span className="ml-2">{wo.dueDate}</span>
                    </div>
                  </div>
                </Card>
              ))}
              {machineWOs.length === 0 && (
                <Card className="p-6">
                  <p className="text-sm text-muted-foreground text-center">No work orders for this machine</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline">
            <div className="space-y-3">
              {machineEvents
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .map(event => (
                <div key={event.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <div className="w-0.5 h-full bg-border"></div>
                  </div>
                  <Card className="flex-1 p-4 mb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline">{event.type}</Badge>
                          <span className="text-xs text-muted-foreground">{event.timestamp}</span>
                        </div>
                        <p className="text-sm">{event.description}</p>
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
