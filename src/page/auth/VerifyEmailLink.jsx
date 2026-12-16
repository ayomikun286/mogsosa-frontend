
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import {
    CheckCircle2,
    XCircle,
    LoaderCircle,
    ArrowRight,
} from "lucide-react";

import { verifyEmail } from "../../services/public/authService.js";
import { useAuth } from "../../context/AuthContext.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";


function VerifyEmailLink() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const navigate = useNavigate();
    const { checkAuth } = useAuth();
    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let redirectTimer;
        let isMounted = true;

        const verify = async () => {
            if (!token) {
                setStatus("error");
                setMessage("This verification link is incomplete or invalid.");
                return;
            }

            try {
                const response = await verifyEmail(token);

                if (!isMounted) return;

                // Refresh authentication after the backend creates the session cookie.
                const authData = await checkAuth();

                if (!isMounted) return;

                if (!authData?.user) {
                    throw new Error(
                        "Email verified, but we couldn't establish your session. Please try logging in."
                    );
                }

                setStatus("success");
                setMessage(
                    response.message ||
                    "Your email address has been verified successfully."
                );

                redirectTimer = setTimeout(() => {
                    if (isMounted) {
                        navigate("/dashboard-gateway", { replace: true });
                    }
                }, 2000);

            } catch (error) {
                if (!isMounted) return;

                setStatus("error");
                setMessage(
                    error.message ||
                    "This verification link is invalid or has expired."
                );
            }
        };

        verify();

        return () => {
            isMounted = false;
            clearTimeout(redirectTimer);
        };
    }, [token, navigate]);

    return (
        <main className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12">
            <PageTitle title={"MOGSOSA"} />

            <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">

                {status === "verifying" && (
                    <>
                        <LoaderCircle className="mx-auto mb-5 h-14 w-14 animate-spin text-[#8e1b1b]" />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Verifying your email
                        </h1>

                        <p className="mt-3 text-sm text-gray-600">
                            Please wait while we confirm your email address.
                        </p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <CheckCircle2 className="mx-auto mb-5 h-16 w-16 text-green-600" />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Email Verified!
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-gray-600">
                            {message}
                        </p>

                        <p className="mt-3 text-sm text-gray-600">
                            Your registration is now awaiting administrative approval.
                        </p>


                    </>
                )}

                {status === "error" && (
                    <>
                        <XCircle className="mx-auto mb-5 h-16 w-16 text-red-600" />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Verification Failed
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-gray-600">
                            {message}
                        </p>

                        <Link
                            to="/login"
                            className="mt-7 inline-flex w-full items-center justify-center rounded-lg bg-[#8e1b1b] px-5 py-3 font-semibold text-white transition hover:bg-[#741515]"
                        >
                            Go to Login
                        </Link>
                    </>
                )}

            </div>
        </main>
    );
}

export default VerifyEmailLink;
