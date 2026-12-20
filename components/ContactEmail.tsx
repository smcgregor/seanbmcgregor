import siteMetadata from '@/data/siteMetadata'

/**
 * Renders the site's contact address as a mailto link.
 * The address lives in data/siteMetadata.js so it only needs changing in one place.
 */
const ContactEmail = () => {
  const email = siteMetadata.email

  return (
    <p className="text-xl font-semibold">
      <a href={`mailto:${email}`}>{email}</a>
    </p>
  )
}

export default ContactEmail
