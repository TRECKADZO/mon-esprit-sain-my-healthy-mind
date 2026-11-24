import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Clock, 
  Video, 
  Phone, 
  MessageCircle, 
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle,
  Edit,
  Trash2,
  MoreVertical
} from "lucide-react";
import { format, parseISO, isPast, isFuture } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const translations = {
  fr: {
    title: "Gestion des Rendez-vous",
    upcoming: "À venir",
    today: "Aujourd'hui",
    past: "Passés",
    cancelled: "Annulés",
    noAppointments: "Aucun rendez-vous",
    confirm: "Confirmer",
    complete: "Marquer terminé",
    cancel: "Annuler",
    reschedule: "Reprogrammer",
    delete: "Supprimer",
    patient: "Patient",
    specialist: "Spécialiste",
    time: "Heure",
    duration: "Durée",
    type: "Type",
    status: "Statut",
    notes: "Notes",
    actions: "Actions",
    statuses: {
      pending: "En attente",
      confirmed: "Confirmé",
      completed: "Terminé",
      cancelled: "Annulé",
      no_show: "Absent"
    },
    sessionTypes: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "Appointment Management",
    upcoming: "Upcoming",
    today: "Today",
    past: "Past",
    cancelled: "Cancelled",
    noAppointments: "No appointments",
    confirm: "Confirm",
    complete: "Mark completed",
    cancel: "Cancel",
    reschedule: "Reschedule",
    delete: "Delete",
    patient: "Patient",
    specialist: "Specialist",
    time: "Time",
    duration: "Duration",
    type: "Type",
    status: "Status",
    notes: "Notes",
    actions: "Actions",
    statuses: {
      pending: "Pending",
      confirmed: "Confirmed",
      completed: "Completed",
      cancelled: "Cancelled",
      no_show: "No show"
    },
    sessionTypes: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In-person"
    }
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800"
};

export default function AppointmentManagement({ specialistEmail, language = "fr" }) {
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: appointments = [], isLoading: loadingAppointments } = useQuery({
    queryKey: ['appointments', specialistEmail],
    queryFn: () => base44.entities.Appointment.filter({ specialist_email: specialistEmail }),
    enabled: !!specialistEmail,
  });

  const updateAppointmentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Appointment.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const deleteAppointmentMutation = useMutation({
    mutationFn: (id) => base44.entities.Appointment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const handleStatusChange = (appointment, newStatus) => {
    updateAppointmentMutation.mutate({
      id: appointment.id,
      data: { 
        status: newStatus,
        ...(newStatus === 'completed' ? { updated_date: new Date().toISOString() } : {})
      }
    });
  };

  const handleCancel = (appointment) => {
    if (confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) {
      updateAppointmentMutation.mutate({
        id: appointment.id,
        data: { 
          status: 'cancelled',
          cancellation_reason: 'Annulé par le spécialiste',
          cancelled_by: specialistEmail
        }
      });
    }
  };

  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');

  const todayAppointments = appointments.filter(apt => {
    const aptDate = format(parseISO(apt.appointment_date), 'yyyy-MM-dd');
    return aptDate === todayStr && (apt.status === 'confirmed' || apt.status === 'pending');
  });

  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.appointment_date);
    return isFuture(aptDate) && (apt.status === 'confirmed' || apt.status === 'pending');
  }).sort((a, b) => parseISO(a.appointment_date) - parseISO(b.appointment_date));

  const pastAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.appointment_date);
    return isPast(aptDate) && apt.status === 'completed';
  }).sort((a, b) => parseISO(b.appointment_date) - parseISO(a.appointment_date));

  const cancelledAppointments = appointments.filter(apt => 
    apt.status === 'cancelled' || apt.status === 'no_show'
  ).sort((a, b) => parseISO(b.appointment_date) - parseISO(a.appointment_date));

  const AppointmentCard = ({ appointment }) => {
    const Icon = sessionTypeIcons[appointment.session_type];
    const aptDateTime = parseISO(appointment.appointment_date);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">
                    {appointment.patient_name?.[0]?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{appointment.patient_name}</h4>
                  <p className="text-sm text-gray-600">{appointment.patient_email}</p>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Plus d'options">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {appointment.status === 'pending' && (
                    <DropdownMenuItem onClick={() => handleStatusChange(appointment, 'confirmed')}>
                      <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                      {t.confirm}
                    </DropdownMenuItem>
                  )}
                  {appointment.status === 'confirmed' && (
                    <DropdownMenuItem onClick={() => handleStatusChange(appointment, 'completed')}>
                      <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                      {t.complete}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => handleCancel(appointment)} className="text-red-600">
                    <XCircle className="w-4 h-4 mr-2" />
                    {t.cancel}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => deleteAppointmentMutation.mutate(appointment.id)} className="text-red-600">
                    <Trash2 className="w-4 h-4 mr-2" />
                    {t.delete}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm">
                  {format(aptDateTime, "d MMM yyyy", { locale })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm">
                  {format(aptDateTime, "HH:mm", { locale })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-gray-500" />
                <span className="text-sm">
                  {t.sessionTypes[appointment.session_type]}
                </span>
              </div>
              <div>
                <Badge className={statusColors[appointment.status]}>
                  {t.statuses[appointment.status]}
                </Badge>
              </div>
            </div>

            {appointment.notes && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700 italic">"{appointment.notes}"</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (loadingAppointments) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-12 text-center">
          <Clock className="w-12 h-12 text-blue-400 mx-auto mb-3 animate-spin" />
          <p className="text-gray-500">
            {language === 'fr' ? 'Chargement de vos rendez-vous...' : 'Loading your appointments...'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
      </div>

      <Tabs defaultValue="today" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 bg-white shadow-lg">
          <TabsTrigger value="today">
            {t.today} ({todayAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="upcoming">
            {t.upcoming} ({upcomingAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            {t.past} ({pastAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="cancelled">
            {t.cancelled} ({cancelledAppointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4">
          {todayAppointments.length > 0 ? (
            todayAppointments.map(apt => (
              <AppointmentCard key={apt.id} appointment={apt} />
            ))
          ) : (
            <Card className="border-none shadow-lg">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400">{t.noAppointments}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingAppointments.length > 0 ? (
            upcomingAppointments.map(apt => (
              <AppointmentCard key={apt.id} appointment={apt} />
            ))
          ) : (
            <Card className="border-none shadow-lg">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400">{t.noAppointments}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          {pastAppointments.length > 0 ? (
            pastAppointments.map(apt => (
              <AppointmentCard key={apt.id} appointment={apt} />
            ))
          ) : (
            <Card className="border-none shadow-lg">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400">{t.noAppointments}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="cancelled" className="space-y-4">
          {cancelledAppointments.length > 0 ? (
            cancelledAppointments.map(apt => (
              <AppointmentCard key={apt.id} appointment={apt} />
            ))
          ) : (
            <Card className="border-none shadow-lg">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400">{t.noAppointments}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}