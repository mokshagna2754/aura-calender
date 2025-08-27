export interface CalendarEvent {
	id: string
	title: string
	time?: string // HH:mm
}

export type EventsByDate = Record<string, CalendarEvent[]>
