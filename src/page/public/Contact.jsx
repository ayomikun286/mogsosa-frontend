import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import ContactSection from "../../sections/public/ContactSection.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

const Contact = () => {
  return (
    <div className=''>
      <PageTitle title={"Contact | MOGSOSA"} />

    <SiteHeader />
      <HeroReuse pageTitle="Contact" eyeBrow="GET IN TOUCH" description="How to reach the association, and an enquiry form."  breadcrumbLabel="Contact"/>

        <ContactSection />


    <SiteFooter />
    </div>
  )
}

export default Contact