import { useEffect } from "react"
import { useRouterState } from "@tanstack/react-router"

import { resolveAssetUrl, resolveSiteUrl } from "@/config/env"
import { useTranslation } from "@/hooks/use-translation"
import { LANG_OPTIONS } from "@/lib/i18n"

export const SITE_NAME = "Tindy"
export const DEFAULT_OG_IMAGE = "/images/art/courses-banner.webp"

export interface SeoProps {
  title?: string
  rawTitle?: boolean
  description?: string
  keywords?: string | string[]
  canonicalPath?: string
  image?: string
  imageAlt?: string
  type?: "website" | "article"
  noIndex?: boolean
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>
}

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`
  )
  if (!element) {
    element = document.createElement("meta")
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute("content", content)
}

function removeMeta(attr: "name" | "property", key: string) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove()
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  )
  if (!link) {
    link = document.createElement("link")
    link.setAttribute("rel", "canonical")
    document.head.appendChild(link)
  }
  link.setAttribute("href", href)
}

function removeCanonical() {
  document.head.querySelector('link[rel="canonical"]')?.remove()
}

/**
 * Manages document title, canonical URL, Open Graph, Twitter Card, and JSON-LD tags per route.
 */
export function Seo({
  title,
  rawTitle = false,
  description,
  keywords,
  canonicalPath,
  image,
  imageAlt,
  type = "website",
  noIndex = false,
  jsonLd,
}: SeoProps) {
  const { t, currentLang } = useTranslation()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  const fullTitle = title
    ? rawTitle
      ? title
      : `${title} | ${SITE_NAME}`
    : t("seo.defaultTitle")
  const metaDescription = description?.trim() || t("seo.defaultDescription")
  const ogLocale =
    LANG_OPTIONS.find((item) => item.code === currentLang)?.ogLocale ?? "ru_RU"
  const keywordsContent = Array.isArray(keywords)
    ? keywords
        .map((item) => item.trim())
        .filter(Boolean)
        .join(", ")
    : keywords?.trim()
  const resolvedImage = resolveSiteUrl(
    image ? resolveAssetUrl(image) : DEFAULT_OG_IMAGE
  )
  const resolvedImageAlt = imageAlt || title || SITE_NAME
  const resolvedCanonical = resolveSiteUrl(canonicalPath ?? pathname)
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : null

  useEffect(() => {
    document.title = fullTitle

    upsertMeta("name", "description", metaDescription)
    upsertMeta(
      "name",
      "robots",
      noIndex ? "noindex, nofollow" : "index, follow"
    )

    if (keywordsContent) {
      upsertMeta("name", "keywords", keywordsContent)
    } else {
      removeMeta("name", "keywords")
    }

    if (noIndex) {
      removeCanonical()
    } else {
      upsertCanonical(resolvedCanonical)
    }

    upsertMeta("property", "og:type", type)
    upsertMeta("property", "og:site_name", SITE_NAME)
    upsertMeta("property", "og:locale", ogLocale)
    upsertMeta("property", "og:title", fullTitle)
    upsertMeta("property", "og:description", metaDescription)
    upsertMeta("property", "og:url", resolvedCanonical)
    upsertMeta("property", "og:image", resolvedImage)
    upsertMeta("property", "og:image:alt", resolvedImageAlt)

    upsertMeta("name", "twitter:card", "summary_large_image")
    upsertMeta("name", "twitter:title", fullTitle)
    upsertMeta("name", "twitter:description", metaDescription)
    upsertMeta("name", "twitter:image", resolvedImage)

    if (jsonLdString) {
      let script = document.head.querySelector<HTMLScriptElement>(
        'script[type="application/ld+json"][data-seo-jsonld="true"]'
      )
      if (!script) {
        script = document.createElement("script")
        script.setAttribute("type", "application/ld+json")
        script.setAttribute("data-seo-jsonld", "true")
        document.head.appendChild(script)
      }
      script.textContent = jsonLdString
    } else {
      document.head
        .querySelector('script[type="application/ld+json"][data-seo-jsonld="true"]')
        ?.remove()
    }

    return () => {
      if (jsonLdString) {
        document.head
          .querySelector(
            'script[type="application/ld+json"][data-seo-jsonld="true"]'
          )
          ?.remove()
      }
    }
  }, [
    fullTitle,
    metaDescription,
    ogLocale,
    keywordsContent,
    noIndex,
    resolvedCanonical,
    type,
    resolvedImage,
    resolvedImageAlt,
    jsonLdString,
  ])

  return null
}
