import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import Modal from './Modal'
import { formatDisplayDate, toISODateKey } from '../lib/date'
import { CalendarEvent, EventsByDate } from '../types'
import { Edit2, Trash2, Plus } from 'lucide-react'
import { addEventForDate, deleteEventById, getAllEvents, updateEventById } from '../lib/storage'

function toast(message: string) {
	window.dispatchEvent(new CustomEvent('aura:toast', { detail: message }))
}

const PRESET_COLORS = ['#2563EB', '#EF4444', '#10B981', '#A855F7']

interface DayModalProps {
	date: Date
	onClose: () => void
}

export default function DayModal({ date, onClose }: DayModalProps) {
	const [eventsByDate, setEventsByDate] = useState<EventsByDate>({})
	const key = useMemo(() => toISODateKey(date), [date])
	const events = eventsByDate[key] ?? []
	const [editingId, setEditingId] = useState<string | null>(null)
	const [titleInput, setTitleInput] = useState('')
	const [timeInput, setTimeInput] = useState('')
	const [color, setColor] = useState<string>(() => localStorage.getItem('aura.defaultColor') || PRESET_COLORS[0])

	function refresh() {
		setEventsByDate(getAllEvents())
	}

	useEffect(() => {
		refresh()
	}, [])

	function addEvent() {
		if (!titleInput.trim()) return
		addEventForDate(date, {
			title: titleInput.trim(),
			time: timeInput || undefined,
			color,
		})
		setTitleInput('')
		setTimeInput('')
		toast('Event added')
		refresh()
		window.dispatchEvent(new CustomEvent('aura:event-added', { detail: { dateKey: key } }))
	}

	function removeEvent(id: string) {
		deleteEventById(date, id)
		toast('Event deleted')
		refresh()
		window.dispatchEvent(new CustomEvent('aura:event-added', { detail: { dateKey: key } }))
	}

	function startEdit(id: string) {
		const ev = events.find((e) => e.id === id)
		if (!ev) return
		setEditingId(id)
		setTitleInput(ev.title)
		setTimeInput(ev.time ?? '')
		setColor(ev.color || color)
	}

	function saveEdit() {
		if (!editingId) return
		updateEventById(date, editingId, { title: titleInput.trim() || undefined, time: timeInput || undefined, color })
		setEditingId(null)
		setTitleInput('')
		setTimeInput('')
		toast('Event updated')
		refresh()
		window.dispatchEvent(new CustomEvent('aura:event-added', { detail: { dateKey: key } }))
	}

	function selectDefaultColor(c: string) {
		setColor(c)
		localStorage.setItem('aura.defaultColor', c)
	}

	return (
		<Modal open onClose={onClose}>
			<div className="flex items-start justify-between gap-4 mb-2">
				<h2 className="text-lg font-semibold" id="day-title">{formatDisplayDate(date)}</h2>
				<button className="px-3 py-1.5 rounded-md bg-primary text-white hover:opacity-90 inline-flex items-center gap-1" onClick={editingId ? saveEdit : addEvent}>
					<Plus className="w-4 h-4" /> {editingId ? 'Save' : 'Add Event'}
				</button>
			</div>
			<div className="flex gap-2 mb-3">
				<input
					type="text"
					placeholder="Event title"
					value={titleInput}
					onChange={(e) => setTitleInput(e.target.value)}
					className="flex-1 rounded-md border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
				/>
				<input
					type="time"
					value={timeInput}
					onChange={(e) => setTimeInput(e.target.value)}
					className="w-28 rounded-md border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
				/>
			</div>
			<div className="flex items-center gap-2 mb-3">
				<span className="text-xs text-muted">Color:</span>
				{PRESET_COLORS.map((c) => (
					<button
						key={c}
						title={c}
						onClick={() => selectDefaultColor(c)}
						className={`w-6 h-6 rounded-full border ${c === color ? 'ring-2 ring-offset-2 ring-primary' : ''}`}
						style={{ backgroundColor: c, borderColor: c }}
					/>
				))}
			</div>

			<div className="max-h-80 overflow-auto divide-y divide-border rounded-md border border-border bg-bg/40">
				{events.length === 0 && (
					<div className="p-4 text-sm text-muted">No events yet. Add your first one above.</div>
				)}
				{events.map((e) => (
					<div key={e.id} className="flex items-center gap-3 p-3 bg-white dark:bg-[#0f1116] group">
						<div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: e.color || '#F97316' }} />
						<div className="flex-1">
							<div className="text-sm font-medium">{e.title}</div>
							{e.time && <div className="text-xs text-muted">{format(new Date(`1970-01-01T${e.time}:00`), 'h:mm a')}</div>}
						</div>
						<div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
							<button className="p-2 rounded hover:bg-border/60" aria-label="Edit event" onClick={() => startEdit(e.id)}>
								<Edit2 className="w-4 h-4" />
							</button>
							<button className="p-2 rounded hover:bg-border/60" aria-label="Delete event" onClick={() => removeEvent(e.id)}>
								<Trash2 className="w-4 h-4" />
							</button>
						</div>
					</div>
				))}
			</div>
		</Modal>
	)
}
