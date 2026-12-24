
import { Routes, Route } from "react-router-dom";

import Home from "../page/public/home.jsx";
import About from "../page/public/About.jsx";
import History from "../page/public/History.jsx"
import Leadership from "../page/public/Leadership.jsx";
import Heritage from "../page/public/Heritage.jsx";
import NotFoundPage from "../page/public/NotFoundPage.jsx";
import ClassSet from "../page/public/ClassSet.jsx";
import YearSetDetailPage from "../page/public/YearSetDetailPage.jsx";
import Projects from "../page/public/Project.jsx"
import Faq from "../page/public/Faq.jsx";
import ProjectDetailPage from "../page/public/ProjectDetailPage.jsx";
import Contact from "../page/public/Contact.jsx";
import News from "../page/public/News.jsx";
import NewsDetailPage from "../page/public/NewsDetailPage.jsx";
import Events from "../page/public/Events.jsx";
import EventDetailPage from "../page/public/EventDetailPage.jsx";
import Announcements from "../page/public/Announcements.jsx";
import AnnouncementDetails from "../page/public/AnnouncementDetails.jsx";
import SocialMediaDirectory from "../page/public/SocialMediaDirectory.jsx";
import Privacy from "../page/public/Privacy.jsx";
import Terms from "../page/public/Terms.jsx";
function PublicRoutes() {
    return (
        <Routes>
            <Route index element={<Home />} />


            {/* Future public pages */}
            <Route path="about" element={<About />} />
            <Route path="history" element={<History />} />
            <Route path="leadership" element={<Leadership />} />
            <Route path="heritage" element={<Heritage />} />
            <Route path="class-sets" element={<ClassSet />} />
            <Route path="/class-sets/:year" element={<YearSetDetailPage />} />

            <Route path="projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />


            <Route path="faqs" element={<Faq />} />


            <Route path="contact" element={<Contact />} />
            <Route path="news" element={<News />} />

            <Route path="/news/:slug" element={<NewsDetailPage />} />

            <Route path="/events" element={<Events />} />
            <Route path="/events/:slug" element={<EventDetailPage />} />

            <Route path="announcements" element={<Announcements />} />
            <Route
                path="/announcements/:slug"
                element={<AnnouncementDetails />}
            />

           <Route path="social-media" element={<SocialMediaDirectory />} />

            <Route path="privacy" element={<Privacy />} />

            <Route path="terms" element={<Terms />} />

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default PublicRoutes;
