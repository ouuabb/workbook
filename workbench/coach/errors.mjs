export class CoachError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'CoachError'
    this.status = status
  }
}
