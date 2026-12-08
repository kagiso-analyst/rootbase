export type WeatherData = {
  temp: number
  feelsLike: number
  humidity: number
  windSpeed: number
  description: string
  icon: string
  city: string
  country: string
  sunrise: number
  sunset: number
  forecast: ForecastDay[]
}

export type ForecastDay = {
  date: string
  dayName: string
  tempMin: number
  tempMax: number
  description: string
  icon: string
  humidity: number
  windSpeed: number
  rainChance: number
}

type WeatherApiResponse = {
  current?: {
    cod?: number
    main: { temp: number; feels_like: number; humidity: number }
    wind: { speed: number }
    weather: Array<{ description: string; icon: string }>
    name: string
    sys: { country: string; sunrise: number; sunset: number }
  }
  forecast?: {
    list?: Array<{
      dt_txt: string
      dt: number
      main: { temp: number; humidity: number }
      weather: Array<{ description: string; icon: string }>
      wind: { speed: number }
      pop?: number
    }>
  } | null
  error?: string
  retryAfter?: number
}

type ForecastItem = NonNullable<NonNullable<WeatherApiResponse['forecast']>['list']>[number]

function getWeatherRequestError(status: number, message?: string, retryAfter?: number) {
  if (status === 401 && message?.toLowerCase().includes('openweather')) {
    return 'OpenWeather rejected the server API key. Check that the key is active.'
  }
  if (status === 401) {
    return 'You are not signed in. Please sign in again to load weather.'
  }
  if (status === 429) {
    const waitSeconds = Math.max(1, Math.ceil(retryAfter || 60))
    return `RootBase is temporarily limiting requests. Please retry in about ${waitSeconds} seconds.`
  }
  if (status === 500 && message?.toLowerCase().includes('not configured')) {
    return 'Weather is not configured on this server. Set OPENWEATHER_API_KEY and restart or redeploy.'
  }
  if (message) return message
  return `Weather request failed (HTTP ${status}).`
}

export async function fetchWeather(lat: number, lon: number, forceRefresh = false): Promise<WeatherData> {
  try {
    const params = new URLSearchParams({ lat: lat.toFixed(2), lon: lon.toFixed(2) })
    const res = await fetch(`/api/weather?${params}`, { cache: forceRefresh ? 'reload' : 'default' })
    const json = await res.json().catch(() => null) as WeatherApiResponse | null

    if (!res.ok) {
      throw new Error(getWeatherRequestError(res.status, json?.error, json?.retryAfter))
    }
    if (!json?.current || (json.current.cod !== undefined && json.current.cod !== 200)) {
      throw new Error(json?.error || 'Weather provider returned incomplete current conditions.')
    }

    const current = json.current
    const forecastData = json.forecast?.list || []

    const dailyMap: Record<string, ForecastItem[]> = {}
    forecastData.forEach((item) => {
      const date = item.dt_txt.split(' ')[0]
      if (!dailyMap[date]) dailyMap[date] = []
      dailyMap[date].push(item)
    })

    const forecast: ForecastDay[] = Object.entries(dailyMap)
      .slice(0, 7)
      .map(([date, items]) => {
        const temps = items.map((item) => item.main.temp)
        const noon = items.find((item) => item.dt_txt.includes('12:00')) || items[0]
        const avgRain = items.some((item) => (item.pop ?? 0) > 0)
          ? Math.round((items.reduce((sum, item) => sum + (item.pop ?? 0), 0) / items.length) * 100)
          : 0
        return {
          date,
          dayName: new Date(date).toLocaleDateString('en-ZA', { weekday: 'short' }),
          tempMin: Math.round(Math.min(...temps)),
          tempMax: Math.round(Math.max(...temps)),
          description: noon.weather[0].description,
          icon: noon.weather[0].icon,
          humidity: noon.main.humidity,
          windSpeed: Math.round(noon.wind.speed * 3.6),
          rainChance: avgRain,
        }
      })

    return {
      temp: Math.round(current.main.temp),
      feelsLike: Math.round(current.main.feels_like),
      humidity: current.main.humidity,
      windSpeed: Math.round(current.wind.speed * 3.6),
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      city: current.name,
      country: current.sys.country,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
      forecast,
    }
  } catch (error) {
    console.error('Weather request failed:', error)
    if (error instanceof TypeError) {
      throw new Error('Could not connect to the weather service. Check your internet connection and try again.')
    }
    throw error
  }
}

export async function searchCity(query: string): Promise<{ lat: number; lon: number }> {
  const res = await fetch(`/api/weather?q=${encodeURIComponent(query)}`)
  const data = await res.json().catch(() => null) as
    | Array<{ lat: number; lon: number }>
    | { error?: string; retryAfter?: number }
    | null

  if (!res.ok) {
    const message = !Array.isArray(data) ? data?.error : undefined
    const retryAfter = !Array.isArray(data) ? data?.retryAfter : undefined
    throw new Error(getWeatherRequestError(res.status, message, retryAfter))
  }
  if (!Array.isArray(data) || !data[0]) {
    throw new Error('No matching locations were returned. Try another spelling.')
  }
  return { lat: data[0].lat, lon: data[0].lon }
}

export function getWeatherEmoji(description: string): string {
  const d = description.toLowerCase()
  if (d.includes('thunder')) return '⛈️'
  if (d.includes('drizzle')) return '🌦️'
  if (d.includes('rain')) return '🌧️'
  if (d.includes('snow')) return '❄️'
  if (d.includes('mist') || d.includes('fog') || d.includes('haze')) return '🌫️'
  if (d.includes('clear')) return '☀️'
  if (d.includes('few clouds')) return '🌤️'
  if (d.includes('scattered')) return '⛅'
  if (d.includes('cloud')) return '☁️'
  return '🌡️'
}

export function getFarmingAdvice(weather: WeatherData): string[] {
  const advice: string[] = []
  const desc = weather.description.toLowerCase()
  const temp = weather.temp
  const humidity = weather.humidity
  const wind = weather.windSpeed

  if (desc.includes('rain') || desc.includes('drizzle')) {
    advice.push('🌧️ Rain expected — avoid spraying today')
    advice.push('💧 Check drainage channels and low-lying fields')
  }
  if (desc.includes('thunder')) {
    advice.push('⛈️ Storm warning — secure equipment and livestock')
    advice.push('🚫 Do not operate machinery in lightning conditions')
  }
  if (temp > 35) {
    advice.push('🌡️ Extreme heat — increase livestock water supply')
    advice.push('💧 Monitor irrigation — high evaporation today')
    advice.push('🕕 Schedule heavy outdoor work for early morning')
  }
  if (temp < 5) {
    advice.push('🥶 Near-freezing temperatures — protect sensitive crops')
    advice.push('🐄 Ensure livestock have adequate shelter and feed')
  }
  if (wind > 30) {
    advice.push('💨 High winds — avoid spraying (drift risk)')
    advice.push('🌱 Check young plants and seedlings for wind damage')
  }
  if (humidity > 80 && !desc.includes('rain')) {
    advice.push('💦 High humidity — monitor for fungal diseases')
    advice.push('🍅 Check tomatoes and grapes for blight conditions')
  }
  if (humidity < 30) {
    advice.push('🏜️ Very dry conditions — increase irrigation frequency')
    advice.push('🔥 High fire risk — clear dry brush around buildings')
  }
  if (advice.length === 0) {
    advice.push('Good conditions for most farm activities today')
    advice.push('🌱 Ideal weather for planting, spraying, and field work')
  }

  return advice
}

export const AFRICAN_CITIES = [
  { region: 'Southern Africa', name: 'Johannesburg', country: 'South Africa', lat: -26.2041, lon: 28.0473 },
  { region: 'Southern Africa', name: 'Cape Town', country: 'South Africa', lat: -33.9249, lon: 18.4241 },
  { region: 'Southern Africa', name: 'Durban', country: 'South Africa', lat: -29.8587, lon: 31.0218 },
  { region: 'Southern Africa', name: 'Pretoria', country: 'South Africa', lat: -25.7479, lon: 28.2293 },
  { region: 'Southern Africa', name: 'Bloemfontein', country: 'South Africa', lat: -29.0852, lon: 26.1596 },
  { region: 'Southern Africa', name: 'Gqeberha', country: 'South Africa', lat: -33.9608, lon: 25.6022 },
  { region: 'Southern Africa', name: 'Polokwane', country: 'South Africa', lat: -23.9045, lon: 29.4688 },
  { region: 'Southern Africa', name: 'Mbombela', country: 'South Africa', lat: -25.4745, lon: 30.9703 },
  { region: 'Southern Africa', name: 'Kimberley', country: 'South Africa', lat: -28.7323, lon: 24.7622 },
  { region: 'Southern Africa', name: 'George', country: 'South Africa', lat: -33.9636, lon: 22.4597 },
  { region: 'Southern Africa', name: 'Upington', country: 'South Africa', lat: -28.4478, lon: 21.2561 },
  { region: 'Southern Africa', name: 'Rustenburg', country: 'South Africa', lat: -25.6674, lon: 27.2423 },
  { region: 'Southern Africa', name: 'Tzaneen', country: 'South Africa', lat: -23.8333, lon: 30.1667 },
  { region: 'Southern Africa', name: 'Windhoek', country: 'Namibia', lat: -22.5609, lon: 17.0658 },
  { region: 'Southern Africa', name: 'Gaborone', country: 'Botswana', lat: -24.6282, lon: 25.9231 },
  { region: 'Southern Africa', name: 'Maseru', country: 'Lesotho', lat: -29.3151, lon: 27.4869 },
  { region: 'Southern Africa', name: 'Mbabane', country: 'Eswatini', lat: -26.3054, lon: 31.1367 },
  { region: 'Southern Africa', name: 'Maputo', country: 'Mozambique', lat: -25.9692, lon: 32.5732 },
  { region: 'Southern Africa', name: 'Harare', country: 'Zimbabwe', lat: -17.8252, lon: 31.0335 },
  { region: 'Southern Africa', name: 'Bulawayo', country: 'Zimbabwe', lat: -20.1325, lon: 28.6265 },
  { region: 'Southern Africa', name: 'Lusaka', country: 'Zambia', lat: -15.3875, lon: 28.3228 },
  { region: 'Southern Africa', name: 'Livingstone', country: 'Zambia', lat: -17.8419, lon: 25.8544 },
  { region: 'Southern Africa', name: 'Lilongwe', country: 'Malawi', lat: -13.9626, lon: 33.7741 },
  { region: 'Southern Africa', name: 'Luanda', country: 'Angola', lat: -8.839, lon: 13.2894 },
  { region: 'East Africa', name: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219 },
  { region: 'East Africa', name: 'Mombasa', country: 'Kenya', lat: -4.0435, lon: 39.6682 },
  { region: 'East Africa', name: 'Kisumu', country: 'Kenya', lat: -0.0917, lon: 34.768 },
  { region: 'East Africa', name: 'Kampala', country: 'Uganda', lat: 0.3476, lon: 32.5825 },
  { region: 'East Africa', name: 'Kigali', country: 'Rwanda', lat: -1.9441, lon: 30.0619 },
  { region: 'East Africa', name: 'Dar es Salaam', country: 'Tanzania', lat: -6.7924, lon: 39.2083 },
  { region: 'East Africa', name: 'Arusha', country: 'Tanzania', lat: -3.3869, lon: 36.683 },
  { region: 'East Africa', name: 'Addis Ababa', country: 'Ethiopia', lat: 8.9806, lon: 38.7578 },
  { region: 'East Africa', name: 'Mekelle', country: 'Ethiopia', lat: 13.4967, lon: 39.4753 },
  { region: 'East Africa', name: 'Juba', country: 'South Sudan', lat: 4.8594, lon: 31.5713 },
  { region: 'East Africa', name: 'Mogadishu', country: 'Somalia', lat: 2.0469, lon: 45.3182 },
  { region: 'West Africa', name: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792 },
  { region: 'West Africa', name: 'Abuja', country: 'Nigeria', lat: 9.0765, lon: 7.3986 },
  { region: 'West Africa', name: 'Kano', country: 'Nigeria', lat: 12.0022, lon: 8.592 },
  { region: 'West Africa', name: 'Accra', country: 'Ghana', lat: 5.6037, lon: -0.187 },
  { region: 'West Africa', name: 'Kumasi', country: 'Ghana', lat: 6.6885, lon: -1.6244 },
  { region: 'West Africa', name: 'Dakar', country: 'Senegal', lat: 14.7167, lon: -17.4677 },
  { region: 'West Africa', name: 'Bamako', country: 'Mali', lat: 12.6392, lon: -8.0029 },
  { region: 'West Africa', name: 'Ouagadougou', country: 'Burkina Faso', lat: 12.3714, lon: -1.5197 },
  { region: 'West Africa', name: 'Abidjan', country: "Cote d'Ivoire", lat: 5.36, lon: -4.0083 },
  { region: 'West Africa', name: 'Tamale', country: 'Ghana', lat: 9.4034, lon: -0.8424 },
  { region: 'West Africa', name: 'Lome', country: 'Togo', lat: 6.1725, lon: 1.2314 },
  { region: 'West Africa', name: 'Cotonou', country: 'Benin', lat: 6.3703, lon: 2.3912 },
  { region: 'West Africa', name: 'Niamey', country: 'Niger', lat: 13.5116, lon: 2.1254 },
  { region: 'Central Africa', name: 'Kinshasa', country: 'DR Congo', lat: -4.4419, lon: 15.2663 },
  { region: 'Central Africa', name: 'Lubumbashi', country: 'DR Congo', lat: -11.6876, lon: 27.5026 },
  { region: 'Central Africa', name: 'Yaounde', country: 'Cameroon', lat: 3.848, lon: 11.5021 },
  { region: 'Central Africa', name: 'Douala', country: 'Cameroon', lat: 4.0511, lon: 9.7679 },
  { region: 'Central Africa', name: 'Brazzaville', country: 'Republic of the Congo', lat: -4.2634, lon: 15.2429 },
  { region: 'Central Africa', name: 'Libreville', country: 'Gabon', lat: 0.4162, lon: 9.4673 },
  { region: 'Central Africa', name: "N'Djamena", country: 'Chad', lat: 12.1348, lon: 15.0557 },
  { region: 'Central Africa', name: 'Bangui', country: 'Central African Republic', lat: 4.3947, lon: 18.5582 },
  { region: 'North Africa', name: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357 },
  { region: 'North Africa', name: 'Alexandria', country: 'Egypt', lat: 31.2001, lon: 29.9187 },
  { region: 'North Africa', name: 'Tunis', country: 'Tunisia', lat: 36.8065, lon: 10.1815 },
  { region: 'North Africa', name: 'Algiers', country: 'Algeria', lat: 36.7538, lon: 3.0588 },
  { region: 'North Africa', name: 'Casablanca', country: 'Morocco', lat: 33.5731, lon: -7.5898 },
  { region: 'North Africa', name: 'Marrakech', country: 'Morocco', lat: 31.6295, lon: -7.9811 },
  { region: 'North Africa', name: 'Rabat', country: 'Morocco', lat: 34.0209, lon: -6.8416 },
  { region: 'North Africa', name: 'Tripoli', country: 'Libya', lat: 32.8872, lon: 13.1913 },
]

export const AFRICAN_CITY_REGIONS = [
  'Southern Africa',
  'East Africa',
  'West Africa',
  'Central Africa',
  'North Africa',
] as const
