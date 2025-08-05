import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireAdmin } from "./replitAuth";
import { insertRtpSchema, insertAttachmentSchema, insertWorkflowStepSchema, updateWorkflowStepSchema, updateWorkflowStepWithRejectSchema } from "@shared/schema";
import { BUDGET_CATEGORIES, BUDGET_SUMMARY, getBudgetByCategory, getBudgetByUnit } from "./budgetData";
import multer from "multer";
import path from "path";
import { nanoid } from "nanoid";
import * as fs from 'fs';

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|xlsx?|docx?|jpe?g|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, Excel, Word, and image files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve translation files
  app.use('/locales', express.static('public/locales', {
    setHeaders: (res, path) => {
      if (path.endsWith('.json')) {
        res.setHeader('Content-Type', 'application/json');
      }
    }
  }));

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

  // RTP routes - Standard users can create RTPs
  app.post('/api/rtps', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rtpData = insertRtpSchema.parse({
        ...req.body,
        initiatorId: userId,
      });
      
      const rtp = await storage.createRtp(rtpData);
      
      // Create initial workflow steps based on type and level
      const workflowSteps = getWorkflowSteps(rtp.type, rtp.level);
      for (let index = 0; index < workflowSteps.length; index++) {
        const step = workflowSteps[index];
        await storage.createWorkflowStep({
          rtpId: rtp.id,
          stepName: step.name,
          stepOrder: String(index + 1),
          assignedToRole: step.role,
          status: index === 0 ? "in_progress" : "pending",
        });
      }
      
      // Log audit trail
      await storage.createAuditLog({
        rtpId: rtp.id,
        userId,
        action: "RTP_CREATED",
        details: `Created RTP ${rtp.rtpNumber} for ${rtp.amount}€`,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });
      
      res.json(rtp);
    } catch (error) {
      console.error("Error creating RTP:", error);
      res.status(400).json({ message: "Failed to create RTP" });
    }
  });

  app.get('/api/rtps', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { level, status, my } = req.query;
      
      // Get user info to check role
      const user = await storage.getUser(userId);
      
      const filters: any = {};
      if (level) filters.level = level;
      if (status) filters.status = status;
      
      // Standard users can only see their own RTPs unless they explicitly request all (admin only)
      if (!user || user.userRole !== 'admin') {
        filters.initiatorId = userId; // Standard users see only their RTPs
      } else if (my === 'true') {
        filters.initiatorId = userId; // Admin explicitly requesting their own RTPs
      }
      // If admin and my !== 'true', they see all RTPs (no initiatorId filter)
      
      const rtps = await storage.getRtps(filters);
      res.json(rtps);
    } catch (error) {
      console.error("Error fetching RTPs:", error);
      res.status(500).json({ message: "Failed to fetch RTPs" });
    }
  });

  app.get('/api/rtps/:id', isAuthenticated, async (req, res) => {
    try {
      const rtp = await storage.getRtp(req.params.id);
      if (!rtp) {
        return res.status(404).json({ message: "RTP not found" });
      }
      
      const [attachments, workflowSteps] = await Promise.all([
        storage.getRtpAttachments(rtp.id),
        storage.getRtpWorkflowSteps(rtp.id),
      ]);
      
      res.json({ ...rtp, attachments, workflowSteps });
    } catch (error) {
      console.error("Error fetching RTP:", error);
      res.status(500).json({ message: "Failed to fetch RTP" });
    }
  });

  // File upload routes
  app.post('/api/rtps/:id/attachments', isAuthenticated, upload.array('files'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rtpId = req.params.id;
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }
      
      const attachments = [];
      for (const file of files) {
        const attachment = await storage.createAttachment({
          rtpId,
          fileName: file.filename,
          originalName: file.originalname,
          fileType: file.mimetype,
          fileSize: String(file.size),
          filePath: file.path,
          uploadedBy: userId,
        });
        attachments.push(attachment);
      }
      
      // Log audit trail
      await storage.createAuditLog({
        rtpId,
        userId,
        action: "FILES_UPLOADED",
        details: `Uploaded ${files.length} file(s)`,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });
      
      res.json(attachments);
    } catch (error) {
      console.error("Error uploading files:", error);
      res.status(500).json({ message: "Failed to upload files" });
    }
  });

  // Workflow routes
  app.put('/api/workflow-steps/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stepId = req.params.id;
      const updateData = updateWorkflowStepWithRejectSchema.parse(req.body);
      
      if (updateData.status === 'completed') {
        updateData.completedById = userId;
        updateData.completedAt = new Date();
      }
      
      await storage.updateWorkflowStep(stepId, updateData);
      
      // Log audit trail based on action type
      const action = updateData.isRejected ? "WORKFLOW_STEP_REJECTED" : "WORKFLOW_STEP_APPROVED";
      const details = updateData.isRejected 
        ? `Rejected workflow step: ${updateData.rejectionReason}`
        : `Approved workflow step: ${updateData.status}`;
      
      await storage.createAuditLog({
        userId,
        action,
        details,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating workflow step:", error);
      res.status(400).json({ message: "Failed to update workflow step" });
    }
  });

  // Budget routes - Real 2025 Brussels ROF data and National data
  app.get('/api/budget/categories', isAuthenticated, async (req, res) => {
    try {
      res.json(BUDGET_CATEGORIES);
    } catch (error) {
      console.error("Error fetching budget categories:", error);
      res.status(500).json({ message: "Failed to fetch budget categories" });
    }
  });

  // National budget routes
  app.get('/api/budget/national', isAuthenticated, async (req, res) => {
    try {
      const nationalBudgetPath = path.join(__dirname, 'data', 'national_budget_2025.json');
      const nationalBudgetData = JSON.parse(fs.readFileSync(nationalBudgetPath, 'utf8'));
      res.json(nationalBudgetData);
    } catch (error) {
      console.error("Error fetching national budget:", error);
      res.status(500).json({ message: "Failed to fetch national budget" });
    }
  });

  app.get('/api/budget/national/categories', isAuthenticated, async (req, res) => {
    try {
      const nationalBudgetPath = path.join(__dirname, 'data', 'national_budget_2025.json');
      const nationalBudgetData = JSON.parse(fs.readFileSync(nationalBudgetPath, 'utf8'));
      res.json(nationalBudgetData.categories);
    } catch (error) {
      console.error("Error fetching national budget categories:", error);
      res.status(500).json({ message: "Failed to fetch national budget categories" });
    }
  });

  app.get('/api/budget/national/summary', isAuthenticated, async (req, res) => {
    try {
      const nationalBudgetPath = path.join(__dirname, 'data', 'national_budget_2025.json');
      const nationalBudgetData = JSON.parse(fs.readFileSync(nationalBudgetPath, 'utf8'));
      res.json(nationalBudgetData.summary);
    } catch (error) {
      console.error("Error fetching national budget summary:", error);
      res.status(500).json({ message: "Failed to fetch national budget summary" });
    }
  });

  // Station budget routes (Liège, Antwerp)
  app.get('/api/budget/stations', isAuthenticated, async (req, res) => {
    try {
      const stations = ['liege', 'antwerp'];
      const stationBudgets = [];
      
      for (const station of stations) {
        try {
          const stationBudgetPath = path.join(__dirname, 'data', `${station}_budget_2025.json`);
          if (fs.existsSync(stationBudgetPath)) {
            const stationBudgetData = JSON.parse(fs.readFileSync(stationBudgetPath, 'utf8'));
            stationBudgets.push(stationBudgetData);
          }
        } catch (stationError) {
          console.warn(`Warning: Could not load ${station} budget:`, String(stationError));
        }
      }
      
      res.json(stationBudgets);
    } catch (error) {
      console.error("Error fetching station budgets:", error);
      res.status(500).json({ message: "Failed to fetch station budgets" });
    }
  });

  app.get('/api/budget/station/:station', isAuthenticated, async (req, res) => {
    try {
      const station = req.params.station.toLowerCase();
      const stationBudgetPath = path.join(__dirname, 'data', `${station}_budget_2025.json`);
      
      if (!fs.existsSync(stationBudgetPath)) {
        return res.status(404).json({ message: "Station budget not found" });
      }
      
      const stationBudgetData = JSON.parse(fs.readFileSync(stationBudgetPath, 'utf8'));
      res.json(stationBudgetData);
    } catch (error) {
      console.error("Error fetching station budget:", error);
      res.status(500).json({ message: "Failed to fetch station budget" });
    }
  });

  // Consolidated budget routes
  app.get('/api/budget/consolidated', isAuthenticated, async (req, res) => {
    try {
      const consolidatedBudgetPath = path.join(__dirname, 'data', 'consolidated_budget_2025.json');
      
      if (!fs.existsSync(consolidatedBudgetPath)) {
        return res.status(404).json({ message: "Consolidated budget not found" });
      }
      
      const consolidatedBudgetData = JSON.parse(fs.readFileSync(consolidatedBudgetPath, 'utf8'));
      res.json(consolidatedBudgetData);
    } catch (error) {
      console.error("Error fetching consolidated budget:", error);
      res.status(500).json({ message: "Failed to fetch consolidated budget" });
    }
  });

  app.get('/api/budget/summary', isAuthenticated, async (req, res) => {
    try {
      res.json(BUDGET_SUMMARY);
    } catch (error) {
      console.error("Error fetching budget summary:", error);
      res.status(500).json({ message: "Failed to fetch budget summary" });
    }
  });

  app.get('/api/budget/category/:id', isAuthenticated, async (req, res) => {
    try {
      const category = getBudgetByCategory(req.params.id);
      if (!category) {
        return res.status(404).json({ message: "Budget category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error("Error fetching budget category:", error);
      res.status(500).json({ message: "Failed to fetch budget category" });
    }
  });

  app.get('/api/budget/unit/:unit', isAuthenticated, async (req, res) => {
    try {
      const categories = getBudgetByUnit(req.params.unit);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching budget by unit:", error);
      res.status(500).json({ message: "Failed to fetch budget by unit" });
    }
  });

  // Admin-only budget management
  app.put('/api/budget/:categoryId/allocation', requireAdmin, async (req, res) => {
    try {
      const { categoryId } = req.params;
      const { amount } = req.body;
      
      await storage.updateBudgetAllocation(categoryId, amount);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating budget allocation:", error);
      res.status(500).json({ message: "Failed to update budget allocation" });
    }
  });

  // Audit routes
  app.get('/api/audit-logs', isAuthenticated, async (req, res) => {
    try {
      const { rtpId } = req.query;
      const logs = await storage.getAuditLogs(rtpId as string);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  // Admin-only routes for management
  app.get('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.put('/api/admin/users/:userId/role', requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { userRole } = req.body;
      
      if (!['user', 'admin'].includes(userRole)) {
        return res.status(400).json({ message: "Invalid role. Must be 'user' or 'admin'" });
      }
      
      await storage.updateUserRole(userId, userRole);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Admin-only RTP status management
  app.put('/api/admin/rtps/:id/status', requireAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status, assignedToId } = req.body;
      const userId = req.user.claims.sub;
      
      await storage.updateRtpStatus(id, status, assignedToId);
      
      // Log admin action
      await storage.createAuditLog({
        rtpId: id,
        userId,
        action: "ADMIN_STATUS_CHANGE",
        details: `Admin changed RTP status to ${status}`,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating RTP status:", error);
      res.status(500).json({ message: "Failed to update RTP status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to get workflow steps based on RTP type and level
function getWorkflowSteps(type: string, level: string) {
  if (level === 'local') {
    // CMC Brussels workflow
    return [
      { name: "Secretary Validation", role: "secretary" },
      { name: "Budget Confirmation", role: "finance" },
      { name: "Audit Review", role: "auditor" },
      { name: "Final Approval", role: "resident_pastor" },
      { name: "Payment Preparation", role: "treasurer" },
      { name: "Payment Execution", role: "treasurer" },
    ];
  } else {
    // BOT Belgium workflow
    const steps = [
      { name: "BOT Secretary Review", role: "bot_secretary" },
      { name: "Assistant Pastor Validation", role: "assistant_pastor" },
      { name: "National Committee Budget", role: "national_committee" },
      { name: "Audit Review", role: "national_auditor" },
    ];
    
    if (type === 'capex') {
      steps.push({ name: "BOT Chair + NP/MIS Approval", role: "bot_chair" });
    } else {
      steps.push({ name: "BOT Chair Approval", role: "bot_chair" });
    }
    
    steps.push(
      { name: "Payment Preparation", role: "national_treasurer" },
      { name: "Payment Execution", role: "national_treasurer" }
    );
    
    return steps;
  }
}
