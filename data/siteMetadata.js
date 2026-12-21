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
  //x: 'https://twitter.com/seanmcgregor',
  twitter: 'https://twitter.com/SeanMcGregor',
  //facebook: 'https://facebook.com',
  //youtube: 'https://youtube.com',
  linkedin: 'https://www.linkedin.com/in/seanbmcgregor',
  scholar: 'https://scholar.google.com/citations?user=kpHcM8YAAAAJ',
  //threads: 'https://www.threads.net',
  //instagram: 'https://www.instagram.com',
  locale: 'en-US',
  analytics: {
    // If you want to use an analytics provider you have to add it to the
    // content security policy in the `next.config.js` file.
    // supports Plausible, Simple Analytics, Umami, Posthog or Google Analytics.
    //umamiAnalytics: {
    // We use an env variable for this site to avoid other users cloning our analytics ID
    //umamiWebsiteId: process.env.NEXT_UMAMI_ID, // e.g. 123e4567-e89b-12d3-a456-426614174000
    // You may also need to overwrite the script if you're storing data in the US - ex:
    // src: 'https://us.umami.is/script.js'
    // Remember to add 'us.umami.is' in `next.config.js` as a permitted domain for the CSP
    //},
    // plausibleAnalytics: {
    //   plausibleDataDomain: '', // e.g. tailwind-nextjs-starter-blog.vercel.app
    // },
    // simpleAnalytics: {},
    // posthogAnalytics: {
    //   posthogProjectApiKey: '', // e.g. 123e4567-e89b-12d3-a456-426614174000
    // },
    googleAnalytics: {
      googleAnalyticsId: 'G-6G6DR5173Y', // e.g. G-XXXXXXX
    },
  },
  newsletter: {
    // supports mailchimp, buttondown, convertkit, klaviyo, revue, emailoctopus
    // Please add your .env file and modify it according to your selection
    //provider: 'buttondown',
  },
  search: {
    provider: 'kbar', // kbar or algolia
    kbarConfig: {
      searchDocumentsPath: 'search.json', // path to load documents to search
    },
    // provider: 'algolia',
    // algoliaConfig: {
    //   // The application ID provided by Algolia
    //   appId: 'R2IYF7ETH7',
    //   // Public API key: it is safe to commit it
    //   apiKey: '599cec31baffa4868cae4e79f180729b',
    //   indexName: 'docsearch',
    // },
  },
}

module.exports = siteMetadata
