import { Routes, Route } from "react-router-dom";

import "./App.css";

// Public website
import PublicRoutes from "./routes/PublicRoutes.jsx";
import BackToTop from "./components/public/layout/BackToTop.jsx";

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
function App() {
    return (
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
        {/* <Route path="info" element={<InformationCentre />} /> */}
        {/* <Route path="events" element={<Events />} /> */}
        {/* <Route path="documents" element={<Documents />} /> */}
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
    );
}

export default App;