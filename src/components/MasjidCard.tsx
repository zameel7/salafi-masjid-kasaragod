import { Link } from 'react-router-dom'
import { MapPin, Phone, User, Calendar, Navigation, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDistance, getOSMTile, directionsUrl } from '@/lib/geo'
import type { MasjidWithDistance } from '@/types/masjid'

interface MasjidCardProps {
  masjid: MasjidWithDistance
}

export function MasjidCard({ masjid }: MasjidCardProps) {
  return (
    // The title link is stretched over the whole card (after:absolute inset-0)
    // so any tap opens details; real controls sit above it with relative z-10.
    <Card className="group relative flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 bg-card border-border/60 focus-within:ring-2 focus-within:ring-ring">
      {/* Thumbnail */}
      <div className="relative h-32 overflow-hidden bg-muted">
        {masjid.imageUrl ? (
          <img
            src={masjid.imageUrl}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (() => {
          const { tiles, px, py } = getOSMTile(masjid.lat, masjid.lng)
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

        {/* Distance badge */}
        {masjid.distance !== undefined && (
          <div className="absolute top-2 right-2">
            <Badge className="gap-1 text-xs bg-background/90 text-foreground border border-border backdrop-blur-sm shadow-sm">
              <Navigation className="h-2.5 w-2.5" />
              {formatDistance(masjid.distance)}
            </Badge>
          </div>
        )}

        {/* Area tag */}
        <div className="absolute bottom-2 left-2">
          <Badge variant="secondary" className="text-xs bg-background/90 text-foreground border border-border backdrop-blur-sm">
            {masjid.area}
          </Badge>
        </div>
      </div>

      <CardContent className="flex-1 pt-4 pb-3">
        {/* Name */}
        <div className="mb-2">
          <h3 className="text-base font-semibold text-foreground leading-tight">
            <Link
              to={`/masjid/${masjid.id}`}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {masjid.name}
            </Link>
          </h3>
          {masjid.nameAr && (
            <p className="font-arabic text-base text-muted-foreground mt-0.5 text-right leading-relaxed">
              {masjid.nameAr}
            </p>
          )}
        </div>

        {/* Details */}
        <div className="space-y-2">
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-500" />
            <span className="leading-snug">{masjid.address}</span>
          </div>

          {masjid.imam && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-500" />
              <span>{masjid.imam}</span>
            </div>
          )}

          {masjid.established && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-500" />
              <span>Est. {masjid.established}</span>
            </div>
          )}

          {masjid.phone && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-500" />
              <a href={`tel:${masjid.phone}`} className="relative z-10 hover:text-foreground transition-colors">
                {masjid.phone}
              </a>
            </div>
          )}
        </div>

        {/* Facilities */}
        {masjid.facilities && masjid.facilities.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {masjid.facilities.slice(0, 3).map((f) => (
              <Badge key={f} variant="outline" className="text-xs font-normal">
                {f}
              </Badge>
            ))}
            {masjid.facilities.length > 3 && (
              <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                +{masjid.facilities.length - 3} more
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3 border-t border-border/50 flex items-center justify-between gap-2">
        <a
          href={directionsUrl(masjid.lat, masjid.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-sm font-medium bg-foreground text-background hover:opacity-85 transition-opacity"
        >
          <Navigation className="h-3.5 w-3.5" />
          Directions
        </a>
        <span className="inline-flex items-center gap-0.5 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
          Details <ChevronRight className="h-4 w-4" />
        </span>
      </CardFooter>
    </Card>
  )
}
