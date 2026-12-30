const DEFAULT_TITLE = document.title
const DEFAULT_ICON  = '/favicon.svg'

function tabTitle({ tab_title, site_name, site_tagline }) {
  if (tab_title?.trim()) return tab_title.trim()
  const name = site_name?.trim()
  if (!name) return DEFAULT_TITLE
  // The navbar adds "Studio" under the site name, so the tab does the same.
  const fullName = /studio/i.test(name) ? name : `${name} Studio`
  return site_tagline?.trim() ? `${fullName} - ${site_tagline.trim()}` : fullName
}

/** Puts the title and logo from the admin settings on the browser tab. */
export function updateBrowserTab(settings) {
  document.title = tabTitle(settings)

  const href = settings.logo_url || DEFAULT_ICON
  const current = document.querySelector('link[rel="icon"]')
  if (current?.getAttribute('href') === href) return
  // A new element, because some browsers ignore a changed href on the old one.
  const link = document.createElement('link')
  link.rel = 'icon'
  link.href = href
  current?.remove()
  document.head.appendChild(link)
}
