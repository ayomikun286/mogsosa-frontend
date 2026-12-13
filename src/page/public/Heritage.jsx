import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import VerifiedRecordsSection from "../../sections/public/VerifiedRecordsSection.jsx";
import ArchiveCollectionsSection from "../../sections/public/ArchiveCollectionsSection.jsx";
import ArchivePreviewSection from "../../sections/public/ArchivePreviewSection.jsx";
import ShareArchiveBannerSection from "../../sections/public/ShareArchiveBannerSection.jsx";
const Heritage = () => {
  return (
    <div className=''>
    <SiteHeader />
      <HeroReuse pageTitle="Heritage" eyeBrow="PRESERVING OUR STORY" description="Photographs, stories and memories from every generation."  breadcrumbLabel="Our Heritage"/>


        <VerifiedRecordsSection />

        <ArchiveCollectionsSection />

        <ArchivePreviewSection />

        <ShareArchiveBannerSection />
     


    <SiteFooter />
    </div>
  )
}

export default Heritage