import {
  users,
  rtps,
  attachments,
  workflowSteps,
  budgetCategories,
  auditLogs,
  type User,
  type UpsertUser,
  type InsertRtp,
  type Rtp,
  type InsertAttachment,
  type Attachment,
  type InsertWorkflowStep,
  type UpdateWorkflowStep,
  type UpdateWorkflowStepWithReject,
  type WorkflowStep,
  type BudgetCategory,
  type AuditLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserRole(userId: string, role: string): Promise<void>;
  
  // RTP operations
  createRtp(rtp: InsertRtp): Promise<Rtp>;
  getRtp(id: string): Promise<Rtp | undefined>;
  getRtps(filters?: { level?: string; status?: string; initiatorId?: string }): Promise<Rtp[]>;
  updateRtpStatus(id: string, status: string, assignedToId?: string): Promise<void>;
  
  // Attachment operations
  createAttachment(attachment: InsertAttachment): Promise<Attachment>;
  getRtpAttachments(rtpId: string): Promise<Attachment[]>;
  
  // Workflow operations
  createWorkflowStep(step: InsertWorkflowStep): Promise<WorkflowStep>;
  updateWorkflowStep(id: string, update: UpdateWorkflowStepWithReject): Promise<void>;
  getRtpWorkflowSteps(rtpId: string): Promise<WorkflowStep[]>;
  
  // Budget operations
  getBudgetCategories(level: string): Promise<BudgetCategory[]>;
  updateBudgetAllocation(categoryId: string, amount: number): Promise<void>;
  
  // Audit operations
  createAuditLog(log: { rtpId?: string; userId: string; action: string; details?: string; ipAddress?: string; userAgent?: string }): Promise<void>;
  getAuditLogs(rtpId?: string): Promise<AuditLog[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(asc(users.createdAt));
  }

  async updateUserRole(userId: string, role: string): Promise<void> {
    await db
      .update(users)
      .set({ userRole: role as 'user' | 'admin', updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // RTP operations
  async createRtp(rtpData: InsertRtp): Promise<Rtp> {
    // Generate RTP number
    const year = new Date().getFullYear();
    const count = await db.select({ count: sql<number>`count(*)` }).from(rtps);
    const rtpNumber = `RTP-${year}-${String(Number(count[0].count) + 1).padStart(3, '0')}`;
    
    const [rtp] = await db
      .insert(rtps)
      .values({
        ...rtpData,
        rtpNumber,
        status: "initiated",
        currentStep: "secretary_validation",
      })
      .returning();
    
    return rtp;
  }

  async getRtp(id: string): Promise<Rtp | undefined> {
    const [rtp] = await db.select().from(rtps).where(eq(rtps.id, id));
    return rtp;
  }

  async getRtps(filters?: { level?: string; status?: string; initiatorId?: string }): Promise<Rtp[]> {
    let query = db.select().from(rtps);
    
    const conditions = [];
    if (filters?.level) conditions.push(eq(rtps.level, filters.level as "local" | "national"));
    if (filters?.status) conditions.push(eq(rtps.status, filters.status as any));
    if (filters?.initiatorId) conditions.push(eq(rtps.initiatorId, filters.initiatorId));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(rtps.createdAt)).execute();
  }

  async updateRtpStatus(id: string, status: string, assignedToId?: string): Promise<void> {
    const updateData: any = { status, updatedAt: new Date() };
    if (assignedToId) updateData.assignedToId = assignedToId;
    
    await db.update(rtps).set(updateData).where(eq(rtps.id, id));
  }

  // Attachment operations
  async createAttachment(attachmentData: InsertAttachment): Promise<Attachment> {
    const [attachment] = await db
      .insert(attachments)
      .values(attachmentData)
      .returning();
    
    return attachment;
  }

  async getRtpAttachments(rtpId: string): Promise<Attachment[]> {
    return await db
      .select()
      .from(attachments)
      .where(eq(attachments.rtpId, rtpId))
      .orderBy(asc(attachments.createdAt));
  }

  // Workflow operations
  async createWorkflowStep(stepData: InsertWorkflowStep): Promise<WorkflowStep> {
    const [step] = await db
      .insert(workflowSteps)
      .values(stepData)
      .returning();
    
    return step;
  }

  async updateWorkflowStep(id: string, updateData: UpdateWorkflowStepWithReject): Promise<void> {
    await db.update(workflowSteps).set(updateData).where(eq(workflowSteps.id, id));
  }

  async getRtpWorkflowSteps(rtpId: string): Promise<WorkflowStep[]> {
    return await db
      .select()
      .from(workflowSteps)
      .where(eq(workflowSteps.rtpId, rtpId))
      .orderBy(asc(workflowSteps.stepOrder));
  }

  // Budget operations
  async getBudgetCategories(level: string): Promise<BudgetCategory[]> {
    return await db
      .select()
      .from(budgetCategories)
      .where(eq(budgetCategories.level, level as "local" | "national"));
  }

  async updateBudgetAllocation(categoryId: string, amount: number): Promise<void> {
    await db
      .update(budgetCategories)
      .set({ allocatedAmount: sql`${budgetCategories.allocatedAmount} + ${amount}` })
      .where(eq(budgetCategories.id, categoryId));
  }

  // Audit operations
  async createAuditLog(logData: {
    rtpId?: string;
    userId: string;
    action: string;
    details?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await db.insert(auditLogs).values(logData);
  }

  async getAuditLogs(rtpId?: string): Promise<AuditLog[]> {
    let query = db.select().from(auditLogs);
    
    if (rtpId) {
      query = query.where(eq(auditLogs.rtpId, rtpId));
    }
    
    return await query.orderBy(desc(auditLogs.createdAt)).execute();
  }
}

export const storage = new DatabaseStorage();
