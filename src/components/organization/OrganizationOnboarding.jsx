import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Loader2 } from "lucide-react";

const translations = {
  fr: {
    title: "Créer votre compte entreprise",
    companyName: "Nom de l'entreprise",
    companyEmail: "Email entreprise",
    adminName: "Nom administrateur",
    industry: "Secteur",
    country: "Pays",
    employeeCount: "Nombre d'employés",
    create: "Créer le compte",
    creating: "Création...",
    industries: {
      technology: "Technologie",
      healthcare: "Santé",
      finance: "Finance",
      education: "Éducation",
      manufacturing: "Industrie",
      retail: "Commerce",
      services: "Services",
      other: "Autre"
    }
  },
  en: {
    title: "Create your organization account",
    companyName: "Company name",
    companyEmail: "Company email",
    adminName: "Administrator name",
    industry: "Industry",
    country: "Country",
    employeeCount: "Number of employees",
    create: "Create account",
    creating: "Creating...",
    industries: {
      technology: "Technology",
      healthcare: "Healthcare",
      finance: "Finance",
      education: "Education",
      manufacturing: "Manufacturing",
      retail: "Retail",
      services: "Services",
      other: "Other"
    }
  }
};

export default function OrganizationOnboarding({ open, onClose, language = "fr" }) {
  const [formData, setFormData] = useState({
    company_name: "",
    company_email: "",
    admin_name: "",
    industry: "technology",
    country: "CI",
    employee_count: 50
  });
  const queryClient = useQueryClient();
  const t = translations[language];

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      const invitationCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      
      const trialEnds = new Date();
      trialEnds.setDate(trialEnds.getDate() + 30);

      const org = await base44.entities.Organization.create({
        ...data,
        admin_email: user.email,
        invitation_code: invitationCode,
        status: 'trial',
        trial_ends_at: trialEnds.toISOString(),
        max_seats: 50,
        price_per_seat: 5
      });

      // Update user profile type
      await base44.auth.updateMe({
        profile_type: 'organization',
        onboarding_completed: true
      });

      return org;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      onClose();
      window.location.reload();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-600" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>{t.companyName}</Label>
            <Input
              value={formData.company_name}
              onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>{t.companyEmail}</Label>
            <Input
              type="email"
              value={formData.company_email}
              onChange={(e) => setFormData({ ...formData, company_email: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>{t.adminName}</Label>
            <Input
              value={formData.admin_name}
              onChange={(e) => setFormData({ ...formData, admin_name: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>{t.industry}</Label>
            <Select
              value={formData.industry}
              onValueChange={(value) => setFormData({ ...formData, industry: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(t.industries).map((key) => (
                  <SelectItem key={key} value={key}>
                    {t.industries[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>{t.employeeCount}</Label>
            <Input
              type="number"
              value={formData.employee_count}
              onChange={(e) => setFormData({ ...formData, employee_count: parseInt(e.target.value) })}
              required
            />
          </div>

          <Button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t.creating}
              </>
            ) : (
              t.create
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}