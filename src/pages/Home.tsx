import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Navigation, MapPin, ChevronRight, FacebookIcon, InstagramIcon, YoutubeIcon } from 'lucide-react'
import { MasjidList } from '@/components/MasjidList'
import { SearchFilter } from '@/components/SearchFilter'
import { NearbyFinder } from '@/components/NearbyFinder'
import { MapView } from '@/components/MapView'
import { masjids, areas } from '@/data/masjids'
import { formatDistance, getOSMTile, directionsUrl } from '@/lib/geo'
import { normalizeSearch } from '@/lib/utils'
import type { MasjidWithDistance } from '@/types/masjid'

export function Home() {
  // Filters live in the URL so Back from a masjid page keeps them.
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const selectedArea = searchParams.get('area')
  const updateParam = (key: string, value: string | null) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }
  const setQuery = (q: string) => updateParam('q', q)
  const setSelectedArea = (area: string | null) => updateParam('area', area)
  const clearFilters = () => setSearchParams({}, { replace: true })
  const [distances, setDistances] = useState<Map<string, number>>(new Map())
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  const masjidsWithDistances: MasjidWithDistance[] = useMemo(
    () => masjids.map((m) => ({ ...m, distance: distances.get(m.id) })),
    [distances],
  )

  const sorted = useMemo(() => {
    const arr = [...masjidsWithDistances]
    if (distances.size > 0) {
      arr.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
    } else {
      arr.sort((a, b) => {
        if (a.id === 'dawa-kasaragod-town') return -1
        if (b.id === 'dawa-kasaragod-town') return 1
        return a.name.localeCompare(b.name)
      })
    }
    return arr
  }, [masjidsWithDistances, distances])

  const nearest = distances.size > 0 ? sorted[0] : null

  const filtered = useMemo(() => {
    const q = normalizeSearch(query)
    return sorted.filter((m) => {
      const matchesQuery =
        !q ||
        normalizeSearch(`${m.name} ${m.area} ${m.address}`).includes(q)
      const matchesArea = !selectedArea || m.area === selectedArea
      return matchesQuery && matchesArea
    })
  }, [sorted, query, selectedArea])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <img src="/logo.png" alt="Logo" className="h-10 w-auto" />
          <div className="text-right">
            <h1 className="text-lg font-semibold tracking-tight leading-tight">Salafi Masjids · Kasaragod</h1>
            <p className="text-xs text-muted-foreground">
              {masjids.length} masjids across Kasaragod district
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <NearbyFinder
          onDistancesReady={setDistances}
          onLocationReady={setUserLocation}
        />

        {nearest && (
          <div className="relative rounded-lg border border-border bg-card hover:bg-secondary transition-colors overflow-hidden focus-within:ring-2 focus-within:ring-ring">
            <div className="flex items-stretch">
              {/* OSM tile thumbnail */}
              <div className="w-28 sm:w-36 shrink-0 relative overflow-hidden bg-muted">
                {(() => {
                  const { tiles, px, py } = getOSMTile(nearest.lat, nearest.lng)
                  return (
                    <>
                      <div style={{ position: 'absolute', left: `calc(50% - ${px}px)`, top: `calc(50% - ${py}px)`, width: 512, height: 512 }}>
                        {tiles.map((t) => (
                          <img key={t.url} src={t.url} alt="" loading="lazy"
                            style={{ position: 'absolute', left: t.left, top: t.top, width: 256, height: 256 }} />
                        ))}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    </>
                  )
                })()}
              </div>

              {/* Info */}
              <div className="flex-1 px-4 py-3 flex flex-col justify-between min-w-0">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                    Nearest Masjid
                  </p>
                  <p className="font-semibold text-foreground leading-tight text-sm sm:text-base truncate">
                    <Link
                      to={`/masjid/${nearest.id}`}
                      className="outline-none after:absolute after:inset-0 after:content-['']"
                    >
                      {nearest.name}
                    </Link>
                  </p>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span>{nearest.area}, Kasaragod</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <Navigation className="h-3.5 w-3.5" />
                    {nearest.distance !== undefined ? formatDistance(nearest.distance) : '—'}
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={directionsUrl(nearest.lat, nearest.lng)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 flex items-center gap-1.5 text-sm font-medium bg-foreground text-background h-9 px-3 rounded-md hover:opacity-85 transition-opacity"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      Take me there
                    </a>
                    <ChevronRight className="hidden sm:block h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <SearchFilter
          query={query}
          onQueryChange={setQuery}
          selectedArea={selectedArea}
          onAreaChange={setSelectedArea}
          areas={areas}
        />

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {filtered.length} masjid{filtered.length !== 1 ? 's' : ''}
            {distances.size > 0 ? ', sorted by distance' : ', A–Z'}
          </p>
          {(query || selectedArea) && (
            <button
              onClick={clearFilters}
              className="text-sm text-foreground underline underline-offset-4 hover:text-muted-foreground transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>

        {filtered.length > 0 && <MapView masjids={filtered} userLocation={userLocation} />}

        <MasjidList masjids={filtered} emptyMessage="No masjids match your search." />
      </main>

      <footer className="border-t border-border mt-12 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-sm text-muted-foreground">
          <p>Masjid Kasaragod — Salafi Masjid Directory</p>
          <p className="text-xs mt-1 opacity-60">For corrections, contact the community.</p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <a href="https://www.facebook.com/WisdomKasaragodDist/" target="_blank" rel="noopener noreferrer" className="opacity-50 hover:opacity-90 transition-opacity" aria-label="Facebook">
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a href="https://www.instagram.com/wisdom_kasaragod/" target="_blank" rel="noopener noreferrer" className="opacity-50 hover:opacity-90 transition-opacity" aria-label="Instagram">
              <InstagramIcon className="h-4 w-4" />
            </a>
            <a href="https://www.youtube.com/channel/UCTOHC_slC8EZdZLBlSWODKw" target="_blank" rel="noopener noreferrer" className="opacity-50 hover:opacity-90 transition-opacity" aria-label="YouTube">
              <YoutubeIcon className="h-4 w-4" />
            </a>
          </div>
          <p className="text-xs mt-3 opacity-50">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">OpenStreetMap</a> contributors</p>
        </div>
      </footer>
    </div>
  )
}
