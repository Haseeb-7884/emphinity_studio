import emailjs from '@emailjs/browser'

const SERVICE_ID  = 'service_98381pm'
const TEMPLATE_ID = 'template_ul2sy2y'
const PUBLIC_KEY  = 'vQELIjZe3HZd8SSLX'

export const TO_EMAIL = 'Emfinitystudio@gmail.com'

/** Emails a form to the team, with the same template as course applications. */
export function sendLead({ subject, name, email = '', phone = '', message = '', course = {} }) {
  return emailjs.send(SERVICE_ID, TEMPLATE_ID, {
    to_email:        TO_EMAIL,
    course_name:     subject,
    course_category: course.category || 'N/A',
    course_price:    course.price ? `PKR ${Number(course.price).toLocaleString()}` : 'N/A',
    course_duration: course.duration || 'N/A',
    course_level:    course.level || 'N/A',
    student_name:    name,
    student_email:   email,
    student_phone:   phone || 'Not provided',
    student_city:    'Not provided',
    student_message: message || 'No message provided',
  }, PUBLIC_KEY)
}
