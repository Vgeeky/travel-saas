// BookingPage is a smart redirect: it routes to the right detail page
// based on type (/booking/flight/:id -> /flights/:id, etc.)
// In practice, booking happens directly from detail pages.
// This page handles any direct /booking/:type/:id navigation.

import { useParams, Navigate } from 'react-router-dom'

export default function BookingPage() {
  const { type, id } = useParams()
  if (type === 'flight') return <Navigate to={`/flights/${id}`} replace />
  if (type === 'hotel') return <Navigate to={`/hotels/${id}`} replace />
  if (type === 'tour') return <Navigate to={`/tours/${id}`} replace />
  return <Navigate to="/" replace />
}
