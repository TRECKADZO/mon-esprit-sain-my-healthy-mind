import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  User, 
  Clock, 
  Video, 
  Phone, 
  MessageCircle, 
  MapPin,
  Search,
  Filter
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Historique des Rendez-vous",
    searchPlaceholder: "Rechercher un patient...",
    noAppointments: "Aucun rendez-vous",
    status: {
      pending: "En attente",
      confirmed: "Confirmé",
      completed: "Terminé",
      cancelled: "Annulé",
      no_show: "Absent"
    },
    sessionType: {
      video: "Vidéo",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    },
    patient: "Patient",
    duration: "Durée",
    minutes: "min",
    date: "Date",
    totalSessions: "Sessions totales"
  },
  en: {
    title: "Appointment History",
    searchPlaceholder: "Search patient...",
    noAppointments: "No appointments",
    status: {
      pending: "Pending",
      confirmed: "Confirmed",
      completed: "Completed",
      cancelled: "Cancelled",
      no_show: "No show"
    },
    sessionType: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In person"
    },
    patient: "Patient",
    duration: "Duration",
    minutes: "min",
    date: "Date",
    totalSessions: "Total sessions"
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
  confirmed: "bg-green-100 text-green-800",
  completed: "bg-blue-100 text-blue-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800"
};

export default function AppointmentHistory({ appointments = [], language = "fr" }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Filter appointments
  const filteredAppointments = appointments
    .filter(apt => {
      const matchesSearch = apt.patient_name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || apt.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

  // Group by patient
  const patientStats = appointments.reduce((acc, apt) => {
    if (!acc[apt.patient_email]) {
      acc[apt.patient_email] = {
        name: apt.patient_name,
        total: 0,
        completed: 0
      };
    }
    acc[apt.patient_email].total++;
    if (apt.status === 'completed') {
      acc[apt.patient_email].completed++;
    }
    return acc;
  }, {});

  return (
    <div className="space-y-6 relative z-0">
      {/* Search and Filter */}
      <Card className="border-none shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {['all', 'completed', 'confirmed', 'cancelled'].map(status => (
                <Badge
                  key={status}
                  className={`cursor-pointer ${
                    statusFilter === status 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'all' ? 'Tous' : t.status[status]}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.keys(patientStats).length}
                </p>
                <p className="text-sm text-gray-600">Patients uniques</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {appointments.filter(apt => apt.status === 'completed').length}
                </p>
                <p className="text-sm text-gray-600">{t.totalSessions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-red-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {appointments.reduce((sum, apt) => sum + (apt.duration_minutes || 0), 0)}
                </p>
                <p className="text-sm text-gray-600">Minutes totales</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments List */}
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            {t.title} ({filteredAppointments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAppointments.length > 0 ? (
            <div className="space-y-4">
              {filteredAppointments.map((appointment, index) => {
                const Icon = sessionTypeIcons[appointment.session_type];
                const patientStat = patientStats[appointment.patient_email];

                return (
                  <motion.div
                    key={appointment.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                              <span className="text-white font-bold text-lg">
                                {appointment.patient_name?.[0]?.toUpperCase()}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-bold text-gray-900">
                                  {appointment.patient_name}
                                </h3>
                                {patientStat && (
                                  <Badge variant="outline" className="text-xs">
                                    {patientStat.completed}/{patientStat.total} sessions
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-600">
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-blue-500" />
                                  {format(new Date(appointment.appointment_date), "PPP", { locale })}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4 text-purple-500" />
                                  {format(new Date(appointment.appointment_date), "HH:mm")}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Icon className="w-4 h-4 text-green-500" />
                                  {t.sessionType[appointment.session_type]}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4 text-orange-500" />
                                  {appointment.duration_minutes} {t.minutes}
                                </div>
                              </div>

                              {appointment.notes && (
                                <p className="text-sm text-gray-600 mt-2 italic">
                                  "{appointment.notes}"
                                </p>
                              )}
                            </div>
                          </div>

                          <Badge className={statusColors[appointment.status]}>
                            {t.status[appointment.status]}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">{t.noAppointments}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}