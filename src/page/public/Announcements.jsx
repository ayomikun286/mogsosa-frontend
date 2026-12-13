import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import AnnouncementsSection from "../../sections/public/AnnouncementsSection.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
const Announcements = () => {
  return (
    <div className=''>
    <SiteHeader />
      <HeroReuse pageTitle="Official Announcements" eyeBrow="OFFICIAL NOTICES" description="Formal notices from the association, with dates and priorities."  breadcrumbLabel="Announcements"/>

       <AnnouncementsSection />

    <SiteFooter />
    </div>
  )
}

export default Announcements