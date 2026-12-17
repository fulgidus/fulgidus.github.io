import type { CollectionEntry } from 'astro:content'

export const POST_KEY = 'blog'
export const PAGE_KEY = 'pages'

export type PostKey = typeof POST_KEY

export type CollectionPost = CollectionEntry<PostKey>

export type PageKey = typeof PAGE_KEY


export type CollectionPages = CollectionEntry<PageKey>

export type ProjectStatus = 'backburner' | 'done' | 'dead'

export type ProjectGroupId =
  | 'control'
  | 'agents'
  | 'services'
  | 'hardware'
  | 'experiments'
  | 'games'
  | 'reading'
  | 'community'
  | 'stale'
  | 'cemetery'

export type ProjectData = Array<{
  id: ProjectGroupId
  projects: Array<{
    text: string
    description?: string
    icon?: string
    href: string
    status?: ProjectStatus
    years?: [number, number]
  }>
}>

export type PaginationLink = {
    url: string
    text?: string
    srLabel?: string
}