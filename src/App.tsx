import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { MasjidDetail } from '@/pages/MasjidDetail'
import { Eid } from '@/pages/Eid'

// Start new pages at the top, but let Back/Forward (POP) keep the browser's
// restored scroll position so returning to the list lands where you left it.
function ScrollToTop() {
  const { pathname } = useLocation()
  const navType = useNavigationType()
  useEffect(() => {
    if (navType === 'PUSH') window.scrollTo(0, 0)
  }, [pathname, navType])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/eid" element={<Eid />} />
        <Route path="/masjid/:id" element={<MasjidDetail />} />
        {/* Fallback → home */}
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}
