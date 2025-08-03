import { z } from "zod";

export type Language = "fr" | "en";

export const translations = {
  fr: {
    // Header
    "header.subtitle": "Gestionnaire de Workflow d'Approbation",
    
    // Navigation
    "nav.dashboard": "Tableau de Bord",
    "nav.new_rtp": "Nouveau RTP",
    "nav.budget": "Suivi Budget",
    "nav.audit": "Journal d'Audit",
    
    // Compliance
    "compliance.title": "Avis de Conformité",
    "compliance.message": "Toute demande de paiement doit être soumise via cette plateforme avec justificatifs, description et signatures obligatoires à chaque étape.",
    
    // Level
    "level.local.title": "CMC Bruxelles",
    "level.local.description": "Gestion locale des dépenses et workflow d'approbation de l'église",
    "level.national.title": "BOT Belgique",
    "level.national.description": "Supervision nationale des dépenses et approbations stratégiques",
    "level.pending": "RTP en attente:",
    
    // Dashboard
    "dashboard.recent_rtps": "RTP Récents",
    
    // Filters
    "filter.all_types": "Tous Types",
    "filter.all_status": "Tous Statuts",
    
    // RTP Form
    "rtp.new_request": "Nouvelle Demande RTP",
    "rtp.form_description": "Complétez tous les champs requis et joignez les documents justificatifs",
    
    // Form Fields
    "form.rtp_type": "Type de RTP",
    "form.rof_description": "Dépense Récurrente",
    "form.capex_description": "Acquisition de Capital",
    "form.unit_beneficiary": "Unité Bénéficiaire",
    "form.select_unit": "Sélectionnez une unité...",
    "form.approval_level": "Niveau d'Approbation",
    "form.select_level": "Sélectionnez le niveau d'approbation...",
    "form.description": "Description du RTP *",
    "form.description_placeholder": "Décrivez clairement l'objet de cette demande de paiement...",
    "form.justification": "Justification du RTP *",
    "form.justification_placeholder": "Expliquez pourquoi ce paiement est requis et comment il s'aligne avec les objectifs ministériels...",
    "form.amount": "Montant (€) *",
    "form.budget_category": "Catégorie Budgétaire",
    "form.select_category": "Sélectionnez une catégorie...",
    "form.attachments": "Pièces Jointes Requises",
    "form.rtp_pdf": "Formulaire RTP (PDF) *",
    "form.rtp_pdf_description": "Téléchargez le formulaire RTP complété",
    "form.supporting_docs": "Documents Justificatifs",
    "form.supporting_docs_description": "Factures, devis, reçus ou autres documents justificatifs",
    "form.upload_file": "Télécharger Fichier",
    "form.upload_files": "Télécharger Fichiers",
    "form.digital_signature": "Signature Numérique *",
    "form.signature_instruction": "Signez ici avec votre souris ou appareil tactile",
    "form.clear_signature": "Effacer Signature",
    "form.save_draft": "Sauvegarder Brouillon",
    "form.submit_rtp": "Soumettre RTP",
    
    // Budget
    "budget.total_budget": "Budget Total",
    "budget.annual_allocation": "Allocation Annuelle",
    "budget.allocated": "Alloué",
    "budget.of_budget": "du budget",
    "budget.remaining": "Restant",
    "budget.available": "disponible",
    "budget.by_category": "Budget par Catégorie",
    
    // Workflow
    "workflow.progress": "Progression du Workflow",
    "workflow.action_required": "Action Requise",
    "workflow.reject_rtp": "Refuser RTP",
    "workflow.rejection_reason": "Motif de Refus",
    "workflow.rejection_required": "Le motif de refus est requis",
    "workflow.confirm_rejection": "Confirmer le Refus",
    "workflow.rejected_by": "Refusé par",
    "workflow.rejected_on": "Refusé le",
    "workflow.step_completed": "Étape Terminée",
    "workflow.pending": "En Attente",
    "workflow.in_progress": "En Cours",
    "workflow.completed": "Terminé",
    "workflow.skipped": "Ignoré",
    
    // Common
    "common.loading": "Chargement...",
    "common.error": "Erreur",
    "common.success": "Succès",
    "common.cancel": "Annuler",
    "common.confirm": "Confirmer",
    "common.save": "Sauvegarder",
    "common.edit": "Modifier",
    "common.delete": "Supprimer",
  },
  en: {
    // Header
    "header.subtitle": "Approval Workflow Manager",
    
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.new_rtp": "New RTP",
    "nav.budget": "Budget Tracker",
    "nav.audit": "Audit Trail",
    
    // Compliance
    "compliance.title": "Compliance Notice",
    "compliance.message": "All payment requests must be submitted through this platform with supporting documents, a clear justification, and digital signatures at every stage.",
    
    // Level
    "level.local.title": "CMC Brussels",
    "level.local.description": "Local church expenditure management and approval workflow",
    "level.national.title": "BOT Belgium",
    "level.national.description": "National board expenditure oversight and strategic approvals",
    "level.pending": "Pending RTPs:",
    
    // Dashboard
    "dashboard.recent_rtps": "Recent RTPs",
    
    // Filters
    "filter.all_types": "All Types",
    "filter.all_status": "All Status",
    
    // RTP Form
    "rtp.new_request": "New RTP Request",
    "rtp.form_description": "Complete all required fields and attach supporting documents",
    
    // Form Fields
    "form.rtp_type": "RTP Type",
    "form.rof_description": "Recurring Expenditure",
    "form.capex_description": "Capital Acquisition",
    "form.unit_beneficiary": "Unit Beneficiary",
    "form.select_unit": "Select unit...",
    "form.approval_level": "Approval Level",
    "form.select_level": "Select approval level...",
    "form.description": "RTP Description *",
    "form.description_placeholder": "Describe clearly what this payment request is for...",
    "form.justification": "RTP Justification *",
    "form.justification_placeholder": "Explain why this payment is required and how it aligns with ministry objectives...",
    "form.amount": "Amount (€) *",
    "form.budget_category": "Budget Category",
    "form.select_category": "Select category...",
    "form.attachments": "Required Attachments",
    "form.rtp_pdf": "RTP Form (PDF) *",
    "form.rtp_pdf_description": "Upload the completed RTP form",
    "form.supporting_docs": "Supporting Documents",
    "form.supporting_docs_description": "Invoices, quotes, receipts, or other justifying documents",
    "form.upload_file": "Upload File",
    "form.upload_files": "Upload Files",
    "form.digital_signature": "Digital Signature *",
    "form.signature_instruction": "Sign here with your mouse or touch device",
    "form.clear_signature": "Clear Signature",
    "form.save_draft": "Save as Draft",
    "form.submit_rtp": "Submit RTP",
    
    // Budget
    "budget.total_budget": "Total Budget",
    "budget.annual_allocation": "Annual Allocation",
    "budget.allocated": "Allocated",
    "budget.of_budget": "of budget",
    "budget.remaining": "Remaining",
    "budget.available": "available",
    "budget.by_category": "Budget by Category",
    
    // Workflow
    "workflow.progress": "Workflow Progress",
    "workflow.action_required": "Action Required",
    "workflow.reject_rtp": "Reject RTP",
    "workflow.rejection_reason": "Rejection Reason",
    "workflow.rejection_required": "Rejection reason is required",
    "workflow.confirm_rejection": "Confirm Rejection",
    "workflow.rejected_by": "Rejected by",
    "workflow.rejected_on": "Rejected on",
    "workflow.step_completed": "Step Completed",
    "workflow.pending": "Pending",
    "workflow.in_progress": "In Progress",
    "workflow.completed": "Completed",
    "workflow.skipped": "Skipped",
    
    // Common
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
    "common.cancel": "Cancel",
    "common.confirm": "Confirm",
    "common.save": "Save",
    "common.edit": "Edit",
    "common.delete": "Delete",
  }
};

export function getTranslation(key: string, language: Language): string {
  const keys = key.split('.');
  let value: any = translations[language];
  
  for (const k of keys) {
    value = value?.[k];
  }
  
  return value || key;
}
