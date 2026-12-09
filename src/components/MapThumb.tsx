import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { getOSMTile, TILE_SOURCES } from '@/lib/geo'

interface Props {
  lat: number
  lng: number
  name: string
}

// Map thumbnail from keyless OSM tiles. If a tile fails (rate limit, outage),
// retry with the next source; if all fail, show a plain placeholder with the name.
export function MapThumb({ lat, lng, name }: Props) {
  const [source, setSource] = useState(0)
  const failed = source >= TILE_SOURCES.length

  if (failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-muted px-2 text-center text-muted-foreground">
        <MapPin className="h-5 w-5" />
        <span className="text-xs font-medium leading-tight line-clamp-2">{name}</span>
      </div>
    )
  }

  const { tiles, px, py } = getOSMTile(lat, lng, 15, source)
  return (
    <>
      <div style={{ position: 'absolute', left: `calc(50% - ${px}px)`, top: `calc(50% - ${py}px)`, width: 512, height: 512 }}>
        {tiles.map((t) => (
          <img key={t.url} src={t.url} alt="" loading="lazy"
            onError={() => setSource((s) => (s === source ? s + 1 : s))}
            style={{ position: 'absolute', left: t.left, top: t.top, width: 256, height: 256 }} />
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
    </>
  )
}
