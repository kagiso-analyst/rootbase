import { createClient } from '@/lib/supabase/client'
import type { WeatherAlertCandidate, WeatherAlertType } from '@/lib/weather-alert-rules'

export type WeatherAlert = {
  id: string
  type: WeatherAlertType | 'severe_weather'
  title: string
  description: string
  severity: 'warning' | 'watch' | 'advisory'
  date: string
  farm_id: string
  user_id: string
  is_read: boolean
}

export async function checkWeatherAlerts(
  lat: number,
  lon: number,
  farmId: string,
  userId: string,
): Promise<WeatherAlert[]> {
  const coordinates = new URLSearchParams({ lat: lat.toFixed(2), lon: lon.toFixed(2) })
  const response = await fetch(`/api/weather/alerts?${coordinates}`)
  const result = await response.json() as {
    alerts?: WeatherAlertCandidate[]
    error?: string
  }

  if (!response.ok) {
    throw new Error(result.error || 'Failed to check weather alerts.')
  }

  if (!result.alerts) {
    throw new Error('Weather alert service returned an invalid response.')
  }

  const supabase = createClient()
  const today = new Date().toISOString().split('T')[0]
  const newAlerts: WeatherAlert[] = []

  for (const candidate of result.alerts) {
    const { data: existing, error: lookupError } = await supabase
      .from('weather_alerts')
      .select('id')
      .eq('farm_id', farmId)
      .eq('user_id', userId)
      .eq('type', candidate.type)
      .eq('date', today)
      .maybeSingle()

    if (lookupError) throw lookupError
    if (existing) continue

    const { data: inserted, error: insertError } = await supabase
      .from('weather_alerts')
      .insert([{
        type: candidate.type,
        title: candidate.title,
        description: candidate.description,
        severity: candidate.severity,
        date: today,
        farm_id: farmId,
        user_id: userId,
        is_read: false,
      }])
      .select('*')
      .single()

    if (insertError) throw insertError
    newAlerts.push({
      ...inserted,
      type: candidate.type,
      severity: candidate.severity,
    })
  }

  return newAlerts
}
