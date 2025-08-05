import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User access roles
export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // Access control
  userRole: userRoleEnum("user_role").default("user").notNull(), // user or admin
  // Additional fields for RTP app
  fullName: varchar("full_name"),
  phoneNumber: varchar("phone_number"),
  jobTitle: varchar("job_title"),
  preferredLanguage: varchar("preferred_language", { enum: ["fr", "en"] }).default("fr"),
  role: varchar("role"), // secretary, pastor, treasurer, etc.
  level: varchar("level", { enum: ["local", "national"] }),
  organization: varchar("organization"), // CMC Brussels or BOT Belgium
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// RTP Types and Statuses
export const rtpTypeEnum = pgEnum("rtp_type", ["rof", "capex"]);
export const rtpStatusEnum = pgEnum("rtp_status", [
  "draft",
  "initiated", 
  "secretary_validation",
  "budget_confirmation",
  "audit_review",
  "final_approval",
  "payment_preparation",
  "payment_execution",
  "completed",
  "rejected"
]);
export const levelEnum = pgEnum("level", ["local", "national"]);

// RTP Requests table
export const rtps = pgTable("rtps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rtpNumber: varchar("rtp_number").notNull().unique(),
  type: rtpTypeEnum("type").notNull(),
  level: levelEnum("level").notNull(),
  description: text("description").notNull(),
  justification: text("justification").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  unitBudgetCategory: varchar("unit_budget_category").notNull(),
  unitBeneficiary: varchar("unit_beneficiary").notNull(),
  status: rtpStatusEnum("status").default("draft").notNull(),
  currentStep: varchar("current_step"),
  initiatorId: varchar("initiator_id").notNull(),
  assignedToId: varchar("assigned_to_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// File attachments table
export const attachments = pgTable("attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rtpId: varchar("rtp_id").notNull(),
  fileName: varchar("file_name").notNull(),
  originalName: varchar("original_name").notNull(),
  fileType: varchar("file_type").notNull(),
  fileSize: varchar("file_size").notNull(),
  filePath: varchar("file_path").notNull(),
  uploadedBy: varchar("uploaded_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Workflow steps table
export const workflowSteps = pgTable("workflow_steps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rtpId: varchar("rtp_id").notNull(),
  stepName: varchar("step_name").notNull(),
  stepOrder: varchar("step_order").notNull(),
  status: varchar("status", { enum: ["pending", "in_progress", "completed", "skipped"] }).default("pending").notNull(),
  assignedToId: varchar("assigned_to_id"),
  assignedToRole: varchar("assigned_to_role"),
  completedById: varchar("completed_by_id"),
  completedAt: timestamp("completed_at"),
  signature: text("signature"), // Base64 encoded signature
  comments: text("comments"),
  rejectionReason: text("rejection_reason"), // Reason for rejection
  isRejected: boolean("is_rejected").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Budget categories table
export const budgetCategories = pgTable("budget_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  level: levelEnum("level").notNull(),
  totalBudget: decimal("total_budget", { precision: 10, scale: 2 }).notNull(),
  allocatedAmount: decimal("allocated_amount", { precision: 10, scale: 2 }).default("0").notNull(),
  year: varchar("year").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Audit log table
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rtpId: varchar("rtp_id"),
  userId: varchar("user_id").notNull(),
  action: varchar("action").notNull(),
  details: text("details"),
  ipAddress: varchar("ip_address"),
  userAgent: varchar("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  initiatedRtps: many(rtps, { relationName: "initiator" }),
  assignedRtps: many(rtps, { relationName: "assignee" }),
  workflowSteps: many(workflowSteps),
  auditLogs: many(auditLogs),
}));

export const rtpsRelations = relations(rtps, ({ one, many }) => ({
  initiator: one(users, {
    fields: [rtps.initiatorId],
    references: [users.id],
    relationName: "initiator",
  }),
  assignedTo: one(users, {
    fields: [rtps.assignedToId],
    references: [users.id],
    relationName: "assignee",
  }),
  attachments: many(attachments),
  workflowSteps: many(workflowSteps),
  auditLogs: many(auditLogs),
}));

export const attachmentsRelations = relations(attachments, ({ one }) => ({
  rtp: one(rtps, {
    fields: [attachments.rtpId],
    references: [rtps.id],
  }),
  uploadedByUser: one(users, {
    fields: [attachments.uploadedBy],
    references: [users.id],
  }),
}));

export const workflowStepsRelations = relations(workflowSteps, ({ one }) => ({
  rtp: one(rtps, {
    fields: [workflowSteps.rtpId],
    references: [rtps.id],
  }),
  assignedTo: one(users, {
    fields: [workflowSteps.assignedToId],
    references: [users.id],
  }),
  completedBy: one(users, {
    fields: [workflowSteps.completedById],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  rtp: one(rtps, {
    fields: [auditLogs.rtpId],
    references: [rtps.id],
  }),
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

// Zod schemas
export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  userRole: true,
  fullName: true,
  level: true,
  organization: true,
});

export const insertRtpSchema = createInsertSchema(rtps).omit({
  id: true,
  rtpNumber: true,
  status: true,
  currentStep: true,
  assignedToId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAttachmentSchema = createInsertSchema(attachments).omit({
  id: true,
  createdAt: true,
});

export const insertWorkflowStepSchema = createInsertSchema(workflowSteps).omit({
  id: true,
  createdAt: true,
});

export const updateWorkflowStepSchema = createInsertSchema(workflowSteps).partial().omit({
  id: true,
  rtpId: true,
  createdAt: true,
});

export const updateWorkflowStepWithRejectSchema = updateWorkflowStepSchema.extend({
  rejectionReason: z.string().optional(),
  isRejected: z.boolean().optional(),
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertRtp = z.infer<typeof insertRtpSchema>;
export type Rtp = typeof rtps.$inferSelect;
export type InsertAttachment = z.infer<typeof insertAttachmentSchema>;
export type Attachment = typeof attachments.$inferSelect;
export type InsertWorkflowStep = z.infer<typeof insertWorkflowStepSchema>;
export type UpdateWorkflowStep = z.infer<typeof updateWorkflowStepSchema>;
export type UpdateWorkflowStepWithReject = z.infer<typeof updateWorkflowStepWithRejectSchema>;
export type WorkflowStep = typeof workflowSteps.$inferSelect;
export type BudgetCategory = typeof budgetCategories.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
