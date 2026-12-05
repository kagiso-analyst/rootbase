import { describe, expect, it } from 'vitest'
import { buildWeatherAlertCandidates, type ForecastPeriod } from '../../lib/weather-alert-rules'

function makeForecast(
  overrides: Partial<ForecastPeriod> = {},
): ForecastPeriod[] {
  return Array.from({ length: 8 }, () => ({
    main: { temp_min: 12, temp_max: 24 },
    wind: { speed: 2 },
    ...overrides,
  }))
}

describe('buildWeatherAlertCandidates', () => {
  it('creates relevant alerts from the next 24 hours of forecast data', () => {
    const forecast = makeForecast({
      main: { temp_min: -1, temp_max: 37 },
      wind: { speed: 15 },
      rain: { '3h': 3 },
    })

    expect(buildWeatherAlertCandidates(forecast).map(({ type }) => type)).toEqual([
      'frost',
      'extreme_heat',
      'heavy_rain',
      'strong_wind',
    ])
  })

  it('does not alert at or below thresholds and ignores forecast periods after 24 hours', () => {
    const forecast = makeForecast({
      main: { temp_min: 2, temp_max: 35 },
      wind: { speed: 40 / 3.6 },
      rain: { '3h': 2.5 },
    })
    forecast.push({
      main: { temp_min: -5, temp_max: 40 },
      wind: { speed: 20 },
      rain: { '3h': 50 },
    })

    expect(buildWeatherAlertCandidates(forecast)).toEqual([])
  })

  it('returns no alerts when no forecast periods are available', () => {
    expect(buildWeatherAlertCandidates([])).toEqual([])
  })
})
