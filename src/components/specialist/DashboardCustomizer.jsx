import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Settings, X, Save, Eye, EyeOff, GripVertical, CheckCircle } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const translations = {
  fr: {
    customize: "Personnaliser",
    save: "Enregistrer",
    cancel: "Annuler",
    title: "Personnaliser votre tableau de bord",
    subtitle: "Glissez-déposez les widgets pour réorganiser",
    visible: "Visible",
    hidden: "Masqué",
    showWidget: "Afficher",
    hideWidget: "Masquer",
    saved: "Configuration enregistrée",
    widgets: {
      quickStats: "Statistiques rapides",
      upcomingAppointments: "Prochains RDV",
      urgentTasks: "Tâches urgentes",
      patientMoodTrend: "Humeur patients",
      patientAlerts: "Alertes patients",
      recentActivity: "Activité récente",
      patientList: "Liste patients",
      analytics: "Analyses"
    }
  },
  en: {
    customize: "Customize",
    save: "Save",
    cancel: "Cancel",
    title: "Customize your dashboard",
    subtitle: "Drag and drop widgets to reorganize",
    visible: "Visible",
    hidden: "Hidden",
    showWidget: "Show",
    hideWidget: "Hide",
    saved: "Configuration saved",
    widgets: {
      quickStats: "Quick stats",
      upcomingAppointments: "Upcoming appointments",
      urgentTasks: "Urgent tasks",
      patientMoodTrend: "Patient mood",
      patientAlerts: "Patient alerts",
      recentActivity: "Recent activity",
      patientList: "Patient list",
      analytics: "Analytics"
    }
  }
};

const defaultLayout = [
  { id: 'quickStats', visible: true, order: 0 },
  { id: 'upcomingAppointments', visible: true, order: 1 },
  { id: 'urgentTasks', visible: true, order: 2 },
  { id: 'patientMoodTrend', visible: true, order: 3 },
  { id: 'patientAlerts', visible: true, order: 4 },
  { id: 'recentActivity', visible: true, order: 5 },
  { id: 'patientList', visible: true, order: 6 },
  { id: 'analytics', visible: true, order: 7 }
];

export default function DashboardCustomizer({ language = "fr", onLayoutChange }) {
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [layout, setLayout] = useState(defaultLayout);
  const [savedMessage, setSavedMessage] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  // Load saved layout
  useEffect(() => {
    const loadLayout = async () => {
      try {
        const settings = await base44.entities.UserSettings.list();
        if (settings[0]?.dashboard_layout) {
          setLayout(settings[0].dashboard_layout);
          onLayoutChange && onLayoutChange(settings[0].dashboard_layout);
        }
      } catch (error) {
        console.error("Error loading layout:", error);
      }
    };
    loadLayout();
  }, []);

  const saveLayoutMutation = useMutation({
    mutationFn: async (newLayout) => {
      const settings = await base44.entities.UserSettings.list();
      if (settings[0]) {
        await base44.entities.UserSettings.update(settings[0].id, {
          dashboard_layout: newLayout
        });
      } else {
        await base44.entities.UserSettings.create({
          dashboard_layout: newLayout
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
      setSavedMessage(true);
      setTimeout(() => setSavedMessage(false), 2000);
      setIsCustomizing(false);
    }
  });

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(layout);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedLayout = items.map((item, index) => ({
      ...item,
      order: index
    }));

    setLayout(updatedLayout);
  };

  const toggleWidgetVisibility = (widgetId) => {
    const updatedLayout = layout.map(widget => 
      widget.id === widgetId 
        ? { ...widget, visible: !widget.visible }
        : widget
    );
    setLayout(updatedLayout);
  };

  const handleSave = () => {
    saveLayoutMutation.mutate(layout);
    onLayoutChange && onLayoutChange(layout);
  };

  const handleCancel = () => {
    setIsCustomizing(false);
    // Reload original layout
    const loadLayout = async () => {
      const settings = await base44.entities.UserSettings.list();
      if (settings[0]?.dashboard_layout) {
        setLayout(settings[0].dashboard_layout);
      } else {
        setLayout(defaultLayout);
      }
    };
    loadLayout();
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {savedMessage && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
            >
              <Badge className="bg-green-500 text-white">
                <CheckCircle className="w-3 h-3 mr-1" />
                {t.saved}
              </Badge>
            </motion.div>
          )}
        </div>
        
        {!isCustomizing ? (
          <Button
            onClick={() => setIsCustomizing(true)}
            variant="outline"
            className="gap-2"
          >
            <Settings className="w-4 h-4" />
            {t.customize}
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              onClick={handleCancel}
              variant="outline"
            >
              <X className="w-4 h-4 mr-2" />
              {t.cancel}
            </Button>
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
              disabled={saveLayoutMutation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              {t.save}
            </Button>
          </div>
        )}
      </div>

      {/* Customization Panel */}
      <AnimatePresence>
        {isCustomizing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6"
          >
            <Card className="border-2 border-blue-500 bg-blue-50">
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="font-bold text-lg text-gray-900 mb-1">{t.title}</h3>
                  <p className="text-sm text-gray-600">{t.subtitle}</p>
                </div>

                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="widgets">
                    {(provided) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="space-y-2"
                      >
                        {layout.map((widget, index) => (
                          <Draggable key={widget.id} draggableId={widget.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={`flex items-center gap-3 p-3 bg-white rounded-lg border-2 transition-all ${
                                  snapshot.isDragging 
                                    ? 'border-blue-500 shadow-lg' 
                                    : 'border-gray-200'
                                } ${!widget.visible ? 'opacity-50' : ''}`}
                              >
                                <div {...provided.dragHandleProps}>
                                  <GripVertical className="w-5 h-5 text-gray-400" />
                                </div>
                                
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-900">
                                    {t.widgets[widget.id]}
                                  </p>
                                </div>

                                <Button
                                  type="button"
                                  size="sm"
                                  variant={widget.visible ? "default" : "outline"}
                                  onClick={() => toggleWidgetVisibility(widget.id)}
                                  className={widget.visible ? "bg-green-500 hover:bg-green-600" : ""}
                                >
                                  {widget.visible ? (
                                    <>
                                      <Eye className="w-4 h-4 mr-1" />
                                      {t.visible}
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff className="w-4 h-4 mr-1" />
                                      {t.hidden}
                                    </>
                                  )}
                                </Button>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}