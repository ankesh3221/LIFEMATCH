import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { generateInsuranceRecommendation, CustomerProfile, InsuranceRecommendation } from '@/lib/openai'

// Fallback demo data if OpenAI key not configured
function getDemoRecommendation(profile: CustomerProfile): InsuranceRecommendation {
  const age = profile.dateOfBirth
    ? Math.floor((Date.now() - new Date(profile.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : 30

  return {
    customerSummary: {
      name: profile.fullName,
      age: age,
      occupation: profile.occupation || 'Not specified',
      financialStatus: profile.annualIncome > 1000000 ? 'High Income' : profile.annualIncome > 500000 ? 'Middle Income' : 'Lower Middle',
      familyStatus: profile.maritalStatus === 'married'
        ? `Married with ${profile.childrenCount} children`
        : profile.maritalStatus,
    },
    financialAnalysis: {
      totalIncome: profile.annualIncome,
      totalExpenses: profile.monthlyExpenses * 12,
      savingsRatio: profile.annualIncome > 0 ? Math.round(((profile.annualIncome - profile.monthlyExpenses * 12) / profile.annualIncome) * 100) : 20,
      debtToIncome: profile.annualIncome > 0 ? Math.round((profile.loans / profile.annualIncome) * 100) : 0,
      investableSurplus: Math.max(0, profile.monthlyIncome - profile.monthlyExpenses),
      financialHealth: profile.annualIncome > 1000000 ? 'Good' : 'Moderate',
    },
    riskAnalysis: {
      overallRisk: profile.smoking || profile.alcohol ? 'Moderate' : 'Low',
      healthRisk: profile.smoking ? 'High' : profile.alcohol ? 'Moderate' : 'Low',
      financialRisk: profile.loans > profile.annualIncome * 2 ? 'High' : 'Low',
      lifestyleRisk: profile.smoking || profile.alcohol ? 'Moderate' : 'Low',
      factors: [
        ...(profile.smoking ? ['Smoking habit increases health risk'] : []),
        ...(profile.alcohol ? ['Alcohol consumption noted'] : []),
        ...(profile.loans > profile.annualIncome ? ['High debt-to-income ratio'] : []),
        ...(profile.dependentsCount > 0 ? ['Has dependents to protect'] : []),
      ],
    },
    recommendedInsurance: [
      {
        type: 'Term Life Insurance',
        name: 'HDFC Life Click 2 Protect',
        provider: 'HDFC Life',
        coverageAmount: profile.annualIncome * 10,
        premiumAmount: Math.round(profile.annualIncome * 0.01 / 12),
        premiumFrequency: 'monthly',
        features: ['High claim settlement ratio', 'Online purchase', 'Flexible payout options', 'Critical illness rider available'],
        suitabilityReason: `Given your annual income of ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(profile.annualIncome)} and ${profile.dependentsCount} dependents, a term plan with coverage of 10x income is recommended for adequate family protection.`,
      },
      {
        type: 'Health Insurance',
        name: 'Star Health Family Health Optima',
        provider: 'Star Health Insurance',
        coverageAmount: Math.max(500000, profile.annualIncome * 0.5),
        premiumAmount: Math.round(Math.max(500000, profile.annualIncome * 0.5) * 0.025 / 12),
        premiumFrequency: 'monthly',
        features: ['Cashless hospitalization', 'Pre & post hospitalization', 'No claim bonus', 'Family floater option'],
        suitabilityReason: `Health insurance is essential. Based on your profile, we recommend a coverage of at least ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.max(500000, profile.annualIncome * 0.5))} to cover medical emergencies.`,
      },
    ],
    coverageAmount: profile.annualIncome * 10 + Math.max(500000, profile.annualIncome * 0.5),
    estimatedPremium: Math.round(profile.annualIncome * 0.03 / 12),
    alternativePlans: [
      {
        type: 'ULIP Plan',
        name: 'ICICI Prudential Signature',
        coverageAmount: profile.annualIncome * 5,
        premiumAmount: Math.round(profile.annualIncome * 0.05 / 12),
        pros: ['Investment + Insurance combined', 'Tax benefits under 80C', 'Fund switch options'],
        cons: ['Higher charges than term plan', 'Returns depend on market', 'Lock-in period of 5 years'],
      },
    ],
    suitabilityScore: profile.goals.includes('family_protection') ? 92 : 85,
    confidenceScore: 80,
    aiExplanation: `Based on your profile analysis, we recommend a comprehensive insurance portfolio. With an annual income of ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(profile.annualIncome)} and ${profile.dependentsCount} dependents, term life insurance with coverage of 10x your annual income should be your priority. Additionally, health insurance provides crucial protection against medical emergencies. The recommended combination offers optimal protection while staying within your budget of ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(profile.budget)}/month.`,
    importantNotes: [
      'These recommendations are AI-generated and should be reviewed by a licensed insurance advisor.',
      'Actual premiums may vary based on medical underwriting and age.',
      'Please read all policy documents carefully before purchasing.',
      'Consider riders like critical illness and accidental death for additional protection.',
      'Review your insurance needs annually or after major life events.',
    ],
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    const body = await request.json()
    const profile: CustomerProfile = body.profile

    // Validate required fields
    if (!profile.fullName) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 })
    }

    // Generate AI recommendation
    let recommendation: InsuranceRecommendation

    try {
      recommendation = await generateInsuranceRecommendation(profile)
    } catch (error) {
      console.log('OpenAI not available, using demo recommendation')
      recommendation = getDemoRecommendation(profile)
    }

    // Save to database only if user is authenticated
    if (user) {
      try {
        // Save customer to database
        const { data: customer } = await supabase
          .from('customers')
          .insert({
            user_id: user.id,
            full_name: profile.fullName,
            email: profile.email || null,
            phone: profile.phone || null,
            date_of_birth: profile.dateOfBirth || null,
            gender: profile.gender || null,
            city: profile.city || null,
            occupation: profile.occupation || null,
            annual_income: profile.annualIncome || 0,
            monthly_income: profile.monthlyIncome || 0,
            savings: profile.savings || 0,
            investments: profile.investments || 0,
            monthly_expenses: profile.monthlyExpenses || 0,
            loans: profile.loans || 0,
            marital_status: profile.maritalStatus || 'single',
            children_count: profile.childrenCount || 0,
            dependents_count: profile.dependentsCount || 0,
            height: profile.height || null,
            weight: profile.weight || null,
            smoking: profile.smoking || false,
            alcohol: profile.alcohol || false,
            existing_diseases: profile.existingDiseases || '',
            existing_insurance: profile.existingInsurance || '',
            goals: profile.goals || [],
            risk_appetite: profile.riskAppetite || 'moderate',
            budget: profile.budget || 10000,
            preferred_premium: profile.preferredPremium || 'monthly',
          })
          .select()
          .single()

        if (customer) {
          // Save recommendation to database
          await supabase
            .from('recommendations')
            .insert({
              user_id: user.id,
              customer_id: customer.id,
              customer_summary: recommendation.customerSummary,
              financial_analysis: recommendation.financialAnalysis,
              risk_analysis: recommendation.riskAnalysis,
              recommended_insurance: recommendation.recommendedInsurance,
              coverage_amount: recommendation.coverageAmount,
              estimated_premium: recommendation.estimatedPremium,
              alternative_plans: recommendation.alternativePlans,
              suitability_score: recommendation.suitabilityScore,
              confidence_score: recommendation.confidenceScore,
              ai_explanation: recommendation.aiExplanation,
              important_notes: recommendation.importantNotes,
            })
        }
      } catch (dbError) {
        console.error('Database save error:', dbError)
        // Continue even if save fails
      }
    }

    // Generate a temporary ID for unauthenticated users
    const tempId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return NextResponse.json({
  success: true,
  recommendation: {
    id: tempId,

    customer_summary: recommendation.customerSummary,
    financial_analysis: recommendation.financialAnalysis,
    risk_analysis: recommendation.riskAnalysis,
    recommended_insurance: recommendation.recommendedInsurance,

    coverage_amount: recommendation.coverageAmount,
    estimated_premium: recommendation.estimatedPremium,
    alternative_plans: recommendation.alternativePlans,

    suitability_score: recommendation.suitabilityScore,
    confidence_score: recommendation.confidenceScore,

    ai_explanation: recommendation.aiExplanation,
    important_notes: recommendation.importantNotes
  }
})
  } catch (error) {
    console.error('Recommendation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ recommendations: [] })
    }

    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get('customerId')

    let query = supabase
      .from('recommendations')
      .select('*, customer:customers(*)')
      .order('created_at', { ascending: false })

    if (customerId) {
      query = query.eq('customer_id', customerId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching recommendations:', error)
      return NextResponse.json({ recommendations: [] })
    }

    return NextResponse.json({ recommendations: data })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ recommendations: [] })
  }
}
