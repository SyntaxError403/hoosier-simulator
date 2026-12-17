import { unionRoom } from './backAlley'
import { mcnuttRoom } from './mcnuttRoom'
import { mediaSchool } from './mediaSchool'
import { wrightDining } from './wrightDining'
import { readHall } from './readHall'

export function makeCampusRoom(kind: 'union' | 'dorm' | 'media' | 'wright' | 'read') {
  if (kind === 'wright') return wrightDining()
  if (kind === 'read') return readHall()
  if (kind === 'media') return mediaSchool()
  return kind === 'union' ? unionRoom() : mcnuttRoom()
}
