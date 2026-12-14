import { Button } from '../ui/Button'
import { EmptyState } from '../ui/PageState'
import type {
  RecordingAvailabilityFilter,
  StudentRecording,
} from '../../types/recording'
import { RecordingCard } from './RecordingCard'

interface RecordingListProps {
  recordings: StudentRecording[]
  search: string
  filter: RecordingAvailabilityFilter
  highlightedClassId?: string
  onClearSearch?: () => void
}

function matchesSearch(recording: StudentRecording, query: string): boolean {
  const q = query.trim().toLowerCase()

  if (!q) {
    return true
  }

  const classQuery = q.match(/^(?:class\s*)?0*(\d+)$/)
  if (classQuery && Number(classQuery[1]) === recording.classNumber) {
    return true
  }

  return (
    recording.title.toLowerCase().includes(q) ||
    (recording.description ?? '').toLowerCase().includes(q)
  )
}

function emptyCopy(
  search: string,
  filter: RecordingAvailabilityFilter,
): { title: string; hint: string } {
  if (search.trim()) {
    return {
      title: 'No recordings match your search',
      hint: 'Try a class number, title, or topic — or clear the search to see all recordings.',
    }
  }

  if (filter === 'available') {
    return {
      title: 'No recordings available yet',
      hint: 'Published class recordings will appear here once they are ready to watch.',
    }
  }

  if (filter === 'unavailable') {
    return {
      title: 'No unpublished recordings',
      hint: 'Completed classes still waiting for a recording will show up here.',
    }
  }

  return {
    title: 'No recordings available yet',
    hint: 'Recordings of completed live classes will appear here.',
  }
}

export function RecordingList({
  recordings,
  search,
  filter,
  highlightedClassId,
  onClearSearch,
}: RecordingListProps) {
  const byAvailability =
    filter === 'all'
      ? recordings
      : recordings.filter((item) =>
          filter === 'available' ? item.available : !item.available,
        )

  const visible = byAvailability.filter((item) => matchesSearch(item, search))

  if (visible.length === 0) {
    const copy = emptyCopy(search, filter)
    const showClear = Boolean(search.trim() && onClearSearch)

    return (
      <EmptyState
        title={copy.title}
        description={copy.hint}
        action={
          showClear ? (
            <Button variant="outline" onClick={onClearSearch}>
              Clear search
            </Button>
          ) : (
            <Button to="/student/live-classes" variant="outline">
              View live classes
            </Button>
          )
        }
      />
    )
  }

  return (
    <ul className="rec-list">
      {visible.map((recording) => (
        <li key={recording.classId}>
          <RecordingCard
            recording={recording}
            highlighted={recording.classId === highlightedClassId}
          />
        </li>
      ))}
    </ul>
  )
}
