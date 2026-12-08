// app/(dashboard)/finances/reports/page.tsx

'use client'

import { useState, useEffect, useCallback } from 'react'
import {TrendingUp, TrendingDown, DollarSign, BarChart2,ArrowUpRight, ArrowDownRight, Calendar, Filter,Download, RefreshCw, Sparkles, FileText} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { formatZAR } from '@/lib/utils'
import { useFarm } from '@/lib/farm-context'
import Link from 'next/link'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line} from 'recharts'
import { FinancialReportPDF } from '@/components/export/FinancialReportPDF'
import { PDFDownloadLink } from '@react-pdf/renderer'

type Transaction = {
  id: string
  type: 'income' | 'expense'
  category: string | null
  description: string | null
  amount: number
  currency: string
  date: string
  buyer_name?: string | null
  farm_id: string | null
}

type MonthlySummary = {
  month: string
  income: number
  expenses: number
  profit: number
}

export default function FinancialReportsPage() {
  // ===== AUTH STATE =====
  const [user, setUser] = useState<any>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const supabase = createClient()

  // ===== FARM CONTEXT =====
  const { currentFarm, farms, loading: farmLoading } = useFarm()

  // ===== DATA STATE =====
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [startDate, setStartDate] = useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - 3)
    return d.toISOString().split('T')[0]
  })
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0])
  const [activeFilter, setActiveFilter] = useState<'all' | 'income' | 'expense'>('all')
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary[]>([])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [dateRangeType, setDateRangeType] = useState<'preset' | 'custom'>('preset')
  const [showAllFarms, setShowAllFarms] = useState(false)
  const hasMixedFarmCurrencies = new Set(farms.map((farm) => farm.currency || 'ZAR')).size > 1

  // ===== CHECK AUTH =====
  useEffect(() => {
    async function checkAuth() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
      } catch (err) {
        console.error('Auth check error:', err)
        setAuthError('Failed to authenticate. Please refresh the page.')
      } finally {
        setAuthChecked(true)
      }
    }
    checkAuth()
  }, [supabase])

  // ===== FETCH DATA =====
  const fetchData = useCallback(async () => {
    if ((!currentFarm && !showAllFarms) || !user || farms.length === 0) {
      setTransactions([])
      setMonthlySummary([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const farmIds = showAllFarms ? farms.map((farm) => farm.id) : [currentFarm!.id]
      const [incomeRes, expensesRes] = await Promise.all([
        supabase
          .from('income')
          .select('*')
          .eq('user_id', user.id)
          .in('farm_id', farmIds)
          .gte('date', startDate)
          .lte('date', endDate)
          .order('date', { ascending: false }),
        supabase
          .from('expenses')
          .select('*')
          .eq('user_id', user.id)
          .in('farm_id', farmIds)
          .gte('date', startDate)
          .lte('date', endDate)
          .order('date', { ascending: false }),
      ])

      if (incomeRes.error) throw new Error('Failed to fetch income: ' + incomeRes.error.message)
      if (expensesRes.error) throw new Error('Failed to fetch expenses: ' + expensesRes.error.message)

      const incomeData: Transaction[] = (incomeRes.data || []).map(r => ({
        id: r.id,
        type: 'income' as const,
        category: r.category ?? 'Other',
        description: r.description ?? '',
        amount: parseFloat(String(r.amount)) || 0,
        currency: r.currency || farms.find((farm) => farm.id === r.farm_id)?.currency || 'ZAR',
        date: r.date,
        buyer_name: r.buyer_name ?? null,
        farm_id: r.farm_id ?? null,
      }))

      const expenseData: Transaction[] = (expensesRes.data || []).map(r => ({
        id: r.id,
        type: 'expense' as const,
        category: r.category ?? 'Other',
        description: r.description ?? '',
        amount: parseFloat(String(r.amount)) || 0,
        currency: r.currency || farms.find((farm) => farm.id === r.farm_id)?.currency || 'ZAR',
        date: r.date,
        farm_id: r.farm_id ?? null,
      }))

      const all = [...incomeData, ...expenseData].map(t => ({
        ...t,
        currency: t.currency || farms.find((farm) => farm.id === t.farm_id)?.currency || 'ZAR',
      })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      setTransactions(all)

      // Build monthly summary
      const monthMap: Record<string, { income: number; expenses: number }> = {}
      all.forEach(t => {
        const month = t.date.slice(0, 7)
        if (!monthMap[month]) monthMap[month] = { income: 0, expenses: 0 }
        if (t.type === 'income') monthMap[month].income += t.amount
        else monthMap[month].expenses += t.amount
      })

      const summary = Object.entries(monthMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, data]) => ({
          month: new Date(month + '-01').toLocaleString('default', { month: 'short', year: '2-digit' }),
          income: data.income,
          expenses: data.expenses,
          profit: data.income - data.expenses,
        }))

      setMonthlySummary(summary)
      
    } catch (err) {
      console.error('Finance error:', err)
      setError(err instanceof Error ? err.message : 'Failed to load financial data. Please try again.')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [startDate, endDate, currentFarm, farms, showAllFarms, user, supabase])

  useEffect(() => {
    if (authChecked && user) {
      fetchData()
    }
  }, [authChecked, user, fetchData])

  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel(`financial-reports-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'income', filter: `user_id=eq.${user.id}` }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses', filter: `user_id=eq.${user.id}` }, fetchData)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchData, supabase, user])

  // ===== REFRESH HANDLER =====
  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchData()
  }

  // ===== CALCULATIONS =====
  const income = transactions.filter(t => t.type === 'income')
  const expenses = transactions.filter(t => t.type === 'expense')
  const totalIncome = income.reduce((s, t) => s + t.amount, 0)
  const totalExpenses = expenses.reduce((s, t) => s + t.amount, 0)
  const netProfit = totalIncome - totalExpenses
  const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0'
  const isProfit = netProfit >= 0

  const expensesByCategory = expenses
  .filter(e => e.category !== null && e.category !== undefined)
  .reduce((acc, e) => {
    const category = e.category as string
    acc[category] = (acc[category] || 0) + e.amount
    return acc
  }, {} as Record<string, number>)

const incomeByCategory = income
  .filter(i => i.category !== null && i.category !== undefined)
  .reduce((acc, i) => {
    const category = i.category as string
    acc[category] = (acc[category] || 0) + i.amount
    return acc
  }, {} as Record<string, number>)

  const filtered = transactions.filter(t =>
    activeFilter === 'all' ? true : t.type === activeFilter
  )

  const PRESET_RANGES = [
    { label: 'This Month', days: 0, type: 'month' },
    { label: 'Last 3 Months', months: 3 },
    { label: 'Last 6 Months', months: 6 },
    { label: 'This Year', days: 0, type: 'year' },
    { label: 'All Time', days: 0, type: 'all' },
  ]

  function applyPreset(preset: typeof PRESET_RANGES[0]) {
    const today = new Date()
    const end = today.toISOString().split('T')[0]
    let start = ''

    if (preset.type === 'month') {
      start = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`
    } else if (preset.type === 'year') {
      start = `${today.getFullYear()}-01-01`
    } else if (preset.type === 'all') {
      start = '2020-01-01'
    } else {
      const d = new Date()
      d.setMonth(d.getMonth() - (preset.months || 3))
      d.setDate(1)
      start = d.toISOString().split('T')[0]
    }

    setStartDate(start)
    setEndDate(end)
  }

  // ===== EXPORT CSV =====
  const handleExportCSV = () => {
    if (transactions.length === 0) return
    
    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Currency', 'Buyer', 'Farm']
    const escapeCsv = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
    const rows = filtered.map(t => [
      t.date,
      t.type,
      t.category,
      t.description,
      t.type === 'income' ? t.amount : -t.amount,
        t.currency,
      t.buyer_name || '',
      showAllFarms ? (farms.find((farm) => farm.id === t.farm_id)?.name || '') : (currentFarm?.name || '')
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(escapeCsv).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financial_report_${currentFarm?.name || 'farm'}_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // ===== PDF EXPORT HANDLER =====
  const handleExportPDF = () => {
    const filteredIncome = filtered.filter((transaction) => transaction.type === 'income')
    const filteredExpenses = filtered.filter((transaction) => transaction.type === 'expense')
    const filteredIncomeTotal = filteredIncome.reduce((sum, transaction) => sum + transaction.amount, 0)
    const filteredExpenseTotal = filteredExpenses.reduce((sum, transaction) => sum + transaction.amount, 0)
    const filteredNet = filteredIncomeTotal - filteredExpenseTotal
    const pdfData = {
      startDate,
      endDate,
      totalIncome: filteredIncomeTotal,
      totalExpenses: filteredExpenseTotal,
      net: filteredNet,
      isProfit: filteredNet >= 0,
      profitMargin: filteredIncomeTotal > 0 ? ((filteredNet / filteredIncomeTotal) * 100).toFixed(1) : '0',
      farmName: showAllFarms ? 'All farms' : currentFarm?.name || 'Farm',
      currency: currentFarm?.currency || 'ZAR',
      income: filteredIncome.map((transaction) => ({
        ...transaction,
        farm_name: farms.find((farm) => farm.id === transaction.farm_id)?.name || null,
      })),
      expenses: filteredExpenses.map((transaction) => ({
        ...transaction,
        farm_name: farms.find((farm) => farm.id === transaction.farm_id)?.name || null,
      })),
    }
    return <FinancialReportPDF data={pdfData} />
  }

  // ===== LOADING STATE =====
  if (!authChecked || farmLoading || (loading && !isRefreshing)) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#2D6A4F] border-t-transparent mx-auto mb-3"></div>
          <p className="text-sm text-gray-400">
            {!authChecked ? 'Checking authentication...' : 
             farmLoading ? 'Loading farms...' : 'Loading financial data...'}
          </p>
        </div>
      </div>
    )
  }

  // ===== NOT LOGGED IN =====
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-semibold text-[#1B4332] mb-2">Please Log In</h2>
        <p className="text-sm text-gray-500">You need to be logged in to view financial reports.</p>
        <Link href="/login">
          <Button className="mt-4 bg-[#2D6A4F] hover:bg-[#1B4332] text-white">
            Go to Login
          </Button>
        </Link>
      </div>
    )
  }

  // ===== NO FARM SELECTED =====
  if (!currentFarm && farms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-4">🏠</div>
        <h2 className="text-xl font-semibold text-[#1B4332] mb-2">No Farm Selected</h2>
        <p className="text-sm text-gray-500">Please select a farm to view financial reports.</p>
        <Link href="/settings">
          <Button className="mt-4 bg-[#2D6A4F] hover:bg-[#1B4332] text-white">
            Go to Settings
          </Button>
        </Link>
      </div>
    )
  }

  // ===== ERROR STATE =====
  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#1B4332]">Financial Reports</h1>
            <p className="text-gray-500 text-sm mt-1">Complete financial overview</p>
          </div>
        </div>
        <Card className="shadow-sm border-red-200 bg-red-50">
          <CardContent className="py-4 px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-red-500 text-lg">⚠️</span>
              </div>
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <Button 
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={handleRefresh}
            >
              <RefreshCw size={14} className="mr-2" /> Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ===== ACTUAL PAGE =====
  return (
    <div className="space-y-6 px-4 sm:px-0">
      {/* Header with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#1B4332]">Financial Reports</h1>
            <Badge className="bg-[#D8F3DC] text-[#2D6A4F] text-xs font-medium">
              📊 {showAllFarms ? 'All farms' : currentFarm?.name}
            </Badge>
          </div>
          <p className="text-gray-500 text-sm mt-1">
            Complete financial overview — all transactions, summaries and trends
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            className="border-[#2D6A4F] text-[#2D6A4F] hover:bg-[#D8F3DC]"
            onClick={handleExportCSV}
            disabled={transactions.length === 0}
          >
            <Download size={14} className="mr-2" />
            Export CSV
          </Button>
          
          {/* PDF Export Button */}
          <PDFDownloadLink
            document={handleExportPDF()}
            fileName={`financial_report_${showAllFarms ? 'all-farms' : currentFarm?.name || 'farm'}_${new Date().toISOString().split('T')[0]}.pdf`}
          >
            {({ loading }) => (
              <Button
                variant="outline"
                className="border-[#2D6A4F] text-[#2D6A4F] hover:bg-[#D8F3DC]"
                disabled={loading || transactions.length === 0}
              >
                <FileText size={14} className="mr-2" />
                {loading ? 'Loading...' : 'Export PDF'}
              </Button>
            )}
          </PDFDownloadLink>

          <Button
            variant="outline"
            className="border-[#2D6A4F] text-[#2D6A4F] hover:bg-[#D8F3DC]"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw size={14} className={`mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button
            variant="outline"
            className="border-[#2D6A4F] text-[#2D6A4F] hover:bg-[#D8F3DC]"
            onClick={() => setShowAllFarms((value) => !value)}
            disabled={hasMixedFarmCurrencies}
          >
            {showAllFarms ? 'Current farm only' : 'All farms'}
          </Button>
          {hasMixedFarmCurrencies && (
            <p className="max-w-48 text-xs text-gray-500">Choose one farm for reports because currencies differ.</p>
          )}
        </div>
      </div>

      {/* Date range */}
      <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-gray-500 font-medium">From</Label>
              <Input type="date" value={startDate}
                onChange={(e) => setStartDate((e.target as HTMLInputElement).value)}
                className="w-36 border-gray-200 focus:border-[#2D6A4F] focus:ring-[#2D6A4F]" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-500 font-medium">To</Label>
              <Input type="date" value={endDate}
                onChange={(e) => setEndDate((e.target as HTMLInputElement).value)}
                className="w-36 border-gray-200 focus:border-[#2D6A4F] focus:ring-[#2D6A4F]" />
            </div>
            <Button className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white h-9 shadow-sm" onClick={handleRefresh}>
              <Filter size={14} className="mr-1" /> Apply
            </Button>
            <div className="flex gap-2 flex-wrap">
              {PRESET_RANGES.map(preset => (
                <button
                  key={preset.label}
                  onClick={() => applyPreset(preset)}
                  className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-500 hover:border-[#2D6A4F] hover:text-[#2D6A4F] hover:bg-[#D8F3DC]/20 transition-all duration-200"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category breakdowns */}
      {(Object.keys(expensesByCategory).length > 0 || Object.keys(incomeByCategory).length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Object.keys(incomeByCategory).length > 0 && (
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-green-600 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                    <TrendingUp size={14} className="text-green-600" />
                  </div>
                  Income by Category
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(incomeByCategory)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, amount]) => {
                    const pct = totalIncome > 0 ? Math.round((amount / totalIncome) * 100) : 0
                    return (
                      <div key={cat} className="group">
                        <div className="flex flex-col gap-0.5 text-xs mb-1 sm:flex-row sm:items-center sm:justify-between">
                          <span className="min-w-0 break-words text-gray-600 font-medium">{cat}</span>
                          <span className="shrink-0 font-medium text-green-600 sm:text-right">{formatZAR(amount, currentFarm?.currency)} ({pct}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-green-400 to-green-500 h-1.5 rounded-full transition-all duration-500 group-hover:opacity-80" 
                            style={{ width: `${pct}%` }} 
                          />
                        </div>
                      </div>
                    )
                  })}
              </CardContent>
            </Card>
          )}

          {Object.keys(expensesByCategory).length > 0 && (
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-red-500 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                    <TrendingDown size={14} className="text-red-500" />
                  </div>
                  Expenses by Category
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(expensesByCategory)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, amount]) => {
                    const pct = totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0
                    return (
                      <div key={cat} className="group">
                        <div className="flex flex-col gap-0.5 text-xs mb-1 sm:flex-row sm:items-center sm:justify-between">
                          <span className="min-w-0 break-words text-gray-600 font-medium">{cat}</span>
                          <span className="shrink-0 font-medium text-red-500 sm:text-right">{formatZAR(amount, currentFarm?.currency)} ({pct}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-red-400 to-red-500 h-1.5 rounded-full transition-all duration-500 group-hover:opacity-80" 
                            style={{ width: `${pct}%` }} 
                          />
                        </div>
                      </div>
                    )
                  })}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="shadow-sm border-0 bg-gradient-to-br from-green-50 to-white">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500">Total Income</p>
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <ArrowUpRight size={16} className="text-green-600" />
              </div>
            </div>
            <p className="break-all text-2xl font-bold text-green-600">{formatZAR(totalIncome, currentFarm?.currency)}</p>
            <p className="text-xs text-gray-400 mt-1">{income.length} transactions</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-0 bg-gradient-to-br from-red-50 to-white">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500">Total Expenses</p>
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <ArrowDownRight size={16} className="text-red-500" />
              </div>
            </div>
            <p className="break-all text-2xl font-bold text-red-500">{formatZAR(totalExpenses, currentFarm?.currency)}</p>
            <p className="text-xs text-gray-400 mt-1">{expenses.length} transactions</p>
          </CardContent>
        </Card>
        <Card className={`shadow-sm border-0 bg-gradient-to-br ${isProfit ? 'from-[#D8F3DC] to-white' : 'from-red-50 to-white'}`}>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500">Net {isProfit ? 'Profit' : 'Loss'}</p>
              <div className={`w-8 h-8 rounded-full ${isProfit ? 'bg-[#D8F3DC]' : 'bg-red-100'} flex items-center justify-center`}>
                <DollarSign size={16} className={isProfit ? 'text-[#2D6A4F]' : 'text-red-500'} />
              </div>
            </div>
            <p className={`break-all text-2xl font-bold ${isProfit ? 'text-[#2D6A4F]' : 'text-red-500'}`}>
              {isProfit ? '+' : '-'}{formatZAR(Math.abs(netProfit), currentFarm?.currency)}
            </p>
            <p className="text-xs text-gray-400 mt-1">Margin: {profitMargin}%</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-0 bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500">Avg Monthly</p>
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <BarChart2 size={16} className="text-blue-600" />
              </div>
            </div>
            <p className="break-all text-2xl font-bold text-[#1B4332]">
              {formatZAR(monthlySummary.length > 0 ? netProfit / monthlySummary.length : 0, currentFarm?.currency)}
            </p>
            <p className="text-xs text-gray-400 mt-1">Net profit/month</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {monthlySummary.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-gray-700">Income vs Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlySummary}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={v => formatZAR(Number(v), currentFarm?.currency)} />
                  <Tooltip 
                    formatter={(v) => [formatZAR(Number(v), currentFarm?.currency), '']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB' }}
                  />
                  <Bar dataKey="income" name="Income" fill="#52B788" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#F87171" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-gray-700">Profit / Loss Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={monthlySummary}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={v => formatZAR(Number(v), currentFarm?.currency)} />
                  <Tooltip 
                    formatter={(v) => [formatZAR(Number(v), currentFarm?.currency), 'Net Profit']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="profit" 
                    name="Net Profit"
                    stroke="#2D6A4F" 
                    strokeWidth={3} 
                    dot={{ fill: '#2D6A4F', r: 4, strokeWidth: 2, stroke: '#fff' }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Transaction ledger */}
      <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm overflow-hidden">
        <CardHeader className="border-b border-gray-100">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2 text-gray-700">
              <Calendar size={16} className="text-[#2D6A4F]" />
              Transaction Ledger
              <Badge variant="outline" className="text-xs font-normal">
                {filtered.length} records
              </Badge>
            </CardTitle>
            <div className="flex gap-1 p-1 bg-gray-50 rounded-lg">
              {(['all', 'income', 'expense'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`text-xs px-3 py-1.5 rounded-md transition-all capitalize font-medium ${
                    activeFilter === f
                      ? 'bg-[#2D6A4F] text-white shadow-sm'
                      : 'text-gray-500 hover:text-[#2D6A4F] hover:bg-white'
                  }`}
                >
                  {f === 'all' ? 'All' : f === 'income' ? 'Income' : 'Expenses'}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <BarChart2 size={24} className="opacity-30" />
              </div>
              <p className="text-sm font-medium">No transactions found</p>
              <p className="text-xs mt-1">Try selecting a wider date range</p>
            </div>
          ) : (
            <>
              {/* Running balance header */}
              <div className="hidden grid-cols-4 px-6 py-2.5 bg-gray-50/80 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider sm:grid">
                <span>Date</span>
                <span className="col-span-2">Description</span>
                <span className="text-right">Amount</span>
              </div>

              {/* Calculate running balance */}
              {(() => {
                let balance = 0
                const withBalance = filtered.map(t => {
                  if (t.type === 'income') balance += t.amount
                  else balance -= t.amount
                  return { ...t, runningBalance: balance }
                }).reverse()

                return withBalance.reverse().map((t) => (
                  <div
                    key={t.id}
                    className="grid grid-cols-1 gap-1 px-4 py-3 border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-sm sm:grid-cols-4 sm:gap-0 sm:px-6"
                  >
                    <div className="text-xs text-gray-400 self-center font-mono sm:col-span-1">{t.date}</div>
                    <div className="self-center min-w-0 sm:col-span-2">
                      <p className="break-words font-medium text-gray-800">{t.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge className={`text-xs font-medium ${t.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {t.category}
                        </Badge>
                        {t.buyer_name && (
                          <span className="text-xs text-gray-400">• {t.buyer_name}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-left self-center sm:text-right">
                      <p className={`font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                        {t.type === 'income' ? '+' : '-'}{formatZAR(t.amount, currentFarm?.currency)}
                      </p>
                      <p className={`text-xs mt-0.5 font-mono ${t.runningBalance >= 0 ? 'text-gray-400' : 'text-red-400'}`}>
                        Bal: {formatZAR(t.runningBalance, currentFarm?.currency)}
                      </p>
                    </div>
                  </div>
                ))
              })()}

              {/* Totals footer */}
              <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-200">
                <div className="grid grid-cols-1 gap-3 text-center max-w-2xl mx-auto sm:grid-cols-3 sm:gap-4">
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-400 font-medium">Total Income</p>
                    <p className="text-sm font-bold text-green-600">+{formatZAR(totalIncome, currentFarm?.currency)}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-400 font-medium">Total Expenses</p>
                    <p className="text-sm font-bold text-red-500">-{formatZAR(totalExpenses, currentFarm?.currency)}</p>
                  </div>
                  <div className={`bg-white rounded-lg p-3 shadow-sm ${isProfit ? 'border-l-4 border-[#52B788]' : 'border-l-4 border-red-400'}`}>
                    <p className="text-xs text-gray-400 font-medium">Net {isProfit ? 'Profit' : 'Loss'}</p>
                    <p className={`text-sm font-bold ${isProfit ? 'text-[#2D6A4F]' : 'text-red-500'}`}>
                      {isProfit ? '+' : '-'}{formatZAR(Math.abs(netProfit), currentFarm?.currency)}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Income statement */}
      <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-base font-semibold text-gray-700">Income Statement</CardTitle>
          <p className="text-xs text-gray-400 font-medium">{startDate} to {endDate}</p>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-1 max-w-2xl mx-auto">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-sm font-semibold text-gray-700 uppercase tracking-wider">INCOME</span>
            </div>
            {Object.entries(incomeByCategory).sort((a,b) => b[1]-a[1]).map(([cat, amt]) => (
              <div key={cat} className="flex justify-between py-1.5 pl-4 hover:bg-gray-50 rounded transition-colors">
                <span className="text-sm text-gray-600">{cat}</span>
                <span className="text-sm text-green-600 font-medium">{formatZAR(amt, currentFarm?.currency)}</span>
              </div>
            ))}
            <div className="flex justify-between py-2 border-t-2 border-green-200 mt-1 font-semibold">
              <span className="text-sm text-gray-700">Total Income</span>
              <span className="text-sm text-green-600">{formatZAR(totalIncome, currentFarm?.currency)}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-gray-200 mt-4">
              <span className="text-sm font-semibold text-gray-700 uppercase tracking-wider">EXPENSES</span>
            </div>
            {Object.entries(expensesByCategory).sort((a,b) => b[1]-a[1]).map(([cat, amt]) => (
              <div key={cat} className="flex justify-between py-1.5 pl-4 hover:bg-gray-50 rounded transition-colors">
                <span className="text-sm text-gray-600">{cat}</span>
                <span className="text-sm text-red-500 font-medium">{formatZAR(amt, currentFarm?.currency)}</span>
              </div>
            ))}
            <div className="flex justify-between py-2 border-t-2 border-red-200 mt-1 font-semibold">
              <span className="text-sm text-gray-700">Total Expenses</span>
              <span className="text-sm text-red-500">{formatZAR(totalExpenses, currentFarm?.currency)}</span>
            </div>

            <div className={`flex justify-between py-3 border-t-2 mt-4 px-4 rounded-lg ${isProfit ? 'bg-[#D8F3DC] border-[#52B788]' : 'bg-red-50 border-red-300'}`}>
              <span className={`text-base font-bold ${isProfit ? 'text-[#1B4332]' : 'text-red-700'}`}>
                NET {isProfit ? 'PROFIT' : 'LOSS'}
              </span>
              <span className={`text-base font-bold ${isProfit ? 'text-[#2D6A4F]' : 'text-red-500'}`}>
                {formatZAR(Math.abs(netProfit), currentFarm?.currency)}
              </span>
            </div>

            <div className="flex justify-between py-1 px-4">
              <span className="text-xs text-gray-400 font-medium">Profit Margin</span>
              <span className={`text-xs font-semibold ${isProfit ? 'text-[#2D6A4F]' : 'text-red-500'}`}>
                {profitMargin}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}