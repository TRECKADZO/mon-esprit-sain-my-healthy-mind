import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Check, Building2, Users, Phone, Mail, Globe, ChevronRight, Smartphone, MapPin, X, Briefcase } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Paydunya from "@/components/payment/Paydunya";

const AFRICAN_COUNTRIES = [
  "Côte d'Ivoire", "Sénégal", "Cameroun", "Mali", "Burkina Faso",
  "Guinée", "Togo", "Bénin", "Niger", "Gabon", "Congo", "RD Congo",
  "Madagascar", "Mauritanie", "Rwanda", "Maroc", "Tunisie", "Algérie",
  "Ghana", "Nigeria", "Autre"
];

const PAYMENT_METHODS = [
  { id: "orange_money", label: "Orange Money", icon: "🟠" },
  { id: "mtn_momo", label: "MTN MoMo", icon: "🟡" },
  { id: "wave", label: "Wave", icon: "🔵" },
  { id: "moov_money", label: "Moov Money", icon: "🟢" },
  { id: "bank_transfer", label: "Virement bancaire", icon: "🏦" },
  { id: "other", label: "Autre", icon: "💳" },
];

const translations = {
  fr: {
    title: "Souscrire au Forfait Entreprise",
    subtitle: "Configurez votre programme bien-être en quelques étapes",
    step1: "Votre entreprise",
    step2: "Accès employés",
    step3: "Paiement",
    companyName: "Nom de l'entreprise",
    country: "Pays",
    city: "Ville",
    contactName: "Nom du responsable RH",
    contactEmail: "Email professionnel",
    contactPhone: "Numéro de téléphone",
    employeeCount: "Nombre d'employés",
    industry: "Secteur d'activité",
    billing: "Facturation",
    monthly: "Mensuelle",
    annual: "Annuelle (−20%)",
    paymentMethod: "Méthode de paiement préférée",
    next: "Suivant",
    back: "Retour",
    submit: "Envoyer ma demande",
    accessTitle: "Gestion des accès employés",
    accessDesc: "Comment souhaitez-vous gérer l'inscription de vos employés ?",
    inviteCode: "Code invitation unique",
    inviteCodeDesc: "Un code à partager avec vos employés pour qu'ils s'inscrivent",
    emailList: "Import liste email",
    emailListDesc: "Importez les emails de vos employés en masse",
    departments: "Avec départements",
    departmentsDesc: "Organisez vos employés par département",
    privacyNote: "🔒 Les données individuelles restent anonymes. Vous ne verrez que des statistiques agrégées.",
    successTitle: "Demande envoyée !",
    successMsg: "Notre équipe vous contactera sous 24h pour finaliser votre abonnement.",
    industries: ["Banque / Finance", "Santé", "Éducation", "Industrie", "Commerce", "Services", "ONG / Association", "Administration", "Autre"]
  },
  en: {
    title: "Subscribe to Company Plan",
    subtitle: "Set up your wellness program in a few steps",
    step1: "Your company",
    step2: "Employee access",
    step3: "Payment",
    companyName: "Company name",
    country: "Country",
    city: "City",
    contactName: "HR contact name",
    contactEmail: "Professional email",
    contactPhone: "Phone number",
    employeeCount: "Number of employees",
    industry: "Industry",
    billing: "Billing",
    monthly: "Monthly",
    annual: "Annual (−20%)",
    paymentMethod: "Preferred payment method",
    next: "Next",
    back: "Back",
    submit: "Send my request",
    accessTitle: "Employee access management",
    accessDesc: "How would you like to manage employee enrollment?",
    inviteCode: "Unique invitation code",
    inviteCodeDesc: "A code to share with employees to register",
    emailList: "Email list import",
    emailListDesc: "Import your employees' emails in bulk",
    departments: "With departments",
    departmentsDesc: "Organize employees by department",
    privacyNote: "🔒 Individual data remains anonymous. You only see aggregated statistics.",
    successTitle: "Request sent!",
    successMsg: "Our team will contact you within 24h to finalize your subscription.",
    industries: ["Banking / Finance", "Healthcare", "Education", "Industry", "Commerce", "Services", "NGO / Association", "Administration", "Other"]
  }
};

export default function EnterpriseSubscriptionForm({ open, onClose, language = "fr", isAnnual = true }) {
  const t = translations[language];
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [organizationId, setOrganizationId] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [accessMethod, setAccessMethod] = useState("inviteCode");
  const [form, setForm] = useState({
    companyName: "",
    country: "",
    city: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    employeeCount: "",
    industry: "",
    billing: isAnnual ? "annual" : "monthly",
    paymentMethod: "",
    departments: false,
  });

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    setLoading(true);
    // Generate a unique invitation code
    const code = `ENT-${form.companyName.slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    try {
      const org = await base44.entities.Organization.create({
        company_name: form.companyName,
        company_email: form.contactEmail,
        country: form.country,
        headquarters_location: `${form.city}, ${form.country}`,
        employee_count_range: form.employeeCount,
        invitation_code: code,
        plan_type: "starter",
        status: "pending_payment",
        features: ["wellness_dashboard", "hr_reports", "challenges", accessMethod, form.departments ? "departments" : null].filter(Boolean),
      });

      setOrganizationId(org.id);
      setLoading(false);
      setShowPayment(true);
    } catch (error) {
      console.error("Error creating organization:", error);
      setLoading(false);
    }
  };

  const calculateAmount = () => {
    const employeeRanges = {
      "10–50": 25,
      "51–100": 75,
      "101–250": 200,
      "251–500": 400,
      "500+": 800
    };
    const baseAmount = employeeRanges[form.employeeCount] || 0;
    const annualMultiplier = form.billing === "annual" ? 12 * 1200 : 1200;
    return baseAmount * annualMultiplier;
  };

  const steps = [t.step1, t.step2, t.step3];

  return (
    <>
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-bold text-gray-900">{t.title}</DialogTitle>
              <p className="text-sm text-gray-500 mt-1">{t.subtitle}</p>
            </div>
          </div>
          {/* Steps */}
          {!success && (
            <div className="flex items-center gap-2 mt-4">
              {steps.map((label, i) => (
                <React.Fragment key={i}>
                  <div className={`flex items-center gap-2 ${step === i + 1 ? 'text-indigo-600 font-semibold' : step > i + 1 ? 'text-green-600' : 'text-gray-400'}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                      step === i + 1 ? 'border-indigo-500 bg-indigo-50 text-indigo-600' :
                      step > i + 1 ? 'border-green-500 bg-green-50 text-green-600' :
                      'border-gray-200 bg-white text-gray-400'
                    }`}>
                      {step > i + 1 ? <Check className="w-4 h-4" /> : i + 1}
                    </div>
                    <span className="text-xs hidden sm:inline">{label}</span>
                  </div>
                  {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${step > i + 1 ? 'bg-green-400' : 'bg-gray-200'}`} />}
                </React.Fragment>
              ))}
            </div>
          )}
        </DialogHeader>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.successTitle}</h3>
                <p className="text-gray-600 mb-6">{t.successMsg}</p>
                <Button onClick={onClose} className="bg-indigo-600 text-white">Fermer</Button>
              </motion.div>
            ) : step === 1 ? (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.companyName} *</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <Input className="pl-9" value={form.companyName} onChange={e => update("companyName", e.target.value)} placeholder="Ex: Groupe Bolloré CI" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.country} *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-gray-400 z-10" />
                      <select
                        className="w-full pl-9 pr-3 py-2 border border-input rounded-md text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                        value={form.country}
                        onChange={e => update("country", e.target.value)}
                      >
                        <option value="">—</option>
                        {AFRICAN_COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.city}</label>
                    <Input value={form.city} onChange={e => update("city", e.target.value)} placeholder="Ex: Abidjan" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.contactName} *</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <Input className="pl-9" value={form.contactName} onChange={e => update("contactName", e.target.value)} placeholder="Ex: Fatou Diallo" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.contactEmail} *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <Input className="pl-9" type="email" value={form.contactEmail} onChange={e => update("contactEmail", e.target.value)} placeholder="rh@entreprise.com" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.contactPhone} *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <Input className="pl-9" value={form.contactPhone} onChange={e => update("contactPhone", e.target.value)} placeholder="+225 07 00 00 00 00" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.employeeCount} *</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <select
                        className="w-full pl-9 pr-3 py-2 border border-input rounded-md text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                        value={form.employeeCount}
                        onChange={e => update("employeeCount", e.target.value)}
                      >
                        <option value="">—</option>
                        <option>10–50</option>
                        <option>51–100</option>
                        <option>101–250</option>
                        <option>251–500</option>
                        <option>500+</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{t.industry}</label>
                    <select
                      className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={form.industry}
                      onChange={e => update("industry", e.target.value)}
                    >
                      <option value="">—</option>
                      {t.industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <Button
                    onClick={() => setStep(2)}
                    disabled={!form.companyName || !form.country || !form.contactName || !form.contactEmail || !form.contactPhone || !form.employeeCount}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    {t.next} <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </motion.div>
            ) : step === 2 ? (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <p className="text-sm text-gray-600">{t.accessDesc}</p>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: "inviteCode", label: t.inviteCode, desc: t.inviteCodeDesc, icon: "🔑" },
                    { id: "emailList", label: t.emailList, desc: t.emailListDesc, icon: "📋" },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setAccessMethod(opt.id)}
                      className={`flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                        accessMethod === opt.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl">{opt.icon}</span>
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{opt.label}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
                      </div>
                      {accessMethod === opt.id && <Check className="w-5 h-5 text-indigo-600 ml-auto flex-shrink-0 mt-0.5" />}
                    </button>
                  ))}
                  {/* Departments option */}
                  <button
                    onClick={() => update("departments", !form.departments)}
                    className={`flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                      form.departments ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl">🏢</span>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">{t.departments}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{t.departmentsDesc}</div>
                    </div>
                    {form.departments && <Check className="w-5 h-5 text-indigo-600 ml-auto flex-shrink-0 mt-0.5" />}
                  </button>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 text-sm text-blue-700">{t.privacyNote}</div>
                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={() => setStep(1)}>{t.back}</Button>
                  <Button onClick={() => setStep(3)} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                    {t.next} <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                {/* Billing toggle */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">{t.billing}</label>
                  <div className="flex gap-3">
                    {[{ id: "monthly", label: t.monthly }, { id: "annual", label: t.annual }].map(b => (
                      <button
                        key={b.id}
                        onClick={() => update("billing", b.id)}
                        className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                          form.billing === b.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price summary */}
                <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-none">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Briefcase className="w-8 h-8 text-indigo-600" />
                      <div>
                        <div className="font-bold text-gray-900">Forfait Entreprise</div>
                        <div className="text-sm text-gray-600">
                          {form.billing === "annual" ? "11 520 FCFA / employé / an (soit 960 FCFA/mois)" : "1 200 FCFA / employé / mois"}
                        </div>
                        {form.billing === "annual" && <Badge className="bg-green-100 text-green-700 text-xs mt-1">Économie de 20%</Badge>}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment method */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">{t.paymentMethod}</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PAYMENT_METHODS.map(pm => (
                      <button
                        key={pm.id}
                        onClick={() => update("paymentMethod", pm.id)}
                        className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                          form.paymentMethod === pm.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        <span>{pm.icon}</span>
                        <span className="text-xs">{pm.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={() => setStep(2)}>{t.back}</Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={loading || !form.paymentMethod}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:opacity-90"
                  >
                    {loading ? "Envoi..." : t.submit}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
    
    <Paydunya
      open={showPayment}
      onClose={() => {
        setShowPayment(false);
        setSuccess(true);
      }}
      planType="enterprise"
      amount={calculateAmount()}
      isAnnual={form.billing === "annual"}
      organizationName={form.companyName}
      organizationId={organizationId}
      language={language}
    />
    </>
  );
}