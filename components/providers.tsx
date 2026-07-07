'use client'

import { AIChatAssistant } from '@/components/ai-chat-assistant'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AIChatAssistant />
    </>
  )
}
