import type { SessionPhase } from '../index'

export const ALL_PHASES: SessionPhase[] = [
  'clarifying',
  'following',
  'closing',
  'drawing',
  'reading',
  'postreading',
]

export const PHASE_TRANSITIONS: Record<SessionPhase, SessionPhase[]> = {
  clarifying: ['following'],
  following: ['closing'],
  closing: ['following', 'drawing'],
  drawing: ['reading'],
  reading: ['postreading'],
  postreading: [],
}

export function canTransitionPhase(from: SessionPhase, to: SessionPhase): boolean {
  return from === to || PHASE_TRANSITIONS[from].includes(to)
}