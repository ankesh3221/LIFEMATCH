'use client'

import { RecommendationForm } from '@/components/dashboard/recommendation-form'

export default function NewRecommendationPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">New Recommendation</h1>
        <p className="text-muted-foreground mt-1">
          Enter customer details to generate AI-powered insurance recommendations
        </p>
      </div>
      <RecommendationForm />
    </div>
  )
}
