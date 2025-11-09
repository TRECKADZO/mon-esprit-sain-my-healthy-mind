import Dashboard from './pages/Dashboard';
import MoodJournal from './pages/MoodJournal';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "MoodJournal": MoodJournal,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};