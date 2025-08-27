import { CalendarEvent, EventsByDate } from '../types'
import { toISODateKey } from './date'

export const STORAGE_KEY = 'aura.events'

export function getAllEvents(): EventsByDate {
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		return raw ? JSON.parse(raw) as EventsByDate : {}
	} catch {
		return {}
	}
}

export function setAllEvents(events: EventsByDate): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

export function getEventsByDateKey(dateKey: string): CalendarEvent[] {
	const all = getAllEvents()
	return all[dateKey] ?? []
}

export function addEventForDate(date: Date, event: Omit<CalendarEvent, 'id'> & Partial<Pick<CalendarEvent, 'id'>>): CalendarEvent {
	const id = event.id ?? crypto.randomUUID()
	const full: CalendarEvent = { id, title: event.title, time: event.time, color: event.color }
	const key = toISODateKey(date)
	const all = getAllEvents()
	const list = all[key] ?? []
	all[key] = [...list, full]
	setAllEvents(all)
	return full
}

export function updateEventById(date: Date, id: string, update: Partial<Pick<CalendarEvent, 'title'|'time'|'color'>>): void {
	const key = toISODateKey(date)
	const all = getAllEvents()
	all[key] = (all[key] ?? []).map((e) => e.id === id ? { ...e, ...update } : e)
	setAllEvents(all)
}

export function deleteEventById(date: Date, id: string): void {
	const key = toISODateKey(date)
	const all = getAllEvents()
	all[key] = (all[key] ?? []).filter((e) => e.id !== id)
	setAllEvents(all)
}
