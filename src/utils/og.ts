import siteConfig from '@/site-config'
import satori from 'satori'
import sharp from 'sharp'
import { html } from 'satori-html'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { translateFrom, getLangFromSlug } from '@/i18n/utils'
import type { Languages } from '@/i18n/ui'

// ─── Font loading ────────────────────────────────────────────────────────────

const FONT_WEIGHTS = [
    { weight: 400, name: 'Regular', file: 'Inter-Regular.ttf' },
    { weight: 700, name: 'Bold', file: 'Inter-Bold.ttf' },
    { weight: 800, name: 'ExtraBold', file: 'Inter-ExtraBold.ttf' },
] as const

type FontEntry = { data: ArrayBuffer; weight: 400 | 700 | 800 }

let cachedFonts: FontEntry[] | null = null

const LOG = '[OG]'

async function fetchRemoteFonts(): Promise<FontEntry[] | null> {
    try {
        const response = await fetch(
            'https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&display=swap'
        )

        if (!response.ok) {
            console.warn(`${LOG} Google Fonts CSS request failed with status ${response.status}`)
            return null
        }

        const css = await response.text()

        if (!css.includes("format('truetype')")) {
            console.warn(
                `${LOG} Google Fonts returned unexpected format (expected truetype/TTF). ` +
                `CSS preview: ${css.slice(0, 300)}`
            )
            return null
        }

        const fontEntries: FontEntry[] = []
        const fontBlockRegex = /font-weight:\s*(\d+);[^}]*?src:\s*url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.ttf)\)/g
        let match: RegExpExecArray | null

        while ((match = fontBlockRegex.exec(css)) !== null) {
            const weight = parseInt(match[1], 10) as 400 | 700 | 800
            const url = match[2]

            if (![400, 700, 800].includes(weight)) continue

            const fontResponse = await fetch(url)
            if (!fontResponse.ok) {
                console.warn(`${LOG} Failed to fetch font weight ${weight} from ${url}`)
                continue
            }

            const data = await fontResponse.arrayBuffer()

            const header = new Uint8Array(data.slice(0, 4))
            const isTTF = (header[0] === 0x00 && header[1] === 0x01 && header[2] === 0x00 && header[3] === 0x00)
                || (header[0] === 0x74 && header[1] === 0x72 && header[2] === 0x75 && header[3] === 0x65)

            if (!isTTF) {
                console.warn(
                    `${LOG} Font weight ${weight} is not valid TTF ` +
                    `(header: ${Array.from(header).map(b => b.toString(16).padStart(2, '0')).join(' ')})`
                )
                continue
            }

            fontEntries.push({ data, weight })
        }

        if (fontEntries.length === 0) {
            console.warn(`${LOG} No valid TTF fonts extracted from Google Fonts CSS`)
            return null
        }

        if (fontEntries.length < 3) {
            console.warn(
                `${LOG} Only ${fontEntries.length}/3 font weights loaded from remote. ` +
                `Missing: ${[400, 700, 800].filter(w => !fontEntries.some(f => f.weight === w)).join(', ')}`
            )
        }

        console.log(`${LOG} Loaded ${fontEntries.length} font weights from Google Fonts`)
        return fontEntries
    } catch (error) {
        console.warn(`${LOG} Failed to fetch fonts from Google Fonts: ${error}`)
        return null
    }
}

async function loadLocalFallbackFonts(): Promise<FontEntry[]> {
    const fontsDir = join(process.cwd(), 'src', 'assets', 'fonts')
    const fontEntries: FontEntry[] = []

    for (const { weight, file } of FONT_WEIGHTS) {
        try {
            const buffer = await readFile(join(fontsDir, file))
            fontEntries.push({ data: buffer.buffer as ArrayBuffer, weight })
        } catch (error) {
            console.error(`${LOG} CRITICAL: Failed to load local fallback font ${file}: ${error}`)
        }
    }

    if (fontEntries.length === 0) {
        throw new Error(
            `${LOG} CRITICAL: No fonts could be loaded. Ensure Inter TTF files exist in src/assets/fonts/`
        )
    }

    console.warn(
        `${LOG} Using local fallback fonts (${fontEntries.length} weights). ` +
        `Investigate why remote font fetch failed.`
    )
    return fontEntries
}

async function getFonts(): Promise<FontEntry[]> {
    if (cachedFonts) return cachedFonts

    const remoteFonts = await fetchRemoteFonts()
    if (remoteFonts && remoteFonts.length > 0) {
        cachedFonts = remoteFonts
        return cachedFonts
    }

    console.warn(`${LOG} Remote font fetch failed, falling back to local bundled fonts`)
    cachedFonts = await loadLocalFallbackFonts()
    return cachedFonts
}

// ─── OG image generation & caching ──────────────────────────────────────────

export type OGImageData = {
    png: Buffer
    hash: string  // short hex hash of the PNG content
}

export type OgPostData = {
    title: string
    description?: string
    pubDate?: string | Date
    /** The post's cover image, as the content collection gives it (an Astro image asset). */
    image?: unknown
    /** True when the post presents a slide deck: its cover is then the first slide. */
    slides?: boolean
}

// Build-time cache: slug -> generated OG image data
const ogCache = new Map<string, OGImageData>()

const WIDTH = 1200
const HEIGHT = 630
const PAD = 56

const C = {
    bgFrom: '#16161e',
    bgMid: '#24283b',
    accent: '#7aa2f7',
    title: '#ffffff',
    text: '#c0caf5',
    muted: '#9aa5ce',
    faint: '#565f89',
}

const BACKGROUND = `linear-gradient(135deg, ${C.bgFrom} 0%, ${C.bgMid} 55%, ${C.bgFrom} 100%)`

// satori-html does not decode entities, so text cannot be escaped the usual
// way: an angle bracket would open a tag, so it becomes a guillemet instead.
function escapeHtml(text: string): string {
    return text.replace(/</g, '\u2039').replace(/>/g, '\u203A')
}

/** Cuts text at a word boundary and adds an ellipsis when it is longer than max. */
function truncateWords(text: string, max: number): string {
    if (text.length <= max) return text
    const cut = text.slice(0, max)
    const lastSpace = cut.lastIndexOf(' ')
    return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—]+$/, '')}…`
}

let cachedLogo: string | null = null

/** The site logo (the mouse on a poker chip), recoloured for a dark background. */
async function getLogoDataUri(): Promise<string> {
    if (cachedLogo) return cachedLogo
    const svg = await readFile(join(process.cwd(), 'public', 'img', 'logo.svg'), 'utf8')
    const recoloured = svg.replace(/#1f3d7a/gi, C.accent)
    cachedLogo = `data:image/svg+xml;base64,${Buffer.from(recoloured).toString('base64')}`
    return cachedLogo
}

/** Finds the file on disk behind an Astro image asset (or a plain path). */
function imageFsPath(image: unknown): string | null {
    if (!image) return null
    if (typeof image === 'string') return image
    const asset = image as { fsPath?: string }
    return typeof asset.fsPath === 'string' ? asset.fsPath : null
}

type FittedImage = { uri: string; width: number; height: number }

/**
 * Reads the cover image and scales it to fit inside maxW x maxH, keeping its
 * proportions, so a 16:9 slide is never cropped.
 */
async function loadFittedImage(image: unknown, maxW: number, maxH: number): Promise<FittedImage | null> {
    const path = imageFsPath(image)
    if (!path) return null
    try {
        const meta = await sharp(path).metadata()
        if (!meta.width || !meta.height) return null
        const scale = Math.min(maxW / meta.width, maxH / meta.height)
        const width = Math.round(meta.width * scale)
        const height = Math.round(meta.height * scale)
        // Rendered at 2x so it stays sharp after rasterisation
        const jpeg = await sharp(path)
            .rotate()
            .resize(width * 2, height * 2, { fit: 'fill' })
            .flatten({ background: C.bgFrom })
            .jpeg({ quality: 82 })
            .toBuffer()
        return { uri: `data:image/jpeg;base64,${jpeg.toString('base64')}`, width, height }
    } catch (error) {
        console.warn(`${LOG} Could not read cover image ${path}: ${error}`)
        return null
    }
}

function titleSize(title: string, withImage: boolean): number {
    const len = title.length
    if (withImage) {
        if (len <= 24) return 50
        if (len <= 48) return 44
        if (len <= 80) return 38
        return 32
    }
    if (len <= 50) return 60
    if (len <= 90) return 52
    return 44
}

function header(logo: string): string {
    return `
        <div style="display: flex; align-items: center;">
            <img src="${logo}" width="40" height="40" style="width: 40px; height: 40px; margin-right: 14px;" />
            <span style="color: ${C.accent}; font-size: 24px; font-weight: 700;">${escapeHtml(siteConfig.title)}</span>
        </div>`
}

function footer(formattedDate: string, ctaText: string): string {
    return `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center;">
                <span style="color: ${C.muted}; font-size: 20px;">${escapeHtml(siteConfig.author)}</span>
                ${formattedDate ? `<span style="color: ${C.faint}; font-size: 20px; margin: 0 12px;">\u00B7</span><span style="color: ${C.muted}; font-size: 20px;">${formattedDate}</span>` : ''}
            </div>
            <div style="display: flex; align-items: center; background: rgba(122, 162, 247, 0.15); border: 1px solid rgba(122, 162, 247, 0.4); border-radius: 8px; padding: 8px 20px;">
                <span style="color: ${C.accent}; font-size: 20px; font-weight: 700;">${escapeHtml(ctaText)}</span>
            </div>
        </div>`
}

async function toPng(templateHtml: string): Promise<Buffer> {
    const fonts = await getFonts()
    const svg = await satori(html(templateHtml) as any, {
        width: WIDTH,
        height: HEIGHT,
        fonts: fonts.map(({ data, weight }) => ({
            name: 'Inter',
            data,
            weight,
            style: 'normal' as const,
        })),
    })
    return sharp(Buffer.from(svg)).png().toBuffer()
}

/**
 * For a post with a slide deck the cover is the title slide, which already
 * carries the title: the card is that slide, whole, at full height. The
 * slide is 16:9 and the card a bit wider, so the sides show a blurred,
 * darkened copy of the slide instead of plain bars.
 */
async function renderSlideCard(image: unknown): Promise<Buffer | null> {
    const path = imageFsPath(image)
    if (!path) return null
    try {
        const meta = await sharp(path).metadata()
        if (!meta.width || !meta.height) return null
        const scale = Math.min(WIDTH / meta.width, HEIGHT / meta.height)
        const width = Math.round(meta.width * scale)
        const height = Math.round(meta.height * scale)
        const backdrop = await sharp(path)
            .rotate()
            .resize(WIDTH, HEIGHT, { fit: 'cover' })
            .blur(30)
            .modulate({ brightness: 0.45 })
            .toBuffer()
        const slide = await sharp(path).rotate().resize(width, height).toBuffer()
        return sharp(backdrop)
            .composite([{ input: slide, left: Math.round((WIDTH - width) / 2), top: Math.round((HEIGHT - height) / 2) }])
            .png()
            .toBuffer()
    } catch (error) {
        console.warn(`${LOG} Could not read slide cover ${path}: ${error}`)
        return null
    }
}

/**
 * Generates an OG image PNG for the given post data.
 * With a cover image: text on the left, the whole image on the right.
 * Without one: a text-only card.
 */
export async function renderOgPng(post: OgPostData, lang: Languages): Promise<Buffer> {
    if (post.slides) {
        const slideCard = await renderSlideCard(post.image)
        if (slideCard) return slideCard
    }

    const { title, description, pubDate } = post
    const logo = await getLogoDataUri()
    const ctaText = translateFrom(lang, 'og.cta')
    const formattedDate = pubDate
        ? new Date(pubDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        : ''

    // Right column: up to 620px wide, the full inner height
    const fitted = await loadFittedImage(post.image, 620, HEIGHT - PAD * 2)

    if (fitted) {
        const gap = 44
        const textWidth = WIDTH - PAD * 2 - fitted.width - gap
        const size = titleSize(title, true)
        const desc = description ? escapeHtml(truncateWords(description, 110)) : ''
        return toPng(`
            <div style="display: flex; width: 100%; height: 100%; background: ${BACKGROUND}; padding: ${PAD}px; font-family: Inter, sans-serif;">
                <div style="display: flex; flex-direction: column; justify-content: space-between; width: ${textWidth}px; margin-right: ${gap}px;">
                    ${header(logo)}
                    <div style="display: flex; flex-direction: column;">
                        <h1 style="color: ${C.title}; font-size: ${size}px; font-weight: 800; line-height: 1.12; margin: 0;">${escapeHtml(title)}</h1>
                        ${desc ? `<p style="color: ${C.text}; font-size: 20px; line-height: 1.4; margin: 18px 0 0 0; opacity: 0.85;">${desc}</p>` : ''}
                    </div>
                    <div style="display: flex; flex-direction: column;">
                        <span style="color: ${C.muted}; font-size: 20px;">${escapeHtml(siteConfig.author)}${formattedDate ? ` \u00B7 ${formattedDate}` : ''}</span>
                        <div style="display: flex; margin-top: 16px;">
                            <div style="display: flex; background: rgba(122, 162, 247, 0.15); border: 1px solid rgba(122, 162, 247, 0.4); border-radius: 8px; padding: 8px 20px;">
                                <span style="color: ${C.accent}; font-size: 20px; font-weight: 700;">${escapeHtml(ctaText)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; justify-content: center; flex: 1;">
                    <img src="${fitted.uri}" width="${fitted.width}" height="${fitted.height}" style="width: ${fitted.width}px; height: ${fitted.height}px; border-radius: 12px; border: 1px solid rgba(122, 162, 247, 0.35); box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);" />
                </div>
            </div>`)
    }

    const desc = description ? escapeHtml(truncateWords(description, 140)) : ''
    return toPng(`
        <div style="display: flex; flex-direction: column; justify-content: space-between; width: 100%; height: 100%; background: ${BACKGROUND}; padding: ${PAD}px; font-family: Inter, sans-serif;">
            ${header(logo)}
            <div style="display: flex; flex-direction: column;">
                <h1 style="color: ${C.title}; font-size: ${titleSize(title, false)}px; font-weight: 800; line-height: 1.12; margin: 0; max-width: 92%;">${escapeHtml(title)}</h1>
                ${desc ? `<p style="color: ${C.text}; font-size: 24px; margin: 22px 0 0 0; line-height: 1.4; max-width: 85%; opacity: 0.85;">${desc}</p>` : ''}
            </div>
            ${footer(formattedDate, ctaText)}
        </div>`)
}

/**
 * The site-wide card (home page and every page that is not a post):
 * same colours and logo as the post cards.
 */
export async function renderDefaultOgPng(): Promise<Buffer> {
    const logo = await getLogoDataUri()
    return toPng(`
        <div style="display: flex; align-items: center; width: 100%; height: 100%; background: ${BACKGROUND}; padding: 0 ${PAD + 24}px; font-family: Inter, sans-serif;">
            <div style="display: flex; flex-direction: column; flex: 1; margin-right: 48px;">
                <h1 style="color: ${C.title}; font-size: 68px; font-weight: 800; line-height: 1.08; margin: 0;">${escapeHtml(siteConfig.title)}</h1>
                <p style="color: ${C.text}; font-size: 28px; line-height: 1.4; margin: 24px 0 0 0; opacity: 0.9;">${escapeHtml(siteConfig.description)}</p>
                <div style="display: flex; align-items: center; margin-top: 40px;">
                    <div style="display: flex; width: 48px; height: 4px; background: ${C.accent}; border-radius: 2px; margin-right: 16px;"></div>
                    <span style="color: ${C.accent}; font-size: 24px; font-weight: 700;">${escapeHtml(siteConfig.author)}</span>
                </div>
            </div>
            <img src="${logo}" width="340" height="340" style="width: 340px; height: 340px;" />
        </div>`)
}

function computeShortHash(data: Buffer): string {
    return createHash('sha256').update(new Uint8Array(data)).digest('hex').slice(0, 8)
}

/**
 * Gets or generates the OG image data for a slug.
 * Caches the result so both the endpoint and post templates can access it.
 */
export async function getOgImageData(
    slug: string,
    postData: OgPostData
): Promise<OGImageData> {
    const cached = ogCache.get(slug)
    if (cached) return cached

    const lang = getLangFromSlug(slug)
    const png = await renderOgPng(postData, lang)
    const hash = computeShortHash(png)
    const entry: OGImageData = { png, hash }

    ogCache.set(slug, entry)
    console.log(`${LOG} Generated OG image for "${slug}" (hash: ${hash})`)
    return entry
}

/**
 * Returns the OG image URL path for a given slug.
 * Format: /og/{slug}-{hash}.png
 *
 * This must be called after getOgImageData() has been called for this slug,
 * otherwise it will generate the image on demand.
 */
export async function getOgImagePath(
    slug: string,
    postData: OgPostData
): Promise<string> {
    const { hash } = await getOgImageData(slug, postData)
    return `/og/${slug}-${hash}.png`
}
