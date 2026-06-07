export function formatCurrency(amount: number, currency = 'IDR') {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

export function formatTime(date: string | Date) {
  return new Date(date).toLocaleTimeString('id-ID', {
    hour: '2-digit', minute: '2-digit',
  })
}

export function formatDuration(departureTime: string | Date, arrivalTime: string | Date) {
  const ms = new Date(arrivalTime).getTime() - new Date(departureTime).getTime()
  const hours = Math.floor(ms / 3600000)
  const mins = Math.floor((ms % 3600000) / 60000)
  return `${hours}j ${mins}m`
}

export function formatStatus(status: string) {
  const map: Record<string, { label: string; color: string }> = {
    pending:   { label: 'Menunggu',   color: 'bg-yellow-100 text-yellow-700' },
    confirmed: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-700' },
    paid:      { label: 'Lunas',       color: 'bg-green-100 text-green-700' },
    cancelled: { label: 'Dibatalkan',  color: 'bg-red-100 text-red-700' },
    refunded:  { label: 'Direfund',    color: 'bg-gray-100 text-gray-700' },
    completed: { label: 'Selesai',     color: 'bg-teal-100 text-teal-700' },
  }
  return map[status] || { label: status, color: 'bg-gray-100 text-gray-700' }
}
