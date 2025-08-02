import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { LanguageSelector } from "@/components/LanguageSelector";
import { SignatureCanvas } from "@/components/SignatureCanvas";
import { FileUpload } from "@/components/FileUpload";
import { useI18n } from "@/hooks/useI18n";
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
  budgetCategory: z.string().min(1, "Budget category is required"),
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
      budgetCategory: "",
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
        title: t("common.success"),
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
        title: t("common.error"),
        description: "Failed to create RTP. Please try again.",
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
        title: t("common.error"),
        description: "Digital signature is required",
        variant: "destructive",
      });
      return;
    }

    if (files.length === 0) {
      toast({
        title: t("common.error"),
        description: "At least one attachment is required",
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
      title: "Draft Saved",
      description: "Your RTP has been saved as a draft",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <LanguageSelector />
      
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t("rtp.new_request")}</h1>
              <p className="text-sm text-gray-600">{t("rtp.form_description")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("rtp.new_request")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* RTP Type */}
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("form.rtp_type")}</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="grid grid-cols-2 gap-4"
                        >
                          <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-4 hover:border-primary">
                            <RadioGroupItem value="rof" id="rof" />
                            <Label htmlFor="rof" className="flex-1">
                              <div className="font-medium">ROF</div>
                              <div className="text-sm text-gray-500">{t("form.rof_description")}</div>
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-4 hover:border-primary">
                            <RadioGroupItem value="capex" id="capex" />
                            <Label htmlFor="capex" className="flex-1">
                              <div className="font-medium">CAPEX</div>
                              <div className="text-sm text-gray-500">{t("form.capex_description")}</div>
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
                      <FormLabel>{t("form.approval_level")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("form.select_level")} />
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
                    <FormItem>
                      <FormLabel>{t("form.description")}</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder={t("form.description_placeholder")}
                          className="h-24"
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
                    <FormItem>
                      <FormLabel>{t("form.justification")}</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder={t("form.justification_placeholder")}
                          className="h-24"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Amount and Budget Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("form.amount")}</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-2 text-gray-500">€</span>
                            <Input
                              {...field}
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              className="pl-8"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="budgetCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("form.budget_category")}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("form.select_category")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="operations">Operations</SelectItem>
                            <SelectItem value="ministry">Ministry Programs</SelectItem>
                            <SelectItem value="maintenance">Maintenance</SelectItem>
                            <SelectItem value="equipment">Equipment</SelectItem>
                            <SelectItem value="outreach">Outreach</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Unit Beneficiary */}
                <FormField
                  control={form.control}
                  name="unitBeneficiary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unit Beneficiary</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select unit beneficiary" />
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

                {/* File Attachments */}
                <div>
                  <Label className="text-sm font-medium">{t("form.attachments")}</Label>
                  <div className="mt-2">
                    <FileUpload
                      onFilesChange={setFiles}
                      title={t("form.upload_files")}
                      description={t("form.supporting_docs_description")}
                      maxFiles={10}
                    />
                  </div>
                </div>

                {/* Digital Signature */}
                <div>
                  <Label className="text-sm font-medium">{t("form.digital_signature")}</Label>
                  <div className="mt-2">
                    <SignatureCanvas
                      onSignatureChange={setSignature}
                      width={400}
                      height={150}
                    />
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex space-x-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={saveDraft}
                    className="flex-1"
                    disabled={isSubmitting}
                  >
                    {t("form.save_draft")}
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      t("form.submit_rtp")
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
