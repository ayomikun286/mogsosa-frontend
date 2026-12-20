import { useState } from "react";
import Container from "../../components/public/layout/Container.jsx"
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import HeroSlider from "../../components/public/layout/HeroSlider.jsx";
import RegistrationSteps from "../../components/public/layout/RegistrationSteps.jsx"
import { Users, Bell, UserPlus, BadgeCheck, HeartHandshake, ArrowRight } from "lucide-react";
import RequirementsNotice from "../../sections/public/RequirementsNotice.jsx"
import HeritageSection from "../../sections/public/HeritageSection.jsx";
import JoinCtaSection from "../../components/public/layout/JoinCtaSection.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import AnnouncementsAndActivities from "../../sections/public/AnnouncementsAndActivities.jsx";
import GraduatingSetsBanner from "../../sections/public/GraduatingSetsBanner.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { Link } from "react-router-dom";
const Home = () => {

  
 

  return (
    <>

     <PageTitle title={"MOGSOSA | Moslem Grammar School Old Student' Association"} />

      <SiteHeader />
      <HeroSlider />

      {/* About mogsosa */}

      <section className="py-20 lg:px-12 border-b border-gray-400/50  bg-heritage-50 ">
        <Container size="wide">
          <div className="flex justify-between flex-col lg:flex-row gap-10">
            <div className="flex flex-col gap-2 ">
              <p className="text-sm font-semibold text-heritage-700 ">ABOUT THE ASSOCIATION</p>

              <h1 className="text-heritage-900 font-medium text-xl lg:text-4xl">Old students, one community</h1>
              <p className=" text-ink-muted text-md">MOGSOSA brings together former students of Moslem Grammar School from every graduating set since 1969, wherever they now live.</p>
              <p className=" text-ink-muted text-md">Give every old student a reason to stay connected, help members benefit from one another, and turn that connection into lasting development for Moslem Grammar School.</p>
              <div className="flex items-center gap-2 text-heritage-800">
                <a href="/about" className="cursor-pointer hover:underline font-medium">
                  More about MOGSOSA
                </a>
                <ArrowRight size={20} />
              </div>
            </div>


            <div className=" flex  justify-center flex-col gap-2">
              <div className="border border-gray-300 p-3 rounded-xl bg-white w-full">
                <h1 className="text-heritage-900 font-semibold text-lg">Connect</h1>
                <p className=" text-ink-muted text-md">Bring former students together across graduating sets, locations and generations.</p>
              </div>

              <div className="flex items-center gap-3 flex-col lg:flex-row">
                <div className="border border-gray-300 p-3 rounded-xl bg-white">
                  <h1 className="text-heritage-900 font-semibold text-lg">Empower</h1>
                  <p className=" text-ink-muted text-md">Help members find opportunities, guidance and support through one another.</p>
                </div>
                <div className="border border-gray-300 p-3 rounded-xl bg-white">
                  <h1 className="text-heritage-900 font-semibold text-lg">Organise</h1>
                  <p className=" text-ink-muted text-md">Keep membership, communication and events well run and easy to take part in.</p>
                </div>

              </div>

              <div className="flex items-center gap-3 flex-col lg:flex-row">
                <div className="border border-gray-300 p-3 rounded-xl bg-white">
                  <h1 className="text-heritage-900 font-semibold text-lg">Empower</h1>
                  <p className=" text-ink-muted text-md">Help members find opportunities, guidance and support through one another.</p>
                </div>
                <div className="border border-gray-300 p-3 rounded-xl bg-white">
                  <h1 className="text-heritage-900 font-semibold text-lg">Organise</h1>
                  <p className=" text-ink-muted text-md">Keep membership, communication and events well run and easy to take part in.</p>
                </div>
              </div>

              <p className=" text-ink-muted text-sm mt-3">Purposes as proposed for MOGSOSA. Wording awaiting approval by the association.</p>

            </div>






          </div>

        </Container>
      </section>

      <section className="py-20 lg:px-12">
        <Container size="wide" className="space-y-8">
          <div className="flex flex-col gap-2 ">

            <p className="text-sm font-semibold text-heritage-700 ">WHY JOIN</p>
            <h1 className="text-heritage-900 font-medium text-xl lg:text-4xl">Why membership matters</h1>
            <p className=" text-ink-muted text-md">Membership is a reason to belong all year round, not only at reunions.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="group h-full border border-gray-300 p-5 rounded-xl bg-heritage-50 space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md">
              <span className="inline-block bg-heritage-200/10 p-3 rounded-xl transition-colors duration-300 group-hover:bg-heritage-700">
                <Users
                  size={30}
                  className="text-heritage-700 transition-colors duration-300 group-hover:text-white"
                />
              </span>
              <h1 className="text-heritage-900 font-semibold text-lg">Reconnect with your set</h1>
              <p className="text-ink-muted text-md">
                Find classmates you have not seen in years, through a directory that only verified old students can open.
              </p>
            </div>

            <div className="group h-full border border-gray-300 p-5 rounded-xl bg-heritage-50 space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md">
              <span className="inline-block bg-heritage-200/10 p-3 rounded-xl transition-colors duration-300 group-hover:bg-heritage-700">
                <Bell
                  size={30}
                  className="text-heritage-700 transition-colors duration-300 group-hover:text-white"
                />
              </span>
              <h1 className="text-heritage-900 font-semibold text-lg">Hear it first, officially</h1>
              <p className="text-ink-muted text-md">
                Notices, meetings and reunions in one trusted place, alongside the WhatsApp groups you already use.
              </p>
            </div>

            <div className="group h-full border border-gray-300 p-5 rounded-xl bg-heritage-50 space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md">
              <span className="inline-block bg-heritage-200/10 p-3 rounded-xl transition-colors duration-300 group-hover:bg-heritage-700">
                <BadgeCheck
                  size={30}
                  className="text-heritage-700 transition-colors duration-300 group-hover:text-white"
                />
              </span>
              <h1 className="text-heritage-900 font-semibold text-lg">Be recognised as a member</h1>
              <p className="text-ink-muted text-md">
                Verified by your own graduating set, with a MOGSOSA membership number of your own.
              </p>
            </div>

            <div className="group h-full border border-gray-300 p-5 rounded-xl bg-heritage-50 space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md">
              <span className="inline-block bg-heritage-200/10 p-3 rounded-xl transition-colors duration-300 group-hover:bg-heritage-700">
                <HeartHandshake
                  size={30}
                  className="text-heritage-700 transition-colors duration-300 group-hover:text-white"
                />
              </span>
              <h1 className="text-heritage-900 font-semibold text-lg">Support one another</h1>
              <p className="text-ink-muted text-md">
                Be part of an organised community that can help members and the school that shaped us
              </p>
            </div>
          </div>


        </Container>

      </section>


      <section className="relative bg-[radial-gradient(120%_95%_at_30%_18%,var(--color-heritage-800)_0%,var(--color-heritage-900)_46%,var(--color-heritage-950)_100%)] px-4 py-12 sm:px-6 sm:py-16 lg:px-15">
        <div className="mx-auto w-full max-w-5xl border border-white/20 shadow-md overflow-hidden bg-[radial-gradient(120%_95%_at_30%_18%,var(--color-heritage-800)_0%,var(--color-heritage-900)_46%,var(--color-heritage-950)_100%)] rounded-2xl grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Aerial Photo + School Story + Register CTA */}
          <div className="lg:col-span-5   flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/15 bg-heritage-950 relative">
            <div>
              {/* Dedicated Aerial Photo Box */}
              <div className="relative w-full h-60 sm:h-72 overflow-hidden">
                <div
                  className="h-full w-full bg-cover bg-center bg-no-repeat"
                  style={{ backgroundImage: "url('/images/aerial-courtyard.webp')" }}
                />

                {/* Top gradient scrim for crisp header legibility */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-heritage-950/75 via-heritage-950/35 to-transparent" />

                {/* Top-Left Crest + School Name + Location/Year */}
                <div className="absolute top-4 left-4 right-4 z-10 flex items-center gap-3">
                  <div className="shrink-0 rounded-full bg-white p-1 ring-2 ring-gold-400 shadow-md">
                    <img
                      src="/images/mogsosa-crest.png"
                      alt="Moslem Grammar School Crest"
                      className="h-11 w-11 sm:h-12 sm:w-12 rounded-full object-contain"
                    />
                  </div>

                  <div className="min-w-0 leading-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                    <h3 className="font-heading text-base sm:text-xl font-bold text-white tracking-tight truncate">
                      Moslem Grammar School
                    </h3>
                    <p className="mt-0.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-crest-yellow">
                      ODINJO, IBADAN &middot; SINCE 1969
                    </p>
                  </div>
                </div>
              </div>

              {/* Left Copy Block (Never clipped on mobile) */}
              <div className="p-6 sm:p-8 text-white  ">
                <div className="space-y-2.5">
                  <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-crest-yellow">
                    WHERE IT ALL BEGAN
                  </p>
                  <h2 className="font-semibold text-xl sm:text-2xl leading-snug">
                    The school that started your story.
                  </h2>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                    Reconnect with your set and help write the next chapter for
                    today&apos;s students.
                  </p>
                </div>



                 <Link
                    to="/register"
                    className="inline-flex lg:hidden md:hidden mt-5 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-heritage-700 transition-colors hover:bg-ivory-100"
                  >
                    <UserPlus size={16} strokeWidth={2} />
                    <span>Register</span>
                  </Link>

                


              </div>
              

            </div>
            {/* Register Button */}
            <div className=" hidden lg:inline-block lg:absolute mt-4  bottom-4 lg:left-4">
              <Link
                to="/register"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-heritage-700 transition-colors hover:bg-ivory-100"
              >
                <UserPlus size={16} strokeWidth={2} />
                <span>Register</span>
              </Link>
            </div>

          </div>

          {/* Right Column: Steps Header + RegistrationSteps Switcher */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 text-white space-y-6 flex flex-col ">
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gold-400">
                HOW MEMBERSHIP WORKS
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold leading-tight">
                Three steps to join MOGSOSA
              </h2>
              <p className="text-sm sm:text-lg text-white/85 leading-relaxed">
                Confirmed by the people who were there: your own graduating set.
              </p>
            </div>

            <RegistrationSteps />

            <Link
              to="/register"
              className="group mt-5 flex w-full sm:w-auto items-center justify-between gap-4 rounded-full bg-white py-2 pl-6 pr-2.5 text-sm sm:text-base font-semibold text-heritage-900 shadow-sm transition-all duration-200 hover:bg-ivory-100"
            >
              <span>Start your registration</span>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-heritage-600 text-white transition-transform duration-200 group-hover:translate-x-1">
                <ArrowRight size={20} />
              </span>
            </Link>

            <div className="space-y-2">

              <div className="flex items-center gap-2">
                <span className="inline-block w-1 h-1 bg-gold-500 rounded-full"></span>
                <p className="text-sm">Open to former students of Moslem Grammar School, Odinjo, Ibadan.</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-block w-1 h-1 bg-gold-500 rounded-full"></span>
                <p className="text-sm">Dues, if any, are decided by the association. Online payments are not available yet.</p>
              </div>

            </div>

            <RequirementsNotice />


          </div>
        </div>
      </section>


      <GraduatingSetsBanner />


      <AnnouncementsAndActivities />


      <HeritageSection />

      <JoinCtaSection />
      <SiteFooter />

     
    </>
  )
}

export default Home