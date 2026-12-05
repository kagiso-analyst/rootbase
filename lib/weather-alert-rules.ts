export type WeatherAlertType = 'frost' | 'heavy_rain' | 'extreme_heat' | 'strong_wind'

export type WeatherAlertCandidate = {
  type: WeatherAlertType
  title: string
  description: string
  severity: 'warning' | 'watch'
}

export type ForecastPeriod = {
  main: {
    temp_min: number
    temp_max: number
  }
  wind: {
    speed: number
  }
  rain?: {
    '3h'?: number
  }
}

export function buildWeatherAlertCandidates(
  periods: ForecastPeriod[],
): WeatherAlertCandidate[] {
  const nextDay = periods.slice(0, 8)
  if (nextDay.length === 0) return []

  const minTemperature = Math.min(...nextDay.map((period) => period.main.temp_min))
  const maxTemperature = Math.max(...nextDay.map((period) => period.main.temp_max))
  const rainfall = nextDay.reduce((total, period) => total + (period.rain?.['3h'] ?? 0), 0)
  const maxWindSpeed = Math.max(...nextDay.map((period) => period.wind.speed)) * 3.6
  const alerts: WeatherAlertCandidate[] = []

  if (minTemperature < 2) {
    alerts.push({
      type: 'frost',
      title: 'Frost Warning',
      description: `Temperatures may drop to ${Math.round(minTemperature)}°C in the next 24 hours. Protect sensitive crops and livestock.`,
      severity: 'warning',
    })
  }

  if (maxTemperature > 35) {
    alerts.push({
      type: 'extreme_heat',
      title: 'Extreme Heat Warning',
      description: `Temperatures may reach ${Math.round(maxTemperature)}°C in the next 24 hours. Ensure livestock have adequate water.`,
      severity: 'warning',
    })
  }

  if (rainfall > 20) {
    alerts.push({
      type: 'heavy_rain',
      title: 'Heavy Rain Warning',
      description: `More than 20mm of rain may fall in the next 24 hours. Plan harvesting and spraying accordingly.`,
      severity: 'watch',
    })
  }

  if (maxWindSpeed > 40) {
    alerts.push({
      type: 'strong_wind',
      title: 'Strong Wind Warning',
      description: `Wind speeds may reach ${Math.round(maxWindSpeed)}km/h in the next 24 hours. Secure equipment and avoid spraying.`,
      severity: 'watch',
    })
  }

  return alerts
}
