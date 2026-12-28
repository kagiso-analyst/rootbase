import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '../../app/api/weather/route'

describe('GET /api/weather', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('explains that the server API key must be configured when weather is unavailable', async () => {
    vi.stubEnv('OPENWEATHER_API_KEY', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await GET(
      new NextRequest('http://localhost/api/weather?lat=-26.2&lon=28.0'),
    )
    const result = await response.json()

    expect(response.status).toBe(500)
    expect(result.error).toContain('Set OPENWEATHER_API_KEY on the server')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
