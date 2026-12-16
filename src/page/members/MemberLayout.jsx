
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../components/member/layout/Sidebar.jsx";
import Navbar from "../../components/member/layout/Navbar.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function MemberLayout({
  crestSrc = "/images/mogsosa-crest.png",
}) {
  const { user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  console.log(user)
  const fullName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
    : "Member";

  return (
    <div className="min-h-screen flex bg-[#faf7f2]">
      <Sidebar
        crestSrc={crestSrc}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          title="Member area"
          crestSrc={crestSrc}
          memberName={fullName}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
           onSignOut={logout}
        />

        <main className="flex-1 px-4 sm:px-8 py-8 sm:py-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default MemberLayout;
