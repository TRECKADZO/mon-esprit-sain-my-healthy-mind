import Dashboard from './pages/Dashboard';
import MoodJournal from './pages/MoodJournal';
import Assessments from './pages/Assessments';
import Therapy from './pages/Therapy';
import Community from './pages/Community';
import Goals from './pages/Goals';
import Resources from './pages/Resources';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "MoodJournal": MoodJournal,
    "Assessments": Assessments,
    "Therapy": Therapy,
    "Community": Community,
    "Goals": Goals,
    "Resources": Resources,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};