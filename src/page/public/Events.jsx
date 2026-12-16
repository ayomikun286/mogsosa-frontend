import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import EventsSection from "../../sections/public/EventsSection.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

const Events = () => {
  return (
    <div className=''>
      <PageTitle title={"Events | MOGSOSA"} />

    <SiteHeader />
      <HeroReuse pageTitle="Events" eyeBrow="GET TOGETHER" description="Reunions, general meetings and online gatherings."  breadcrumbLabel="MOGSOSA Events"/>

        
        <EventsSection />
        


    <SiteFooter />
    </div>
  )
}

export default Events