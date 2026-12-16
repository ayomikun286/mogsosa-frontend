import React from 'react'
import Container from "../../components/public/layout/Container.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx"
import PurposeStep from "../../components/public/layout/PurposeStep.jsx"
import { ArrowRight, Archive } from "lucide-react";
import GovernanceSection from "../../sections/public/GovernanceSection.jsx"
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx"
import { Link } from "react-router-dom";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { Eye, Target } from "lucide-react"; const About = () => {
  return (
    <>
      <SiteHeader />

       <PageTitle title={"About MOGSOSA | MOGSOSA"} />

      <HeroReuse pageTitle="About MOGSOSA" eyeBrow="About MOGSOSA" description="Who we are, why the association exists and how it is organised." />

      <section className='py-20  bg-heritage-50 '>
        <Container size='wide'>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-1 lg:grid-cols-2  lg:px-15">
            <div className=" h-full border border-gray-300 p-10 rounded-xl bg-white space-y-3 ">
              <span className="inline-block bg-heritage-200/10 p-3 rounded-xl ">
                <Eye
                  size={30}
                  className="text-heritage-700 transition-colors duration-300 group-hover:text-white"
                />
              </span>
              <h1 className="text-heritage-900 font-semibold text-2xl">Our vision</h1>
              <p className="text-ink-muted text-lg">
                Give every old student a reason to stay connected, help members benefit from one another, and turn that connection into lasting development for Moslem Grammar School.
              </p>
            </div>

            <div className="h-full border border-gray-300 p-10 rounded-xl bg-white space-y-3 ">
              <span className="inline-block bg-heritage-200/10 p-3 rounded-xl ">
                <Target
                  size={30}
                  className="text-heritage-700 "
                />
              </span>
              <h1 className="text-heritage-900 font-semibold text-2xl">Who we are</h1>
              <p className="text-ink-muted text-lg">
                The Moslem Grammar School Old Students' Association (MOGSOSA) brings together former students of Moslem Grammar School, Odinjo, Ibadan, across every graduating set since the school opened in 1969.
              </p>
              <p className="text-ink-muted text-lg">
                The association was formally established on 11 November 2018 and held its first Annual General Meeting at the school's Golden Jubilee on 9 November 2019. Since then, graduating sets have helped renovate classrooms and furnish the school.
              </p>

              <small className='italic '>
                Dates as reported in the Nigerian Tribune (November 2019); see <a href='/history' className='text-heritage-900 underline font-medium'>Our History </a> for sources.
              </small>
            </div>




          </div>
        </Container>

      </section>


      <section className="relative bg-[radial-gradient(120%_95%_at_30%_18%,var(--color-heritage-800)_0%,var(--color-heritage-900)_46%,var(--color-heritage-950)_100%)] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">



        <div className="mx-auto w-full max-w-5xl border border-white/20 shadow-md overflow-hidden bg-[radial-gradient(120%_95%_at_30%_18%,var(--color-heritage-800)_0%,var(--color-heritage-900)_46%,var(--color-heritage-950)_100%)] rounded-2xl grid grid-cols-1 lg:grid-cols-12">

          {/* Left Column: Aerial Photo + School Story + Register CTA */}
          <div
            className="relative min-h-100 flex lg:col-span-5 flex-col items-center justify-center border-b border-white/15 bg-[#faf6f0] px-6 py-12 lg:border-b-0 lg:border-r"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, rgba(122, 21, 21, 0.045) 0px, rgba(122, 21, 21, 0.045) 1px, transparent 1px, transparent 14px)",
            }}
          >
            <div className="relative z-10 flex flex-col items-center gap-4">
              <img
                src="/images/mogsosa-crest.png"
                alt="Moslem Grammar School Crest"
                className="w-40 sm:w-48 lg:w-52 object-contain drop-shadow-xs"
              />

              <p className="font-heading text-lg sm:text-xl font-semibold text-heritage-900 tracking-tight">
                Since 1969
              </p>
            </div>



            <div className="absolute mt-4  bottom-4 left-4">
              <div
                className="inline-flex w-full shadow-2xs border sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-heritage-700 transition-colors hover:bg-ivory-100"
              >
                <Archive size={16} strokeWidth={2} />
                <span>Preserve</span>
              </div>
            </div>

          </div>



          {/* Right Column: Steps Header + RegistrationSteps Switcher */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 text-white space-y-6 flex flex-col ">
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gold-400">
                Purpose
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold leading-tight">
                What the association is for
              </h2>
              <p className="text-sm sm:text-lg text-white/85 leading-relaxed">
                Five purposes proposed for MOGSOSA's work, online and offline.
              </p>
            </div>

            <PurposeStep />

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

              <div className="flex items-start gap-2">
                <ul className="list-disc list-inside marker:text-gold-400 space-y-1 text-sm text-white">
                  <li>
                    Wording awaiting approval: these purposes come from the MOGSOSA Connect
                    proposal. The association&apos;s approved mission statement will replace
                    them.
                  </li>
                </ul>
              </div>



            </div>




          </div>
        </div>
      </section>


              <GovernanceSection />


              <SiteFooter />
     
    </>
  )
}

export default About