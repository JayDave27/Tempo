import { formatTimerDisplay } from '../../lib/utils'

interface TimerProps {
  seconds: number
  plannedDurationMin: number | null
}

export default function Timer({ seconds, plannedDurationMin }: TimerProps) {
  const displayTime = formatTimerDisplay(seconds)
  
  const progress = plannedDurationMin 
    ? Math.min((seconds / (plannedDurationMin * 60)) * 100, 100)
    : null

  return (
    <div className="text-center">
      <div className="text-[12rem] font-light tracking-tighter text-text-primary leading-none">
        {displayTime}
      </div>
    </div>
  )
}
