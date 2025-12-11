import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Search, Calendar, Activity, MessageCircle, TrendingUp, FileText } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Gestion des Patients",
    search: "Rechercher un patient...",
    active: "Actifs",
    all: "Tous",
    noPatients: "Aucun patient",
    viewProfile: "Voir profil",
    sendMessage: "Message",
    appointments: "RDV",
    lastSession: "Dernière séance",
    nextAppointment: "Prochain RDV",
    totalSessions: "Total séances",
    status: {
      active: "Actif",
      inactive: "Inactif"
    },
    patientHistory: "Historique",
    recentActivity: "Activité récente",
    notes: "Notes"
  },
  en: {
    title: "Patient Management",
    search: "Search patient...",
    active: "Active",
    all: "All",
    noPatients: "No patients",
    viewProfile: "View profile",
    sendMessage: "Message",
    appointments: "Appointments",
    lastSession: "Last session",
    nextAppointment: "Next appointment",
    totalSessions: "Total sessions",
    status: {
      active: "Active",
      inactive: "Inactive"
    },
    patientHistory: "History",
    recentActivity: "Recent activity",
    notes: "Notes"
  }
};

export default function PatientManagement({ language, specialistEmail }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeTab, setActiveTab] = useState("active");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinks', specialistEmail],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ therapist_email: specialistEmail }),
    enabled: !!specialistEmail,
    initialData: [],
  });

  const { data: appointments } = useQuery({
    queryKey: ['allAppointments', specialistEmail],
    queryFn: () => base44.entities.Appointment.filter({ specialist_email: specialistEmail }),
    enabled: !!specialistEmail,
    initialData: [],
  });

  // Enrichir les liens avec les informations du patient (nom complet depuis User)
  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      if (patientLinks.length === 0) return [];
      const emails = patientLinks.map(link => link.patient_email);
      const allUsers = await base44.asServiceRole.entities.User.list();
      return allUsers.filter(u => emails.includes(u.email));
    },
    enabled: patientLinks.length > 0,
    initialData: []
  });

  const enrichedLinks = patientLinks.map(link => {
    const userInfo = users.find(u => u.email === link.patient_email);
    return {
      ...link,
      patient_name: userInfo?.full_name || link.patient_email
    };
  });

  const filteredLinks = enrichedLinks.filter(link => {
    const matchesSearch = link.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         link.patient_email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || link.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const getPatientStats = (patientEmail) => {
    const patientAppointments = appointments.filter(apt => apt.patient_email === patientEmail);
    const completedSessions = patientAppointments.filter(apt => apt.status === 'completed');
    const upcomingAppointments = patientAppointments.filter(apt => 
      apt.status !== 'cancelled' && new Date(apt.appointment_date) > new Date()
    ).sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));
    const lastSession = completedSessions.sort((a, b) => 
      new Date(b.appointment_date) - new Date(a.appointment_date)
    )[0];

    return {
      totalSessions: completedSessions.length,
      lastSession,
      nextAppointment: upcomingAppointments[0]
    };
  };

  if (selectedPatient) {
    const stats = getPatientStats(selectedPatient.patient_email);
    const patientAppointments = appointments.filter(apt => 
      apt.patient_email === selectedPatient.patient_email
    ).sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setSelectedPatient(null)}
              >
                ← Retour
              </Button>
              <div>
                <CardTitle className="text-2xl">{selectedPatient.patient_name}</CardTitle>
                <p className="text-sm text-gray-600">{selectedPatient.patient_email}</p>
              </div>
            </div>
            <Badge className={selectedPatient.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
              {t.status[selectedPatient.status]}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{stats.totalSessions}</p>
                    <p className="text-sm text-gray-600">{t.totalSessions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Activity className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-sm font-bold">
                      {stats.lastSession ? format(new Date(stats.lastSession.appointment_date), "dd MMM", { locale }) : '-'}
                    </p>
                    <p className="text-sm text-gray-600">{t.lastSession}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-purple-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                  <div>
                    <p className="text-sm font-bold">
                      {stats.nextAppointment ? format(new Date(stats.nextAppointment.appointment_date), "dd MMM", { locale }) : '-'}
                    </p>
                    <p className="text-sm text-gray-600">{t.nextAppointment}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="history">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="history">{t.patientHistory}</TabsTrigger>
              <TabsTrigger value="activity">{t.recentActivity}</TabsTrigger>
              <TabsTrigger value="notes">{t.notes}</TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="mt-4">
              <div className="space-y-3">
                {patientAppointments.map((apt, index) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900">
                          {format(new Date(apt.appointment_date), "EEEE d MMMM yyyy", { locale })}
                        </p>
                        <p className="text-sm text-gray-600">
                          {format(new Date(apt.appointment_date), "HH:mm", { locale })} - {apt.session_type}
                        </p>
                      </div>
                      <Badge className={
                        apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }>
                        {apt.status}
                      </Badge>
                    </div>
                    {apt.specialist_notes && (
                      <p className="mt-2 text-sm text-gray-700 bg-white p-2 rounded">
                        {apt.specialist_notes}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="activity" className="mt-4">
              <p className="text-gray-500 text-center py-8">
                Activité récente - En cours de développement
              </p>
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-700">{selectedPatient.notes || "Aucune note"}</p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={() => window.location.href = `/Messages?patient=${selectedPatient.patient_email}`}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              {t.sendMessage}
            </Button>
            <Button
              onClick={() => window.location.href = `/Appointments?patient=${selectedPatient.patient_email}`}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t.appointments}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-500" />
            {t.title}
          </CardTitle>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="active">{t.active}</TabsTrigger>
              <TabsTrigger value="all">{t.all}</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {filteredLinks.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noPatients}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLinks.map((link, index) => {
              const stats = getPatientStats(link.patient_email);
              
              return (
                <motion.div
                  key={link.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => setSelectedPatient(link)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold">
                          {link.patient_name?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{link.patient_name}</p>
                        <p className="text-sm text-gray-600">{link.patient_email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-900">{stats.totalSessions}</p>
                        <p className="text-xs text-gray-500">séances</p>
                      </div>
                      <Button size="sm" variant="outline">
                        {t.viewProfile}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}