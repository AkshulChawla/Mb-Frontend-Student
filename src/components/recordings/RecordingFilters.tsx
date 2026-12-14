import type {
  RecordingAvailabilityFilter,
  StudentRecording,
} from '../../types/recording'

interface RecordingFiltersProps {
  search: string
  filter: RecordingAvailabilityFilter
  recordings: StudentRecording[]
  onSearchChange: (value: string) => void
  onFilterChange: (filter: RecordingAvailabilityFilter) => void
}

const FILTERS: { id: RecordingAvailabilityFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'Available' },
  { id: 'unavailable', label: 'Not Available' },
]

function countForFilter(
  recordings: StudentRecording[],
  filter: RecordingAvailabilityFilter,
): number {
  if (filter === 'all') {
    return recordings.length
  }

  if (filter === 'available') {
    return recordings.filter((item) => item.available).length
  }

  return recordings.filter((item) => !item.available).length
}

export function RecordingFilters({
  search,
  filter,
  recordings,
  onSearchChange,
  onFilterChange,
}: RecordingFiltersProps) {
  return (
    <div className="rec-toolbar">
      <label className="rec-search">
        <span className="rec-search__label">Search recordings</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by class, title, or topic"
          autoComplete="off"
        />
      </label>

      <div className="rec-filters" role="group" aria-label="Filter recordings">
        {FILTERS.map((item) => {
          const selected = filter === item.id
          const count = countForFilter(recordings, item.id)

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              className={
                selected
                  ? 'rec-filters__chip rec-filters__chip--active'
                  : 'rec-filters__chip'
              }
              onClick={() => onFilterChange(item.id)}
            >
              <span>{item.label}</span>
              <span className="rec-filters__count">{count}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
