import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { buildWeatherAlertCandidates } from '../../../../lib/weather-alert-rules'

const CACHE_DURATION = 600

const coordinatesSchema = z.object({
  lat: z.coerce.number().finite().min(-90).max(90),
  lon: z.coerce.number().finite().min(-180).max(180),
})

const forecastSchema = z.object({
  list: z.array(z.object({
    main: z.object({
      temp_min: z.number(),
      temp_max: z.number(),
    }),
    wind: z.object({
      speed: z.number(),
    }),
    rain: z.object({
      '3h': z.number().optional(),
    }).optional(),
  })).min(1),
})

export async function GET(request: NextRequest) {
  const lat = request.nextUrl.searchParams.get('lat')
  const lon = request.nextUrl.searchParams.get('lon')
  if (!lat?.trim() || !lon?.trim()) {
    return NextResponse.json(
      { error: 'Valid latitude and longitude are required.' },
      { status: 400 },
    )
  }

  const coordinates = coordinatesSchema.safeParse({
    lat,
    lon,
  })

  if (!coordinates.success) {
    return NextResponse.json(
      { error: 'Valid latitude and longitude are required.' },
      { status: 400 },
    )
  }

  const apiKey = process.env.OPENWEATHER_API_KEY
  if (!apiKey) {
    console.error('OPENWEATHER_API_KEY is not configured.')
    return NextResponse.json(
      { error: 'Weather service is not configured. Set OPENWEATHER_API_KEY on the server.' },
      { status: 500 },
    )
  }

  try {
    const { lat, lon } = coordinates.data
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&cnt=8&appid=${apiKey}`,
      {
        headers: { Accept: 'application/json' },
        next: { revalidate: CACHE_DURATION },
        signal: AbortSignal.timeout(10000),
      },
    )

    if (response.status === 401) {
      console.error('OpenWeather rejected OPENWEATHER_API_KEY for the weather alert forecast.')
      return NextResponse.json(
        { error: 'OpenWeather rejected the API key. Check that OPENWEATHER_API_KEY is correct and active.' },
        { status: 502 },
      )
    }

    if (!response.ok) {
      console.error(`OpenWeather forecast request failed with status ${response.status}.`)
      return NextResponse.json(
        { error: 'Could not load forecast data for weather alerts.' },
        { status: 502 },
      )
    }

    const forecast = forecastSchema.safeParse(await response.json())
    if (!forecast.success) {
      console.error('OpenWeather returned an unexpected forecast response.')
      return NextResponse.json(
        { error: 'Weather provider returned invalid forecast data.' },
        { status: 502 },
      )
    }

    return NextResponse.json(
      { alerts: buildWeatherAlertCandidates(forecast.data.list) },
      {
        headers: {
          'Cache-Control': `public, max-age=300, s-maxage=${CACHE_DURATION}, stale-while-revalidate=${CACHE_DURATION * 2}`,
        },
      },
    )
  } catch (error) {
    console.error('Weather alert forecast request failed:', error)
    return NextResponse.json(
      { error: 'Could not reach the weather provider. Please try again.' },
      { status: 502 },
    )
  }
}
