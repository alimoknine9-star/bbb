import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, pgEnum, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const tableStatusEnum = pgEnum("table_status", ["free", "occupied", "reserved"]);
export const orderStatusEnum = pgEnum("order_status", ["pending", "confirmed", "completed", "cancelled"]);
export const orderItemStatusEnum = pgEnum("order_item_status", ["queued", "preparing", "almost_ready", "ready", "delivered", "cancelled"]);
export const menuCategoryEnum = pgEnum("menu_category", ["appetizers", "mains", "drinks", "desserts", "specials"]);
export const userRoleEnum = pgEnum("user_role", ["admin", "waiter", "kitchen", "cashier"]);
export const paymentMethodEnum = pgEnum("payment_method", ["cash", "card"]);
export const reservationStatusEnum = pgEnum("reservation_status", ["confirmed", "cancelled", "completed"]);

// Tables
export const tables = pgTable("tables", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  number: integer("number").notNull().unique(),
  capacity: integer("capacity").notNull().default(4),
  status: tableStatusEnum("status").notNull().default("free"),
  qrCode: text("qr_code").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tablesRelations = relations(tables, ({ many }) => ({
  orders: many(orders),
  payments: many(payments),
}));

// Menu Items
export const menuItems = pgTable("menu_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  category: menuCategoryEnum("category").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  available: boolean("available").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const menuItemsRelations = relations(menuItems, ({ many }) => ({
  orderItems: many(orderItems),
}));

// Orders
export const orders = pgTable("orders", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tableId: integer("table_id").notNull().references(() => tables.id),
  status: orderStatusEnum("status").notNull().default("pending"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull().default("0.00"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const ordersRelations = relations(orders, ({ one, many }) => ({
  table: one(tables, {
    fields: [orders.tableId],
    references: [tables.id],
  }),
  orderItems: many(orderItems),
  payment: one(payments),
}));

// Order Items
export const orderItems = pgTable("order_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  menuItemId: integer("menu_item_id").notNull().references(() => menuItems.id),
  quantity: integer("quantity").notNull().default(1),
  notes: text("notes"),
  status: orderItemStatusEnum("status").notNull().default("queued"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  menuItem: one(menuItems, {
    fields: [orderItems.menuItemId],
    references: [menuItems.id],
  }),
}));

// Users
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Payments
export const payments = pgTable("payments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  orderId: integer("order_id").notNull().references(() => orders.id).unique(),
  tableId: integer("table_id").notNull().references(() => tables.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  method: paymentMethodEnum("method").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
  table: one(tables, {
    fields: [payments.tableId],
    references: [tables.id],
  }),
}));

// Waiter Call Notifications
export const waiterCalls = pgTable("waiter_calls", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tableId: integer("table_id").notNull().references(() => tables.id),
  reason: text("reason"),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Bill Shares for split bills
export const billShares = pgTable("bill_shares", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  paymentId: integer("payment_id").notNull().references(() => payments.id),
  customerName: text("customer_name").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paid: boolean("paid").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Reservations
export const reservations = pgTable("reservations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tableId: integer("table_id").notNull().references(() => tables.id),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  guestCount: integer("guest_count").notNull(),
  reservationTime: timestamp("reservation_time").notNull(),
  status: reservationStatusEnum("status").notNull().default("confirmed"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Dish Reviews/Ratings
export const dishReviews = pgTable("dish_reviews", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  menuItemId: integer("menu_item_id").notNull().references(() => menuItems.id),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  customerName: text("customer_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert Schemas
export const insertTableSchema = createInsertSchema(tables).omit({
  id: true,
  createdAt: true,
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertWaiterCallSchema = createInsertSchema(waiterCalls).omit({
  id: true,
  createdAt: true,
});

export const insertBillShareSchema = createInsertSchema(billShares).omit({
  id: true,
  createdAt: true,
});

export const insertReservationSchema = createInsertSchema(reservations).omit({
  id: true,
  createdAt: true,
});

export const insertDishReviewSchema = createInsertSchema(dishReviews).omit({
  id: true,
  createdAt: true,
});

// Types
export type Table = typeof tables.$inferSelect;
export type InsertTable = z.infer<typeof insertTableSchema>;

export type MenuItem = typeof menuItems.$inferSelect;
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type WaiterCall = typeof waiterCalls.$inferSelect;
export type InsertWaiterCall = z.infer<typeof insertWaiterCallSchema>;

export type BillShare = typeof billShares.$inferSelect;
export type InsertBillShare = z.infer<typeof insertBillShareSchema>;

export type Reservation = typeof reservations.$inferSelect;
export type InsertReservation = z.infer<typeof insertReservationSchema>;

export type DishReview = typeof dishReviews.$inferSelect;
export type InsertDishReview = z.infer<typeof insertDishReviewSchema>;

// Extended types with relations
export type OrderWithItems = Order & {
  orderItems: (OrderItem & {
    menuItem: MenuItem;
  })[];
  table: Table;
};

export type TableWithOrders = Table & {
  orders: OrderWithItems[];
};
