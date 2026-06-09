import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/worker/', '/user/', '/login', '/admin-login', '/worker-login'],
    },
    sitemap: 'https://aquaxa.in/sitemap.xml',
  }
}
