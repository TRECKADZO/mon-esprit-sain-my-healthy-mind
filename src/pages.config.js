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
import AIAssistant from './pages/AIAssistant';
import AcceptEmployeeInvitation from './pages/AcceptEmployeeInvitation';
import AcceptInvitation from './pages/AcceptInvitation';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminFeedback from './pages/AdminFeedback';
import Agenda from './pages/Agenda';
import Appointments from './pages/Appointments';
import Assessments from './pages/Assessments';
import AssessmentsLite from './pages/AssessmentsLite';
import BookAppointment from './pages/BookAppointment';
import Certificates from './pages/Certificates';
import Collaboration from './pages/Collaboration';
import Community from './pages/Community';
import CommunityHub from './pages/CommunityHub';
import Dashboard from './pages/Dashboard';
import DashboardLite from './pages/DashboardLite';
import Emergency from './pages/Emergency';
import EmployeeDashboard from './pages/EmployeeDashboard';
import EmployeeOnboarding from './pages/EmployeeOnboarding';
import EmployeeSignup from './pages/EmployeeSignup';
import ForgotPassword from './pages/ForgotPassword';
import Goals from './pages/Goals';
import Home from './pages/Home';
import Intro from './pages/Intro';
import Invite from './pages/Invite';
import InviteSignup from './pages/InviteSignup';
import JoinOrganization from './pages/JoinOrganization';
import Legal from './pages/Legal';
import LiteSettings from './pages/LiteSettings';
import Messages from './pages/Messages';
import MindfulnessExercise from './pages/MindfulnessExercise';
import MoodAnalytics from './pages/MoodAnalytics';
import MoodInsights from './pages/MoodInsights';
import MoodJournal from './pages/MoodJournal';
import OrganizationDashboard from './pages/OrganizationDashboard';
import OrganizationSignup from './pages/OrganizationSignup';
import PWASetup from './pages/PWASetup';
import PatientPortal from './pages/PatientPortal';
import PatientSignup from './pages/PatientSignup';
import Personalization from './pages/Personalization';
import PracticeManagement from './pages/PracticeManagement';
import Pricing from './pages/Pricing';
import Privacy from './pages/Privacy';
import Profile from './pages/Profile';
import ProgressTracking from './pages/ProgressTracking';
import ResetPassword from './pages/ResetPassword';
import ResourceDetail from './pages/ResourceDetail';
import Resources from './pages/Resources';
import SpecialistDashboard from './pages/SpecialistDashboard';
import SpecialistProfileSetup from './pages/SpecialistProfileSetup';
import Support from './pages/Support';
import SupportGroupDetail from './pages/SupportGroupDetail';
import Terms from './pages/Terms';
import TherapeuticPathways from './pages/TherapeuticPathways';
import TherapistMarketplace from './pages/TherapistMarketplace';
import TherapistProfile from './pages/TherapistProfile';
import Therapy from './pages/Therapy';
import TreatmentPlans from './pages/TreatmentPlans';
import UserManagement from './pages/UserManagement';
import PatientProfileSetup from './pages/PatientProfileSetup';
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
    "Intro": Intro,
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
    "PatientProfileSetup": PatientProfileSetup,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};