import { ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
	open: boolean
	onClose: () => void
	children: ReactNode
	titleId?: string
}

export default function Modal({ open, onClose, children, titleId }: ModalProps) {
	useEffect(() => {
		if (!open) return
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose()
		}
		document.addEventListener('keydown', onKey)
		return () => document.removeEventListener('keydown', onKey)
	}, [open, onClose])

	if (!open) return null

	return createPortal(
		<div
			className="fixed inset-0 z-50 flex items-center justify-center"
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
		>
			<div className="absolute inset-0 bg-black/20" onClick={onClose} />
			<div className="relative mx-4 w-full max-w-md rounded-lg bg-white shadow-modal p-4 animate-fadeIn">
				{children}
			</div>
		</div>,
		document.body
	)
}
