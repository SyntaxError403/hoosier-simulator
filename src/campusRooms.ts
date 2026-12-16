import { unionRoom } from './backAlley'
import { mcnuttRoom } from './mcnuttRoom'
import { mediaSchool } from './mediaSchool'

export function makeCampusRoom(kind: 'union' | 'dorm' | 'media') {
  if (kind === 'media') return mediaSchool()
  return kind === 'union' ? unionRoom() : mcnuttRoom()
}
