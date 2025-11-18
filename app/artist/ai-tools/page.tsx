'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { AIToolsSidebar } from '@/components/ai-tools-sidebar'

export default function ArtistAIToolsPage() {
  const [processingTool, setProcessingTool] = useState<string | null>(null)

  const handleToolClick = async (toolId: string) => {
    setProcessingTool(toolId)
    toast(`Running ${toolId}`, {
      description: 'Simulated locally — real API hooks coming soon.',
    })
    setTimeout(() => setProcessingTool(null), 2000)
  }

  return (
    <div className="rounded-3xl border border-border/60 bg-card/60">
      <AIToolsSidebar processingTool={processingTool} onToolClick={handleToolClick} />
    </div>
  )
}

