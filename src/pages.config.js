/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import { lazy } from 'react';

const AIAssistant = lazy(() => import('./pages/AIAssistant'));
const AcceptEmployeeInvitation = lazy(() => import('./pages/AcceptEmployeeInvitation'));
const AcceptInvitation = lazy(() => import('./pages/AcceptInvitation'));
const AdminAnalytics = lazy(() => import('./pages/AdminAnalytics'));
const AdminFeedback = lazy(() => import('./pages/AdminFeedback'));
const Agenda = lazy(() => import('./pages/Agenda'));
const Appointments = lazy(() => import('./pages/Appointments'));
const Assessments = lazy(() => import('./pages/Assessments'));
const AssessmentsLite = lazy(() => import('./pages/AssessmentsLite'));
const BookAppointment = lazy(() => import('./pages/BookAppointment'));
const Certificates = lazy(() => import('./pages/Certificates'));
const Collaboration = lazy(() => import('./pages/Collaboration'));
const Community = lazy(() => import('./pages/Community'));
const CommunityHub = lazy(() => import('./pages/CommunityHub'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DashboardLite = lazy(() => import('./pages/DashboardLite'));
const Emergency = lazy(() => import('./pages/Emergency'));
const EmployeeDashboard = lazy(() => import('./pages/EmployeeDashboard'));
const EmployeeOnboarding = lazy(() => import('./pages/EmployeeOnboarding'));
const EmployeeSignup = lazy(() => import('./pages/EmployeeSignup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Goals = lazy(() => import('./pages/Goals'));
const Home = lazy(() => import('./pages/Home'));
const Invite = lazy(() => import('./pages/Invite'));
const InviteSignup = lazy(() => import('./pages/InviteSignup'));
const JoinOrganization = lazy(() => import('./pages/JoinOrganization'));
const Legal = lazy(() => import('./pages/Legal'));
const LiteSettings = lazy(() => import('./pages/LiteSettings'));
const Messages = lazy(() => import('./pages/Messages'));
const MindfulnessExercise = lazy(() => import('./pages/MindfulnessExercise'));
const MoodAnalytics = lazy(() => import('./pages/MoodAnalytics'));
const MoodInsights = lazy(() => import('./pages/MoodInsights'));
const MoodJournal = lazy(() => import('./pages/MoodJournal'));
const OrganizationDashboard = lazy(() => import('./pages/OrganizationDashboard'));
const OrganizationSignup = lazy(() => import('./pages/OrganizationSignup'));
const PWASetup = lazy(() => import('./pages/PWASetup'));
const PatientPortal = lazy(() => import('./pages/PatientPortal'));
const PatientProfileSetup = lazy(() => import('./pages/PatientProfileSetup'));
const PatientSignup = lazy(() => import('./pages/PatientSignup'));
const Personalization = lazy(() => import('./pages/Personalization'));
const PracticeManagement = lazy(() => import('./pages/PracticeManagement'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Profile = lazy(() => import('./pages/Profile'));
const ProgressTracking = lazy(() => import('./pages/ProgressTracking'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const ResourceDetail = lazy(() => import('./pages/ResourceDetail'));
const Resources = lazy(() => import('./pages/Resources'));
const SpecialistDashboard = lazy(() => import('./pages/SpecialistDashboard'));
const SpecialistProfileSetup = lazy(() => import('./pages/SpecialistProfileSetup'));
const Support = lazy(() => import('./pages/Support'));
const SupportGroupDetail = lazy(() => import('./pages/SupportGroupDetail'));
const Terms = lazy(() => import('./pages/Terms'));
const TherapeuticPathways = lazy(() => import('./pages/TherapeuticPathways'));
const TherapistMarketplace = lazy(() => import('./pages/TherapistMarketplace'));
const TherapistProfile = lazy(() => import('./pages/TherapistProfile'));
const Therapy = lazy(() => import('./pages/Therapy'));
const TreatmentPlans = lazy(() => import('./pages/TreatmentPlans'));
const UserManagement = lazy(() => import('./pages/UserManagement'));
import __Layout from './Layout.jsx';


export const PAGES = {
    "AIAssistant": AIAssistant,
    "AcceptEmployeeInvitation": AcceptEmployeeInvitation,
    "AcceptInvitation": AcceptInvitation,
    "AdminAnalytics": AdminAnalytics,
    "AdminFeedback": AdminFeedback,
    "Agenda": Agenda,
    "Appointments": Appointments,
    "Assessments": Assessments,
    "AssessmentsLite": AssessmentsLite,
    "BookAppointment": BookAppointment,
    "Certificates": Certificates,
    "Collaboration": Collaboration,
    "Community": Community,
    "CommunityHub": CommunityHub,
    "Dashboard": Dashboard,
    "DashboardLite": DashboardLite,
    "Emergency": Emergency,
    "EmployeeDashboard": EmployeeDashboard,
    "EmployeeOnboarding": EmployeeOnboarding,
    "EmployeeSignup": EmployeeSignup,
    "ForgotPassword": ForgotPassword,
    "Goals": Goals,
    "Home": Home,
    "Invite": Invite,
    "InviteSignup": InviteSignup,
    "JoinOrganization": JoinOrganization,
    "Legal": Legal,
    "LiteSettings": LiteSettings,
    "Messages": Messages,
    "MindfulnessExercise": MindfulnessExercise,
    "MoodAnalytics": MoodAnalytics,
    "MoodInsights": MoodInsights,
    "MoodJournal": MoodJournal,
    "OrganizationDashboard": OrganizationDashboard,
    "OrganizationSignup": OrganizationSignup,
    "PWASetup": PWASetup,
    "PatientPortal": PatientPortal,
    "PatientProfileSetup": PatientProfileSetup,
    "PatientSignup": PatientSignup,
    "Personalization": Personalization,
    "PracticeManagement": PracticeManagement,
    "Pricing": Pricing,
    "Privacy": Privacy,
    "Profile": Profile,
    "ProgressTracking": ProgressTracking,
    "ResetPassword": ResetPassword,
    "ResourceDetail": ResourceDetail,
    "Resources": Resources,
    "SpecialistDashboard": SpecialistDashboard,
    "SpecialistProfileSetup": SpecialistProfileSetup,
    "Support": Support,
    "SupportGroupDetail": SupportGroupDetail,
    "Terms": Terms,
    "TherapeuticPathways": TherapeuticPathways,
    "TherapistMarketplace": TherapistMarketplace,
    "TherapistProfile": TherapistProfile,
    "Therapy": Therapy,
    "TreatmentPlans": TreatmentPlans,
    "UserManagement": UserManagement,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};