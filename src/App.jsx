
import { Routes, Route } from "react-router-dom";

import "./App.css";

// Public website
import PublicRoutes from "./routes/PublicRoutes.jsx";
import BackToTop from "./components/public/layout/BackToTop.jsx";
import Register from "./page/auth/Register.jsx";
import Login from "./page/auth/Login.jsx";
import PendingVerification from "./page/auth/PendingVerification.jsx";
import VerifyEmail from "./page/auth/VerifyEmail.jsx";
import DashboardGateway from "./routes/DashboardGateway.jsx";
import PortalGateway from "./routes/PortalGateway.jsx";
import VerifyEmailLink from "./page/auth/VerifyEmailLink.jsx"
import ForgotPassword from "./page/auth/ForgotPassword.jsx";
import ResetPassword from "./page/auth/ResetPassword.jsx";
// Public components
// import BackToTop from "./components/public/BackToTop.jsx";
// import FloatingDonationButton from "./components/public/FloatingDonationButton.jsx";

// Authentication and portal routes will be added here later.

function App() {
    return (
        <Routes>

            {/* ========================================
                PUBLIC WEBSITE
            ======================================== */}
            <Route
                path="/*"
                element={
                    <>
                        <PublicRoutes />
                        <BackToTop />
                        {/*
                        <FloatingDonationButton /> */}
                    </>
                }
            />

            {/* ========================================
                AUTHENTICATION
            ======================================== */}

            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/pending-verification" element={<PendingVerification />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/verify-email-link" element={<VerifyEmailLink />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
             <Route path="Reset-password" element={<ResetPassword />} />
            <Route
                path="/dashboard-gateway"
                element={<DashboardGateway />}
            />


            <Route
                path="/portal-gateway"
                element={<PortalGateway />}
            />


            {/* <Route path="register" element={<Register />} /> */}
            {/* <Route path="register" element={<Register />} />  */}
            {/* <Route path="register" element={<Register />} /> */}
            {/* <Route path="register" element={<Register />} />  */}


            {/* ========================================
                AUTHENTICATED PORTALS
                Future: Member, Admin, Leader, Moderator
            ======================================== */}

        </Routes>
    );
}

export default App;
