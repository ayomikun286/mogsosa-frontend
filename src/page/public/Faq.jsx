import React from 'react'
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx"
import HeroReuse from "../../components/public/layout/heroReuse.jsx"
import FaqAccordionSection from "../../sections/public/FaqAccordionSection.jsx";
import StillHaveAQuestionSection from "../../sections/public/StillHaveAQuestionSection.jsx";
const Faq = () => {
  return (
    <div className=''>
    <SiteHeader />
      <HeroReuse pageTitle="Frequently Asked Questions" eyeBrow="HELP" description="Answers about registration, verification, member access and taking part."  breadcrumbLabel="FAQs"/>

      <FaqAccordionSection />

      <StillHaveAQuestionSection />

    <SiteFooter />
    </div>
  )
}

export default Faq