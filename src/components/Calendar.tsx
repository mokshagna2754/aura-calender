import { useEffect, useMemo, useState } from 'react'
import { addDays, endOfMonth, endOfWeek, format, getDay, isSameDay, isSameMonth, startOfMonth, startOfWeek } from 'date-fns'
import { EventsByDate } from '../types'
import { toISODateKey } from '../lib/date'
import { getAllEvents } from '../lib/storage'

function buildCalendarGrid(monthDate: Date): Date[] {
	const start = startOfWeek(startOfMonth(monthDate), { weekStartsOn: 0 })
	const end = endOfWeek(endOfMonth(monthDate), { weekStartsOn: 0 })
	const days: Date[] = []
	let current = start
	while (current <= end) {
		days.push(current)
		current = addDays(current, 1)
	}
	return days
}

function toDateFromKeyAndTime(dateKey: string, time?: string): Date | null {
	try {
		if (!time) return null
		return new Date(`${dateKey}T${time}:00`)
	} catch {
		return null
	}
}

export default function Calendar({ monthDate, onSelectDate }: { monthDate: Date; onSelectDate?: (d: Date) => void }) {
	const [eventsByDate, setEventsByDate] = useState<EventsByDate>({})
	const [lastAddedKey, setLastAddedKey] = useState<string | null>(null)
	const days = useMemo(() => buildCalendarGrid(monthDate), [monthDate])
	const today = new Date()

	function refreshEvents() {
		setEventsByDate(getAllEvents())
	}

	useEffect(() => {
		refreshEvents()
	}, [monthDate])

	useEffect(() => {
		const handler = (e: Event) => {
			const { dateKey } = (e as CustomEvent<{ dateKey: string }>).detail
			setLastAddedKey(dateKey)
			refreshEvents()
			setTimeout(() => setLastAddedKey((k) => (k === dateKey ? null : k)), 1200)
		}
		window.addEventListener('aura:event-added', handler as EventListener)
		return () => window.removeEventListener('aura:event-added', handler as EventListener)
	}, [])

	const upcomingKey = useMemo(() => {
		const now = new Date()
		let bestKey: string | null = null
		let bestTime: number = Number.POSITIVE_INFINITY
		for (const [key, list] of Object.entries(eventsByDate)) {
			for (const e of list) {
				const dt = toDateFromKeyAndTime(key, e.time)
				if (!dt) continue
				const t = dt.getTime()
				if (t >= now.getTime() && t < bestTime) {
					bestTime = t
					bestKey = key
				}
			}
		}
		if (bestKey) return bestKey
		// Fallback: nearest future day with any events
		let minFuture: { key: string; day: number } | null = null
		for (const [key, list] of Object.entries(eventsByDate)) {
			if (list.length === 0) continue
			const d = new Date(`${key}T00:00:00`)
			if (d.getTime() >= now.setHours(0,0,0,0)) {
				const t = d.getTime()
				if (!minFuture || t < minFuture.day) minFuture = { key, day: t }
			}
		}
		return minFuture?.key ?? null
	}, [eventsByDate])

	return (
		<div className="rounded-xl border border-border/70 bg-white/60 dark:bg-white/5 shadow-sm backdrop-blur">
			<div className="grid grid-cols-7 text-[11px] sm:text-xs text-muted">
				{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) => (
					<div key={d} className={`py-2 text-center font-semibold tracking-wider ${i===0||i===6 ? 'opacity-90' : ''}`}>{d}</div>
				))}
			</div>
			<div className="grid grid-cols-7 grid-rows-6 gap-1.5 sm:gap-2 p-2">
				{days.map((date) => {
					const isCurrentMonth = isSameMonth(date, monthDate)
					const isToday = isSameDay(date, today)
					const dow = getDay(date)
					const key = toISODateKey(date)
					const dayEvents = eventsByDate[key] ?? []
					const hasEvents = dayEvents.length > 0
					const preview = dayEvents.slice(0, 2)
					const overflow = Math.max(0, dayEvents.length - preview.length)
					const highlight = lastAddedKey === key
					const isUpcoming = upcomingKey === key
					const dotColor = hasEvents ? (dayEvents[0].color || '#F97316') : 'transparent'
					return (
						<div key={date.toISOString()} className={`group relative rounded-lg ${dow===0||dow===6 ? 'bg-[#f7fbff] dark:bg-[#0f1218]' : ''}`}>
							<button
								aria-label={format(date, 'EEEE, MMMM d, yyyy')}
								onClick={() => onSelectDate?.(date)}
								className={
									`w-full h-full aspect-square flex flex-col items-stretch rounded-lg border ${isToday ? 'border-primary ring-2 ring-primary/30 bg-primary/5' : 'border-border/60'} ${isUpcoming ? 'ring-2 ring-amber-400/60' : ''} bg-white dark:bg-[#111318] p-2 text-left shadow-sm hover:shadow-md hover:-translate-y-[1px] transition-all focus:outline-none focus:ring-2 focus:ring-primary/50 ${!isCurrentMonth ? 'text-muted' : ''} ${highlight ? 'highlight-pulse' : ''}`
								}
							>
								<div className="flex items-center justify-between">
									<span className={`text-sm ${isToday ? 'text-primary font-semibold' : ''}`}>{format(date, 'd')}</span>
									<span className={`w-2 h-2 rounded-full`} style={{ backgroundColor: dotColor }} />
								</div>
								<div className="mt-1 space-y-1">
									{preview.map((e) => (
										<div key={e.id} className={`truncate rounded-md px-1.5 py-0.5 text-[10px] leading-4 ${highlight ? 'chip-pop' : ''}`} style={{ backgroundColor: `${(e.color || '#F97316')}22` }}>
											{e.time ? `${format(new Date(`1970-01-01T${e.time}:00`), 'h:mm a')} · ` : ''}{e.title}
										</div>
									))}
									{overflow > 0 && (
										<button className="text-[10px] text-muted underline" onClick={(ev) => { ev.stopPropagation(); onSelectDate?.(date) }}>+{overflow} more</button>
									)}
								</div>
								{isUpcoming && (
									<div className="absolute top-1 right-1 rounded-full bg-amber-400/90 text-[9px] leading-4 px-1.5 text-black">Next</div>
								)}
								{!hasEvents && (
									<div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
										<div className="absolute bottom-2 left-2 text-[10px] text-muted">Add an event</div>
									</div>
								)}
							</button>
						</div>
					)
				})}
			</div>
		</div>
	)
}
