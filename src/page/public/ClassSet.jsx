import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import GraduatingSetsSection from "../../sections/public/GraduatingSetsSection.jsx";
const ClassSet = () => {
  return (
    <div className=''>
    <SiteHeader />
      <HeroReuse pageTitle="Graduating sets" eyeBrow="COMMUNITY" description="Find your graduating set and see how it is organised."  breadcrumbLabel="Year Sets"/>

        <GraduatingSetsSection />

        


    <SiteFooter />
    </div>
  )
}

export default ClassSet