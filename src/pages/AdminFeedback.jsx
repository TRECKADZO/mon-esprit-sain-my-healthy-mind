import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  MessageCircle, 
  Search, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle,
  Filter,
  BarChart3,
  Users,
  TrendingUp
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Gestion des Feedbacks",
    subtitle: "Gérez tous les retours utilisateurs",
    stats: "Statistiques",
    all: "Tous",
    new: "Nouveaux",
    inProgress: "En cours",
    resolved: "Résolus",
    search: "Rechercher...",
    filter: "Filtrer",
    status: {
      new: "Nouveau",
      in_progress: "En cours",
      resolved: "Résolu",
      closed: "Fermé"
    },
    types: {
      bug: "🐛 Bug",
      feature: "✨ Fonctionnalité",
      improvement: "📈 Amélioration",
      question: "❓ Question",
      other: "📝 Autre"
    },
    priorities: {
      low: "Faible",
      medium: "Moyenne",
      high: "Élevée",
      urgent: "Urgente"
    },
    updateStatus: "Changer le statut",
    addResponse: "Ajouter une réponse",
    adminNotes: "Notes internes",
    response: "Réponse à l'utilisateur",
    save: "Enregistrer",
    saving: "Enregistrement...",
    success: "Modifications enregistrées",
    noFeedback: "Aucun feedback",
    totalFeedbacks: "Total feedbacks",
    avgResponseTime: "Temps de réponse moyen",
    satisfactionRate: "Taux de résolution",
    accessDenied: "Accès refusé",
    adminOnly: "Cette page est réservée aux administrateurs"
  },
  en: {
    title: "Feedback Management",
    subtitle: "Manage all user feedback",
    stats: "Statistics",
    all: "All",
    new: "New",
    inProgress: "In Progress",
    resolved: "Resolved",
    search: "Search...",
    filter: "Filter",
    status: {
      new: "New",
      in_progress: "In Progress",
      resolved: "Resolved",
      closed: "Closed"
    },
    types: {
      bug: "🐛 Bug",
      feature: "✨ Feature",
      improvement: "📈 Improvement",
      question: "❓ Question",
      other: "📝 Other"
    },
    priorities: {
      low: "Low",
      medium: "Medium",
      high: "High",
      urgent: "Urgent"
    },
    updateStatus: "Update status",
    addResponse: "Add response",
    adminNotes: "Internal notes",
    response: "Response to user",
    save: "Save",
    saving: "Saving...",
    success: "Changes saved",
    noFeedback: "No feedback",
    totalFeedbacks: "Total feedbacks",
    avgResponseTime: "Avg response time",
    satisfactionRate: "Resolution rate",
    accessDenied: "Access Denied",
    adminOnly: "This page is for administrators only"
  }
};

export default function AdminFeedback() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editForm, setEditForm] = useState({
    status: "",
    admin_notes: "",
    admin_response: ""
  });
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: feedbacks } = useQuery({
    queryKey: ['allFeedbacks'],
    queryFn: () => base44.entities.Feedback.list('-created_date'),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const updateFeedbackMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const updateData = { ...data };
      if (data.status === 'resolved' && !data.resolved_date) {
        updateData.resolved_date = new Date().toISOString();
      }
      return await base44.entities.Feedback.update(id, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['allFeedbacks']);
      toast.success(t.success);
      setShowDialog(false);
      setSelectedFeedback(null);
    },
    onError: (error) => {
      toast.error("Erreur");
      console.error(error);
    }
  });

  const isAdmin = user?.role === 'admin';

  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.accessDenied}</h2>
              <p className="text-gray-600 text-lg">{t.adminOnly}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleEditFeedback = (feedback) => {
    setSelectedFeedback(feedback);
    setEditForm({
      status: feedback.status,
      admin_notes: feedback.admin_notes || "",
      admin_response: feedback.admin_response || ""
    });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!selectedFeedback) return;
    updateFeedbackMutation.mutate({
      id: selectedFeedback.id,
      data: editForm
    });
  };

  const filteredFeedbacks = feedbacks.filter(feedback => {
    const matchesSearch = 
      feedback.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feedback.message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feedback.user_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterStatus === "all" || feedback.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: feedbacks.length,
    new: feedbacks.filter(f => f.status === 'new').length,
    inProgress: feedbacks.filter(f => f.status === 'in_progress').length,
    resolved: feedbacks.filter(f => f.status === 'resolved').length,
    resolutionRate: feedbacks.length > 0 
      ? Math.round((feedbacks.filter(f => f.status === 'resolved').length / feedbacks.length) * 100)
      : 0
  };

  const statusColors = {
    new: "bg-blue-100 text-blue-800",
    in_progress: "bg-yellow-100 text-yellow-800",
    resolved: "bg-green-100 text-green-800",
    closed: "bg-gray-100 text-gray-800"
  };

  const priorityColors = {
    low: "bg-gray-100 text-gray-800",
    medium: "bg-blue-100 text-blue-800",
    high: "bg-orange-100 text-orange-800",
    urgent: "bg-red-100 text-red-800"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-32">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <MessageCircle className="w-7 h-7 md:w-10 md:h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-sm md:text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-xs text-gray-600">{t.totalFeedbacks}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.inProgress}</p>
                  <p className="text-xs text-gray-600">{t.inProgress}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.resolved}</p>
                  <p className="text-xs text-gray-600">{t.resolved}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.resolutionRate}%</p>
                  <p className="text-xs text-gray-600">{t.satisfactionRate}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-none shadow-lg mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.search}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.all}</SelectItem>
                  <SelectItem value="new">{t.new}</SelectItem>
                  <SelectItem value="in_progress">{t.inProgress}</SelectItem>
                  <SelectItem value="resolved">{t.resolved}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Feedbacks List */}
        <div className="space-y-4">
          {filteredFeedbacks.length === 0 ? (
            <Card className="border-none shadow-xl">
              <CardContent className="p-12 text-center">
                <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">{t.noFeedback}</p>
              </CardContent>
            </Card>
          ) : (
            filteredFeedbacks.map((feedback) => (
              <motion.div
                key={feedback.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card 
                  className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer"
                  onClick={() => handleEditFeedback(feedback)}
                >
                  <CardContent className="p-4 md:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <h3 className="font-bold text-gray-900">{feedback.subject}</h3>
                          <Badge className={statusColors[feedback.status]}>
                            {t.status[feedback.status]}
                          </Badge>
                          <Badge className={priorityColors[feedback.priority]}>
                            {t.priorities[feedback.priority]}
                          </Badge>
                          <Badge variant="outline">{t.types[feedback.type]}</Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{feedback.message}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {feedback.user_name}
                          </span>
                          <span>
                            {format(new Date(feedback.created_date), "PPP", { locale })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        {/* Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedFeedback?.subject}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700 mb-2">{selectedFeedback?.message}</p>
                <div className="flex gap-2 text-xs text-gray-500">
                  <span>{selectedFeedback?.user_name}</span>
                  <span>•</span>
                  <span>{selectedFeedback?.user_email}</span>
                </div>
              </div>

              <div>
                <Label>{t.updateStatus}</Label>
                <Select
                  value={editForm.status}
                  onValueChange={(value) => setEditForm({...editForm, status: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(t.status).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{t.adminNotes}</Label>
                <Textarea
                  value={editForm.admin_notes}
                  onChange={(e) => setEditForm({...editForm, admin_notes: e.target.value})}
                  rows={3}
                  placeholder="Notes internes (non visibles par l'utilisateur)..."
                />
              </div>

              <div>
                <Label>{t.response}</Label>
                <Textarea
                  value={editForm.admin_response}
                  onChange={(e) => setEditForm({...editForm, admin_response: e.target.value})}
                  rows={4}
                  placeholder="Réponse visible par l'utilisateur..."
                />
              </div>

              <Button
                onClick={handleSave}
                disabled={updateFeedbackMutation.isPending}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {updateFeedbackMutation.isPending ? t.saving : t.save}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}