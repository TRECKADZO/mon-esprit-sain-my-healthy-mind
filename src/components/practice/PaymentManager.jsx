import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  DollarSign, 
  CheckCircle, 
  Clock,
  Calendar,
  User,
  CreditCard,
  Save
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { MobileSelect } from "@/components/ui/mobile-select";

const translations = {
  fr: {
    title: "Gestion des Paiements",
    close: "Fermer",
    markAsPaid: "Marquer comme payé",
    markAsPending: "Marquer en attente",
    save: "Enregistrer",
    patient: "Patient",
    amount: "Montant",
    date: "Date",
    sessionType: "Type",
    status: "Statut",
    method: "Méthode",
    reference: "Référence",
    notes: "Notes",
    noPayments: "Aucun paiement à gérer",
    createPayment: "Créer paiement",
    paymentStatuses: {
      paid: "Payé",
      pending: "En attente",
      cancelled: "Annulé",
      refunded: "Remboursé"
    },
    paymentMethods: {
      cash: "Espèces",
      mobile_money: "Mobile Money",
      bank_transfer: "Virement bancaire",
      card: "Carte",
      other: "Autre"
    },
    sessionTypes: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "Payment Management",
    close: "Close",
    markAsPaid: "Mark as paid",
    markAsPending: "Mark as pending",
    save: "Save",
    patient: "Patient",
    amount: "Amount",
    date: "Date",
    sessionType: "Type",
    status: "Status",
    method: "Method",
    reference: "Reference",
    notes: "Notes",
    noPayments: "No payments to manage",
    createPayment: "Create payment",
    paymentStatuses: {
      paid: "Paid",
      pending: "Pending",
      cancelled: "Cancelled",
      refunded: "Refunded"
    },
    paymentMethods: {
      cash: "Cash",
      mobile_money: "Mobile Money",
      bank_transfer: "Bank Transfer",
      card: "Card",
      other: "Other"
    },
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In-person"
    }
  }
};

const statusColors = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
  refunded: "bg-blue-100 text-blue-800"
};

export default function PaymentManager({ 
  open, 
  onClose, 
  appointments = [], 
  payments = [],
  therapist,
  language = "fr" 
}) {
  const [editingPayment, setEditingPayment] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const updatePaymentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Payment.update(id, data),
    // Optimistic UI: the new status shows instantly and rolls back if the save fails
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['payments'] });
      const previous = queryClient.getQueryData(['payments']);
      queryClient.setQueryData(['payments'], (old) =>
        Array.isArray(old)
          ? old.map((payment) => (payment.id === id ? { ...payment, ...data } : payment))
          : old
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['payments'], context.previous);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      setEditingPayment(null);
    },
  });

  const createPaymentMutation = useMutation({
    mutationFn: (data) => base44.entities.Payment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });

  // Get appointments without payments
  const completedAppointments = appointments.filter(apt => apt.status === 'completed');
  const appointmentsWithPayments = completedAppointments.map(apt => {
    const payment = payments.find(p => p.appointment_id === apt.id);
    return { ...apt, payment };
  });

  const togglePaymentStatus = (payment, newStatus) => {
    if (payment) {
      updatePaymentMutation.mutate({
        id: payment.id,
        data: { status: newStatus }
      });
    }
  };

  const createPaymentForAppointment = (appointment) => {
    createPaymentMutation.mutate({
      appointment_id: appointment.id,
      specialist_email: appointment.specialist_email,
      patient_email: appointment.patient_email,
      patient_name: appointment.patient_name,
      amount: therapist?.price_per_session || 0,
      session_type: appointment.session_type,
      payment_date: appointment.appointment_date,
      status: "pending"
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-6xl max-h-[90vh] overflow-hidden"
      >
        <Card className="border-none shadow-2xl">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-green-500" />
                {t.title}
              </CardTitle>
              <Button variant="ghost" size="icon" aria-label="Fermer" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
            <div className="space-y-3">
              {appointmentsWithPayments.length > 0 ? (
                appointmentsWithPayments.map((apt, index) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className={`p-4 rounded-lg border-2 ${
                      apt.payment?.status === 'paid' 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-yellow-50 border-yellow-200'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">
                              {apt.patient_name?.[0]?.toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">{apt.patient_name}</h4>
                            <p className="text-sm text-gray-600">
                              {format(new Date(apt.appointment_date), 'dd MMM yyyy HH:mm', { locale })}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 text-sm">
                          <Badge variant="outline">{t.sessionTypes[apt.session_type]}</Badge>
                          <Badge className="bg-blue-100 text-blue-800">
                            {apt.payment ? formatCurrency(apt.payment.amount) : formatCurrency(therapist?.price_per_session || 0)}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex flex-col md:items-end gap-2">
                        {apt.payment ? (
                          <>
                            <Badge className={`${statusColors[apt.payment.status]} px-3 py-1`}>
                              {t.paymentStatuses[apt.payment.status]}
                            </Badge>
                            <div className="flex gap-2">
                              {apt.payment.status === 'pending' && (
                                <Button
                                  size="sm"
                                  onClick={() => togglePaymentStatus(apt.payment, 'paid')}
                                  className="bg-green-500 hover:bg-green-600 text-white"
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  {t.markAsPaid}
                                </Button>
                              )}
                              {apt.payment.status === 'paid' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => togglePaymentStatus(apt.payment, 'pending')}
                                >
                                  <Clock className="w-4 h-4 mr-1" />
                                  {t.markAsPending}
                                </Button>
                              )}
                            </div>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => createPaymentForAppointment(apt)}
                            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                          >
                            <DollarSign className="w-4 h-4 mr-1" />
                            {t.createPayment}
                          </Button>
                        )}
                      </div>
                    </div>

                    {apt.payment && editingPayment === apt.payment.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 pt-4 border-t space-y-3"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">
                              {t.method}
                            </label>
                            <MobileSelect
                              value={apt.payment.payment_method || ''}
                              onValueChange={(v) => updatePaymentMutation.mutate({
                                id: apt.payment.id,
                                data: { payment_method: v }
                              })}
                              placeholder="Sélectionner..."
                              options={Object.keys(t.paymentMethods).map(method => ({
                                value: method,
                                label: t.paymentMethods[method]
                              }))}
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">
                              {t.reference}
                            </label>
                            <Input
                              value={apt.payment.reference || ''}
                              onChange={(e) => updatePaymentMutation.mutate({
                                id: apt.payment.id,
                                data: { reference: e.target.value }
                              })}
                              placeholder="TRX123456"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {apt.payment && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingPayment(editingPayment === apt.payment.id ? null : apt.payment.id)}
                        className="mt-2 text-xs"
                      >
                        {editingPayment === apt.payment.id ? 'Fermer détails' : 'Modifier détails'}
                      </Button>
                    )}
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400">{t.noPayments}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount) + ' FCFA';
}