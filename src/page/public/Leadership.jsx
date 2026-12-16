import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx"
import HeroReuse from "../../components/public/layout/heroReuse.jsx"
import NationalPresidentsSection from "../../sections/public/NationalPresidentsSection.jsx";
import ExecutiveOfficersSection from "../../sections/public/ExecutiveOfficersSection.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

const Leadership = () => {
  return (
    <div className=''>
      
       <PageTitle title={"Leadership | MOGSOSA"} />

    <SiteHeader />
      <HeroReuse pageTitle="Leadership" eyeBrow="About MOGSOSA" description="The association's national officers and how to reach them."  breadcrumbLabel="Our Leadership"/>


       <NationalPresidentsSection />

    
    <ExecutiveOfficersSection />


    <SiteFooter />
    </div>
  )
}

export default Leadership