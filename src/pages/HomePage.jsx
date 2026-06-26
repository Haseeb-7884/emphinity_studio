import { useSiteData } from '../contexts/SiteDataContext.jsx'
import HeroSection        from '../components/HeroSection.jsx'
import TrustBadges        from '../components/TrustBadges.jsx'
import LiveExperience     from '../components/LiveExperience.jsx'
import CoursesSection     from '../components/CoursesSection.jsx'
import ShopSection        from '../components/ShopSection.jsx'
import BlogSection        from '../components/BlogSection.jsx'
import TestimonialsSection from '../components/TestimonialsSection.jsx'
import AsSeenOn           from '../components/AsSeenOn.jsx'
import FaqSection         from '../components/FaqSection.jsx'
import CtaBanner          from '../components/CtaBanner.jsx'

const Placeholder = ({ subtitle, title }) => (
  <section className="py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4 text-center">
      <p className="section-subtitle">{subtitle}</p>
      <h2 className="section-title">{title}</h2>
      <p className="text-gray-400 mt-4">Coming soon — check back later.</p>
    </div>
  </section>
)

export default function HomePage() {
  const { sectionVisibility } = useSiteData()
  return (
    <>
      <HeroSection/>
      <TrustBadges/>
      <LiveExperience/>
      <CoursesSection/>
      {sectionVisibility.physical_incubator && <Placeholder subtitle="Our Network"    title="Physical Incubator Network"/>}
      {sectionVisibility.in_the_media        && <Placeholder subtitle="Press Coverage" title="In The Media"/>}
      <ShopSection/>
      <BlogSection/>
      {sectionVisibility.upcoming_events     && <Placeholder subtitle="Don't Miss Out" title="Upcoming Events"/>}
      {sectionVisibility.news_section        && <Placeholder subtitle="Latest Updates"  title="News &amp; Updates"/>}
      <TestimonialsSection/>
      <AsSeenOn/>
      <FaqSection/>
      <CtaBanner/>
    </>
  )
}
