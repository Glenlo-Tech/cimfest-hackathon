'use client'

import React from 'react'
import { Wand2, Filter, Zap, BarChart3, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface AIToolsSidebarProps {
  processingTool: string | null
  onToolClick: (tool: string) => void
}

const aiTools = [
  {
    id: 'stem-extraction',
    name: 'AI Stem Extraction',
    icon: Wand2,
    description: 'Isolate vocals, drums, and instruments',
  },
  {
    id: 'clean-vocals',
    name: 'Clean Vocals',
    icon: Filter,
    description: 'Remove background noise and enhance clarity',
  },
  {
    id: 'ai-master',
    name: 'AI Master',
    icon: Zap,
    description: 'Professional mastering with AI',
  },
  {
    id: 'auto-mix',
    name: 'Auto Mix Balance',
    icon: BarChart3,
    description: 'Balance levels across all tracks',
  },
]

export function AIToolsSidebar({
  processingTool,
  onToolClick,
}: AIToolsSidebarProps) {
  return (
    <div className="w-72 bg-card border-l border-border flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">AI Enhancement</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Powered by advanced AI
        </p>
      </div>

      {/* Tools */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {aiTools.map((tool) => {
          const Icon = tool.icon
          const isProcessing = processingTool === tool.id

          return (
            <Button
              key={tool.id}
              variant="outline"
              className="w-full justify-start h-auto p-3 flex-col items-start gap-2 bg-secondary/50 hover:bg-secondary border-border hover:border-accent disabled:opacity-50"
              onClick={() => onToolClick(tool.id)}
              disabled={processingTool !== null}
            >
              <div className="flex items-center gap-2 w-full">
                <Icon className="w-4 h-4 flex-shrink-0 text-accent" />
                <span className="text-sm font-medium flex-1 text-left text-foreground">
                  {tool.name}
                </span>
                {isProcessing && (
                  <div className="flex gap-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce delay-100" />
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce delay-200" />
                  </div>
                )}
                {!isProcessing && <ChevronRight className="w-4 h-4 opacity-50" />}
              </div>
              <p className="text-xs text-muted-foreground text-left">
                {isProcessing ? 'Processing...' : tool.description}
              </p>

              {isProcessing && (
                <div className="w-full mt-2 h-1.5 bg-input rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-accent animate-pulse" />
                </div>
              )}
            </Button>
          )
        })}
      </div>

      {/* Footer Info */}
      <div className="px-4 py-4 border-t border-border bg-secondary/30 text-xs text-muted-foreground">
        <p>
          💡 Drag and drop audio files to import or use AI tools to enhance
          your production.
        </p>
      </div>
    </div>
  )
}
