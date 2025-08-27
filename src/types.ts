export interface CalendarEvent {
	id: string
	title: string
	time?: string // HH:mm
	color?: string // hex color like #3B82F6
}

export type EventsByDate = Record<string, CalendarEvent[]>
