import { projectId, publicAnonKey } from './supabase/info';
import { Machine, Event, WorkOrder, Document, ECO, Component, MachineSetting, ProductionData } from '../types/green-room';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-654b0913`;

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    console.error(`API Error on ${endpoint}:`, error);
    throw new Error(error.error || `API request failed: ${response.statusText}`);
  }

  return response.json();
}

// Initialize database with seed data
export async function initializeDatabase(data: {
  machines: Machine[];
  events: Event[];
  workOrders: WorkOrder[];
  documents: Document[];
  ecos: ECO[];
  components: Component[];
  machineSettings: MachineSetting[];
  productionData: ProductionData[];
  categories: any[];
}): Promise<{ initialized: boolean; message: string }> {
  return fetchAPI('/init', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Machines
export async function getMachines(): Promise<Machine[]> {
  return fetchAPI('/machines');
}

export async function getMachine(id: string): Promise<Machine> {
  return fetchAPI(`/machines/${id}`);
}

export async function createMachine(machine: Machine): Promise<Machine> {
  return fetchAPI('/machines', {
    method: 'POST',
    body: JSON.stringify(machine),
  });
}

export async function updateMachine(id: string, updates: Partial<Machine>): Promise<Machine> {
  return fetchAPI(`/machines/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

// Events
export async function getEvents(): Promise<Event[]> {
  return fetchAPI('/events');
}

export async function createEvent(event: Event): Promise<Event> {
  return fetchAPI('/events', {
    method: 'POST',
    body: JSON.stringify(event),
  });
}

// Work Orders
export async function getWorkOrders(): Promise<WorkOrder[]> {
  return fetchAPI('/work-orders');
}

export async function createWorkOrder(workOrder: WorkOrder): Promise<WorkOrder> {
  return fetchAPI('/work-orders', {
    method: 'POST',
    body: JSON.stringify(workOrder),
  });
}

export async function updateWorkOrder(id: string, updates: Partial<WorkOrder>): Promise<WorkOrder> {
  return fetchAPI(`/work-orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

// Documents
export async function getDocuments(): Promise<Document[]> {
  return fetchAPI('/documents');
}

export async function createDocument(document: Document): Promise<Document> {
  return fetchAPI('/documents', {
    method: 'POST',
    body: JSON.stringify(document),
  });
}

// ECOs
export async function getECOs(): Promise<ECO[]> {
  return fetchAPI('/ecos');
}

export async function createECO(eco: ECO): Promise<ECO> {
  return fetchAPI('/ecos', {
    method: 'POST',
    body: JSON.stringify(eco),
  });
}

// Components
export async function getComponents(): Promise<Component[]> {
  return fetchAPI('/components');
}

// Machine Settings
export async function getMachineSettings(): Promise<MachineSetting[]> {
  return fetchAPI('/machine-settings');
}

// Production Data
export async function getProductionData(): Promise<ProductionData[]> {
  return fetchAPI('/production-data');
}

// Categories
export async function getCategories(): Promise<any[]> {
  return fetchAPI('/categories');
}
