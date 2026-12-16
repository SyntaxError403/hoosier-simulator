import { unionRoom } from './backAlley'
import { mcnuttRoom } from './mcnuttRoom'

export function makeCampusRoom(kind: 'union' | 'dorm') {
  return kind === 'union' ? unionRoom() : mcnuttRoom()
}
