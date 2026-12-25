import { Routes, Route } from "react-router-dom";

import "./App.css";

// Public website
import PublicRoutes from "./routes/PublicRoutes.jsx";
import BackToTop from "./components/public/layout/BackToTop.jsx";
import { ActionFeedbackProvider } from "./components/shared/ActionFeedbackProvider.jsx";
// Authentication & gateways
import Register from "./page/auth/Register.jsx";
import Login from "./page/auth/Login.jsx";
import PendingVerification from "./page/auth/PendingVerification.jsx";
import VerifyEmail from "./page/auth/VerifyEmail.jsx";
import VerifyEmailLink from "./page/auth/VerifyEmailLink.jsx";
import ForgotPassword from "./page/auth/ForgotPassword.jsx";
import ResetPassword from "./page/auth/ResetPassword.jsx";
import DashboardGateway from "./routes/DashboardGateway.jsx";
import PortalGateway from "./routes/PortalGateway.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
// Member portal layout & outlet pages
import MemberLayout from "./page/members/MemberLayout.jsx";
import Dashboard from "./page/members/Dashboard.jsx";
import MyProfile from "./page/members/MyProfile.jsx"
import MySet from "./page/members/MySet.jsx";
import FindClassmates from "./page/members/FindClassmates.jsx";
import InformationCentre from "./page/members/InformationCentre.jsx"
import Events from "./page/members/Events.jsx";
import Documents from "./page/members/Documents.jsx";
import EventDetails from "./page/members/EventDetails.jsx";
import AccountSettings from "./page/members/AccountSettings.jsx";
import BusinessHub from "./page/members/BusinessHub.jsx"








// admin ================================================= //
import AdminLayout from "./page/admin/AdminLayout.jsx";
import Overview from "./page/admin/Overview.jsx";
import VerificationQueue from "./page/admin/VerificationQueue.jsx";
import MembersPage from "./page/admin/MembersPage.jsx"
import GraduatingSetsPage from "./page/admin/GraduatingSetsPage.jsx";
import AwaitingExecutiveApproval from "./page/admin/AwaitingExecutiveApproval.jsx";
import AnnouncementsPage from "./page/admin/AnnouncementsPage.jsx";
import RolesAndAccess from "./page/admin/RolesAndAccess.jsx";
import ClassSetUpdates from "./page/admin/ClassSetUpdates.jsx";
import ImagesAndDocuments from "./page/admin/ImagesAndDocuments.jsx";
import AuditLog from "./page/admin/AuditLog.jsx";
import SocialMediaPage from "./page/admin/SocialMediaPage.jsx";
import HeritageManagement from "./page/admin/HeritageManagement.jsx";
import EventsPage from "./page/admin/EventsPage.jsx";
import AdminEventDetails from "./page/admin/AdminEventDetails.jsx";
import DocumentsManagement from "./page/admin/DocumentsManagement.jsx";
function App() {
    return (
        <ActionFeedbackProvider>
            <Routes>
                {/* ========================================
                AUTHENTICATION & GATEWAYS
            ======================================== */}
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/pending-verification" element={<PendingVerification />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/verify-email-link" element={<VerifyEmailLink />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/dashboard-gateway" element={<DashboardGateway />} />
                <Route path="/portal-gateway" element={<PortalGateway />} />





                {/* ========================================
    PROTECTED MEMBER PORTAL
======================================== */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard/member" element={<MemberLayout />}>
                        <Route index element={<Dashboard />} />

                        {/* Future protected pages */}
                        <Route path="profile" element={<MyProfile />} />
                        <Route path="my-set" element={<MySet />} />
                        <Route path="directory" element={<FindClassmates />} />
                        <Route path="announcements" element={<InformationCentre />} />
                        <Route path="events" element={<Events />} />
                        <Route path="events/:slug" element={<EventDetails />} />
                        <Route path="documents" element={<Documents />} />
                        <Route path="settings" element={<AccountSettings />} />
                        <Route path="business-hub" element={<BusinessHub />} />
                    </Route>
                </Route>







                {/*=============== ADMIN PAGE =============================*/}

                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard/admin" element={<AdminLayout />}>

                        <Route index element={<Overview />} />
                        <Route path="verification" element={<VerificationQueue />} />
                        <Route path="members" element={<MembersPage />} />
                        <Route path="class-sets" element={<GraduatingSetsPage />} />
                        <Route path="approvals" element={<AwaitingExecutiveApproval />} />
                        <Route path="role" element={<RolesAndAccess />} />
                        <Route path="announcement" element={<AnnouncementsPage />} />

                        <Route path="set-update" element={<ClassSetUpdates />} />
                        <Route path="media" element={<ImagesAndDocuments />} />
                        <Route
                            path="documents"
                            element={<DocumentsManagement />}
                        />
                        <Route path="social-media" element={<SocialMediaPage />} />

                        <Route path="audit-log" element={<AuditLog />} />

                        <Route path="heritage-archive" element={<HeritageManagement />} />
                        <Route path="events" element={<EventsPage />} />


                        <Route path="events/:eventId" element={<AdminEventDetails />} />


                        {/* <Route path="events" element={<EventsPage />} /> */}
                        {/* <Route path="events" element={<EventsPage />} /> */}
                        {/* <Route path="events" element={<EventsPage />} /> */}
                        {/* <Route path="events" element={<EventsPage />} /> */}


                    </Route>


                </Route>

                {/* ========================================
                PUBLIC WEBSITE
            ======================================== */}
                <Route
                    path="/*"
                    element={
                        <>
                            <PublicRoutes />
                            <BackToTop />
                        </>
                    }
                />
            </Routes>
        </ActionFeedbackProvider>
    );
}

export default App;