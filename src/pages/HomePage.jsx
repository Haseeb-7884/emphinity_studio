import { useSiteData } from '../contexts/SiteDataContext.jsx'
import HeroSection         from '../components/HeroSection.jsx'
import TrustBadges         from '../components/TrustBadges.jsx'
import LiveExperience      from '../components/LiveExperience.jsx'
import CoursesSection      from '../components/CoursesSection.jsx'
import ShopSection         from '../components/ShopSection.jsx'
import BlogSection         from '../components/BlogSection.jsx'
import TestimonialsSection from '../components/TestimonialsSection.jsx'
import AsSeenOn            from '../components/AsSeenOn.jsx'
import FaqSection          from '../components/FaqSection.jsx'
import CtaBanner           from '../components/CtaBanner.jsx'

export default function HomePage() {
  const { sectionVisibility } = useSiteData()

  // Default to true if key not in DB yet
  const show = key => sectionVisibility[key] !== false

  return (
    <>
      <HeroSection />
      <TrustBadges />
      {show('live_experience')      && <LiveExperience />}
      {show('courses_section')      && <CoursesSection />}
      {show('shop_section')         && <ShopSection />}
      {show('blog_section')         && <BlogSection />}
      {show('student_achievements') && <TestimonialsSection />}
      {show('as_seen_on')           && <AsSeenOn />}
      {show('faq_section')          && <FaqSection />}
      <CtaBanner />
    </>
  )
}