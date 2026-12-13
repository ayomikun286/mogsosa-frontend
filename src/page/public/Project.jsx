import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx"
import HeroReuse from "../../components/public/layout/heroReuse.jsx"
import ReportedProjectsSection from "../../sections/public/ReportedProjectsSection.jsx";
import ExampleProjectPagesSection from '../../sections/public/ExampleProjectPagesSection.jsx';
const Projects = () => {
  return (
    <div className=''>
    <SiteHeader />
      <HeroReuse pageTitle="School Projects" eyeBrow="SUPPORTING THE SCHOOL" description="Approved school-development projects and their progress."  breadcrumbLabel="Our Project"/>

        <ReportedProjectsSection />
        <ExampleProjectPagesSection />
        

    <SiteFooter />
    </div>
  )
}

export default Projects