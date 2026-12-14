import { Button } from '../ui/Button'
import { EmptyState } from '../ui/PageState'
import { StatusBadge } from '../ui/StatusBadge'
import type { UpcomingLiveClass } from '../../types/dashboard'
import {
  formatDurationMinutes,
  formatInstantTime,
  formatInstantWeekdayDate,
} from '../../utils/datetime'

interface UpcomingLiveClassCardProps {
  liveClass: UpcomingLiveClass | null
}

function getActionLabel(status: UpcomingLiveClass['status']): string {
  return status === 'live' ? 'Join Live Class' : 'View Class'
}

function formatTimeRange(liveClass: UpcomingLiveClass): string {
  const start = formatInstantTime(liveClass.scheduledStart)
  return liveClass.scheduledEnd
    ? `${start} – ${formatInstantTime(liveClass.scheduledEnd)}`
    : start
}

export function UpcomingLiveClassCard({
  liveClass,
}: UpcomingLiveClassCardProps) {
  return (
    <section className="dash-live" aria-labelledby="dash-live-heading">
      <p className="dash-section-label">Upcoming Live Class</p>
      <h2 id="dash-live-heading">Next session</h2>

      {!liveClass ? (
        <EmptyState
          title="No upcoming live classes scheduled right now."
          description="Check back soon for the next session on your calendar."
          action={
            <Button to="/student/live-classes" variant="outline">
              View live classes
            </Button>
          }
        />
      ) : (
        <article className="dash-live__card">
          <div className="dash-live__title-row">
            <h3>
              Class {liveClass.classNumber} — {liveClass.title}
            </h3>
            <StatusBadge tone={liveClass.status} />
          </div>

          {liveClass.description ? (
            <p className="dash-live__description">{liveClass.description}</p>
          ) : null}

          <dl className="dash-live__details">
            <div>
              <dt>Date</dt>
              <dd>{formatInstantWeekdayDate(liveClass.scheduledStart)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{formatTimeRange(liveClass)}</dd>
            </div>
            {liveClass.durationMinutes !== null ? (
              <div>
                <dt>Duration</dt>
                <dd>{formatDurationMinutes(liveClass.durationMinutes)}</dd>
              </div>
            ) : null}
          </dl>

          <Button
            to="/student/live-classes"
            state={{ classId: liveClass.id }}
            variant={liveClass.status === 'live' ? 'live' : 'primary'}
          >
            {getActionLabel(liveClass.status)}
          </Button>
        </article>
      )}
    </section>
  )
}
