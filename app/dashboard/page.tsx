'use client'

import { motion } from 'framer-motion'
import {
  Users,
  Sparkles,
  TrendingUp,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Brain,
  Shield,
  Calculator,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  LineChart,
  Line,
} from 'recharts'

const stats = [
  {
    title: 'Total Customers',
    value: '248',
    change: '+12.5%',
    changeType: 'positive' as const,
    icon: Users,
    color: 'bg-blue-500',
  },
  {
    title: 'Recommendations',
    value: '1,847',
    change: '+23.1%',
    changeType: 'positive' as const,
    icon: Sparkles,
    color: 'bg-emerald-500',
  },
  {
    title: 'Avg. Suitability',
    value: '87.6%',
    change: '+4.2%',
    changeType: 'positive' as const,
    icon: TrendingUp,
    color: 'bg-violet-500',
  },
  {
    title: 'Avg. Coverage',
    value: '₹85.2L',
    change: '+8.7%',
    changeType: 'positive' as const,
    icon: IndianRupee,
    color: 'bg-amber-500',
  },
]

const riskDistribution = [
  { name: 'Low Risk', value: 35, color: '#22c55e' },
  { name: 'Moderate', value: 45, color: '#f59e0b' },
  { name: 'High Risk', value: 20, color: '#ef4444' },
]

const ageDistribution = [
  { range: '18-25', count: 45 },
  { range: '26-35', count: 89 },
  { range: '36-45', count: 67 },
  { range: '46-55', count: 34 },
  { range: '56+', count: 13 },
]

const goalDistribution = [
  { goal: 'Family Protection', count: 124 },
  { goal: 'Retirement', count: 89 },
  { goal: 'Wealth Creation', count: 156 },
  { goal: 'Tax Saving', count: 201 },
  { goal: 'Child Education', count: 78 },
]

const recentCustomers = [
  { name: 'Rahul Sharma', email: 'rahul@email.com', date: '2024-03-15', status: 'Analyzed' },
  { name: 'Priya Patel', email: 'priya@email.com', date: '2024-03-14', status: 'Pending' },
  { name: 'Amit Kumar', email: 'amit@email.com', date: '2024-03-14', status: 'Analyzed' },
  { name: 'Sneha Reddy', email: 'sneha@email.com', date: '2024-03-13', status: 'Analyzed' },
]

const recentRecommendations = [
  { customer: 'Rahul Sharma', type: 'Term Life', coverage: '₹1 Cr', score: 92, date: '2024-03-15' },
  { customer: 'Amit Kumar', type: 'Health + Term', coverage: '₹75L', score: 88, date: '2024-03-14' },
  { customer: 'Sneha Reddy', type: 'ULIP', coverage: '₹50L', score: 85, date: '2024-03-13' },
  { customer: 'Vikram Singh', type: 'Endowment', coverage: '₹25L', score: 79, date: '2024-03-12' },
]

const monthlyTrend = [
  { month: 'Jan', customers: 45, recommendations: 123 },
  { month: 'Feb', customers: 52, recommendations: 145 },
  { month: 'Mar', customers: 61, recommendations: 178 },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Card className="stat-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.color}`}>
                  <stat.icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className={`text-xs flex items-center gap-1 mt-1 ${
                  stat.changeType === 'positive' ? 'text-success' : 'text-destructive'
                }`}>
                  {stat.changeType === 'positive' ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Age Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ageDistribution}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="range" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.6 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Goal Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={goalDistribution} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis type="number" className="text-xs" />
                    <YAxis dataKey="goal" type="category" className="text-xs" width={100} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.7 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Monthly Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="customers" stroke="hsl(var(--primary))" strokeWidth={2} />
                    <Line type="monotone" dataKey="recommendations" stroke="hsl(var(--accent))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Tables */}
      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.8 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Recent Customers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentCustomers.map((customer) => (
                  <div key={customer.email} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">{customer.date}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        customer.status === 'Analyzed'
                          ? 'bg-success/10 text-success'
                          : 'bg-warning/10 text-warning'
                      }`}>
                        {customer.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.9 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Recent Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentRecommendations.map((rec, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{rec.customer}</p>
                      <p className="text-xs text-muted-foreground">{rec.type} • {rec.coverage}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-success" />
                        <span className="text-sm font-medium text-success">{rec.score}%</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{rec.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
