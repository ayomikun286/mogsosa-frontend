
import { Routes, Route } from "react-router-dom";

import "./App.css";

// Public website
import PublicRoutes from "./routes/PublicRoutes.jsx";
import BackToTop from "./components/public/layout/BackToTop.jsx";
import Register from "./page/auth/Register.jsx";
import Login from "./page/auth/Login.jsx";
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

            <Route path="register" element={<Register />} />

            <Route path="login" element={<Login />} />


            {/* <Route path="register" element={<Register />} /> */}
            {/* <Route path="register" element={<Register />} />  */}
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
