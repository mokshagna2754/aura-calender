import { format } from 'date-fns'

export function toISODateKey(date: Date): string {
	return format(date, 'yyyy-MM-dd')
}

export function formatDisplayDate(date: Date): string {
	return format(date, 'EEEE, MMMM d, yyyy')
}
