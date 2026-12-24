
import { ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../ui/Button.jsx";

import {
  LuFacebook,
  LuInstagram,
  LuYoutube,
  LuMail,
  LuPhone,
  LuSearch,
  LuLogIn,
  LuLogOut,
  LuMenu,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import Container from "./Container";
import MobileNav from "../ui/mobileNav.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";

const ABOUT_LINKS = [
  { label: "The MOGSOSA", to: "/about" },
  { label: "Our History", to: "/history" },
  { label: "Our Leadership", to: "/leadership" },
  { label: "Our Heritage", to: "/heritage" },
];

const NEWS_EVENTS_LINKS = [
  { label: "School News", to: "/news" },
  { label: "MOGSOSA Events", to: "/events" },
  { label: "Announcements", to: "/announcements" },
];

const CONTACT_LINKS = [
  { label: "Contact Us", to: "/contact" },
  { label: "Social Media Directory", to: "/social-media" },
];

const NAV_LINKS = [
  { label: "Year Sets", to: "/class-sets" },
  { label: "Our Projects", to: "/projects" },
  { label: "FAQs", to: "/faqs" },
];

function isPathActive(currentPathname, targetPath) {
  if (!currentPathname || !targetPath) return false;

  if (targetPath === "/") {
    return currentPathname === "/";
  }

  return (
    currentPathname === targetPath ||
    currentPathname.startsWith(`${targetPath}/`)
  );
}

function isGroupActive(currentPathname, items = []) {
  return items.some((item) => isPathActive(currentPathname, item.to));
}

function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [hideTopBar, setHideTopBar] = useState(false);
  const [openSide, setOpenSide] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [newsDropdownOpen, setNewsDropdownOpen] = useState(false);
  const [contactDropdownOpen, setContactDropdownOpen] = useState(false);

  const aboutDropdownRef = useRef(null);
  const newsDropdownRef = useRef(null);
  const contactDropdownRef = useRef(null);

  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { isMember, logout } = useAuth();

  const aboutActive = isGroupActive(pathname, ABOUT_LINKS);
  const newsActive = isGroupActive(pathname, NEWS_EVENTS_LINKS);
  const contactActive = isGroupActive(pathname, CONTACT_LINKS);

  const getNavLinkClass = (to) => {
    const active = isPathActive(pathname, to);

    return `rounded-md font-semibold px-2.5 py-2 text-[0.95rem] whitespace-nowrap transition-colors ${
      active
        ? "bg-ivory-200 text-heritage-900"
        : "text-ink-muted hover:bg-ivory-200 hover:text-heritage-900"
    }`;
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await logout();

      setOpenSide(false);
      navigate("/");
    } catch (error) {
      window.alert(error.message || "Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  // Handle scroll behaviour for the top bar
  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setScrolled(currentScrollY > 50);

      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setHideTopBar(true);
      }

      if (currentScrollY < lastScrollY || currentScrollY <= 10) {
        setHideTopBar(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    if (
      !aboutDropdownOpen &&
      !newsDropdownOpen &&
      !contactDropdownOpen
    ) {
      return;
    }

    const handleOutsideClick = (event) => {
      if (
        aboutDropdownOpen &&
        aboutDropdownRef.current &&
        !aboutDropdownRef.current.contains(event.target)
      ) {
        setAboutDropdownOpen(false);
      }

      if (
        newsDropdownOpen &&
        newsDropdownRef.current &&
        !newsDropdownRef.current.contains(event.target)
      ) {
        setNewsDropdownOpen(false);
      }

      if (
        contactDropdownOpen &&
        contactDropdownRef.current &&
        !contactDropdownRef.current.contains(event.target)
      ) {
        setContactDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setAboutDropdownOpen(false);
        setNewsDropdownOpen(false);
        setContactDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    aboutDropdownOpen,
    newsDropdownOpen,
    contactDropdownOpen,
  ]);

  // Close dropdowns and mobile drawer when route changes
  useEffect(() => {
    setAboutDropdownOpen(false);
    setNewsDropdownOpen(false);
    setContactDropdownOpen(false);
    setOpenSide(false);
  }, [pathname]);

  return (
    <header className="fixed top-0 left-0 z-50 w-full">
      {/* Top black bar */}
      <div
        className={`relative z-10 transition-transform duration-500 ease-in-out ${
          hideTopBar ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="bg-black text-white">
          <Container size="wide">
            <div className="flex min-h-10 items-center justify-between gap-4 text-sm">
              {/* Social media and contact */}
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-4">
                  <a
                    href="https://www.facebook.com/MOGSOSA"
                    aria-label="Facebook"
                  >
                    <LuFacebook size={15} />
                  </a>

                  <a href="#" aria-label="Instagram">
                    <LuInstagram size={17} />
                  </a>

                  <a href="#" aria-label="YouTube">
                    <LuYoutube size={18} />
                  </a>

                  <a
                    href="https://whatsapp.com/channel/0029Va5Qpoe1yT281fRWBp0w"
                    aria-label="Whatsapp"
                  >
                    <FaWhatsapp size={18} />
                  </a>
                </div>

                <span className="text-white">|</span>

                <a
                  href="mailto:speaktomogsosa@mogsosa.org"
                  className="flex items-center gap-2"
                >
                  <LuMail size={16} />

                  <span className="hidden sm:inline">
                    speaktomogsosa@mogsosa.org
                  </span>
                </a>

                <a
                  href="tel:+2348033777769"
                  className="items-center gap-2 md:flex"
                >
                  <LuPhone size={16} />

                  <span className="hidden sm:inline">
                    +234 803 377 7769
                  </span>
                </a>
              </div>

              {/* Search and account action */}
              <div className="flex items-center gap-4">
                <button type="button" aria-label="Search">
                  <LuSearch size={18} />
                </button>

                <span className="text-white">|</span>

                {isMember ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-1 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LuLogOut
                      size={16}
                      className="inline md:hidden lg:hidden"
                    />

                    <span className="hidden md:inline lg:inline">
                      {loggingOut ? "Signing Out..." : "Sign Out"}
                    </span>
                  </button>
                ) : (
                  <Link to="/login" className="whitespace-nowrap">
                    <LuLogIn
                      size={16}
                      className="mr-1 inline md:hidden lg:hidden"
                    />

                    <span className="hidden md:inline lg:inline">
                      MOGSOSA Alumni Sign in
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </Container>
        </div>
      </div>

      {/* Main navigation bar */}
      <div
        className={`relative z-20 transition-transform duration-500 ease-in-out ${
          hideTopBar ? "-translate-y-10" : "translate-y-0"
        }`}
      >
        <div
          className={`border-b transition-all duration-300 ${
            scrolled
              ? "border-ivory-300/70 bg-ivory-50/50 shadow-md backdrop-blur-md"
              : "border-ivory-300/20 bg-ivory-50"
          }`}
        >
          <div className="bg-heritage-800 w-full h-[0.30rem]" />

          <Container size="wide" className="z-40 backdrop-blur">
            <div className="flex min-h-18 items-center justify-between">
              {/* MOGSOSA branding */}
              <Link to="/" className="flex shrink-0 items-center gap-3">
                <div>
                  <img
                    src="/images/icon.png"
                    alt="MOGSOSA Logo"
                    className="h-12 w-12 object-cover"
                  />
                </div>

                <div className="flex flex-col leading-tight">
                  <h1 className="font-heading text-lg font-semibold text-heritage-950 sm:text-xl">
                    MOGSOSA
                  </h1>

                  <p className="hidden text-sm text-muted-foreground sm:block">
                    Moslem Grammar School Old Students
                  </p>
                </div>
              </Link>

              {/* Desktop navigation */}
              <nav
                aria-label="Primary navigation"
                className="hidden items-center gap-2 xl:flex"
              >
                {/* About MOGSOSA Dropdown */}
                <div ref={aboutDropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={aboutDropdownOpen}
                    aria-current={aboutActive ? "page" : undefined}
                    onClick={() => {
                      setAboutDropdownOpen((prev) => !prev);
                      setNewsDropdownOpen(false);
                      setContactDropdownOpen(false);
                    }}
                    className={`rounded-md flex-nowrap font-semibold px-2.5 flex items-center gap-2 py-2 text-[0.95rem] transition-colors cursor-pointer ${
                      aboutActive || aboutDropdownOpen
                        ? "bg-ivory-200 text-heritage-900"
                        : "text-ink-muted hover:bg-ivory-200 hover:text-heritage-900"
                    }`}
                  >
                    About MOGSOSA

                    <ChevronDown
                      size={15}
                      className={`transition-transform duration-200 ${
                        aboutDropdownOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  {aboutDropdownOpen && (
                    <div className="absolute top-12 space-y-2 left-0 bg-white w-full min-w-[265px] p-1 rounded-md border border-ivory-300/50 shadow">
                      {ABOUT_LINKS.map((item) => {
                        const childActive = isPathActive(pathname, item.to);

                        return (
                          <Link
                            key={item.label}
                            to={item.to}
                            aria-current={childActive ? "page" : undefined}
                            className={`block rounded-md px-2.5 py-2 text-[0.95rem] font-medium transition-colors ${
                              childActive
                                ? "bg-ivory-200 text-heritage-900 font-semibold"
                                : "text-ink-muted hover:bg-ivory-200 hover:text-heritage-900"
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Standard Nav Links */}
                {NAV_LINKS.map((link) => {
                  const active = isPathActive(pathname, link.to);

                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      aria-current={active ? "page" : undefined}
                      className={getNavLinkClass(link.to)}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                {/* News & Events Dropdown */}
                <div ref={newsDropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={newsDropdownOpen}
                    aria-current={newsActive ? "page" : undefined}
                    onClick={() => {
                      setNewsDropdownOpen((prev) => !prev);
                      setAboutDropdownOpen(false);
                      setContactDropdownOpen(false);
                    }}
                    className={`rounded-md font-semibold px-2.5 flex items-center gap-2 py-2 text-[0.95rem] whitespace-nowrap transition-colors cursor-pointer ${
                      newsActive || newsDropdownOpen
                        ? "bg-ivory-200 text-heritage-900"
                        : "text-ink-muted hover:bg-ivory-200 hover:text-heritage-900"
                    }`}
                  >
                    News &amp; Events

                    <ChevronDown
                      size={15}
                      className={`font-semibold transition-transform duration-200 ${
                        newsDropdownOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  {newsDropdownOpen && (
                    <div className="absolute space-y-2 top-12 right-0 bg-white w-full min-w-[240px] p-1 rounded-md border border-ivory-300/50 shadow">
                      {NEWS_EVENTS_LINKS.map((item) => {
                        const childActive = isPathActive(pathname, item.to);

                        return (
                          <Link
                            key={item.label}
                            to={item.to}
                            aria-current={childActive ? "page" : undefined}
                            className={`block rounded-md px-2.5 py-2 text-[0.95rem] font-medium transition-colors ${
                              childActive
                                ? "bg-ivory-200 text-heritage-900 font-semibold"
                                : "text-ink-muted hover:bg-ivory-200 hover:text-heritage-900"
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Contact Dropdown */}
                <div ref={contactDropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={contactDropdownOpen}
                    aria-current={contactActive ? "page" : undefined}
                    onClick={() => {
                      setContactDropdownOpen((prev) => !prev);
                      setAboutDropdownOpen(false);
                      setNewsDropdownOpen(false);
                    }}
                    className={`rounded-md font-semibold px-2.5 flex items-center gap-2 py-2 text-[0.95rem] whitespace-nowrap transition-colors cursor-pointer ${
                      contactActive || contactDropdownOpen
                        ? "bg-ivory-200 text-heritage-900"
                        : "text-ink-muted hover:bg-ivory-200 hover:text-heritage-900"
                    }`}
                  >
                    Contact

                    <ChevronDown
                      size={15}
                      className={`transition-transform duration-200 ${
                        contactDropdownOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  {contactDropdownOpen && (
                    <div className="absolute space-y-2 top-12 right-0 bg-white w-64 p-1 rounded-md border border-ivory-300/50 shadow">
                      {CONTACT_LINKS.map((item) => {
                        const childActive = isPathActive(pathname, item.to);

                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            aria-current={childActive ? "page" : undefined}
                            className={`block rounded-md px-2.5 py-2.5 text-[0.95rem] font-medium transition-colors ${
                              childActive
                                ? "bg-ivory-200 text-heritage-900 font-semibold"
                                : "text-ink-muted hover:bg-ivory-200 hover:text-heritage-900"
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </nav>

              {/* Join / Portal button */}
              <Link
                to={isMember ? "/dashboard/member" : "/register"}
                className="hidden lg:inline-block shrink-0 sm:inline-flex"
              >
                <Button variant="primary">
                  {isMember ? "Back to Portal" : "Join MOGSOSA"}
                </Button>
              </Link>

              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setOpenSide(true)}
                className="lg:hidden border p-2 rounded-lg border-ink/10 bg-white"
              >
                <LuMenu size={23} className="inline" />
              </button>
            </div>
          </Container>
        </div>
      </div>

      {openSide && (
        <MobileNav
          onSignIn="/login"
          onJoin="/register"
          isAuthenticated={isMember}
          onSignOut={handleLogout}
          onClose={setOpenSide}
        />
      )}
    </header>
  );
}

export default SiteHeader;
