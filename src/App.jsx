import { Routes, Route } from 'react-router-dom'
import { SiteDataProvider } from './contexts/SiteDataContext.jsx'
import Navbar    from './components/Navbar.jsx'
import Footer    from './components/Footer.jsx'
import HomePage  from './pages/HomePage.jsx'
import CoursesPage   from './pages/CoursesPage.jsx'
import ContactPage   from './pages/ContactPage.jsx'
import AboutPage     from './pages/AboutPage.jsx'
import BlogPage      from './pages/BlogPage.jsx'
import AdminLogin        from './pages/admin/AdminLogin.jsx'
import AdminLayout       from './pages/admin/AdminLayout.jsx'
import AdminDashboard    from './pages/admin/AdminDashboard.jsx'
import AdminCourses      from './pages/admin/AdminCourses.jsx'
import AdminTestimonials from './pages/admin/AdminTestimonials.jsx'
import AdminArticles     from './pages/admin/AdminArticles.jsx'
import AdminFaqs         from './pages/admin/AdminFaqs.jsx'
import AdminSections     from './pages/admin/AdminSections.jsx'
import AdminSettings     from './pages/admin/AdminSettings.jsx'
import AdminCategories   from './pages/admin/AdminCategories.jsx'
import AttendancePage      from './attendance/AttendancePage.jsx'
import AttendanceAdminPage from './attendance/AttendanceAdminPage.jsx'

function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <SiteDataProvider>
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index                 element={<AdminDashboard />} />
          <Route path="courses"        element={<AdminCourses />} />
          <Route path="testimonials"   element={<AdminTestimonials />} />
          <Route path="articles"       element={<AdminArticles />} />
          <Route path="faqs"           element={<AdminFaqs />} />
          <Route path="sections"       element={<AdminSections />} />
          <Route path="settings"       element={<AdminSettings />} />
          <Route path="categories"     element={<AdminCategories />} />
          <Route path="attendance"     element={<AttendanceAdminPage />} />
        </Route>
        <Route path="/"        element={<PublicLayout><HomePage /></PublicLayout>} />
        <Route path="/courses" element={<PublicLayout><CoursesPage /></PublicLayout>} />
        <Route path="/about"   element={<PublicLayout><AboutPage /></PublicLayout>} />
        <Route path="/blog"    element={<PublicLayout><BlogPage /></PublicLayout>} />
        <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
        <Route path="/attendence" element={<AttendancePage />} />
        <Route path="/attendance" element={<AttendancePage />} />
      </Routes>
    </SiteDataProvider>
  )
}