import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import Container from "./Container.jsx";

const FOOTER_COLUMNS = [
  {
    heading: "ABOUT MOGSOSA",
    links: [
      { label: "The MOGSOSA", to: "/about" },
      { label: "Our History", to: "/history" },
      { label: "Our Leadership", to: "/leadership" },
      { label: "Our Heritage", to: "/heritage" },
    ],
  },
  {
    heading: "COMMUNITY",
    links: [
      { label: "Year Sets", to: "/class-sets" },
      { label: "Our Projects", to: "/projects" },
    ],
  },
  {
    heading: "HELP",
    links: [
      { label: "FAQs", to: "/faqs" },
      { label: "Contact", to: "/contact" },
      { label: "Privacy", to: "/privacy" },
      { label: "Terms", to: "/terms" },
    ],
  },
  {
    heading: "NEWS & EVENTS",
    links: [
      { label: "School News", to: "/news" },
      { label: "MOGSOSA Events", to: "/events" },
      { label: "Announcements", to: "/announcements" },
    ],
  },
];

function SiteFooter() {
  

  return (
    <footer className="relative border-t-2 border-gold-400 bg-heritage-950 text-white">
      <Container size="wide" className="pt-12 pb-8 sm:pt-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Left Identity Block */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="shrink-0 rounded-full bg-white p-1 ring-2 ring-gold-400 shadow-sm">
                <img
                  src="/images/mogsosa-crest.png"
                  alt="Moslem Grammar School Crest"
                  className="h-12 w-12 rounded-full object-contain"
                />
              </div>

              <div className="leading-snug">
                <p className="font-heading text-base sm:text-lg font-semibold text-white">
                  Moslem Grammar School Old Students&apos; Association
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-white/75">
                  Moslem Grammar School, Odinjo, Ibadan. Established 1969.
                </p>
                <p className="mt-2 font-heading italic text-sm text-gold-400">
                  Nipa Ife Olorun
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-sm font-medium text-white/90">
              <Link
                to="/register"
                className="transition-colors hover:text-gold-300"
              >
                Join MOGSOSA
              </Link>
              <Link
                to="/login"
                className="transition-colors hover:text-gold-300"
              >
                Member sign in
              </Link>
            </div>
              </div>
              
            </div>

            
          </div>

          {/* 4 Navigation Columns */}
          <div className="sm:col-span-2 lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-400">
                  {col.heading}
                </p>
                <ul className="space-y-2.5 text-sm text-white/90">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="transition-colors hover:text-gold-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal & Preview Note Row */}
        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-4 text-xs text-white/60">
          <p>
            &copy; Moslem Grammar School Old Students&apos; Association.
         | <a href="https://davecr8sadebisi.co.uk/">Powered by: DXsExpressionsUK</a>
          </p>
         
        </div>
      </Container>

      
    </footer>
  );
}

export default SiteFooter;