import { Link } from 'react-router-dom'
import { AUTHOR_APP_URL } from '../utils/authorAppUrl'

export function LandingPage() {
  return (
    <div className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-black">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-brand-accent/15 blur-3xl" />
        <div className="absolute right-10 -bottom-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.25em] text-gray-300">
              ProductReels
              <span className="h-1 w-1 rounded-full bg-brand-accent" />
              Publish
            </div>
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight">
                Showcase your product in motion and in words.
              </h1>
              <p className="text-base sm:text-lg text-gray-300">
                Jump into the reels feed to see launches in action, or hop into the Publish workspace to craft articles,
                guides, and deep dives for your audience.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/reels"
                className="rounded-full border border-brand-accent/60 bg-brand-accent px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-accent/30 transition hover:-translate-y-[1px] hover:shadow-xl hover:shadow-brand-accent/40"
              >
                Watch Product Reels
              </Link>
              <a
                href={AUTHOR_APP_URL}
                className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-[1px] hover:bg-white/15"
              >
                Open Publish (Articles)
              </a>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px] shadow-emerald-400/60" />
                Live content refresh in seconds
              </div>
            </div>
          </div>

          <div className="glass-card relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-brand-accent/10">
            <div className="absolute right-8 top-8 h-12 w-12 rounded-full bg-brand-accent/20 blur-2xl" />
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Momentum</p>
                  <p className="text-xl font-semibold text-white">This week</p>
                </div>
                <span className="rounded-full bg-brand-accent/20 px-3 py-1 text-xs font-semibold text-brand-accent">
                  Live
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-gray-400">New reels</p>
                  <p className="text-2xl font-bold text-white">48</p>
                  <p className="text-xs text-emerald-300">+12% vs last week</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-gray-400">Published articles</p>
                  <p className="text-2xl font-bold text-white">19</p>
                  <p className="text-xs text-emerald-300">+5 drafts shipped</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-gray-400">Community saves</p>
                  <p className="text-2xl font-bold text-white">326</p>
                  <p className="text-xs text-emerald-300">People bookmarking</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-white/10 to-transparent p-4">
                <p className="text-sm text-gray-300">
                  Switch between reels and long-form without losing the thread—your audience stays engaged wherever
                  they discover you.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:-translate-y-[2px] hover:border-brand-accent/60 hover:bg-white/10">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-brand-accent">
              01
              <span className="h-px w-8 bg-brand-accent/60" />
              Publish
            </div>
            <h3 className="text-lg font-bold text-white">Draft in the author workspace</h3>
            <p className="mt-2 text-sm text-gray-300">
              Open Publish to craft articles, ebooks, and launch notes with your own workflow.
            </p>
          </div>
          <div className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:-translate-y-[2px] hover:border-brand-accent/60 hover:bg-white/10">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-brand-accent">
              02
              <span className="h-px w-8 bg-brand-accent/60" />
              Reels
            </div>
            <h3 className="text-lg font-bold text-white">Show the product in motion</h3>
            <p className="mt-2 text-sm text-gray-300">
              Route viewers to your reels feed with quick takes, demos, and behind-the-scenes clips.
            </p>
          </div>
          <div className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:-translate-y-[2px] hover:border-brand-accent/60 hover:bg-white/10">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-brand-accent">
              03
              <span className="h-px w-8 bg-brand-accent/60" />
              Convert
            </div>
            <h3 className="text-lg font-bold text-white">Keep the story consistent</h3>
            <p className="mt-2 text-sm text-gray-300">
              Blend short-form reels with long-form articles so your community never misses context.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
