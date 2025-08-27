import { useEffect, useMemo, useState } from 'react'
import { addDays, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from 'date-fns'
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

	return (
		<div className="rounded-xl border border-border/70 bg-white/60 dark:bg-white/5 shadow-sm backdrop-blur">
			<div className="grid grid-cols-7 text-xs text-muted">
				{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
					<div key={d} className="py-2 text-center font-medium uppercase tracking-wide">{d}</div>
				))}
			</div>
			<div className="grid grid-cols-7 grid-rows-6 gap-2 p-2">
				{days.map((date) => {
					const isCurrentMonth = isSameMonth(date, monthDate)
					const isToday = isSameDay(date, today)
					const key = toISODateKey(date)
					const dayEvents = eventsByDate[key] ?? []
					const hasEvents = dayEvents.length > 0
					const preview = dayEvents.slice(0, 2)
					const overflow = Math.max(0, dayEvents.length - preview.length)
					const highlight = lastAddedKey === key
					return (
						<button
							key={date.toISOString()}
							aria-label={format(date, 'EEEE, MMMM d, yyyy')}
							onClick={() => onSelectDate?.(date)}
							className={
								`aspect-square flex flex-col items-stretch rounded-lg border ${isToday ? 'border-primary/60' : 'border-border/60'} bg-white dark:bg-[#111318] p-2 text-left shadow-sm hover:shadow-md hover:-translate-y-[1px] transition-all ${!isCurrentMonth ? 'text-muted' : ''} ${highlight ? 'highlight-pulse' : ''}`
							}
						>
							<div className="flex items-center justify-between">
								<span className={`text-sm ${isToday ? 'text-primary font-semibold' : ''}`}>{format(date, 'd')}</span>
								<span className={`w-1.5 h-1.5 rounded-full ${hasEvents ? 'bg-indicator' : 'bg-transparent'}`} />
							</div>
							<div className="mt-1 space-y-1">
								{preview.map((e) => (
									<div key={e.id} className={`truncate rounded-md bg-bg dark:bg-[#0f1116] px-1.5 py-0.5 text-[10px] leading-4 ${highlight ? 'chip-pop' : ''}`}>
										{e.time ? `${format(new Date(`1970-01-01T${e.time}:00`), 'h:mm a')} · ` : ''}{e.title}
									</div>
								))}
								{overflow > 0 && (
									<div className="text-[10px] text-muted">+{overflow} more</div>
								)}
							</div>
						</button>
					)
				})}
			</div>
		</div>
	)
}
