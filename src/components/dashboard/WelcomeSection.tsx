interface WelcomeSectionProps {
  studentName: string
}

function getFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0]
  return first || 'Student'
}

export function WelcomeSection({ studentName }: WelcomeSectionProps) {
  return (
    <section className="dash-welcome" aria-labelledby="dash-welcome-heading">
      <h1 id="dash-welcome-heading">
        Welcome back, {getFirstName(studentName)}
      </h1>
      <p>
        Continue your learning journey and stay updated with your upcoming
        classes.
      </p>
    </section>
  )
}
