import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx"
import HeroReuse from "../../components/public/layout/heroReuse.jsx"
import NewsSection from "../../sections/public/NewsSection.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

const News = () => {
  return (
    <div className=''>
      <PageTitle title={"News and Stories | MOGSOSA"} />

    <SiteHeader />
      <HeroReuse pageTitle="New and Stories" eyeBrow="STAY INFORMED" description="News, stories and updates from the association."  breadcrumbLabel="School News"/>

    <NewsSection />



    <SiteFooter />
    </div>
  )
}

export default News