import { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { cn } from '../../lib/utils'
import type { DistractionType, DistractionCategory } from '../../types'
import { DISTRACTION_CATEGORY_LABELS } from '../../types'
import { Smartphone, MessageSquare, AppWindow, BrainCircuit, Ear, MoreHorizontal } from 'lucide-react'

interface DistractionLoggerProps {
  isOpen: boolean
  onClose: () => void
  onLog: (type: DistractionType, category: DistractionCategory, description?: string) => void
}

const CATEGORIES: { id: DistractionCategory, icon: React.ElementType }[] = [
  { id: 'phone', icon: Smartphone },
  { id: 'communication', icon: MessageSquare },
  { id: 'software', icon: AppWindow },
  { id: 'thought', icon: BrainCircuit },
  { id: 'other', icon: Ear },
  { id: 'person', icon: MoreHorizontal },
]

// Map the internal category IDs to the Figma labels
const FIGMA_LABELS: Record<string, string> = {
  'phone': 'Smartphone',
  'communication': 'Conversation',
  'software': 'Browser Tab',
  'thought': 'Thought',
  'other': 'Noise',
  'person': 'Other',
}

export default function DistractionLogger({ isOpen, onClose, onLog }: DistractionLoggerProps) {
  const [type, setType] = useState<DistractionType>('external')
  const [category, setCategory] = useState<DistractionCategory>('communication')
  const [description, setDescription] = useState('')

  const handleSubmit = () => {
    onLog(type, category, description.trim() || undefined)
    setDescription('')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log Distraction">
      <div className="flex flex-col h-full">
        <p className="text-sm text-text-primary mb-5 shrink-0">What interrupted your focus?</p>

        <div className="mb-5 shrink-0">
          <label className="block text-[9px] font-bold text-text-primary uppercase tracking-[0.15em] mb-2">Source</label>
          <div className="flex gap-0 border border-border">
            <button
              onClick={() => setType('internal')}
              className={cn(
                'flex-1 py-2.5 text-xs font-bold transition-colors border-r border-border',
                type === 'internal'
                  ? 'bg-primary text-white'
                  : 'bg-transparent text-text-primary hover:bg-gray-50'
              )}
            >
              Internal
            </button>
            <button
              onClick={() => setType('external')}
              className={cn(
                'flex-1 py-2.5 text-xs font-bold transition-colors',
                type === 'external'
                  ? 'bg-primary text-white'
                  : 'bg-transparent text-text-primary hover:bg-gray-50'
              )}
            >
              External
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5 shrink-0">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            const isSelected = category === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={cn(
                  'flex flex-col items-start p-3 h-20 transition-colors',
                  isSelected
                    ? 'bg-primary text-white'
                    : 'bg-[#F8FAF9] text-text-primary hover:bg-gray-100'
                )}
              >
                <Icon className={cn('w-4 h-4 mb-auto', isSelected ? 'text-white' : 'text-text-muted')} />
                <span className="text-xs font-semibold">{FIGMA_LABELS[cat.id]}</span>
              </button>
            )
          })}
        </div>

        <div className="mb-6 shrink-0">
          <label className="block text-[9px] font-bold text-text-primary uppercase tracking-[0.15em] mb-2">Note (Optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Briefly describe the interruption..."
            className="w-full h-20 px-4 py-3 bg-[#F8FAF9] border border-transparent rounded-none resize-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-xs text-text-primary placeholder:text-text-muted/60"
          />
        </div>

        <div className="flex justify-end gap-4 mt-auto shrink-0">
          <button 
            onClick={onClose} 
            className="text-xs font-semibold text-text-primary hover:text-text-muted transition-colors"
          >
            Cancel
          </button>
          <Button onClick={handleSubmit} className="px-6 py-2.5 rounded-none text-xs font-bold">
            Log Distraction
          </Button>
        </div>
      </div>
    </Modal>
  )
}
