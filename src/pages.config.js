import Dashboard from './pages/Dashboard';
import MoodJournal from './pages/MoodJournal';
import Assessments from './pages/Assessments';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "MoodJournal": MoodJournal,
    "Assessments": Assessments,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};