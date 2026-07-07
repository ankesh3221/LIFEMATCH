'use client'

import { useState, useEffect, use } from 'react'
import { motion } from 'framer-motion'
import {
  User,
  Wallet,
  Heart,
  Users as UsersIcon,
  Target,
  Gauge,
  ArrowLeft,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'
import { toast } from 'sonner'

interface Customer {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  date_of_birth: string | null
  gender: string | null
  city: string | null
  occupation: string | null
  annual_income: number
  monthly_income: number
  savings: number
  investments: number
  monthly_expenses: number
  loans: number
  marital_status: string
  children_count: number
  dependents_count: number
  height: number | null
  weight: number | null
  smoking: boolean
  alcohol: boolean
  existing_diseases: string
  existing_insurance: string
  goals: string[]
  risk_appetite: string
  budget: number
  preferred_premium: string
  created_at: string
  recommendations: any[]
}

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCustomer()
  }, [resolvedParams.id])

  const fetchCustomer = async () => {
    try {
      const response = await fetch(`/api/customers/${resolvedParams.id}`)
      const data = await response.json()

      if (response.ok) {
        setCustomer(data.customer)
      } else {
        toast.error('Failed to fetch customer')
      }
    } catch (error) {
      toast.error('Failed to fetch customer')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const calculateAge = (dob: string | null) => {
    if (!dob) return null
    const birthDate = new Date(dob)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Customer not found</h2>
        <Link href="/dashboard/customers">
          <Button className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Customers
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/customers">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{customer.full_name}</h1>
            <p className="text-muted-foreground">
              Added on {new Date(customer.created_at).toLocaleDateString('en-IN')}
            </p>
          </div>
        </div>
        <Link href={`/dashboard/recommendations/new?customer=${customer.id}`}>
          <Button className="gap-2">
            <Sparkles className="h-4 w-4" />
            Generate Recommendation
          </Button>
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="stat-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Wallet className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Annual Income</p>
                  <p className="text-xl font-bold">{formatCurrency(customer.annual_income)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="stat-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
                  <User className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Age</p>
                  <p className="text-xl font-bold">{calculateAge(customer.date_of_birth) || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="stat-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                  <Gauge className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Risk Profile</p>
                  <Badge variant={customer.risk_appetite === 'conservative' ? 'secondary' : 'default'}>
                    {customer.risk_appetite}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="stat-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
                  <Sparkles className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Recommendations</p>
                  <p className="text-xl font-bold">{customer.recommendations?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Details */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Personal Information */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-medium">{customer.full_name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Gender</p>
                <p className="font-medium capitalize">{customer.gender || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <p>{customer.email || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <p>{customer.phone || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <p>{customer.city || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <p>{customer.occupation || 'N/A'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial Information */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Financial Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Annual Income</p>
                <p className="font-medium">{formatCurrency(customer.annual_income)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monthly Income</p>
                <p className="font-medium">{formatCurrency(customer.monthly_income)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Savings</p>
                <p className="font-medium">{formatCurrency(customer.savings)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Investments</p>
                <p className="font-medium">{formatCurrency(customer.investments)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monthly Expenses</p>
                <p className="font-medium">{formatCurrency(customer.monthly_expenses)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Loans</p>
                <p className="font-medium">{formatCurrency(customer.loans)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Family Information */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UsersIcon className="h-5 w-5" />
              Family Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Marital Status</p>
                <p className="font-medium capitalize">{customer.marital_status}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Children</p>
                <p className="font-medium">{customer.children_count}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Dependents</p>
                <p className="font-medium">{customer.dependents_count}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Health Information */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Health Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Height</p>
                <p className="font-medium">{customer.height ? `${customer.height} cm` : 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Weight</p>
                <p className="font-medium">{customer.weight ? `${customer.weight} kg` : 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Smoking</p>
                <Badge variant={customer.smoking ? 'destructive' : 'secondary'}>
                  {customer.smoking ? 'Yes' : 'No'}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Alcohol</p>
                <Badge variant={customer.alcohol ? 'warning' : 'secondary'}>
                  {customer.alcohol ? 'Yes' : 'No'}
                </Badge>
              </div>
            </div>
            {customer.existing_diseases && (
              <div>
                <p className="text-sm text-muted-foreground">Existing Conditions</p>
                <p className="font-medium">{customer.existing_diseases}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Goals */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Insurance Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(customer.goals) && customer.goals.length > 0 ? (
                customer.goals.map((goal) => (
                  <Badge key={goal} variant="secondary" className="capitalize">
                    {goal.replace(/_/g, ' ')}
                  </Badge>
                ))
              ) : (
                <p className="text-muted-foreground">No goals specified</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Risk Profile */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-5 w-5" />
              Risk Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Risk Appetite</p>
                <Badge variant={customer.risk_appetite === 'conservative' ? 'secondary' : 'default'}>
                  {customer.risk_appetite}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Budget</p>
                <p className="font-medium">{formatCurrency(customer.budget)}/month</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Preferred Premium</p>
                <p className="font-medium capitalize">{customer.preferred_premium}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
