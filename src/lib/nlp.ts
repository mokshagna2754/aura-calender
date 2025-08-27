import { addDays, isValid, parse } from 'date-fns'

export interface ParsedQuickAdd {
	title: string
	date: Date
	time?: string // HH:mm
}

const timeRegex = /(at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i

export function parseQuickAdd(input: string, now = new Date()): ParsedQuickAdd | null {
	let text = input.trim()
	if (!text) return null

	let date = now
	// simple date words
	if (/\btoday\b/i.test(text)) {
		text = text.replace(/\btoday\b/i, '').trim()
		date = now
	} else if (/\btomorrow\b/i.test(text)) {
		text = text.replace(/\btomorrow\b/i, '').trim()
		date = addDays(now, 1)
	}

	let time: string | undefined
	const m = text.match(timeRegex)
	if (m) {
		const hour = parseInt(m[2], 10)
		const minute = m[3] ? parseInt(m[3], 10) : 0
		const ampm = m[4]?.toLowerCase()
		let h24 = hour
		if (ampm === 'pm' && hour < 12) h24 = hour + 12
		if (ampm === 'am' && hour === 12) h24 = 0
		if (!ampm && hour <= 7) {
			// heuristic: small bare hours → evening
			h24 = hour + 12
		}
		time = `${String(h24).padStart(2,'0')}:${String(minute).padStart(2,'0')}`
		text = (text.slice(0, m.index) + text.slice(m.index! + m[0].length)).trim()
	}

	// explicit date parse like 2024-12-05
	const explicit = text.match(/\b\d{4}-\d{2}-\d{2}\b/)
	if (explicit) {
		const d = parse(explicit[0], 'yyyy-MM-dd', now)
		if (isValid(d)) {
			date = d
			text = text.replace(explicit[0], '').trim()
		}
	}

	const title = text.replace(/^at\s*/i, '').trim() || 'Untitled event'
	return { title, date, time }
}
