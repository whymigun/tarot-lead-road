export type SessionErrorKind = 'not_found' | 'invalid_transition' | 'too_large' | 'quota'

export class SessionError extends Error {
  constructor(
    public readonly kind: SessionErrorKind,
    message: string,
  ) {
    super(message)
    this.name = 'SessionError'
  }
}