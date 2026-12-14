import type { LiveClassFilter, StudentLiveClass } from '../../types/liveClass'

interface LiveClassFiltersProps {
  value: LiveClassFilter
  classes: StudentLiveClass[]
  onChange: (filter: LiveClassFilter) => void
}

const FILTERS: { id: LiveClassFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'live', label: 'Live' },
  { id: 'completed', label: 'Completed' },
]

function countForFilter(
  classes: StudentLiveClass[],
  filter: LiveClassFilter,
): number {
  if (filter === 'all') {
    return classes.length
  }

  return classes.filter((item) => item.status === filter).length
}

export function LiveClassFilters({
  value,
  classes,
  onChange,
}: LiveClassFiltersProps) {
  return (
    <div className="live-filters" role="group" aria-label="Filter live classes">
      {FILTERS.map((filter) => {
        const selected = value === filter.id
        const count = countForFilter(classes, filter.id)

        return (
          <button
            key={filter.id}
            type="button"
            aria-pressed={selected}
            className={
              selected
                ? 'live-filters__chip live-filters__chip--active'
                : 'live-filters__chip'
            }
            onClick={() => onChange(filter.id)}
          >
            <span>{filter.label}</span>
            <span className="live-filters__count">{count}</span>
          </button>
        )
      })}
    </div>
  )
}
