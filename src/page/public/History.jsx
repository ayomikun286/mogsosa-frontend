import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx"
import HeroReuse from "../../components/public/layout/heroReuse.jsx"
import HistoryTimelineSection from "../../sections/public/HistoryTimelineSection.jsx"
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import PeopleInOurStorySection from "../../sections/public/PeopleInOurStorySection.jsx"
const History = () => {
  return (
    <>
    
           <PageTitle title={"Our  School's Story | MOGSOSA"} />
    
    <SiteHeader />
      <HeroReuse pageTitle="Our School's Story" eyeBrow="About MOGSOSA" description="Moslem Grammar School, Odinjo, Ibadan, from its establishment in 1969."  breadcrumbLabel="Our History"/>


        <HistoryTimelineSection />


        <PeopleInOurStorySection />

    


    <SiteFooter />
    </>
  )
}

export default History