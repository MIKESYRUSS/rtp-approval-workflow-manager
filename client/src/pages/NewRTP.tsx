import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { LanguageSelector } from "@/components/LanguageSelector";
import { SignatureCanvas } from "@/components/SignatureCanvas";
import { FileUpload } from "@/components/FileUpload";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowLeft, PenTool, Upload } from "lucide-react";
import { Link } from "wouter";

// Unit Beneficiary options
const UNIT_BENEFICIARIES = [
  "CMC/CMB",
  "CHURCH OFFICE",
  "CHURCH BOARD (CB)/BOT",
  "USHERING UNIT",
  "MEDICAL UNIT",
  "SECURITY/PROTOCOL UNIT",
  "CHOIR",
  "SANCTUARY",
  "MEDIA",
  "TECHNICAL",
  "FOLLOW UP",
  "HOSPITALITY",
  "CHILDREN DEPARTMENT",
  "INTERPRETATION & TRANSLATION UNIT",
  "TRANSPORT UNIT",
  "SOUL WINNING UNIT",
  "YAF CHURCH",
  "AUDIT COMMITTEE -AC-",
  "COUNCIL OF ELDERS -COE-",
  "DEACONS BOARD",
  "FINANCE TEAM",
  "FINANCIAL MANAGEMENT COMMITTEE -FMC-",
  "LOCAL CHURCH COUNCIL -LCC-",
  "PASTORAL OVERSIGHT COMMITTEE -POC-"
] as const;

const rtpFormSchema = z.object({
  type: z.enum(["rof", "capex"]),
  level: z.enum(["local", "national"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  justification: z.string().min(20, "Justification must be at least 20 characters"),
  amount: z.string().min(1, "Amount is required"),
  unitBudgetCategory: z.string().min(1, "Unit budget category is required"),
  unitBeneficiary: z.string().min(1, "Unit beneficiary is required"),
});

type RtpFormData = z.infer<typeof rtpFormSchema>;

export default function NewRTP() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [signature, setSignature] = useState<string>("");
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RtpFormData>({
    resolver: zodResolver(rtpFormSchema),
    defaultValues: {
      type: "rof",
      level: "local",
      description: "",
      justification: "",
      amount: "",
      unitBudgetCategory: "",
      unitBeneficiary: "",
    },
  });

  const createRtpMutation = useMutation({
    mutationFn: async (data: RtpFormData) => {
      const response = await apiRequest("POST", "/api/rtps", data);
      return response.json();
    },
    onSuccess: (rtp) => {
      toast({
        title: "Succès",
        description: `RTP ${rtp.rtpNumber} created successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rtps"] });
      setLocation("/");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: "Erreur",
        description: "Échec de création du RTP. Veuillez réessayer.",
        variant: "destructive",
      });
    },
  });

  const uploadFilesMutation = useMutation({
    mutationFn: async ({ rtpId, files }: { rtpId: string; files: File[] }) => {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      
      const response = await fetch(`/api/rtps/${rtpId}/attachments`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }
      
      return response.json();
    },
  });

  const onSubmit = async (data: RtpFormData) => {
    if (!signature) {
      toast({
        title: "Erreur",
        description: "Signature numérique requise",
        variant: "destructive",
      });
      return;
    }

    if (files.length === 0) {
      toast({
        title: "Erreur",
        description: "Au moins un fichier joint est requis",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Create RTP
      const rtp = await createRtpMutation.mutateAsync(data);
      
      // Upload files
      if (files.length > 0) {
        await uploadFilesMutation.mutateAsync({ rtpId: rtp.id, files });
      }

      // TODO: Save signature to workflow step
      
    } catch (error) {
      console.error("Error creating RTP:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveDraft = () => {
    toast({
      title: "Brouillon sauvegardé",
      description: "Votre RTP a été sauvegardé comme brouillon",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 w-full overflow-x-hidden">
      <LanguageSelector />
      
      {/* Header */}
      <div className="mobile-header bg-white shadow-sm border-b border-gray-200 w-full">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
            <Link href="/">
              <Button variant="ghost" size="sm" className="mobile-button p-2 sm:px-3">
                <ArrowLeft className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Retour au tableau de bord</span>
              </Button>
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="mobile-title text-lg sm:text-2xl font-bold text-gray-900 truncate">Nouvelle demande RTP</h1>
              <p className="hidden sm:block text-sm text-gray-600">Créer une nouvelle demande de paiement avec workflow d'approbation complet</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mobile-content container mx-auto px-3 sm:px-4 py-4 sm:py-6 w-full">
        <Card className="mobile-card w-full">
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="mobile-title text-lg sm:text-xl">Nouvelle demande RTP</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6 w-full">
                {/* RTP Type */}
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type de RTP</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="mobile-grid grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full"
                        >
                          <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-3 sm:p-4 hover:border-primary w-full">
                            <RadioGroupItem value="rof" id="rof" />
                            <Label htmlFor="rof" className="flex-1 min-w-0">
                              <div className="font-medium text-sm sm:text-base">ROF</div>
                              <div className="text-xs sm:text-sm text-gray-500">Dépenses courantes et récurrentes</div>
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-3 sm:p-4 hover:border-primary w-full">
                            <RadioGroupItem value="capex" id="capex" />
                            <Label htmlFor="capex" className="flex-1 min-w-0">
                              <div className="font-medium text-sm sm:text-base">CAPEX</div>
                              <div className="text-xs sm:text-sm text-gray-500">Acquisitions d'équipements et investissements</div>
                            </Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Level Selection */}
                <FormField
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Niveau d'approbation</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="mobile-input w-full">
                            <SelectValue placeholder="Sélectionner le niveau" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="local">CMC Brussels (Local)</SelectItem>
                          <SelectItem value="national">BOT Belgium (National)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Décrivez brièvement l'objet de cette demande..."
                          className="mobile-input h-24 w-full"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Justification */}
                <FormField
                  control={form.control}
                  name="justification"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Justification</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Expliquez pourquoi cette dépense est nécessaire..."
                          className="mobile-input h-24 w-full"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Unit Beneficiary */}
                <FormField
                  control={form.control}
                  name="unitBeneficiary"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Unité bénéficiaire</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="mobile-input w-full">
                            <SelectValue placeholder="Sélectionner l'unité bénéficiaire" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {UNIT_BENEFICIARIES.map((unit) => (
                            <SelectItem key={unit} value={unit}>
                              {unit}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Unit Budget Category */}
                <FormField
                  control={form.control}
                  name="unitBudgetCategory"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Catégorie budgétaire de l'unité</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Entrer la ligne budgétaire spécifique pour cette unité"
                          className="mobile-input w-full"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Amount */}
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Montant</FormLabel>
                      <FormControl>
                        <div className="relative w-full">
                          <span className="absolute left-3 top-3 sm:top-2 text-gray-500">€</span>
                          <Input
                            {...field}
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            className="mobile-input pl-8 w-full"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* File Attachments */}
                <div className="w-full">
                  <Label className="text-sm font-medium">Pièces jointes</Label>
                  <div className="mt-2 w-full">
                    <FileUpload
                      onFilesChange={setFiles}
                      title="Télécharger les fichiers"
                      description="Documents justificatifs obligatoires (PDF, DOC, XLS, images)"
                      maxFiles={10}
                    />
                  </div>
                </div>

                {/* Digital Signature */}
                <div className="w-full">
                  <Label className="text-sm font-medium">Signature numérique</Label>
                  <div className="mt-2 w-full">
                    <SignatureCanvas
                      onSignatureChange={setSignature}
                      width={400}
                      height={150}
                    />
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="mobile-grid flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-6 w-full">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={saveDraft}
                    className="mobile-button flex-1 w-full"
                    disabled={isSubmitting}
                  >
                    Sauvegarder brouillon
                  </Button>
                  <Button
                    type="submit"
                    className="mobile-button flex-1 w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Soumission...
                      </>
                    ) : (
                      "Soumettre RTP"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
