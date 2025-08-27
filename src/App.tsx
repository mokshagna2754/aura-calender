import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Moon, Sun, Plus } from 'lucide-react'
import { addMonths, format } from 'date-fns'
import Calendar from './components/Calendar'
import DayModal from './components/DayModal'
import { parseQuickAdd } from './lib/nlp'
import { addEventForDate } from './lib/storage'
import { toISODateKey } from './lib/date'
import { getAllEvents } from './lib/storage'

function useDarkMode() {
	const [dark, setDark] = useState<boolean>(() => localStorage.getItem('aura.theme') === 'dark')
	useEffect(() => {
		const root = document.documentElement
		if (dark) root.classList.add('dark')
		else root.classList.remove('dark')
		localStorage.setItem('aura.theme', dark ? 'dark' : 'light')
	}, [dark])
	return { dark, setDark }
}

function useBackgroundTheme() {
	type Theme = 'none' | 'calm' | 'sunset' | 'aurora' | 'animated' | 'aurora-blobs'
	const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('aura.bg') as Theme) || 'none')
	useEffect(() => {
		localStorage.setItem('aura.bg', theme)
	}, [theme])
	const bgClass =
		theme === 'calm' ? 'bg-gradient-to-br from-[#eef2ff] via-[#f0f9ff] to-[#f5f5f5] dark:from-[#0b0c0f] dark:via-[#0e1117] dark:to-[#090b10]'
		: theme === 'sunset' ? 'bg-gradient-to-br from-[#fff1f2] via-[#ffe4e6] to-[#faf5ff] dark:from-[#0b0c0f] dark:via-[#0e1117] dark:to-[#090b10]'
		: theme === 'aurora' ? 'bg-gradient-to-br from-[#ecfeff] via-[#f0fdf4] to-[#fff7ed] dark:from-[#0b0c0f] dark:via-[#0e1117] dark:to-[#090b10]'
		: theme === 'animated' ? 'bg-animated-gradient'
		: ''
	return { theme, setTheme, bgClass }
}

function Toasts() {
	const [messages, setMessages] = useState<{ id: number; text: string }[]>([])
	useEffect(() => {
		let idCounter = 0
		const handler = (e: Event) => {
			const detail = (e as CustomEvent<string>).detail
			const id = ++idCounter
			setMessages((m) => [...m, { id, text: detail }])
			setTimeout(() => setMessages((m) => m.filter((x) => x.id !== id)), 2000)
		}
		window.addEventListener('aura:toast', handler as EventListener)
		return () => window.removeEventListener('aura:toast', handler as EventListener)
	}, [])
	return (
		<div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 space-y-2">
			{messages.map((m) => (
				<div key={m.id} className="px-3 py-2 rounded-md bg-black/80 text-white text-sm shadow-md">
					{m.text}
				</div>
			))}
		</div>
	)
}

function UpcomingBanner({ onOpen }: { onOpen: (date: Date) => void }) {
	const [info, setInfo] = useState<{ title: string; date: Date; time?: string; color?: string } | null>(null)

	useEffect(() => {
		function compute() {
			const all = getAllEvents()
			const now = new Date()
			let best: { title: string; date: Date; time?: string; color?: string } | null = null
			let bestTs = Number.POSITIVE_INFINITY
			for (const [key, list] of Object.entries(all)) {
				for (const e of list) {
					const dt = e.time ? new Date(`${key}T${e.time}:00`) : new Date(`${key}T23:59:59`)
					const ts = dt.getTime()
					if (ts >= now.getTime() && ts < bestTs) {
						bestTs = ts
						best = { title: e.title, date: new Date(`${key}T00:00:00`), time: e.time, color: e.color }
					}
				}
			}
			setInfo(best)
		}
		compute()
		const handler = () => compute()
		window.addEventListener('aura:event-added', handler as EventListener)
		return () => window.removeEventListener('aura:event-added', handler as EventListener)
	}, [])

	if (!info) return null
	return (
		<div className="mb-3 px-3 py-2 rounded-lg bg-white/80 dark:bg-white/10 border border-border/70 shadow-sm flex items-center gap-3">
			<div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: info.color || '#3B82F6' }} />
			<div className="text-sm">
				<span className="font-medium">Upcoming:</span> {info.title} • {format(info.date, 'EEE, MMM d')}{info.time ? ` at ${format(new Date(`1970-01-01T${info.time}:00`), 'h:mm a')}` : ''}
			</div>
			<button className="ml-auto px-2.5 py-1.5 text-sm rounded-md bg-primary text-white hover:opacity-90" onClick={() => onOpen(info.date)}>Open</button>
		</div>
	)
}

export default function App() {
	const [currentMonth, setCurrentMonth] = useState<Date>(new Date())
	const [selectedDate, setSelectedDate] = useState<Date | null>(null)
	const [quick, setQuick] = useState('')
	const { dark, setDark } = useDarkMode()
	const { theme, setTheme, bgClass } = useBackgroundTheme()

	const goPrev = () => setCurrentMonth((d) => addMonths(d, -1))
	const goNext = () => setCurrentMonth((d) => addMonths(d, 1))
	const goToday = () => setCurrentMonth(new Date())

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key.toLowerCase() === 'g') {
				setSelectedDate(new Date())
			}
			if (e.key.toLowerCase() === 'n') {
				setSelectedDate(new Date())
			}
		}
		document.addEventListener('keydown', onKey)
		return () => document.removeEventListener('keydown', onKey)
	}, [])

	function submitQuickAdd() {
		const parsed = parseQuickAdd(quick)
		if (!parsed) return
		const defaultColor = localStorage.getItem('aura.defaultColor') || '#F97316'
		addEventForDate(parsed.date, { title: parsed.title, time: parsed.time, color: defaultColor })
		const dk = toISODateKey(parsed.date)
		window.dispatchEvent(new CustomEvent('aura:event-added', { detail: { dateKey: dk } }))
		setSelectedDate(parsed.date)
		setQuick('')
		window.dispatchEvent(new CustomEvent('aura:toast', { detail: 'Event added' }))
	}

	return (
		<div className={`relative min-h-full flex flex-col dark:text-white ${bgClass || 'bg-bg dark:bg-[#0b0c0f]'}`}>
			{theme === 'aurora-blobs' && (
				<div className="aurora-layer">
					<div className="aurora-blob aurora-blob--a" style={{ width: 600, height: 400, top: -100, left: -100 }} />
					<div className="aurora-blob aurora-blob--b" style={{ width: 500, height: 350, bottom: -100, right: -60 }} />
					<div className="aurora-blob aurora-blob--c" style={{ width: 520, height: 360, top: 150, right: 200 }} />
				</div>
			)}
			<Toasts />
			<header className="relative z-10 border-b border-border bg-white/80 dark:bg-white/10 backdrop-blur supports-[backdrop-filter]:bg-white/60">
				<div className="mx-auto max-w-5xl px-4 py-4 flex items-center gap-3">
					<CalendarIcon className="text-primary" />
					<h1 className="text-xl font-semibold">Aura Calendar</h1>
					<div className="ml-auto flex items-center gap-2">
						<div className="hidden sm:flex items-center gap-2 mr-2">
							<input
								type="text"
								placeholder="Quick add: Coffee tomorrow at 3pm"
								value={quick}
								onChange={(e) => setQuick(e.target.value)}
								onKeyDown={(e) => { if (e.key === 'Enter') submitQuickAdd() }}
								className="w-72 rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 dark:bg-[#0f1116]"
							/>
							<button className="px-3 py-2 rounded-md bg-primary text-white hover:opacity-90 text-sm" onClick={submitQuickAdd}>Add</button>
						</div>
						<select
							value={theme}
							onChange={(e) => setTheme(e.target.value as any)}
							className="hidden sm:block rounded-md border border-border px-2 py-2 text-sm dark:bg-[#0f1116]"
							aria-label="Background theme"
						>
							<option value="none">Background: None</option>
							<option value="calm">Background: Calm</option>
							<option value="sunset">Background: Sunset</option>
							<option value="aurora">Background: Aurora</option>
							<option value="animated">Background: Animated</option>
							<option value="aurora-blobs">Background: Aurora Blobs</option>
						</select>
						<button className="p-2 rounded-md hover:bg-border/40" aria-label="Previous month" onClick={goPrev}>
							<ChevronLeft />
						</button>
						<div className="min-w-[10ch] text-center font-medium">{format(currentMonth, 'MMMM yyyy')}</div>
						<button className="p-2 rounded-md hover:bg-border/40" aria-label="Next month" onClick={goNext}>
							<ChevronRight />
						</button>
						<button className="ml-2 px-3 py-2 rounded-md bg-primary text-white hover:opacity-90" onClick={goToday}>
							Today
						</button>
						<button className="ml-2 p-2 rounded-md hover:bg-border/40" aria-label="New event (N)" onClick={() => setSelectedDate(new Date())}>
							<Plus />
						</button>
						<button className="ml-1 p-2 rounded-md hover:bg-border/40" aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>
							{dark ? <Sun /> : <Moon />}
						</button>
					</div>
				</div>
			</header>
			<main className="relative z-10 mx-auto max-w-5xl w-full px-4 py-6">
				<UpcomingBanner onOpen={(d) => setSelectedDate(d)} />
				<Calendar monthDate={currentMonth} onSelectDate={setSelectedDate} />
			</main>
			{selectedDate && (
				<DayModal date={selectedDate} onClose={() => setSelectedDate(null)} />
			)}
		</div>
	)
}
