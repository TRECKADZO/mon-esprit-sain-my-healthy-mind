import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

// Phase de lancement : aucun abonnement requis, tout le monde peut essayer l'outil.
// Repasser à true pour réactiver les contrôles de forfait et de statut.
const SUBSCRIPTIONS_ENABLED = false;

// Routes toujours accessibles (onboarding, profil, etc.)
const PUBLIC_ROUTES = new Set([
  "/Home",
  "/PatientProfileSetup",
  "/SpecialistProfileSetup",
  "/PatientSignup",
  "/EmployeeSignup",
  "/OrganizationSignup",
  "/InviteSignup",
  "/AcceptInvitation",
  "/AcceptEmployeeInvitation",
  "/JoinOrganization",
  "/Pricing",
  "/Privacy",
  "/Terms",
  "/Legal",
  "/Support",
  "/Emergency",
  "/ForgotPassword",
  "/ResetPassword",
  "/Profile",
  "/Personalization",
  "/RGSSICompliance",
  "/WHOPrograms",
  "/Dashboard",
  "/EmployeeDashboard",
  "/AIAssistant",
  "/Messages",
  "/Appointments",
  "/CommunityHub",
  "/Community",
]);

const ROUTE_REQUIREMENTS = {
  // Specialist-only routes
  "/SpecialistDashboard": { type: "specialist", minPlan: "free" },
  "/PracticeManagement": { type: "specialist", minPlan: "free" },
  "/Agenda": { type: "specialist", minPlan: "free" },
  "/Collaboration": { type: "specialist", minPlan: "free" },

  // Organization routes (plan check only)
  "/OrganizationDashboard": { type: "organization", minPlan: "starter" },
  "/EmployeeOnboarding": { type: "employee", minPlan: "starter" },

  // Admin routes
  "/AdminAnalytics": { type: "admin", minPlan: "free" },
  "/UserManagement": { type: "admin", minPlan: "free" },
  "/IntegrationsConfig": { type: "admin", minPlan: "free" },
  "/SuperAdminMetrics": { type: "admin", minPlan: "free" },
  "/AdminFeedback": { type: "admin", minPlan: "free" },

  // Patient-only data routes (private health data)
  "/PatientPortal": { type: "patient", minPlan: "free" },
  "/MoodJournal": { type: "patient", minPlan: "free" },
  "/MoodInsights": { type: "patient", minPlan: "free" },
  "/MoodAnalytics": { type: "patient", minPlan: "free" },
  "/Goals": { type: "patient", minPlan: "free" },
  "/TreatmentPlans": { type: "patient", minPlan: "free" },
  "/TherapeuticPathways": { type: "patient", minPlan: "free" },
  "/ProgressTracking": { type: "patient", minPlan: "free" },
};

const PLAN_HIERARCHY = {
  free: 0,
  starter: 1,
  business: 2,
  enterprise: 3
};

export default function SubscriptionGate({ children, pathname }) {
  const [isAuthorized, setIsAuthorized] = useState(null);
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const validateAccess = async () => {
      try {
        const currentUser = await Promise.race([
          base44.auth.me(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('auth timeout')), 12000)
          ),
        ]);
        setUser(currentUser);

        // Aucun abonnement requis pour le moment : accès libre, y compris pour les spécialistes
        if (!SUBSCRIPTIONS_ENABLED) {
          setIsAuthorized(true);
          return;
        }

        // Always allow public/onboarding routes
        if (PUBLIC_ROUTES.has(pathname)) {
          setIsAuthorized(true);
          return;
        }

        // New users without profile_type yet — let them through to choose their profile
        if (!currentUser.profile_type) {
          setIsAuthorized(true);
          return;
        }

        const requirement = ROUTE_REQUIREMENTS[pathname];

        // No specific requirement — always allow
        if (!requirement) {
          setIsAuthorized(true);
          return;
        }

        // Check user type — admins bypass all type restrictions
        if (currentUser.role === "admin") {
          setIsAuthorized(true);
          return;
        }

        if (requirement.type === "patient" && currentUser.profile_type !== "patient") {
          setIsAuthorized(false);
          return;
        }

        if (requirement.type === "specialist" && currentUser.profile_type !== "specialist") {
          setIsAuthorized(false);
          return;
        }

        if (requirement.type === "admin" && currentUser.role !== "admin") {
          setIsAuthorized(false);
          return;
        }

        // For organization-specific routes
        if (requirement.type === "organization") {
          const orgs = await base44.entities.Organization.list();
          const userOrg = orgs.find(
            (org) =>
              org.admin_email === currentUser.email ||
              org.created_by === currentUser.email
          );

          if (!userOrg) {
            setIsAuthorized(false);
            return;
          }

          // Check plan level
          const userPlanLevel = PLAN_HIERARCHY[userOrg.plan_type] || 0;
          const requiredLevel = PLAN_HIERARCHY[requirement.minPlan] || 0;

          if (userPlanLevel < requiredLevel) {
            setSubscription(userOrg);
            setIsAuthorized(false);
            return;
          }

          // Check if subscription is active
          if (userOrg.status !== "active" && userOrg.status !== "trial") {
            setSubscription(userOrg);
            setIsAuthorized(false);
            return;
          }
        }

        // For employee routes
        if (requirement.type === "employee") {
          const members = await base44.entities.OrganizationMember.list();
          const memberRecord = members.find(
            (m) => m.user_email === currentUser.email
          );

          if (!memberRecord) {
            setIsAuthorized(false);
            return;
          }

          // Check org plan
          const orgs = await base44.entities.Organization.list();
          const org = orgs.find((o) => o.id === memberRecord.organization_id);

          if (!org) {
            setIsAuthorized(false);
            return;
          }

          const userPlanLevel = PLAN_HIERARCHY[org.plan_type] || 0;
          const requiredLevel = PLAN_HIERARCHY[requirement.minPlan] || 0;

          if (userPlanLevel < requiredLevel) {
            setSubscription(org);
            setIsAuthorized(false);
            return;
          }

          if (org.status !== "active" && org.status !== "trial") {
            setSubscription(org);
            setIsAuthorized(false);
            return;
          }
        }

        setIsAuthorized(true);
      } catch (error) {
        console.error("[SubscriptionGate] Error:", error);
        // Fail-closed: if the route has a requirement, deny access on error
        // (prevents data exposure if auth.me() fails transiently).
        // Unprotected routes remain accessible to avoid locking users out.
        setIsAuthorized(!ROUTE_REQUIREMENTS[pathname]);
      }
    };

    validateAccess();
  }, [pathname]);

  if (isAuthorized === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md border-none shadow-2xl">
          <CardContent className="p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8 text-white" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Accès restreint
              </h2>
              <p className="text-gray-600">
                {user?.profile_type === "patient"
                  ? "Cette fonctionnalité n'est pas disponible pour votre profil."
                  : user?.profile_type === "specialist"
                    ? "Cette fonctionnalité n'est pas disponible pour les spécialistes."
                    : "Vous devez mettre à niveau votre abonnement pour accéder à cette fonctionnalité."}
              </p>
            </div>

            {subscription && (
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Plan actuel :</strong> {subscription.plan_type}
                </p>
                <p className="text-sm text-blue-900 mt-1">
                  <strong>Statut :</strong> {subscription.status}
                </p>
              </div>
            )}

            <div className="space-y-3">
              <Link to={createPageUrl("Pricing")} className="w-full">
                <Button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:opacity-90">
                  <Heart className="w-4 h-4 mr-2" />
                  Voir les forfaits
                </Button>
              </Link>
              <Link to={createPageUrl("Home")} className="w-full">
                <Button variant="outline" className="w-full">
                  Retour à l'accueil
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return children;
}