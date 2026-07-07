'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Search, Eye, FileText, TrendingUp, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

interface Recommendation {
  id: string
  customer_id: string
  created_at: string
  suitability_score: number
  confidence_score: number
  coverage_amount: number
  estimated_premium: number
  recommended_insurance: any[]
  customer: {
    full_name: string
    email: string | null
  }
}

export default function HistoryPage() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    fetchRecommendations()
  }, [sortBy])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/recommendations')
      const data = await response.json()

      if (response.ok) {
        let recs = data.recommendations || []

        // Sort
        switch (sortBy) {
          case 'newest':
            recs.sort((a: Recommendation, b: Recommendation) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            )
            break
          case 'oldest':
            recs.sort((a: Recommendation, b: Recommendation) =>
              new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            )
            break
          case 'score':
            recs.sort((a: Recommendation, b: Recommendation) => b.suitability_score - a.suitability_score)
            break
        }

        setRecommendations(recs)
      } else {
        toast.error('Failed to fetch recommendations')
      }
    } catch (error) {
      toast.error('Failed to fetch recommendations')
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const filteredRecommendations = recommendations.filter((rec) =>
    rec.customer?.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Recommendation History</h1>
        <p className="text-muted-foreground">View all generated AI recommendations</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by customer name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="score">Highest Score</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="stat-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{recommendations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <TrendingUp className="h-8 w-8 text-success" />
              <div>
                <p className="text-sm text-muted-foreground">Avg. Score</p>
                <p className="text-2xl font-bold">
                  {recommendations.length > 0
                    ? Math.round(
                        recommendations.reduce((sum, r) => sum + r.suitability_score, 0) /
                          recommendations.length
                      )
                    : 0}
                  %
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Calendar className="h-8 w-8 text-accent" />
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">
                  {recommendations.filter((r) => {
                    const date = new Date(r.created_at)
                    const now = new Date()
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
                  }).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <TrendingUp className="h-8 w-8 text-warning" />
              <div>
                <p className="text-sm text-muted-foreground">Avg. Coverage</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(
                    recommendations.length > 0
                      ? recommendations.reduce((sum, r) => sum + r.coverage_amount, 0) /
                          recommendations.length
                      : 0
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : filteredRecommendations.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No recommendations found</h3>
            <p className="text-muted-foreground">
              {search ? 'Try adjusting your search' : 'Start by generating your first recommendation'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredRecommendations.map((rec, index) => (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="glass-card card-hover">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{rec.customer?.full_name || 'Unknown'}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {rec.recommended_insurance?.[0]?.type || 'Insurance'}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span>{formatDate(rec.created_at)}</span>
                        <span>Coverage: {formatCurrency(rec.coverage_amount)}</span>
                        <span>Premium: {formatCurrency(rec.estimated_premium)}/mo</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-center px-4">
                        <div className="text-2xl font-bold text-success">{Math.round(rec.suitability_score)}%</div>
                        <p className="text-xs text-muted-foreground">Suitability</p>
                      </div>
                      <div className="text-center px-4">
                        <div className="text-2xl font-bold text-primary">{Math.round(rec.confidence_score)}%</div>
                        <p className="text-xs text-muted-foreground">Confidence</p>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
