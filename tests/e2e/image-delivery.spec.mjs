import { test, expect } from '@playwright/test'

const picture = '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><rect width="1920" height="1080" fill="#31234d"/></svg>'

async function expectCdnImage(image) {
  await image.scrollIntoViewIfNeeded()
  await expect.poll(() => image.evaluate((element) => (
    element.complete && element.naturalWidth > 0 && /^https:\/\/(image\.tmdb\.org|i\.ytimg\.com)\//.test(element.currentSrc)
  ))).toBe(true)
}

test('image skeleton animates until the CDN image finishes loading', async ({ page }) => {
  let releaseImage
  const pendingImage = new Promise((resolve) => { releaseImage = resolve })
  await page.route(/^https:\/\/(image\.tmdb\.org|i\.ytimg\.com)\//, async (route) => {
    if (route.request().url().endsWith('/fixture-1.jpg')) await pendingImage
    await route.fulfill({ contentType: 'image/svg+xml', body: picture })
  })

  try {
    await page.goto('/en', { waitUntil: 'domcontentloaded' })
    const card = page.getByAltText('Movie 1 poster', { exact: true }).first()
    await card.scrollIntoViewIfNeeded()
    await expect(card).toHaveAttribute('data-image-loading', '')
    await expect.poll(() => card.evaluate((image) => getComputedStyle(image).animationName))
      .toBe('image-shimmer')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(() => card.evaluate((image) => getComputedStyle(image).animationName)).toBe('none')
    releaseImage()
    await expectCdnImage(card)
    await expect(card).not.toHaveAttribute('data-image-loading')
  } finally {
    releaseImage()
  }
})

test('external media loads directly without exposing an unavailable image optimizer', async ({ page, isMobile }) => {
  const optimizerRequests = []
  await page.route('**/_next/image?**', (route) => {
    optimizerRequests.push(route.request().url())
    return route.fulfill({ status: 402, body: 'OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED' })
  })
  await page.route(/^https:\/\/(image\.tmdb\.org|i\.ytimg\.com)\//, (route) => route.fulfill({ contentType: 'image/svg+xml', body: picture }))

  await page.goto('/en')
  const hero = page.locator('section[aria-labelledby="featured-title"] img')
  const card = page.getByAltText('Movie 1 poster', { exact: true }).first()
  await expectCdnImage(hero)
  await expectCdnImage(card)
  await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveCount(1)
  await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveAttribute('fetchpriority', 'high')
  await expect(hero).toHaveAttribute('fetchpriority', 'high')
  await expect.poll(() => hero.evaluate((image) => image.currentSrc)).toContain(isMobile ? '/w1280/' : '/w1920/')
  await expect.poll(() => card.evaluate((image) => image.currentSrc)).toContain(isMobile ? '/w780/' : '/w500/')

  await page.goto('/en/tv/1')
  await expectCdnImage(page.getByAltText('Series 1 poster', { exact: true }).first())
  await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveCount(1)
  await expect(page.locator('main picture img')).toHaveAttribute('fetchpriority', 'low')
  if (!isMobile) await expectCdnImage(page.locator('main picture img'))
  await expectCdnImage(page.locator('img[src*="ytimg"]'))
  await page.getByRole('tab', { name: 'Credits', exact: true }).click()
  const actor = page.getByAltText('Actor 1', { exact: true }).first()
  await expectCdnImage(actor)
  await expect.poll(() => actor.evaluate((image) => image.currentSrc)).toContain('/h632/')
  await expect(actor.locator('..')).toHaveAttribute('data-image-state', 'loaded')

  await page.goto('/en/people/1000')
  const portrait = page.locator('main img').first()
  await expectCdnImage(portrait)
  await expect.poll(() => portrait.evaluate((image) => image.currentSrc)).toContain('/original/')

  await page.goto('/en/movies/996')
  const placeholder = page.getByAltText('Movie 996 poster', { exact: true }).first()
  await expect.poll(() => placeholder.evaluate((image) => new URL(image.src).pathname)).toBe('/images/defaultPoster.png')
  await expect.poll(() => placeholder.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true)
  expect(optimizerRequests).toEqual([])
})

test('a failed CDN image settles on the existing error UI without repeated requests', async ({ page }) => {
  let sourceRequests = 0
  await page.addInitScript(() => {
    window.__failedImagePresentation = []
    document.addEventListener('error', (event) => {
      if (!(event.target instanceof HTMLImageElement)) return
      const image = event.target
      setTimeout(() => {
        window.__failedImagePresentation.push({
          color: image.style.color,
          visibility: image.style.visibility,
        })
      }, 0)
    }, true)
  })
  await page.route('**/_next/image?**', (route) => route.fulfill({ status: 402, body: 'OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED' }))
  await page.route(/^https:\/\/(image\.tmdb\.org|i\.ytimg\.com)\//, (route) => {
    if (route.request().url().endsWith('/fixture-1000.jpg')) {
      sourceRequests++
      return route.fulfill({ status: 404, body: 'Not found' })
    }
    return route.fulfill({ contentType: 'image/svg+xml', body: picture })
  })
  await page.goto('/en/tv/1')
  await expectCdnImage(page.getByAltText('Series 1 poster', { exact: true }).first())
  await page.getByRole('tab', { name: 'Credits', exact: true }).click()
  const fallback = page.locator('[data-image-state="error"] [role="img"][aria-label="Actor 1"]')
  await expect(fallback).toBeVisible()
  await expect(fallback.locator('..')).toHaveAttribute('aria-busy', 'false')
  expect(sourceRequests).toBe(1)
  const failedPresentation = await page.evaluate(() => window.__failedImagePresentation)
  expect(failedPresentation).toContainEqual({ color: 'transparent', visibility: 'hidden' })
})

test('detail media bypasses transformations and hidden mobile backdrops make no image request', async ({ browser, isMobile }) => {
  const context = await browser.newContext({ viewport: { width: isMobile ? 390 : 1440, height: 1000 }, deviceScaleFactor: isMobile ? 3 : 2 })
  const page = await context.newPage()
  const requests = []
  await page.route(/\/_next\/image\?|https:\/\/(image\.tmdb\.org|i\.ytimg\.com|flagcdn\.com)\//, (route) => {
    requests.push(decodeURIComponent(route.request().url()))
    return route.fulfill({ contentType: 'image/svg+xml', body: picture })
  })
  try {
    await page.goto('http://localhost:3100/en/tv/1')
    const trailer = page.locator('img[src*="ytimg"]')
    await trailer.scrollIntoViewIfNeeded()
    await expect.poll(async () => trailer.evaluate((image) => image.currentSrc)).toBe('https://i.ytimg.com/vi/abcdefghijk/maxresdefault.jpg')
    if (isMobile) {
      await expect.poll(() => page.locator('main picture img').evaluate((image) => image.currentSrc.startsWith('data:image/svg+xml'))).toBe(true)
      expect(requests.some((url) => url.includes('/backdrop-1.jpg'))).toBe(false)
    } else {
      await expect.poll(() => page.locator('main picture img').evaluate((image) => image.currentSrc)).toBe('https://image.tmdb.org/t/p/original/backdrop-1.jpg')
    }
    await page.getByRole('tab', { name: 'Production', exact: true }).click()
    await expect(page.getByAltText('Studio One')).toHaveAttribute('src', 'https://image.tmdb.org/t/p/w185/studio.jpg')
    expect(requests.some((url) => url.includes('/_next/image'))).toBe(false)
  } finally {
    await context.close()
  }
})
