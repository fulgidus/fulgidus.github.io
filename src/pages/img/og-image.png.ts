import type { APIRoute } from 'astro'
import { renderDefaultOgPng } from '@/utils/og'

// The site-wide share card (siteConfig.siteImage), drawn by the same
// generator as the post cards so the two always match.
export const GET: APIRoute = async () => {
    const png = await renderDefaultOgPng()
    return new Response(png, {
        headers: { 'Content-Type': 'image/png' },
    })
}
