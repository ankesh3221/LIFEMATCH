import OpenAI from 'openai'

export interface CustomerProfile {
  fullName: string
  email?: string
  phone?: string
  dateOfBirth?: string
  gender?: string
  city?: string
  occupation?: string
  annualIncome: number
  monthlyIncome: number
  savings: number
  investments: number
  monthlyExpenses: number
  loans: number
  maritalStatus: string
  childrenCount: number
  dependentsCount: number
  height?: number
  weight?: number
  smoking: boolean
  alcohol: boolean
  existingDiseases?: string
  existingInsurance?: string
  goals: string[]
  riskAppetite: string
  budget: number
  preferredPremium: string
}

export interface InsuranceRecommendation {
  customerSummary: {
    name: string
    age: number
    occupation: string
    financialStatus: string
    familyStatus: string
  }
  financialAnalysis: {
    totalIncome: number
    totalExpenses: number
    savingsRatio: number
    debtToIncome: number
    investableSurplus: number
    financialHealth: string
  }
  riskAnalysis: {
    overallRisk: string
    healthRisk: string
    financialRisk: string
    lifestyleRisk: string
    factors: string[]
  }
  recommendedInsurance: Array<{
    type: string
    name: string
    provider: string
    coverageAmount: number
    premiumAmount: number
    premiumFrequency: string
    features: string[]
    suitabilityReason: string
  }>
  coverageAmount: number
  estimatedPremium: number
  alternativePlans: Array<{
    type: string
    name: string
    coverageAmount: number
    premiumAmount: number
    pros: string[]
    cons: string[]
  }>
  suitabilityScore: number
  confidenceScore: number
  aiExplanation: string
  importantNotes: string[]
}

const INSURANCE_PROMPT = `You are an experienced insurance advisor with 20+ years of experience in the Indian insurance market.

Analyze the following customer profile and generate comprehensive insurance recommendations.

IMPORTANT INSTRUCTIONS:
1. DO NOT use any hardcoded IF-ELSE logic or pre-defined rules
2. Each recommendation must be uniquely generated based on the specific customer profile
3. Consider the Indian insurance market context (IRDAI regulations, Indian insurance products)
4. Provide detailed explanations for each recommendation
5. Consider all aspects: financial health, family status, health condition, goals, and risk profile

CUSTOMER PROFILE:
{CUSTOMER_PROFILE}

Return your response as a valid JSON object with the following structure:
{
  "customerSummary": {
    "name": "Customer name",
    "age": calculated age from date of birth,
    "occupation": "occupation",
    "financialStatus": "brief financial status assessment",
    "familyStatus": "brief family status description"
  },
  "financialAnalysis": {
    "totalIncome": annual income,
    "totalExpenses": annual expenses calculated from monthly,
    "savingsRatio": percentage of income saved,
    "debtToIncome": ratio of loans to income,
    "investableSurplus": monthly amount available for investment,
    "financialHealth": "assessment as excellent/good/moderate/poor"
  },
  "riskAnalysis": {
    "overallRisk": "Low/Moderate/High",
    "healthRisk": "Low/Moderate/High",
    "financialRisk": "Low/Moderate/High",
    "lifestyleRisk": "Low/Moderate/High",
    "factors": ["list of risk factors identified"]
  },
  "recommendedInsurance": [
    {
      "type": "Term Life / Health / ULIP / Endowment / etc",
      "name": "Specific product name",
      "provider": "Insurance provider name",
      "coverageAmount": recommended coverage in rupees,
      "premiumAmount": estimated premium in rupees,
      "premiumFrequency": "monthly/quarterly/yearly",
      "features": ["Key features of the plan"],
      "suitabilityReason": "Why this plan is suitable for this customer"
    }
  ],
  "coverageAmount": Total recommended coverage across all plans,
  "estimatedPremium": Total monthly premium,
  "alternativePlans": [
    {
      "type": "Alternative insurance type",
      "name": "Alternative product name",
      "coverageAmount": coverage amount,
      "premiumAmount": premium amount,
      "pros": ["Advantages"],
      "cons": ["Disadvantages"]
    }
  ],
  "suitabilityScore": Score from 0-100 indicating how well the recommendations match customer needs,
  "confidenceScore": Score from 0-100 indicating confidence in recommendations,
  "aiExplanation": "Detailed paragraph explaining the overall recommendation strategy",
  "importantNotes": ["Important notes and disclaimers for the customer"]
}

Remember: Generate personalized recommendations based ONLY on this specific customer's unique profile, not generic advice.`

export async function generateInsuranceRecommendation(
  profile: CustomerProfile
): Promise<InsuranceRecommendation> {
  // Check if OpenAI API key is configured
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey || apiKey === '' || apiKey === 'your_openai_api_key') {
    throw new Error('OpenAI API key not configured')
  }

  const openai = new OpenAI({
    apiKey,
  })

  const profileJson = JSON.stringify(profile, null, 2)
  const prompt = INSURANCE_PROMPT.replace('{CUSTOMER_PROFILE}', profileJson)

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are an expert insurance advisor. You MUST respond with ONLY valid JSON, no markdown formatting or code blocks.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 3000,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content

  if (!content) {
    throw new Error('Failed to generate recommendation')
  }

  try {
    const parsed = JSON.parse(content)
    // Transform to match our interface (handle camelCase)
    return {
      customerSummary: parsed.customerSummary || parsed.customer_summary,
      financialAnalysis: parsed.financialAnalysis || parsed.financial_analysis,
      riskAnalysis: parsed.riskAnalysis || parsed.risk_analysis,
      recommendedInsurance: (parsed.recommendedInsurance || parsed.recommended_insurance || []).map((ins: any) => ({
        type: ins.type,
        name: ins.name,
        provider: ins.provider,
        coverageAmount: ins.coverageAmount || ins.coverage_amount,
        premiumAmount: ins.premiumAmount || ins.premium_amount,
        premiumFrequency: ins.premiumFrequency || ins.premium_frequency,
        features: ins.features || [],
        suitabilityReason: ins.suitabilityReason || ins.suitability_reason,
      })),
      coverageAmount: parsed.coverageAmount || parsed.coverage_amount,
      estimatedPremium: parsed.estimatedPremium || parsed.estimated_premium,
      alternativePlans: (parsed.alternativePlans || parsed.alternative_plans || []).map((plan: any) => ({
        type: plan.type,
        name: plan.name,
        coverageAmount: plan.coverageAmount || plan.coverage_amount,
        premiumAmount: plan.premiumAmount || plan.premium_amount,
        pros: plan.pros || [],
        cons: plan.cons || [],
      })),
      suitabilityScore: parsed.suitabilityScore || parsed.suitability_score,
      confidenceScore: parsed.confidenceScore || parsed.confidence_score,
      aiExplanation: parsed.aiExplanation || parsed.ai_explanation,
      importantNotes: parsed.importantNotes || parsed.important_notes || [],
    }
  } catch {
    throw new Error('Invalid response format from AI')
  }
}

export async function generateChatResponse(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  newUserMessage: string
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey || apiKey === '' || apiKey === 'your_openai_api_key') {
    // Return a demo response if OpenAI is not configured
    const demoResponses = [
      "Based on your question, I'd recommend considering term life insurance for pure protection needs. It offers the highest coverage at the lowest premium.",
      "Health insurance is essential for everyone. A family floater plan with at least Rs 10 lakh coverage is advisable for a family of 4.",
      "ULIPs combine insurance and investment, but they come with higher charges. If you're looking for pure investment, consider mutual funds instead.",
      "For tax saving under Section 80C, you can invest in life insurance premiums, PPF, ELSS, or NSC up to Rs 1.5 lakh.",
      "Critical illness riders provide a lump sum on diagnosis of specified illnesses. It's a valuable addition to your health insurance.",
    ]
    return demoResponses[Math.floor(Math.random() * demoResponses.length)]
  }

  const openai = new OpenAI({
    apiKey,
  })

  const systemPrompt = `You are LifeMatch AI, a helpful insurance advisor assistant. You help users understand insurance concepts, compare products, and answer questions about life insurance, health insurance, and other insurance products available in India.

Your knowledge includes:
- Term Insurance
- Health Insurance
- ULIP (Unit Linked Insurance Plans)
- Endowment Plans
- Money Back Plans
- Critical Illness Insurance
- Personal Accident Insurance
- Tax benefits under Section 80C and 80D
- Insurance riders and add-ons

Be helpful, accurate, and professional. Always mention that users should consult with a licensed insurance advisor for personalized advice.

Respond in a friendly, concise manner (2-3 sentences max unless more detail is needed).`

  const formattedMessages = messages
    .slice(-10)
    .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }))

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      ...formattedMessages,
      { role: 'user', content: newUserMessage },
    ],
    temperature: 0.7,
    max_tokens: 500,
  })

  return response.choices[0]?.message?.content || 'Sorry, I could not generate a response.'
}
