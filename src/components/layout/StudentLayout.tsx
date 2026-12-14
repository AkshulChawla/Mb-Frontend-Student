import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { getStudentNavItem } from '../../constants/studentNav'
import { StudentHeader } from './StudentHeader'
import { StudentMobileNav } from './StudentMobileNav'
import { StudentSidebar } from './StudentSidebar'
import './StudentLayout.css'

export function StudentLayout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const pageTitle = getStudentNavItem(pathname)?.pageTitle ?? 'Page not found'

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  return (
    <div className="student-layout">
      <div className="student-layout__atmosphere" aria-hidden="true" />
      <StudentSidebar />
      <div className="student-layout__frame">
        <StudentHeader
          pageTitle={pageTitle}
          menuOpen={menuOpen}
          onMenuToggle={() => setMenuOpen((open) => !open)}
        />
        <main className="student-layout__main">
          <Outlet />
        </main>
      </div>
      <StudentMobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  )
}
