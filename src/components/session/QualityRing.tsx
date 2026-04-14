import { getQualityColor } from '../../lib/utils'

interface QualityRingProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
}

export default function QualityRing({ score, size = 'lg' }: QualityRingProps) {
  const dimensions = {
    sm: { width: 80, stroke: 6, radius: 34 },
    md: { width: 120, stroke: 8, radius: 52 },
    lg: { width: 220, stroke: 6, radius: 104 },
  }

  const { width, stroke, radius } = dimensions[size]
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference
  const offset = circumference - progress

  const colorClass = getQualityColor(score)
  const strokeColor = score >= 80 ? '#1A3C34' : score >= 50 ? '#F59E0B' : '#EF4444'

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={width} height={width} className="-rotate-90">
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={stroke}
        />
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center mt-2">
        <span className={`text-[4rem] font-bold leading-none mb-2 ${colorClass}`}>{score}</span>
        <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">Quality Score</span>
      </div>
    </div>
  )
}
