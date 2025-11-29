import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  Upload,
  Plus,
  Eye,
  Download,
  Trash2,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileSignature,
  Scan,
  Search
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageTransition, ScaleIn, ListItemTransition } from "../components/ui/page-transition";
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import { SkeletonCard } from "../components/ui/skeleton";
import CertificateUploader from "../components/certificates/CertificateUploader";
import CertificateViewer from "../components/certificates/CertificateViewer";
import CertificateGenerator from "../components/certificates/CertificateGenerator";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Gestion des Certificats",
    subtitle: "Uploadez, analysez et générez vos certificats",
    myCertificates: "Mes Certificats",
    uploaded: "Uploadés",
    generated: "Générés",
    upload: "Uploader",
    generate: "Générer",
    search: "Rechercher...",
    noCertificates: "Aucun certificat",
    uploadFirst: "Uploadez votre premier certificat",
    types: {
      medical: "Médical",
      prescription: "Ordonnance",
      sick_leave: "Arrêt maladie",
      therapy_attestation: "Attestation thérapie",
      progress_report: "Rapport de suivi",
      other: "Autre"
    },
    status: {
      draft: "Brouillon",
      signed: "Signé",
      verified: "Vérifié",
      expired: "Expiré",
      revoked: "Révoqué"
    },
    view: "Voir",
    delete: "Supprimer",
    issuedOn: "Émis le",
    expiresOn: "Expire le"
  },
  en: {
    title: "Certificate Management",
    subtitle: "Upload, analyze and generate your certificates",
    myCertificates: "My Certificates",
    uploaded: "Uploaded",
    generated: "Generated",
    upload: "Upload",
    generate: "Generate",
    search: "Search...",
    noCertificates: "No certificates",
    uploadFirst: "Upload your first certificate",
    types: {
      medical: "Medical",
      prescription: "Prescription",
      sick_leave: "Sick Leave",
      therapy_attestation: "Therapy Attestation",
      progress_report: "Progress Report",
      other: "Other"
    },
    status: {
      draft: "Draft",
      signed: "Signed",
      verified: "Verified",
      expired: "Expired",
      revoked: "Revoked"
    },
    view: "View",
    delete: "Delete",
    issuedOn: "Issued on",
    expiresOn: "Expires on"
  }
};

const typeColors = {
  medical: "bg-blue-100 text-blue-800",
  prescription: "bg-purple-100 text-purple-800",
  sick_leave: "bg-orange-100 text-orange-800",
  therapy_attestation: "bg-green-100 text-green-800",
  progress_report: "bg-cyan-100 text-cyan-800",
  other: "bg-gray-100 text-gray-800"
};

const statusColors = {
  draft: "bg-gray-100 text-gray-800",
  signed: "bg-green-100 text-green-800",
  verified: "bg-blue-100 text-blue-800",
  expired: "bg-red-100 text-red-800",
  revoked: "bg-red-100 text-red-800"
};

const statusIcons = {
  draft: Clock,
  signed: CheckCircle,
  verified: CheckCircle,
  expired: AlertTriangle,
  revoked: AlertTriangle
};

export default function Certificates() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploader, setShowUploader] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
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

  const { data: certificates, isLoading, refetch } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => base44.entities.Certificate.list('-created_date'),
    initialData: [],
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Certificate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
    }
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const handleRefresh = async () => {
    await refetch();
  };

  const filteredCertificates = certificates.filter(cert => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      cert.title?.toLowerCase().includes(query) ||
      cert.patient_name?.toLowerCase().includes(query) ||
      cert.specialist_name?.toLowerCase().includes(query)
    );
  });

  const uploadedCertificates = filteredCertificates.filter(c => !c.is_generated);
  const generatedCertificates = filteredCertificates.filter(c => c.is_generated);

  const isSpecialist = user?.profile_type === 'specialist';

  const CertificateCard = ({ certificate }) => {
    const StatusIcon = statusIcons[certificate.status] || Clock;
    
    return (
      <Card className="border-none shadow-lg hover:shadow-xl transition-all">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{certificate.title}</h3>
                <div className="flex flex-wrap gap-1 mt-1">
                  <Badge className={`text-xs ${typeColors[certificate.type]}`}>
                    {t.types[certificate.type]}
                  </Badge>
                  <Badge className={`text-xs ${statusColors[certificate.status]}`}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {t.status[certificate.status]}
                  </Badge>
                </div>
                {certificate.issue_date && (
                  <p className="text-xs text-gray-500 mt-1">
                    {t.issuedOn} {format(new Date(certificate.issue_date), 'dd MMM yyyy', { locale })}
                  </p>
                )}
                {certificate.patient_name && (
                  <p className="text-xs text-gray-600 mt-0.5">
                    Patient: {certificate.patient_name}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => setSelectedCertificate(certificate)}
              >
                <Eye className="w-3 h-3 mr-1" />
                {t.view}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-red-500 hover:text-red-700"
                onClick={() => deleteMutation.mutate(certificate.id)}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <PageTransition variant="fade">
      <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 safe-bottom">
        {/* Header */}
        <div className="w-full bg-white/95 backdrop-blur-lg border-b border-gray-200 px-3 py-3 mb-4 sticky top-0 z-10 safe-top blur-header">
          <div className="w-full max-w-7xl mx-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold text-gray-900 truncate flex items-center gap-2">
                  <FileSignature className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <span className="truncate">{t.title}</span>
                </h1>
                <p className="text-xs text-gray-600 truncate">{t.subtitle}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  onClick={() => setShowUploader(true)}
                  variant="outline"
                  size="sm"
                  className="h-9 text-xs"
                >
                  <Upload className="w-3.5 h-3.5 mr-1" />
                  <span className="hidden md:inline">{t.upload}</span>
                </Button>
                {isSpecialist && (
                  <Button
                    onClick={() => setShowGenerator(true)}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white h-9 text-xs"
                    size="sm"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    <span className="hidden md:inline">{t.generate}</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <PullToRefresh onRefresh={handleRefresh}>
          <div className="w-full max-w-7xl mx-auto px-3 pb-24">
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder={t.search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 bg-white"
              />
            </div>

            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid grid-cols-3 w-full bg-white shadow-md h-auto p-0.5 rounded-xl mb-4">
                <TabsTrigger value="all" className="text-xs py-2 rounded-lg">
                  {t.myCertificates} ({filteredCertificates.length})
                </TabsTrigger>
                <TabsTrigger value="uploaded" className="text-xs py-2 rounded-lg">
                  {t.uploaded} ({uploadedCertificates.length})
                </TabsTrigger>
                <TabsTrigger value="generated" className="text-xs py-2 rounded-lg">
                  {t.generated} ({generatedCertificates.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-3 mt-0">
                {isLoading ? (
                  <>
                    <SkeletonCard />
                    <SkeletonCard />
                  </>
                ) : filteredCertificates.length > 0 ? (
                  filteredCertificates.map((cert, index) => (
                    <ListItemTransition key={cert.id} index={index}>
                      <CertificateCard certificate={cert} />
                    </ListItemTransition>
                  ))
                ) : (
                  <ScaleIn>
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 text-center">
                        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400 mb-2">{t.noCertificates}</p>
                        <p className="text-gray-400 text-sm mb-4">{t.uploadFirst}</p>
                        <Button
                          onClick={() => setShowUploader(true)}
                          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          {t.upload}
                        </Button>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                )}
              </TabsContent>

              <TabsContent value="uploaded" className="space-y-3 mt-0">
                {uploadedCertificates.length > 0 ? (
                  uploadedCertificates.map((cert, index) => (
                    <ListItemTransition key={cert.id} index={index}>
                      <CertificateCard certificate={cert} />
                    </ListItemTransition>
                  ))
                ) : (
                  <ScaleIn>
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 text-center">
                        <Upload className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400">{t.noCertificates}</p>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                )}
              </TabsContent>

              <TabsContent value="generated" className="space-y-3 mt-0">
                {generatedCertificates.length > 0 ? (
                  generatedCertificates.map((cert, index) => (
                    <ListItemTransition key={cert.id} index={index}>
                      <CertificateCard certificate={cert} />
                    </ListItemTransition>
                  ))
                ) : (
                  <ScaleIn>
                    <Card className="border-none shadow-lg">
                      <CardContent className="p-8 text-center">
                        <FileSignature className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400">{t.noCertificates}</p>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </PullToRefresh>
      </div>

      {showUploader && (
        <CertificateUploader
          open={showUploader}
          onClose={() => {
            setShowUploader(false);
            refetch();
          }}
          language={language}
          user={user}
        />
      )}

      {showGenerator && (
        <CertificateGenerator
          open={showGenerator}
          onClose={() => {
            setShowGenerator(false);
            refetch();
          }}
          language={language}
          user={user}
        />
      )}

      {selectedCertificate && (
        <CertificateViewer
          open={!!selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
          certificate={selectedCertificate}
          language={language}
        />
      )}
    </PageTransition>
  );
}