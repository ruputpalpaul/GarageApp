import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-654b0913/health", (c) => {
  return c.json({ status: "ok" });
});

// Initialize database with seed data
app.post("/make-server-654b0913/init", async (c) => {
  try {
    const body = await c.req.json();
    const { machines, events, workOrders, documents, ecos, components, machineSettings, productionData, categories } = body;

    // Check if already initialized
    const existing = await kv.get('initialized');
    if (existing) {
      return c.json({ message: 'Database already initialized', initialized: true });
    }

    // Store all data
    await kv.set('machines', JSON.stringify(machines));
    await kv.set('events', JSON.stringify(events));
    await kv.set('workOrders', JSON.stringify(workOrders));
    await kv.set('documents', JSON.stringify(documents));
    await kv.set('ecos', JSON.stringify(ecos));
    await kv.set('components', JSON.stringify(components));
    await kv.set('machineSettings', JSON.stringify(machineSettings));
    await kv.set('productionData', JSON.stringify(productionData));
    await kv.set('categories', JSON.stringify(categories));
    await kv.set('initialized', 'true');

    console.log('Database initialized successfully');
    return c.json({ message: 'Database initialized successfully', initialized: true });
  } catch (error) {
    console.error('Error initializing database:', error);
    return c.json({ error: 'Failed to initialize database', details: String(error) }, 500);
  }
});

// Machines endpoints
app.get("/make-server-654b0913/machines", async (c) => {
  try {
    const data = await kv.get('machines');
    const machines = data ? JSON.parse(data) : [];
    return c.json(machines);
  } catch (error) {
    console.error('Error fetching machines:', error);
    return c.json({ error: 'Failed to fetch machines', details: String(error) }, 500);
  }
});

app.get("/make-server-654b0913/machines/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const data = await kv.get('machines');
    const machines = data ? JSON.parse(data) : [];
    const machine = machines.find((m: any) => m.id === id);
    
    if (!machine) {
      return c.json({ error: 'Machine not found' }, 404);
    }
    
    return c.json(machine);
  } catch (error) {
    console.error('Error fetching machine:', error);
    return c.json({ error: 'Failed to fetch machine', details: String(error) }, 500);
  }
});

app.post("/make-server-654b0913/machines", async (c) => {
  try {
    const machine = await c.req.json();
    const data = await kv.get('machines');
    const machines = data ? JSON.parse(data) : [];
    
    machines.push(machine);
    await kv.set('machines', JSON.stringify(machines));
    
    return c.json(machine, 201);
  } catch (error) {
    console.error('Error creating machine:', error);
    return c.json({ error: 'Failed to create machine', details: String(error) }, 500);
  }
});

app.put("/make-server-654b0913/machines/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();
    const data = await kv.get('machines');
    const machines = data ? JSON.parse(data) : [];
    
    const index = machines.findIndex((m: any) => m.id === id);
    if (index === -1) {
      return c.json({ error: 'Machine not found' }, 404);
    }
    
    machines[index] = { ...machines[index], ...updates };
    await kv.set('machines', JSON.stringify(machines));
    
    return c.json(machines[index]);
  } catch (error) {
    console.error('Error updating machine:', error);
    return c.json({ error: 'Failed to update machine', details: String(error) }, 500);
  }
});

// Events endpoints
app.get("/make-server-654b0913/events", async (c) => {
  try {
    const data = await kv.get('events');
    const events = data ? JSON.parse(data) : [];
    return c.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return c.json({ error: 'Failed to fetch events', details: String(error) }, 500);
  }
});

app.post("/make-server-654b0913/events", async (c) => {
  try {
    const event = await c.req.json();
    const data = await kv.get('events');
    const events = data ? JSON.parse(data) : [];
    
    events.push(event);
    await kv.set('events', JSON.stringify(events));
    
    return c.json(event, 201);
  } catch (error) {
    console.error('Error creating event:', error);
    return c.json({ error: 'Failed to create event', details: String(error) }, 500);
  }
});

// Work Orders endpoints
app.get("/make-server-654b0913/work-orders", async (c) => {
  try {
    const data = await kv.get('workOrders');
    const workOrders = data ? JSON.parse(data) : [];
    return c.json(workOrders);
  } catch (error) {
    console.error('Error fetching work orders:', error);
    return c.json({ error: 'Failed to fetch work orders', details: String(error) }, 500);
  }
});

app.post("/make-server-654b0913/work-orders", async (c) => {
  try {
    const workOrder = await c.req.json();
    const data = await kv.get('workOrders');
    const workOrders = data ? JSON.parse(data) : [];
    
    workOrders.push(workOrder);
    await kv.set('workOrders', JSON.stringify(workOrders));
    
    return c.json(workOrder, 201);
  } catch (error) {
    console.error('Error creating work order:', error);
    return c.json({ error: 'Failed to create work order', details: String(error) }, 500);
  }
});

app.put("/make-server-654b0913/work-orders/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();
    const data = await kv.get('workOrders');
    const workOrders = data ? JSON.parse(data) : [];
    
    const index = workOrders.findIndex((wo: any) => wo.id === id);
    if (index === -1) {
      return c.json({ error: 'Work order not found' }, 404);
    }
    
    workOrders[index] = { ...workOrders[index], ...updates };
    await kv.set('workOrders', JSON.stringify(workOrders));
    
    return c.json(workOrders[index]);
  } catch (error) {
    console.error('Error updating work order:', error);
    return c.json({ error: 'Failed to update work order', details: String(error) }, 500);
  }
});

// Documents endpoints
app.get("/make-server-654b0913/documents", async (c) => {
  try {
    const data = await kv.get('documents');
    const documents = data ? JSON.parse(data) : [];
    return c.json(documents);
  } catch (error) {
    console.error('Error fetching documents:', error);
    return c.json({ error: 'Failed to fetch documents', details: String(error) }, 500);
  }
});

app.post("/make-server-654b0913/documents", async (c) => {
  try {
    const document = await c.req.json();
    const data = await kv.get('documents');
    const documents = data ? JSON.parse(data) : [];
    
    documents.push(document);
    await kv.set('documents', JSON.stringify(documents));
    
    return c.json(document, 201);
  } catch (error) {
    console.error('Error creating document:', error);
    return c.json({ error: 'Failed to create document', details: String(error) }, 500);
  }
});

// ECOs endpoints
app.get("/make-server-654b0913/ecos", async (c) => {
  try {
    const data = await kv.get('ecos');
    const ecos = data ? JSON.parse(data) : [];
    return c.json(ecos);
  } catch (error) {
    console.error('Error fetching ECOs:', error);
    return c.json({ error: 'Failed to fetch ECOs', details: String(error) }, 500);
  }
});

app.post("/make-server-654b0913/ecos", async (c) => {
  try {
    const eco = await c.req.json();
    const data = await kv.get('ecos');
    const ecos = data ? JSON.parse(data) : [];
    
    ecos.push(eco);
    await kv.set('ecos', JSON.stringify(ecos));
    
    return c.json(eco, 201);
  } catch (error) {
    console.error('Error creating ECO:', error);
    return c.json({ error: 'Failed to create ECO', details: String(error) }, 500);
  }
});

// Components endpoints
app.get("/make-server-654b0913/components", async (c) => {
  try {
    const data = await kv.get('components');
    const components = data ? JSON.parse(data) : [];
    return c.json(components);
  } catch (error) {
    console.error('Error fetching components:', error);
    return c.json({ error: 'Failed to fetch components', details: String(error) }, 500);
  }
});

// Machine Settings endpoints
app.get("/make-server-654b0913/machine-settings", async (c) => {
  try {
    const data = await kv.get('machineSettings');
    const machineSettings = data ? JSON.parse(data) : [];
    return c.json(machineSettings);
  } catch (error) {
    console.error('Error fetching machine settings:', error);
    return c.json({ error: 'Failed to fetch machine settings', details: String(error) }, 500);
  }
});

// Production Data endpoints
app.get("/make-server-654b0913/production-data", async (c) => {
  try {
    const data = await kv.get('productionData');
    const productionData = data ? JSON.parse(data) : [];
    return c.json(productionData);
  } catch (error) {
    console.error('Error fetching production data:', error);
    return c.json({ error: 'Failed to fetch production data', details: String(error) }, 500);
  }
});

// Categories endpoints
app.get("/make-server-654b0913/categories", async (c) => {
  try {
    const data = await kv.get('categories');
    const categories = data ? JSON.parse(data) : [];
    return c.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return c.json({ error: 'Failed to fetch categories', details: String(error) }, 500);
  }
});

Deno.serve(app.fetch);
