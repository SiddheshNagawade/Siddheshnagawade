/** Small helpers for not showing a page before it has something to show. */

export const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

/** Fetch a piece of the site, trying again if the connection drops for a moment. */
export async function retry<T>(load: () => Promise<T>): Promise<T> {
  for (const pause of [350, 1100]) {
    try {
      return await load()
    } catch {
      await wait(pause)
    }
  }
  return load()
}

/** The pictures in and just below the first screen of the page. */
export function nearPictures(reach: number) {
  const near = [...document.querySelectorAll<HTMLImageElement>("main img")].filter((im) => {
    const r = im.getBoundingClientRect()
    return r.top < window.innerHeight * reach && r.width > 0
  })
  near.forEach((im) => (im.loading = "eager"))
  return near
}

/** Wait until the first screen's pictures are ready to draw, but never longer than `max`. */
export async function firstScreen(max: number) {
  const seen = nearPictures(1).map((im) => im.decode().catch(() => {}))
  await Promise.race([Promise.all(seen), wait(max)])
}
