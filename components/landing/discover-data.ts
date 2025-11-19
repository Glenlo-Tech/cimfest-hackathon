export type DiscoverItem = {
  clip_id: string
  title: string
  audio_url: string
  image_url?: string
}

// IMPORTANT: Files should be placed under public/musics/ for direct serving at /musics/<file>.
// If your files are currently under app/musics, please move them to public/musics.
const file = (name: string) => `/musics/${encodeURIComponent(name)}`

const items: DiscoverItem[] = [
  { clip_id: '3r-no-di-fall', title: '3R – No Di Fall', audio_url: file('3R No Di Fall.mp3') },
  { clip_id: 'blanche-dieu', title: 'Blanche Bailly – DIEU DONNÉ', audio_url: file('Blanche Bailly - DIEU DONNÉ (Official Video).mp3') },
  { clip_id: 'bonjovi-prayer', title: "Bon Jovi – Livin' On A Prayer", audio_url: file("Bon Jovi - Livin' On A Prayer.mp3") },
  { clip_id: 'boytag-grandma', title: 'Boy TAG – Grandma', audio_url: file('Boy TAG - Grandma (Official Video).mp3') },
  { clip_id: 'daphne-calee', title: 'Daphne – Calée', audio_url: file('Daphne - Calée.mp3') },
  { clip_id: 'elisha-ley', title: 'Elisha K – Ley Ley', audio_url: file('Elisha K - Ley Ley (Official Video).mp3') },
  { clip_id: 'koc-spaghetti', title: 'Ko-c – Deux Œufs Spaghetti', audio_url: file('Ko-c - Deux Œufs Spaghetti [Official Video].mp3') },
  { clip_id: 'lady-ponce-cala', title: 'Lady Ponce – Ça La', audio_url: file('Lady Ponce - Ça La (Vidéo Officielle).mp3') },
  { clip_id: 'locko-memes-choses', title: 'Locko – Mêmes mêmes choses', audio_url: file('Locko - Mêmes mêmes choses.mp3') },
  { clip_id: 'mic-monsta-johnny', title: 'Mic Monsta – Johnny', audio_url: file('Mic Monsta - Johnny  [Official Video] (Music Camerounaise).mp3') },
  { clip_id: 'mr-leo-on-va-gerer', title: 'Mr Leo – On Va Gérer', audio_url: file('Mr_Leo_On_Va_Gérer_Official_Video_Directed_by_Adah_Akenji.mp3') },
  { clip_id: 'salatiel-closer', title: 'Salatiel ft. Charlotte Dipanda – Closer', audio_url: file('Salatiel_Closer_ft_Charlotte_Dipanda_Official_Music_Video.mp3') },
  { clip_id: 'tzy-panchak-mauvais', title: "Tzy Panchak – L'homme Est Mauvais ft. Salatiel, Cleo Grae & Vivid", audio_url: file("Tzy_Panchak_L'homme_Est_Mauvais_ft_Salatiel,_Cleo_Grae_&_Vivid_Official.mp3") },
  { clip_id: 'vernyuy-yuti', title: 'Vernyuy Tina – Yùtí ft. Kikoh', audio_url: file('Vernyuy Tina - Yùtí (Official Video) ft. Kikoh.mp3') },
  { clip_id: 'vivid-still', title: 'Vivid – Still', audio_url: file('Vivid - Still.mp3') },
]

export const DISCOVER_ITEMS: DiscoverItem[] = items

export function getDiscoverItemsShuffled(): DiscoverItem[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
