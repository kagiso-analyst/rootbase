import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '../../app/api/weather/alerts/route'

describe('GET /api/weather/alerts', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('rejects missing and invalid coordinates before contacting OpenWeather', async () => {
    vi.stubEnv('OPENWEATHER_API_KEY', 'test-key')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const missingCoordinates = await GET(
      new NextRequest('http://localhost/api/weather/alerts'),
    )
    const invalidCoordinates = await GET(
      new NextRequest('http://localhost/api/weather/alerts?lat=91&lon=0'),
    )

    expect(missingCoordinates.status).toBe(400)
    expect(invalidCoordinates.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('converts an OpenWeather forecast into farm alerts', async () => {
    vi.stubEnv('OPENWEATHER_API_KEY', 'test-key')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      list: Array.from({ length: 8 }, () => ({
        main: { temp_min: -1, temp_max: 37 },
        wind: { speed: 15 },
        rain: { '3h': 3 },
      })),
    }), { status: 200 })))

    const response = await GET(
      new NextRequest('http://localhost/api/weather/alerts?lat=-26.2&lon=28.0'),
    )
    const result = await response.json()

    expect(response.status).toBe(200)
    expect(result.alerts.map((alert: { type: string }) => alert.type)).toEqual([
      'frost',
      'extreme_heat',
      'heavy_rain',
      'strong_wind',
    ])
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/data/2.5/forecast?lat=-26.2&lon=28'),
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
    expect(JSON.stringify(result)).not.toContain('test-key')
  })

  it('reports an invalid OpenWeather key without exposing it', async () => {
    vi.stubEnv('OPENWEATHER_API_KEY', 'test-key')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 401 })))

    const response = await GET(
      new NextRequest('http://localhost/api/weather/alerts?lat=-26.2&lon=28.0'),
    )
    const result = await response.json()

    expect(response.status).toBe(502)
    expect(result.error).toContain('API key')
    expect(JSON.stringify(result)).not.toContain('test-key')
  })
})
