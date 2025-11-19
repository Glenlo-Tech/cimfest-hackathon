export type DiscoverItem = {
  clip_id: string
  title: string
  audio_url: string
  image_url?: string
}

// Populate this list with your downloaded audio samples.
// Example paths assume files under /public/samples/*.
export const DISCOVER_ITEMS: DiscoverItem[] = [
  // {
  //   clip_id: 'sample-01',
  //   title: 'Makossa Sunrise',
  //   audio_url: '/samples/makossa-sunrise.mp3',
  //   image_url: '/covers/makossa.svg',
  // },
]
