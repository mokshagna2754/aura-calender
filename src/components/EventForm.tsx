import { Dispatch, SetStateAction } from 'react'

interface EventFormProps {
	title: string
	setTitle: Dispatch<SetStateAction<string>>
	time: string
	setTime: Dispatch<SetStateAction<string>>
	onSubmit: () => void
	submitLabel?: string
}

export default function EventForm({ title, setTitle, time, setTime, onSubmit, submitLabel = 'Add Event' }: EventFormProps) {
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault()
				onSubmit()
			}}
			className="flex gap-2"
		>
			<input
				type="text"
				placeholder="Event title"
				value={title}
				onChange={(e) => setTitle(e.target.value)}
				className="flex-1 rounded-md border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
			/>
			<input
				type="time"
				value={time}
				onChange={(e) => setTime(e.target.value)}
				className="w-28 rounded-md border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
			/>
			<button className="px-3 py-2 rounded-md bg-primary text-white hover:opacity-90" type="submit">{submitLabel}</button>
		</form>
	)
}
