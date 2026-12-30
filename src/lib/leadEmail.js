import emailjs from '@emailjs/browser'

// Set in .env. Every form on the site uses these. Restart or rebuild after changing them.
const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

export const TO_EMAIL = 'Emfinitystudio@gmail.com'

/** Sends one email through EmailJS. Rejects with { status, text } on failure. */
export function sendEmail(params) {
  return emailjs.send(SERVICE_ID, TEMPLATE_ID, { to_email: TO_EMAIL, ...params }, { publicKey: PUBLIC_KEY })
}

/** Short code for error messages, so a failed form can be diagnosed from a screenshot. */
export const errorCode = err => (err?.status ? ` (Error ${err.status})` : ' (No connection)')

/** Emails a form to the team, with the same template as course applications. */
export function sendLead({ subject, name, email = '', phone = '', message = '', course = {} }) {
  return sendEmail({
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
  })
}
