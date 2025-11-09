import Dashboard from './pages/Dashboard';
import MoodJournal from './pages/MoodJournal';
import Assessments from './pages/Assessments';
import Therapy from './pages/Therapy';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "MoodJournal": MoodJournal,
    "Assessments": Assessments,
    "Therapy": Therapy,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};