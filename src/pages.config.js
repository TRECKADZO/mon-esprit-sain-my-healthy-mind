import Dashboard from './pages/Dashboard';
import MoodJournal from './pages/MoodJournal';
import Assessments from './pages/Assessments';
import Therapy from './pages/Therapy';
import Community from './pages/Community';
import Goals from './pages/Goals';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "MoodJournal": MoodJournal,
    "Assessments": Assessments,
    "Therapy": Therapy,
    "Community": Community,
    "Goals": Goals,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};