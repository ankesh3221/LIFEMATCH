'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useRouter } from 'next/navigation'
import {
  User,
  Wallet,
  Heart,
  Users,
  Target,
  Gauge,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Check,
  Loader2,
  Shield,
  TrendingUp,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'

const STEPS = [
  { id: 1, name: 'Personal Information', icon: User },
  { id: 2, name: 'Financial Information', icon: Wallet },
  { id: 3, name: 'Family Information', icon: Users },
  { id: 4, name: 'Health Information', icon: Heart },
  { id: 5, name: 'Goals', icon: Target },
  { id: 6, name: 'Risk Profile', icon: Gauge },
]

const goalOptions = [
  { id: 'family_protection', label: 'Family Protection', description: 'Ensure financial security for your loved ones' },
  { id: 'retirement', label: 'Retirement Planning', description: 'Build a corpus for a comfortable retirement' },
  { id: 'wealth_creation', label: 'Wealth Creation', description: 'Grow your wealth over time' },
  { id: 'tax_saving', label: 'Tax Saving', description: 'Reduce tax liability through investments' },
  { id: 'child_education', label: "Child's Education", description: 'Save for your children\'s education' },
  { id: 'critical_illness', label: 'Critical Illness Cover', description: 'Protection against serious diseases' },
]

const personalInfoSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  city: z.string().optional(),
  occupation: z.string().optional(),
})

const financialInfoSchema = z.object({
  annualIncome: z.coerce.number().min(0, 'Annual income must be positive'),
  monthlyIncome: z.coerce.number().min(0, 'Monthly income must be positive'),
  savings: z.coerce.number().min(0, 'Savings must be positive'),
  investments: z.coerce.number().min(0, 'Investments must be positive'),
  monthlyExpenses: z.coerce.number().min(0, 'Monthly expenses must be positive'),
  loans: z.coerce.number().min(0, 'Loans must be positive'),
})

const familyInfoSchema = z.object({
  maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed']),
  childrenCount: z.coerce.number().min(0).int(),
  dependentsCount: z.coerce.number().min(0).int(),
})

const healthInfoSchema = z.object({
  height: z.coerce.number().min(50).max(300).optional(),
  weight: z.coerce.number().min(20).max(500).optional(),
  smoking: z.boolean(),
  alcohol: z.boolean(),
  existingDiseases: z.string().optional(),
  existingInsurance: z.string().optional(),
})

const goalsSchema = z.object({
  goals: z.array(z.string()).min(1, 'Select at least one goal'),
})

const riskProfileSchema = z.object({
  riskAppetite: z.enum(['conservative', 'moderate', 'aggressive']),
  budget: z.coerce.number().min(1000, 'Budget must be at least Rs 1,000'),
  preferredPremium: z.enum(['monthly', 'quarterly', 'half-yearly', 'yearly']),
})

const formSchema = personalInfoSchema
  .merge(financialInfoSchema)
  .merge(familyInfoSchema)
  .merge(healthInfoSchema)
  .merge(goalsSchema)
  .merge(riskProfileSchema)

type FormData = z.infer<typeof formSchema>

interface RecommendationResult {
  id: string
  customer_summary: {
    name: string
    age: number
    occupation: string
    financialStatus: string
    familyStatus: string
  }
  financial_analysis: {
    totalIncome: number
    totalExpenses: number
    savingsRatio: number
    debtToIncome: number
    investableSurplus: number
    financialHealth: string
  }
  risk_analysis: {
    overallRisk: string
    healthRisk: string
    financialRisk: string
    lifestyleRisk: string
    factors: string[]
  }
  recommended_insurance: Array<{
    type: string
    name: string
    provider: string
    coverageAmount: number
    premiumAmount: number
    premiumFrequency: string
    features: string[]
    suitabilityReason: string
  }>
  coverage_amount: number
  estimated_premium: number
  alternative_plans: Array<{
    type: string
    name: string
    coverageAmount: number
    premiumAmount: number
    pros: string[]
    cons: string[]
  }>
  suitability_score: number
  confidence_score: number
  ai_explanation: string
  important_notes: string[]
}

export function RecommendationForm() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<RecommendationResult | null>(null)

  const methods = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      city: '',
      occupation: '',
      annualIncome: 0,
      monthlyIncome: 0,
      savings: 0,
      investments: 0,
      monthlyExpenses: 0,
      loans: 0,
      maritalStatus: 'single',
      childrenCount: 0,
      dependentsCount: 0,
      smoking: false,
      alcohol: false,
      existingDiseases: '',
      existingInsurance: '',
      goals: [],
      riskAppetite: 'moderate',
      budget: 10000,
      preferredPremium: 'monthly',
    },
  })

  const { register, handleSubmit, watch, setValue, trigger, formState: { errors } } = methods

  const progress = ((currentStep - 1) / STEPS.length) * 100

  const selectedGoals = watch('goals')

  const handleNext = async () => {
    let isValid = false
    switch (currentStep) {
      case 1:
        isValid = await trigger(['fullName'])
        break
      case 2:
        isValid = await trigger(['annualIncome', 'monthlyIncome'])
        break
      case 3:
        isValid = await trigger(['maritalStatus'])
        break
      case 4:
        isValid = true
        break
      case 5:
        isValid = await trigger(['goals'])
        break
      case 6:
        isValid = await trigger(['riskAppetite', 'budget'])
        break
      default:
        isValid = true
    }

    if (isValid || currentStep === STEPS.length) {
      if (currentStep < STEPS.length) {
        setCurrentStep(currentStep + 1)
      }
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      toast.info('Generating AI Recommendation...')

      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: data }),
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to generate recommendation')
      }

      toast.success('AI Recommendation generated successfully!')
      setResult(responseData.recommendation)
    } catch (error) {
      console.error('Error:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to generate recommendation')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  // Render result if available
  if (result) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Success Header */}
        <Card className="glass-card border-success/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <Check className="h-8 w-8 text-success" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Recommendation Generated!</h2>
                <p className="text-muted-foreground">AI has analyzed {result?.customer_summary?.name ?? "Customer"}'s profile</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scores */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Suitability Score</p>
                  <p className="text-4xl font-bold text-success">{Math.round(result.suitability_score)}%</p>
                </div>
                <TrendingUp className="h-12 w-12 text-success" />
              </div>
              <Progress value={result.suitability_score} className="mt-4 h-2" />
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Confidence Score</p>
                  <p className="text-4xl font-bold text-primary">{Math.round(result.confidence_score)}%</p>
                </div>
                <Shield className="h-12 w-12 text-primary" />
              </div>
              <Progress value={result.confidence_score} className="mt-4 h-2" />
            </CardContent>
          </Card>
        </div>

        {/* Customer Summary */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Customer Profile Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{result?.customer_summary?.name ?? "Customer"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Age</p>
                <p className="font-medium">{result.customer_summary.age} years</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Occupation</p>
                <p className="font-medium">{result.customer_summary.occupation || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Family Status</p>
                <p className="font-medium">{result.customer_summary.familyStatus}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial Analysis */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Financial Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Annual Income</p>
                <p className="text-xl font-bold">{formatCurrency(result.financial_analysis.totalIncome)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Annual Expenses</p>
                <p className="text-xl font-bold">{formatCurrency(result.financial_analysis.totalExpenses)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Savings Ratio</p>
                <p className="text-xl font-bold">{result.financial_analysis.savingsRatio}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Debt-to-Income</p>
                <p className="text-xl font-bold">{result.financial_analysis.debtToIncome}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Investable Surplus</p>
                <p className="text-xl font-bold">{formatCurrency(result.financial_analysis.investableSurplus)}/mo</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Financial Health</p>
                <Badge variant={result.financial_analysis.financialHealth === 'excellent' ? 'default' : 'secondary'}>
                  {result.financial_analysis.financialHealth}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Analysis */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Risk Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              {[
                { label: 'Overall Risk', value: result.risk_analysis.overallRisk },
                { label: 'Health Risk', value: result.risk_analysis.healthRisk },
                { label: 'Financial Risk', value: result.risk_analysis.financialRisk },
                { label: 'Lifestyle Risk', value: result.risk_analysis.lifestyleRisk },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <Badge variant={item.value === 'Low' ? 'default' : item.value === 'High' ? 'destructive' : 'secondary'}>
                    {item.value}
                  </Badge>
                </div>
              ))}
            </div>
            {result.risk_analysis.factors?.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Risk Factors:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {result.risk_analysis.factors.map((factor, i) => (
                    <li key={i}>{factor}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recommended Insurance */}
        <Card className="glass-card border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Recommended Insurance Plans
            </CardTitle>
            <CardDescription>
              Total Coverage: {formatCurrency(result.coverage_amount)} | Estimated Premium: {formatCurrency(result.estimated_premium)}/month
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.recommended_insurance?.map((plan, index) => (
              <div key={index} className="p-4 rounded-lg border bg-card">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <Badge variant="default" className="mb-2">{plan.type}</Badge>
                    <h4 className="font-semibold">{plan.name}</h4>
                    <p className="text-sm text-muted-foreground">{plan.provider}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">{formatCurrency(plan.coverageAmount)}</p>
                    <p className="text-sm text-muted-foreground">Coverage</p>
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="grid gap-2 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Premium</p>
                    <p className="font-medium">{formatCurrency(plan.premiumAmount)}/{plan.premiumFrequency}</p>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-medium">Why this plan?</p>
                  <p className="text-sm text-muted-foreground">{plan.suitabilityReason}</p>
                </div>
                {plan.features?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-medium">Key Features:</p>
                    <ul className="list-disc list-inside text-sm text-muted-foreground">
                      {plan.features.map((feature, i) => (
                        <li key={i}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* AI Explanation */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>AI Recommendation Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">{result.ai_explanation}</p>
          </CardContent>
        </Card>

        {/* Important Notes */}
        <Card className="glass-card border-warning/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              Important Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
              {result.important_notes?.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button variant="outline" onClick={() => setResult(null)}>
            Generate Another
          </Button>
          <Button onClick={() => router.push('/dashboard/history')}>
            View History
          </Button>
        </div>
      </motion.div>
    )
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-xl font-semibold mb-2">Personal Information</h3>
              <p className="text-muted-foreground text-sm">Tell us about yourself</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input id="fullName" {...register('fullName')} placeholder="Enter full name" />
                {errors.fullName && (
                  <p className="text-sm text-destructive">{errors.fullName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register('email')} placeholder="Email address" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register('phone')} placeholder="Phone number" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth</Label>
                <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select onValueChange={(value) => setValue('gender', value as 'male' | 'female' | 'other')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" {...register('city')} placeholder="City" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="occupation">Occupation</Label>
                <Input id="occupation" {...register('occupation')} placeholder="Occupation" />
              </div>
            </div>
          </motion.div>
        )

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-xl font-semibold mb-2">Financial Information</h3>
              <p className="text-muted-foreground text-sm">Help us understand your financial situation</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="annualIncome">Annual Income (Rs) *</Label>
                <Input id="annualIncome" type="number" {...register('annualIncome')} placeholder="e.g., 1200000" />
                {errors.annualIncome && (
                  <p className="text-sm text-destructive">{errors.annualIncome.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthlyIncome">Monthly Income (Rs) *</Label>
                <Input id="monthlyIncome" type="number" {...register('monthlyIncome')} placeholder="e.g., 100000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="savings">Total Savings (Rs)</Label>
                <Input id="savings" type="number" {...register('savings')} placeholder="e.g., 500000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="investments">Investments (Rs)</Label>
                <Input id="investments" type="number" {...register('investments')} placeholder="e.g., 200000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthlyExpenses">Monthly Expenses (Rs)</Label>
                <Input id="monthlyExpenses" type="number" {...register('monthlyExpenses')} placeholder="e.g., 50000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loans">Outstanding Loans (Rs)</Label>
                <Input id="loans" type="number" {...register('loans')} placeholder="e.g., 3000000" />
              </div>
            </div>
          </motion.div>
        )

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-xl font-semibold mb-2">Family Information</h3>
              <p className="text-muted-foreground text-sm">Tell us about your family</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Marital Status *</Label>
                <Select onValueChange={(value) => setValue('maritalStatus', value as any)} defaultValue="single">
                  <SelectTrigger>
                    <SelectValue placeholder="Select marital status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                    <SelectItem value="divorced">Divorced</SelectItem>
                    <SelectItem value="widowed">Widowed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="childrenCount">Number of Children</Label>
                <Input id="childrenCount" type="number" {...register('childrenCount')} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dependentsCount">Number of Dependents</Label>
                <Input id="dependentsCount" type="number" {...register('dependentsCount')} placeholder="e.g., 2" />
              </div>
            </div>
          </motion.div>
        )

      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-xl font-semibold mb-2">Health Information</h3>
              <p className="text-muted-foreground text-sm">Help us assess your health profile</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="height">Height (cm)</Label>
                <Input id="height" type="number" {...register('height')} placeholder="e.g., 170" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input id="weight" type="number" {...register('weight')} placeholder="e.g., 70" />
              </div>
              <div className="space-y-2">
                <Label>Do you smoke?</Label>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="smoking"
                      checked={watch('smoking')}
                      onCheckedChange={(checked) => setValue('smoking', !!checked)}
                    />
                    <Label htmlFor="smoking" className="font-normal">Yes, I smoke</Label>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Do you consume alcohol?</Label>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="alcohol"
                      checked={watch('alcohol')}
                      onCheckedChange={(checked) => setValue('alcohol', !!checked)}
                    />
                    <Label htmlFor="alcohol" className="font-normal">Yes, I drink</Label>
                  </div>
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="existingDiseases">Existing Diseases / Medical Conditions</Label>
                <Textarea
                  id="existingDiseases"
                  {...register('existingDiseases')}
                  placeholder="List any existing medical conditions (e.g., diabetes, hypertension)"
                  rows={3}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="existingInsurance">Existing Insurance Policies</Label>
                <Textarea
                  id="existingInsurance"
                  {...register('existingInsurance')}
                  placeholder="List any existing insurance policies with coverage amounts"
                  rows={3}
                />
              </div>
            </div>
          </motion.div>
        )

      case 5:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-xl font-semibold mb-2">Insurance Goals</h3>
              <p className="text-muted-foreground text-sm">What are your primary insurance goals? *</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {goalOptions.map((goal) => (
                <div
                  key={goal.id}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedGoals.includes(goal.id)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    const goals = selectedGoals.includes(goal.id)
                      ? selectedGoals.filter((g) => g !== goal.id)
                      : [...selectedGoals, goal.id]
                    setValue('goals', goals)
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 h-5 w-5 rounded-full border flex items-center justify-center ${
                      selectedGoals.includes(goal.id)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-muted-foreground'
                    }`}>
                      {selectedGoals.includes(goal.id) && <Check className="h-3 w-3" />}
                    </div>
                    <div>
                      <p className="font-medium">{goal.label}</p>
                      <p className="text-xs text-muted-foreground">{goal.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {errors.goals && (
              <p className="text-sm text-destructive">{errors.goals.message}</p>
            )}
          </motion.div>
        )

      case 6:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-xl font-semibold mb-2">Risk Profile</h3>
              <p className="text-muted-foreground text-sm">Tell us about your risk appetite and budget</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>Risk Appetite *</Label>
                <RadioGroup
                  value={watch('riskAppetite')}
                  onValueChange={(value) => setValue('riskAppetite', value as any)}
                  className="grid gap-3 md:grid-cols-3"
                >
                  {[
                    { value: 'conservative', label: 'Conservative', desc: 'Prefer stable returns, low risk' },
                    { value: 'moderate', label: 'Moderate', desc: 'Balanced approach, medium risk' },
                    { value: 'aggressive', label: 'Aggressive', desc: 'High growth potential, high risk' },
                  ].map((option) => (
                    <div
                      key={option.value}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        watch('riskAppetite') === option.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setValue('riskAppetite', option.value as any)}
                    >
                      <div className="flex items-start gap-3">
                        <RadioGroupItem value={option.value} id={option.value} />
                        <div>
                          <p className="font-medium">{option.label}</p>
                          <p className="text-xs text-muted-foreground">{option.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget">Monthly Budget for Premium (Rs) *</Label>
                <Input id="budget" type="number" {...register('budget')} placeholder="e.g., 10000" />
                {errors.budget && (
                  <p className="text-sm text-destructive">{errors.budget.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Preferred Premium Payment Frequency *</Label>
                <Select
                  onValueChange={(value) => setValue('preferredPremium', value as any)}
                  defaultValue="monthly"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="half-yearly">Half-Yearly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Progress */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center ${index < STEPS.length - 1 ? 'flex-1' : ''}`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                      currentStep > step.id
                        ? 'border-primary bg-primary text-primary-foreground'
                        : currentStep === step.id
                          ? 'border-primary bg-background text-primary'
                          : 'border-muted text-muted-foreground'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <step.icon className="h-5 w-5" />
                    )}
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 mx-2 transition-all ${
                        currentStep > step.id ? 'bg-primary' : 'bg-muted'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1].name}
            </p>
          </div>
        </div>

        {/* Form Content */}
        <Card className="p-6 glass-card">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>

          {currentStep === STEPS.length ? (
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate AI Recommendation
                </>
              )}
            </Button>
          ) : (
            <Button type="button" onClick={handleNext} className="gap-2">
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  )
}
