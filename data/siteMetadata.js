/** @type {import("pliny/config").PlinyConfig } */
const siteMetadata = {
  title: 'SeanBMcGregor.com',
  author: 'Sean McGregor',
  headerTitle: 'Sean B. McGregor',
  description: 'A blog from Sean McGregor',
  language: 'en-us',
  theme: 'dark', // system, dark or light
  siteUrl: 'https://seanbmcgregor.com',
  siteRepo: 'https://github.com/smcgregor/seanbmcgregor',
  siteLogo: '/static/images/logo.png',
  socialBanner: '/static/images/social-card.png',
  email: 'contact2027@seanbmcgregor.com',
  github: 'https://github.com/smcgregor',
  twitter: 'https://twitter.com/SeanMcGregor',
  linkedin: 'https://www.linkedin.com/in/seanbmcgregor',
  scholar: 'https://scholar.google.com/citations?user=kpHcM8YAAAAJ',
  locale: 'en-US',
  analytics: {
    googleAnalytics: {
      googleAnalyticsId: 'G-6G6DR5173Y',
    },
  },
  // No newsletter provider is set, so the sign-up form is not shown.
  newsletter: {},
  search: {
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: 'search.json', // path to load documents to search
    },
  },
}

module.exports = siteMetadata
