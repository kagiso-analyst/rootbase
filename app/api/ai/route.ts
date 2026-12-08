// app/api/ai/route.ts

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const requestSchema = z.object({
  question: z.string().trim().min(1).max(2000),
  farmId: z.string().uuid(),
})

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const parsed = requestSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: 'A valid question is required' }, { status: 400 })
    }

    const { question, farmId } = parsed.data
    const { data: subscription, error: subscriptionError } = await supabase
      .from('subscriptions')
      .select('plan')
      .eq('user_email', user.email || '')
      .eq('status', 'active')
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order('expires_at', { ascending: false, nullsFirst: true })
      .limit(1)
      .maybeSingle()
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('plan')
      .eq('user_id', user.id)
      .maybeSingle()

    if (subscriptionError && profileError) {
      return NextResponse.json({ error: 'Could not verify AI access.' }, { status: 503 })
    }

    const plan = subscription?.plan || profile?.plan || 'free'
    if (plan !== 'pro' && plan !== 'business') {
      return NextResponse.json(
        { error: 'AI Assistant is available on Pro and Business plans.' },
        { status: 403 },
      )
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'AI Assistant is not configured on this server.' }, { status: 503 })
    }

    const { data: farm } = await supabase
      .from('farms')
      .select('id, name, currency, province')
      .eq('id', farmId)
      .maybeSingle()

    if (!farm) return NextResponse.json({ error: 'Farm not found or access denied.' }, { status: 404 })

    const [incomeResult, expenseResult, cropResult, taskResult, inventoryResult, livestockResult] = await Promise.all([
      supabase.from('income').select('amount').eq('farm_id', farm.id).limit(10000),
      supabase.from('expenses').select('amount').eq('farm_id', farm.id).limit(10000),
      supabase.from('crops').select('crop_name, status').eq('farm_id', farm.id).limit(500),
      supabase.from('tasks').select('status, due_date').eq('farm_id', farm.id).limit(2000),
      supabase.from('inventory_items').select('name, current_quantity, reorder_level').eq('farm_id', farm.id).limit(1000),
      supabase.from('livestock').select('species').eq('farm_id', farm.id).limit(1000),
    ])

    const dataErrors = [
      incomeResult.error,
      expenseResult.error,
      cropResult.error,
      taskResult.error,
      inventoryResult.error,
      livestockResult.error,
    ].filter(Boolean)
    if (dataErrors.length) {
      console.error('AI farm context query failed:', dataErrors)
      return NextResponse.json({ error: 'Could not load farm data for the assistant.' }, { status: 500 })
    }

    const totalIncome = (incomeResult.data || []).reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const totalExpenses = (expenseResult.data || []).reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const now = Date.now()
    const crops = cropResult.data || []
    const tasks = taskResult.data || []
    const inventory = inventoryResult.data || []
    const farmContext = {
      farmName: farm.name,
      province: farm.province,
      currency: farm.currency || 'ZAR',
      income: totalIncome,
      expenses: totalExpenses,
      net: totalIncome - totalExpenses,
      activeCrops: crops.filter((crop) => crop.status === 'active').map((crop) => crop.crop_name),
      overdueTaskCount: tasks.filter((task) =>
        task.status !== 'done' && task.due_date && new Date(task.due_date).getTime() < now,
      ).length,
      lowStockItems: inventory
        .filter((item) => Number(item.reorder_level) > 0 && Number(item.current_quantity) <= Number(item.reorder_level))
        .map((item) => item.name),
      livestockCount: (livestockResult.data || []).length,
    }

    const endpoint = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '')
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
    const completionResponse = await fetch(`${endpoint}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 700,
        messages: [
          {
            role: 'system',
            content: [
              'You are RootBase, a practical farm-management assistant for small and growing farms in Africa.',
              'Use the supplied farm context when relevant. Never claim a record or fact exists unless it appears in that context.',
              'Give concise, actionable guidance, state uncertainty, and ask a follow-up when key details are missing.',
              'For pesticide dosage, veterinary diagnosis, legal, or financial-credit decisions, explain that local professional guidance is needed.',
              `Farm context: ${JSON.stringify(farmContext)}`,
            ].join('\n'),
          },
          { role: 'user', content: question },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    })

    if (!completionResponse.ok) {
      console.error('AI provider returned HTTP', completionResponse.status)
      return NextResponse.json({ error: 'The AI service could not answer right now.' }, { status: 502 })
    }

    const completion = await completionResponse.json() as {
      choices?: Array<{ message?: { content?: string | null } }>
    }
    const answer = completion.choices?.[0]?.message?.content?.trim()
    if (!answer) {
      return NextResponse.json({ error: 'The AI service returned an empty answer.' }, { status: 502 })
    }

    return NextResponse.json({ answer })
    
  } catch (error) {
    console.error('AI error:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}