import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { LiveClassPlayback } from '../types/liveClass'

interface RecordingPlayerContextValue {
  activeRecordingId: string | null
  activeLiveClass: LiveClassPlayback | null
  openRecording: (recordingId: string) => void
  openLiveClass: (session: LiveClassPlayback) => void
  closeRecording: () => void
  closeLiveClass: () => void
}

const RecordingPlayerContext =
  createContext<RecordingPlayerContextValue | null>(null)

export function RecordingPlayerProvider({ children }: { children: ReactNode }) {
  const [activeRecordingId, setActiveRecordingId] = useState<string | null>(
    null,
  )
  const [activeLiveClass, setActiveLiveClass] =
    useState<LiveClassPlayback | null>(null)

  const openRecording = useCallback((recordingId: string) => {
    setActiveLiveClass(null)
    setActiveRecordingId(recordingId)
  }, [])

  const openLiveClass = useCallback((session: LiveClassPlayback) => {
    setActiveRecordingId(null)
    setActiveLiveClass(session)
  }, [])

  const closeRecording = useCallback(() => {
    setActiveRecordingId(null)
  }, [])

  const closeLiveClass = useCallback(() => {
    setActiveLiveClass(null)
  }, [])

  const value = useMemo(
    () => ({
      activeRecordingId,
      activeLiveClass,
      openRecording,
      openLiveClass,
      closeRecording,
      closeLiveClass,
    }),
    [
      activeLiveClass,
      activeRecordingId,
      closeLiveClass,
      closeRecording,
      openLiveClass,
      openRecording,
    ],
  )

  return (
    <RecordingPlayerContext.Provider value={value}>
      {children}
    </RecordingPlayerContext.Provider>
  )
}

export function useRecordingPlayer(): RecordingPlayerContextValue {
  const context = useContext(RecordingPlayerContext)

  if (!context) {
    throw new Error(
      'useRecordingPlayer must be used within a RecordingPlayerProvider',
    )
  }

  return context
}
