import { Button } from '../ui/Button'
import { EmptyState } from '../ui/PageState'
import type { LiveClassFilter, StudentLiveClass } from '../../types/liveClass'
import { LiveClassCard } from './LiveClassCard'

interface LiveClassListProps {
  classes: StudentLiveClass[]
  filter: LiveClassFilter
  highlightedClassId?: string
}

function emptyCopy(filter: LiveClassFilter): { title: string; hint: string } {
  if (filter === 'live') {
    return {
      title: 'No live classes right now',
      hint: 'When a session goes live, it will appear here with a join link.',
    }
  }

  if (filter === 'upcoming') {
    return {
      title: 'No upcoming classes',
      hint: 'Your next scheduled live classes will appear here when they are published.',
    }
  }

  if (filter === 'completed') {
    return {
      title: 'No completed classes yet',
      hint: 'Finished sessions will show up here with a link to the recording.',
    }
  }

  return {
    title: 'No live classes available',
    hint: 'Your class schedule will appear here once it is published.',
  }
}

export function LiveClassList({
  classes,
  filter,
  highlightedClassId,
}: LiveClassListProps) {
  const visibleClasses =
    filter === 'all'
      ? classes
      : classes.filter((item) => item.status === filter)

  if (visibleClasses.length === 0) {
    const copy = emptyCopy(filter)

    return (
      <EmptyState
        title={copy.title}
        description={copy.hint}
        action={
          filter !== 'all' ? (
            <Button to="/student/recordings" variant="outline">
              View recordings
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <ol className="live-list">
      {visibleClasses.map((liveClass) => (
        <li key={liveClass.id} className="live-list__item">
          <LiveClassCard
            liveClass={liveClass}
            highlighted={liveClass.id === highlightedClassId}
          />
        </li>
      ))}
    </ol>
  )
}
