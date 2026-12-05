// app/page.tsx

import Link from 'next/link'
import Image from 'next/image'
import { 
  Check, BarChart2, CheckSquare, BookOpen, Package, Cloud, 
  PawPrint, Wrench, Leaf, Sparkles, Rocket, TrendingUp,
  ArrowRight, Play, Users, Zap, Star, Building2, Sun, Wind, Camera
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans">

      {/* Nav */}
      <nav className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-sm z-50 sm:px-6 md:px-12">
        <Logo size="md" />
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link href="/login" className="text-sm text-gray-500 hover:text-[#2D6A4F] transition-colors px-3 py-1.5">
            Sign In
          </Link>
          <Link href="/register" className="bg-[#1B4332] text-white text-sm px-4 py-2 rounded-lg hover:bg-[#2D6A4F] transition-colors font-medium">
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-16 pb-16 text-center sm:px-6 sm:pt-24 sm:pb-20">
        <div className="inline-flex items-center gap-2 bg-[#D8F3DC] text-[#2D6A4F] text-xs font-semibold px-3 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 bg-[#2D6A4F] rounded-full animate-pulse" />
          Built for African Farmers · Free to Start
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-[#1B4332] mb-6 leading-[1.1] tracking-tight">
          Your farm,<br />
          <span className="text-[#2D6A4F]">finally organised.</span>
        </h1>

        <p className="text-lg md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          RootBase is the all-in-one digital farm manager for African farmers.
          Track finances, crops, livestock, weather and tasks — beautifully, in one place.
        </p>

        <div className="max-w-4xl mx-auto mb-10 overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D8F3DC] shadow-xl shadow-green-900/10">
          <Image
            src="/images/rootbase-farmer-tablet.jpg"
            alt="A farmer reviews RootBase on a tablet while standing among crop rows."
            width={1512}
            height={688}
            sizes="(max-width: 896px) 100vw, 896px"
            preload
            className="block h-auto w-full"
          />
        </div>

        <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link href="/register" className="bg-[#1B4332] text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-[#2D6A4F] transition-all shadow-lg shadow-green-900/20">
            Start for Free →
          </Link>
          <Link href="/login" className="border border-gray-200 text-gray-600 px-8 py-3.5 rounded-xl font-semibold hover:border-[#2D6A4F] hover:text-[#2D6A4F] transition-all">
            Sign In
          </Link>
        </div>

        {/* Dashboard Preview */}
        <div className="mt-16 relative">
          <div className="bg-gradient-to-br from-[#D8F3DC]/20 to-white rounded-2xl border border-gray-200 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <span className="text-xs text-gray-400">Example Farm Dashboard</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[
                { label: 'Income', value: '$711', color: 'text-green-600' },
                { label: 'Expenses', value: '$413', color: 'text-red-500' },
                { label: 'Net Profit', value: '+$298', color: 'text-[#2D6A4F]' },
                { label: 'Active Crops', value: '6', color: 'text-blue-600' },
              ].map((item) => (
                <div key={item.label} className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                  <p className="text-xs text-gray-400">{item.label}</p>
                  <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>
            <div className="mb-4 flex flex-wrap items-center gap-2 text-left">
              <span className="text-xs font-medium text-gray-400">Crops &amp; fields</span>
              <span className="rounded-full bg-[#D8F3DC]/60 px-3 py-1 text-xs font-medium text-[#2D6A4F]">
                Tomatoes · Block A
              </span>
              <span className="rounded-full bg-[#D8F3DC]/60 px-3 py-1 text-xs font-medium text-[#2D6A4F]">
                Spinach · North Plot
              </span>
            </div>
            <figure
              role="img"
              aria-label="Example monthly income and expenses chart in US dollars, from April through September."
              className="rounded-xl border border-gray-100 bg-white p-4 text-left"
            >
              <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-700">Monthly cash flow</p>
                  <p className="text-xs text-gray-400">Example figures · USD</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#2D6A4F]" />
                    Income
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#F4A6A6]" />
                    Expenses
                  </span>
                </div>
              </figcaption>
              <div className="flex gap-3">
                <div className="flex h-32 shrink-0 flex-col justify-between pb-5 text-[10px] text-gray-400">
                  <span>$1k</span>
                  <span>$500</span>
                  <span>$0</span>
                </div>
                <div className="relative grid h-32 flex-1 grid-cols-6 gap-2">
                  <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-gray-100" />
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-gray-100" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-5 border-b border-gray-200" />
                  {[
                    { month: 'Apr', income: 620, expenses: 430 },
                    { month: 'May', income: 710, expenses: 480 },
                    { month: 'Jun', income: 675, expenses: 450 },
                    { month: 'Jul', income: 790, expenses: 520 },
                    { month: 'Aug', income: 840, expenses: 560 },
                    { month: 'Sep', income: 910, expenses: 590 },
                  ].map(({ month, income, expenses }) => (
                    <div key={month} className="flex h-full flex-col items-center justify-end gap-1">
                      <div className="flex h-[calc(100%-1.25rem)] w-full items-end justify-center gap-1">
                        <div
                          className="w-3 rounded-t bg-[#2D6A4F] sm:w-5"
                          style={{ height: `${income / 10}%` }}
                        />
                        <div
                          className="w-3 rounded-t bg-[#F4A6A6] sm:w-5"
                          style={{ height: `${expenses / 10}%` }}
                        />
                      </div>
                      <span className="h-5 text-[10px] text-gray-400">{month}</span>
                    </div>
                  ))}
                </div>
              </div>
            </figure>
          </div>
        </div>
      </section>

      {/* Social Proof - Real Farmer Quotes */}
      <section className="border-y border-gray-100 py-12 px-6">
        <p className="text-center text-xs text-gray-400 mb-8 uppercase tracking-widest">
          Trusted by farmers across South Africa
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            {
              quote: "I finally know if I'm making money on my tomatoes.",
              name: "Thembi M.",
              location: "Limpopo · 12ha"
            },
            {
              quote: "RootBase replaced my notebook and spreadsheets. Everything in one place.",
              name: "Sipho N.",
              location: "KwaZulu-Natal · 25ha"
            },
            {
              quote: "The weather alerts alone saved my spraying schedule twice this season.",
              name: "Johan R.",
              location: "Western Cape · 50ha"
            }
          ].map((testimonial) => (
            <div key={testimonial.name} className="bg-gray-50 rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-0.5 mb-2">
                {[1,2,3,4,5].map((i) => (
                  <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-gray-700 italic leading-relaxed">"{testimonial.quote}"</p>
              <div className="mt-3">
                <p className="text-sm font-semibold text-[#1B4332]">{testimonial.name}</p>
                <p className="text-xs text-gray-400">{testimonial.location}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1B4332] mb-4">
              How RootBase Works
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Get your farm organised in three simple steps
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                icon: Rocket,
                title: 'Create Your Account',
                desc: 'Sign up for free, then add a few details to make RootBase yours.'
              },
              {
                step: '2',
                icon: Leaf,
                title: 'Add Your Farm',
                desc: 'Set up your fields, crops, livestock, and start tracking.'
              },
              {
                step: '3',
                icon: TrendingUp,
                title: 'Start Growing',
                desc: 'Monitor finances, manage tasks, and make data-driven decisions.'
              }
            ].map(({ step, icon: Icon, title, desc }) => (
              <article key={step} className="group text-center">
                <div className="relative inline-block">
                  <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#D8F3DC] transition-colors group-hover:bg-[#1B4332]">
                    <Icon size={28} className="text-[#2D6A4F] transition-colors group-hover:text-white" />
                  </div>
                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#1B4332] text-sm font-bold text-white">
                    {step}
                  </span>
                </div>
                <h3 className="mb-2 text-lg font-semibold text-[#1B4332]">{title}</h3>
                <p className="min-h-12 text-sm text-gray-500">{desc}</p>

                <div className="mt-5 h-52 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm transition-shadow group-hover:shadow-md">
                  {step === '1' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-gray-700">Set up your farm</p>
                        <span className="rounded-full bg-[#D8F3DC] px-2 py-1 text-[10px] font-medium text-[#2D6A4F]">Example</span>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-medium text-gray-400">Farm name</p>
                        <div className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700">Green Valley Farm</div>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-medium text-gray-400">Location</p>
                        <div className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700">Limpopo, South Africa</div>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-medium text-gray-400">Your farm focuses on</p>
                        <div className="flex gap-2">
                          <span className="rounded-full bg-[#D8F3DC] px-3 py-1 text-[10px] font-medium text-[#2D6A4F]">Crops</span>
                          <span className="rounded-full border border-gray-200 px-3 py-1 text-[10px] text-gray-500">Livestock</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {step === '2' && (
                    <div className="flex h-full flex-col">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold text-gray-700">Your fields</p>
                        <span className="text-[10px] text-gray-400">Example</span>
                      </div>
                      <div className="flex flex-1 items-center gap-3 rounded-xl bg-[#F8FBF9] p-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#D8F3DC] text-xl" aria-hidden="true">🌱</div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1B4332]">Tomatoes</p>
                          <p className="mt-0.5 text-[10px] text-gray-500">Block A · 0.8 ha</p>
                          <p className="mt-2 text-[10px] font-medium text-[#2D6A4F]">Growing · Planted 12 Oct</p>
                        </div>
                        <Leaf size={18} className="shrink-0 text-[#52B788]" aria-hidden="true" />
                      </div>
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
                        <span className="text-[10px] text-gray-500">Field records in one place</span>
                        <span className="text-[10px] font-medium text-[#2D6A4F]">View crops →</span>
                      </div>
                    </div>
                  )}

                  {step === '3' && (
                    <div className="flex h-full flex-col">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold text-gray-700">Today on your farm</p>
                        <span className="text-[10px] text-gray-400">Example</span>
                      </div>
                      <div className="space-y-2">
                        {[
                          { label: 'Check irrigation lines', done: true },
                          { label: 'Scout Block A for pests', done: false },
                        ].map(({ label, done }) => (
                          <div key={label} className="flex items-center gap-2">
                            <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${done ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white' : 'border-gray-300'}`}>
                              {done && <Check size={10} aria-hidden="true" />}
                            </span>
                            <span className={`text-[10px] ${done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>{label}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
                        <div className="rounded-lg bg-sky-50 px-2 py-2">
                          <p className="text-[9px] font-medium text-sky-700">Weather</p>
                          <p className="mt-0.5 text-[10px] text-sky-900">24° · Clear</p>
                        </div>
                        <div className="rounded-lg bg-[#F0FDF4] px-2 py-2">
                          <p className="text-[9px] font-medium text-green-700">Farm finances</p>
                          <p className="mt-0.5 text-[10px] text-green-900">+$298 net · Example</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section - All 4 Plans */}
      <section className="py-16 px-6 bg-[#F8FBF9]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Zap size={18} className="text-[#2D6A4F]" />
              <span className="text-xs font-semibold text-[#2D6A4F] bg-[#D8F3DC] px-3 py-1 rounded-full">Simple Pricing</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1B4332] mb-4">
              Choose the plan that fits your farm
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Start free, upgrade when you need more power
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Free Plan */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold text-[#1B4332]">Free</h3>
              <div className="mt-2">
                <span className="text-3xl font-bold text-[#1B4332]">$0</span>
                <span className="text-sm text-gray-400">/month</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">For getting started</p>
              <ul className="mt-4 space-y-2">
                {['1 Farm', 'Limited Records', 'Basic Reports', 'Weather Alerts', 'Task Management'].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                    <Check size={14} className="text-[#2D6A4F] flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/register">
                <button className="w-full mt-6 py-2.5 border-2 border-[#2D6A4F] text-[#2D6A4F] font-medium rounded-lg hover:bg-[#D8F3DC] transition-colors">
                  Get Started Free
                </button>
              </Link>
            </div>

            {/* Starter Plan */}
            <div className="bg-white rounded-2xl border-2 border-[#2D6A4F] p-6 hover:shadow-lg transition-shadow relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-[#2D6A4F] text-white text-xs px-3 py-1 rounded-full">Most Popular</span>
              </div>
              <h3 className="text-xl font-bold text-[#1B4332]">Starter</h3>
              <div className="mt-2">
                <span className="text-3xl font-bold text-[#1B4332]">$11</span>
                <span className="text-sm text-gray-400">/month</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">For growing farms</p>
              <ul className="mt-4 space-y-2">
                {['1 Farm', 'Unlimited Records', 'Full Financial Reports', 'Budget Planning', 'Balance Sheet', 'PDF Export'].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                    <Check size={14} className="text-[#2D6A4F] flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/subscription">
                <button className="w-full mt-6 py-2.5 bg-[#2D6A4F] text-white font-medium rounded-lg hover:bg-[#1B4332] transition-colors">
                  Subscribe Now
                </button>
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] rounded-2xl border border-[#2D6A4F] p-6 hover:shadow-lg transition-shadow text-white">
              <h3 className="text-xl font-bold">Pro</h3>
              <div className="mt-2">
                <span className="text-3xl font-bold">$29</span>
                <span className="text-sm text-[#52B788]">/month</span>
              </div>
              <p className="text-sm text-[#D8F3DC] mt-2">For serious farming operations</p>
              <ul className="mt-4 space-y-2">
                {['Up to 3 Farms', 'Unlimited Records', 'Everything in Starter', 'AI Farm Assistant', 'Priority Support', 'Advanced Analytics'].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-[#D8F3DC]">
                    <Check size={14} className="text-[#52B788] flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/subscription">
                <button className="w-full mt-6 py-2.5 bg-[#52B788] text-[#1B4332] font-medium rounded-lg hover:bg-[#D8F3DC] transition-colors">
                  Subscribe Now
                </button>
              </Link>
            </div>

            {/* Business Plan - NEW */}
            <div className="bg-gradient-to-br from-[#1B4332] to-[#0D2818] rounded-2xl border-2 border-[#52B788] p-6 hover:shadow-lg transition-shadow text-white relative">
              <div className="absolute -top-3 right-3">
                <span className="bg-[#52B788] text-[#1B4332] text-[10px] px-2 py-0.5 rounded-full font-bold">Enterprise</span>
              </div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                Business
                <Building2 size={16} className="text-[#52B788]" />
              </h3>
              <div className="mt-2">
                <span className="text-3xl font-bold">$57</span>
                <span className="text-sm text-[#52B788]">/month</span>
              </div>
              <p className="text-sm text-[#D8F3DC] mt-2">For agri-businesses and co-ops</p>
              <ul className="mt-4 space-y-2">
                {[
                  'Everything in Pro',
                  'Unlimited farms',
                  'Team member access',
                  'API access',
                  'White-label reports',
                  'Dedicated support',
                  'Custom integrations'
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-[#D8F3DC]">
                    <Check size={14} className="text-[#52B788] flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/subscription">
                <button className="w-full mt-6 py-2.5 bg-[#52B788] text-[#1B4332] font-bold rounded-lg hover:bg-[#D8F3DC] transition-colors">
                  Subscribe Now
                </button>
              </Link>
            </div>
          </div>
          <p className="text-center text-xs text-gray-400 mt-6">
            USD prices are approximate conversions; PayFast checkout is billed in ZAR. Cancel anytime.
          </p>
        </div>
      </section>

      {/* Video Preview / CTA Section */}
      <section className="relative isolate overflow-hidden px-6 py-16 text-white">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        >
          <source
            src="https://videos.pexels.com/video-files/33562073/14269045_3840_2160_30fps.mp4"
            type="video/mp4"
          />
        </video>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/55 to-black/45"
        />
        <div className="relative mx-auto max-w-4xl text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Play size={20} className="text-[#52B788]" />
            <span className="text-xs font-semibold text-[#52B788]">See It In Action</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to organise your farm?
          </h2>
          <p className="text-[#D8F3DC] max-w-xl mx-auto mb-8">
            Join farmers across South Africa who are already managing their farms with RootBase.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <button className="px-8 py-3.5 bg-[#52B788] text-[#1B4332] font-semibold rounded-xl hover:bg-[#D8F3DC] transition-colors flex items-center gap-2">
                Start Free Trial
                <ArrowRight size={18} />
              </button>
            </Link>
            <Link href="/login">
              <button className="px-8 py-3.5 border border-[#52B788] text-white font-semibold rounded-xl hover:bg-[#2D6A4F]/40 transition-colors">
                Sign In
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="mb-4 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8F3DC] text-[#2D6A4F]">
                <Leaf size={20} />
              </div>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1B4332] mb-4">
              Everything your farm needs
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              From daily tasks to annual reports — RootBase replaces your notebooks,
              spreadsheets and WhatsApp voice notes with one clean system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BarChart2,
                title: 'Farm Finances',
                desc: 'Track every rand of income and expenses. Generate income statements your bank will accept. Know your profit margin per crop.',
                tag: 'Most requested'
              },
              {
                icon: Leaf,
                title: 'Crop Management',
                desc: 'Record plantings, spray logs, harvest dates and yields. Track every field\'s history season after season.',
                tag: null
              },
              {
                icon: Cloud,
                title: 'Live Weather',
                desc: 'Real-time weather with farming advice. Know when to spray, irrigate, and harvest based on actual conditions.',
                tag: null
              },
              {
                icon: CheckSquare,
                title: 'Task Management',
                desc: 'Never miss a spray window or planting date. Assign tasks to workers and track completion.',
                tag: null
              },
              {
                icon: Package,
                title: 'Inventory Control',
                desc: 'Know exactly what\'s in your store. Get alerts before you run out of critical inputs like seed or fertiliser.',
                tag: null
              },
              {
                icon: PawPrint,
                title: 'Livestock Records',
                desc: 'Individual animal records, vaccination logs, weight tracking and breeding history — all in one place.',
                tag: null
              },
              {
                icon: BookOpen,
                title: 'Farm Journal',
                desc: 'Daily farm diary with photo support. Searchable by field, crop, date or tag. Your institutional memory.',
                tag: null
              },
              {
                icon: Wrench,
                title: 'Equipment Tracking',
                desc: 'Maintenance logs, service reminders and insurance expiry alerts for every piece of equipment.',
                tag: null
              },
              {
                icon: BarChart2,
                title: 'Analytics & Reports',
                desc: 'See your farm\'s performance at a glance. Income vs expenses charts, crop profitability, and cost breakdowns.',
                tag: null
              },
            ].map(({ icon: Icon, title, desc, tag }) => (
              <div key={title} className="group border border-gray-100 rounded-2xl p-6 hover:border-[#2D6A4F] hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#D8F3DC] rounded-xl flex items-center justify-center group-hover:bg-[#1B4332] transition-colors">
                      <Icon size={18} className="text-[#2D6A4F] group-hover:text-white transition-colors" />
                    </div>
                  </div>
                  {tag && (
                    <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-medium">{tag}</span>
                  )}
                </div>
                <h3 className="font-semibold text-[#1B4332] mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                {title === 'Farm Finances' && (
                  <div className="mt-4 flex min-h-16 items-center justify-between gap-3 rounded-xl bg-[#F8FBF9] px-3 py-2" aria-label="Illustrative finance preview">
                    <div className="space-y-1.5">
                      <p className="text-[10px] text-gray-500">Example this month</p>
                      <p className="text-xs font-semibold text-[#1B4332]">Income <span className="text-green-700">R2,940</span></p>
                      <p className="text-xs font-semibold text-[#1B4332]">Expenses <span className="text-rose-600">R1,180</span></p>
                    </div>
                    <div className="flex h-10 items-end gap-1" aria-hidden="true">
                      {[45, 70, 55, 85, 62, 100].map((height, index) => (
                        <span key={index} className="w-2 rounded-t bg-[#52B788]" style={{ height: `${height}%` }} />
                      ))}
                    </div>
                  </div>
                )}
                {title === 'Crop Management' && (
                  <div className="mt-4 flex min-h-16 flex-col justify-center rounded-xl bg-[#F8FBF9] px-3 py-2" aria-label="Illustrative crop activity timeline">
                    <p className="mb-2 text-[10px] text-gray-500">Example · Tomatoes · Block A</p>
                    <div className="flex items-center justify-between gap-1 text-[9px] font-medium text-[#2D6A4F]">
                      <span className="rounded-full bg-[#D8F3DC] px-2 py-1">Planting</span>
                      <span className="h-px flex-1 bg-[#A7D7B5]" />
                      <span className="rounded-full bg-[#D8F3DC] px-2 py-1">Spray</span>
                      <span className="h-px flex-1 bg-gray-200" />
                      <span className="rounded-full bg-white px-2 py-1 text-gray-500">Harvest</span>
                    </div>
                  </div>
                )}
                {title === 'Live Weather' && (
                  <div className="mt-4 flex min-h-16 items-center justify-between gap-2 rounded-xl bg-sky-50 px-3 py-2" aria-label="Illustrative weather and spray window">
                    <div className="flex items-center gap-2">
                      <Sun size={22} className="text-amber-500" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-sky-950">24° · Clear</p>
                        <p className="text-[10px] text-sky-800">Example forecast</p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-white/80 px-2 py-1.5 text-right">
                      <p className="flex items-center justify-end gap-1 text-[9px] font-medium text-gray-500">
                        <Wind size={11} aria-hidden="true" />
                        Spray window
                      </p>
                      <p className="text-[10px] font-semibold text-green-700">Open · Low wind</p>
                    </div>
                  </div>
                )}
                {title === 'Inventory Control' && (
                  <div className="mt-4 flex min-h-16 items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2" aria-label="Illustrative low-stock alert">
                    <div className="flex items-center gap-2">
                      <Package size={18} className="text-amber-700" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-gray-800">Maize seed</p>
                        <p className="text-[10px] text-gray-500">Seed store · Example</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-800">Low stock · 2 bags</span>
                  </div>
                )}
                {title === 'Livestock Records' && (
                  <div className="mt-4 flex min-h-16 items-center justify-between gap-2 rounded-xl bg-[#F8FBF9] px-3 py-2" aria-label="Illustrative livestock record">
                    <div className="flex items-center gap-2">
                      <PawPrint size={17} className="text-[#2D6A4F]" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-gray-800">Tag A-014 <span className="font-normal text-gray-500">· Example</span></p>
                        <p className="text-[10px] text-gray-500">Vaccinated · 286 kg</p>
                      </div>
                    </div>
                    <Check size={15} className="text-green-700" aria-label="Vaccination recorded" />
                  </div>
                )}
                {title === 'Farm Journal' && (
                  <div className="mt-4 flex min-h-16 items-center gap-3 rounded-xl bg-[#F8FBF9] px-3 py-2" aria-label="Illustrative field journal entry">
                    <div className="flex h-11 w-12 shrink-0 items-center justify-center rounded-lg bg-[#D8F3DC] text-[#2D6A4F]" aria-hidden="true">
                      <Camera size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-800">Field photo note</p>
                      <p className="text-[10px] text-gray-500">Block A · Today · Example entry</p>
                    </div>
                  </div>
                )}
                {title === 'Equipment Tracking' && (
                  <div className="mt-4 flex min-h-16 items-center justify-between gap-2 rounded-xl bg-[#F8FBF9] px-3 py-2" aria-label="Illustrative equipment service reminder">
                    <div className="flex items-center gap-2">
                      <Wrench size={17} className="text-[#2D6A4F]" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-gray-800">Irrigation pump</p>
                        <p className="text-[10px] text-gray-500">Service check · Example</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-orange-100 px-2 py-1 text-[10px] font-medium text-orange-700">Due soon</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-gray-100">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo variant="text" size="sm" />
          <p className="text-xs text-gray-400 text-center sm:text-left">
            © 2026 Eliora Shammah Creative Studios (PTY) LTD · South Africa
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link href="/login" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              Register
            </Link>
            <Link href="/subscription" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              Pricing
            </Link>
            <Link href="/faq" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              FAQ
            </Link>
            <Link href="/support" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              Support
            </Link>
            <Link href="/privacy" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              Terms
            </Link>
            <Link href="/refund-policy" className="text-xs text-gray-400 hover:text-[#2D6A4F] transition-colors">
              Refunds
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}