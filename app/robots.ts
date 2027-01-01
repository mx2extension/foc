import type {MetadataRoute} from 'next'
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:['/','/api/provider-card/'],disallow:['/dashboard/','/admin-login','/api/','/books/cart','/courses/cart','/saved','/purchases','/report/']},sitemap:'https://findoncampus.com/sitemap.xml'}}
