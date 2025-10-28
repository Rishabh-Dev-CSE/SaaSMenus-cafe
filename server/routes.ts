import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import QRCode from "qrcode";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertRestaurantSchema,
  insertTableSchema,
  insertMenuCategorySchema,
  insertMenuItemSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  type InsertRestaurant,
  type InsertTable,
  type InsertMenuCategory,
  type InsertMenuItem,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Restaurant routes
  app.get('/api/restaurant', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const restaurant = await storage.getRestaurantByOwnerId(userId);
      
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      
      res.json(restaurant);
    } catch (error) {
      console.error("Error fetching restaurant:", error);
      res.status(500).json({ message: "Failed to fetch restaurant" });
    }
  });

  app.post('/api/restaurant', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertRestaurantSchema.parse({ ...req.body, ownerId: userId });
      const restaurant = await storage.createRestaurant(data as InsertRestaurant);
      
      // Update user's restaurantId
      await storage.upsertUser({
        id: userId,
        restaurantId: restaurant.id,
      });
      
      res.json(restaurant);
    } catch (error: any) {
      console.error("Error creating restaurant:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.patch('/api/restaurant', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const restaurant = await storage.getRestaurantByOwnerId(userId);
      
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      
      const updated = await storage.updateRestaurant(restaurant.id, req.body);
      res.json(updated);
    } catch (error: any) {
      console.error("Error updating restaurant:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/restaurants/:id', async (req, res) => {
    try {
      const restaurant = await storage.getRestaurant(parseInt(req.params.id));
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      res.json(restaurant);
    } catch (error) {
      console.error("Error fetching restaurant:", error);
      res.status(500).json({ message: "Failed to fetch restaurant" });
    }
  });

  // Table routes
  app.get('/api/tables', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const restaurant = await storage.getRestaurantByOwnerId(userId);
      
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      
      const tables = await storage.getTablesByRestaurant(restaurant.id);
      res.json(tables);
    } catch (error) {
      console.error("Error fetching tables:", error);
      res.status(500).json({ message: "Failed to fetch tables" });
    }
  });

  app.post('/api/tables', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const restaurant = await storage.getRestaurantByOwnerId(userId);
      
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      
      const data = insertTableSchema.parse({
        ...req.body,
        restaurantId: restaurant.id,
      });
      
      // Generate QR code
      const menuUrl = `${req.protocol}://${req.hostname}/menu/${restaurant.id}/${data.tableNumber}`;
      const qrCodeDataUrl = await QRCode.toDataURL(menuUrl, {
        width: 400,
        margin: 2,
      });
      
      const table = await storage.createTable({
        ...data,
        qrCode: qrCodeDataUrl,
      } as InsertTable);
      
      res.json(table);
    } catch (error: any) {
      console.error("Error creating table:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/restaurants/:restaurantId/tables/:tableId', async (req, res) => {
    try {
      const table = await storage.getTable(parseInt(req.params.tableId));
      if (!table || table.restaurantId !== parseInt(req.params.restaurantId)) {
        return res.status(404).json({ message: "Table not found" });
      }
      res.json(table);
    } catch (error) {
      console.error("Error fetching table:", error);
      res.status(500).json({ message: "Failed to fetch table" });
    }
  });

  // Menu routes
  app.get('/api/menu/categories', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const restaurant = await storage.getRestaurantByOwnerId(userId);
      
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      
      const categories = await storage.getMenuCategoriesByRestaurant(restaurant.id);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching menu categories:", error);
      res.status(500).json({ message: "Failed to fetch menu categories" });
    }
  });

  app.get('/api/restaurants/:restaurantId/menu', async (req, res) => {
    try {
      const categories = await storage.getMenuCategoriesByRestaurant(parseInt(req.params.restaurantId));
      res.json(categories);
    } catch (error) {
      console.error("Error fetching menu:", error);
      res.status(500).json({ message: "Failed to fetch menu" });
    }
  });

  app.post('/api/menu/categories', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const restaurant = await storage.getRestaurantByOwnerId(userId);
      
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      
      const data = insertMenuCategorySchema.parse({
        ...req.body,
        restaurantId: restaurant.id,
      });
      
      const category = await storage.createMenuCategory(data as InsertMenuCategory);
      res.json(category);
    } catch (error: any) {
      console.error("Error creating category:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.post('/api/menu/items', isAuthenticated, async (req: any, res) => {
    try {
      const data = insertMenuItemSchema.parse(req.body);
      const item = await storage.createMenuItem(data as InsertMenuItem);
      res.json(item);
    } catch (error: any) {
      console.error("Error creating menu item:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/menu/items/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteMenuItem(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting menu item:", error);
      res.status(500).json({ message: "Failed to delete menu item" });
    }
  });

  // Order routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const restaurant = await storage.getRestaurantByOwnerId(userId);
      
      if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }
      
      const orders = await storage.getOrdersByRestaurant(restaurant.id);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const { restaurantId, tableId, items, customerName, customerPhone, specialInstructions } = req.body;
      
      // Calculate totals
      let subtotal = 0;
      const orderItemsData = [];
      
      for (const item of items) {
        const menuItem = await storage.getMenuItem(item.menuItemId);
        if (!menuItem) continue;
        
        const itemSubtotal = parseFloat(menuItem.price) * item.quantity;
        subtotal += itemSubtotal;
        
        orderItemsData.push({
          menuItemId: menuItem.id,
          menuItemName: menuItem.name,
          quantity: item.quantity,
          price: menuItem.price,
          subtotal: itemSubtotal.toFixed(2),
        });
      }
      
      const tax = subtotal * 0.05;
      const total = subtotal + tax;
      
      // Get table info
      const table = await storage.getTable(tableId);
      if (!table) {
        return res.status(404).json({ message: "Table not found" });
      }
      
      // Create order
      const order = await storage.createOrder({
        restaurantId,
        tableId,
        tableNumber: table.tableNumber,
        status: "pending",
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        customerName,
        customerPhone,
        specialInstructions,
      });
      
      // Create order items
      await storage.createOrderItems(
        orderItemsData.map(item => ({ ...item, orderId: order.id }))
      );
      
      // Broadcast to WebSocket clients
      broadcastOrderUpdate(restaurantId);
      
      res.json(order);
    } catch (error: any) {
      console.error("Error creating order:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.patch('/api/orders/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(parseInt(req.params.id), status);
      
      // Broadcast to WebSocket clients
      broadcastOrderUpdate(order.restaurantId);
      
      res.json(order);
    } catch (error: any) {
      console.error("Error updating order:", error);
      res.status(400).json({ message: error.message });
    }
  });

  // Admin routes
  app.get('/api/admin/restaurants', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'super_admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const restaurants = await storage.getAllRestaurants();
      res.json(restaurants);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      res.status(500).json({ message: "Failed to fetch restaurants" });
    }
  });

  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'super_admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Mock stats for now
      res.json({
        activeUsers: 0,
        totalRevenue: "₹0.00",
        totalOrders: 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Analytics routes
  app.get('/api/analytics/stats', isAuthenticated, async (req: any, res) => {
    try {
      // Mock analytics for now
      res.json({
        todaysSales: "₹0.00",
        totalOrders: "0",
        avgOrderValue: "₹0.00",
        popularItemsCount: "0",
        popularItems: [],
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time order updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    clients.add(ws);

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  function broadcastOrderUpdate(restaurantId: number) {
    const message = JSON.stringify({
      type: 'order_update',
      restaurantId,
      timestamp: new Date().toISOString(),
    });

    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  return httpServer;
}
