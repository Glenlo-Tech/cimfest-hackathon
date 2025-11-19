'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'

const Joyride = dynamic(() => import('react-joyride'), { ssr: false }) as any

export function DashboardTour() {
  const [run, setRun] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const shown = localStorage.getItem('mm_dashboard_tour_shown')
    if (!shown) setRun(true)
  }, [])

  const steps = useMemo(
    () => [
      {
        target: '#tour-stats',
        title: 'Your stats',
        content: 'Quick overview of plays, tips, bookings and reach. Updates live as you grow.',
        disableBeacon: true,
      },
      {
        target: '#tour-create-prompt',
        title: 'Prompt Lab',
        content: 'Generate songs from a description or lyrics. Fast, Cameroonian styles supported.',
      },
      {
        target: '#tour-open-studio',
        title: 'Pro Studio',
        content: 'Full control production environment for advanced creators.',
      },
      {
        target: '#tour-top-tracks',
        title: 'Top Tracks',
        content: 'Your latest releases. Play, share, and manage from here.',
      },
      {
        target: '#tour-security',
        title: 'Security Center',
        content: 'Fingerprint tracks and monitor unauthorized use across platforms.',
      },
      {
        target: '#tour-sidebar-security',
        title: 'Quick access',
        content: 'Use the sidebar to jump between tools: Tracks, Analytics, Security and more.',
      },
    ],
    [],
  )

  if (!run) return null

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      showSkipButton
      hideCloseButton
      scrollToFirstStep
      styles={{
        options: {
          primaryColor: 'hsl(var(--primary))',
          zIndex: 10000,
        },
      }}
      locale={{
        back: 'Back',
        close: 'Close',
        last: 'Done',
        next: 'Next',
        skip: 'Skip',
      }}
      callback={(data: any) => {
        const { status } = data
        if (status === 'finished' || status === 'skipped') {
          try { localStorage.setItem('mm_dashboard_tour_shown', '1') } catch {}
        }
      }}
    />
  )
}
