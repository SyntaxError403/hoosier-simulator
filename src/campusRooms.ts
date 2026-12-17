import { kok } from './kok'
import { dagwoods } from './dagwoods'
import { buffaLouies } from './buffaLouies'
import { gablesBagels } from './gablesBagels'
import { cade } from './cade'
import { alleyBar } from './alleyBar'
import { clarkBasement } from './clarkBasement'
import { rootCellar } from './rootCellar'
import { kilroysSports } from './kilroysSports'
import { videoSaloon } from './videoSaloon'
import { bluebird } from './bluebird'
import { comedyAttic } from './comedyAttic'
import { brothers } from './brothers'
import { yogis } from './yogis'
import { tacoBell } from './tacoBell'
import type { WalnutID } from './walnutSite'
import { imuInterior } from './imuInterior'
import { mcnuttRoom } from './mcnuttRoom'
import { mediaSchool } from './mediaSchool'
import { wrightDining } from './wrightDining'
import { readHall } from './readHall'

export function makeCampusRoom(kind: 'union' | 'dorm' | 'media' | 'wright' | 'read' | WalnutID, onEject:()=>void) {
  if (kind === 'kok') return kok()
  if (kind === 'dagwoods') return dagwoods()
  if (kind === 'buffalouies') return buffaLouies()
  if (kind === 'gables') return gablesBagels()
  if (kind === 'cade') return cade()
  if (kind === 'alley') return alleyBar()
  if (kind === 'lsd') return clarkBasement()
  if (kind === 'cellar') return rootCellar()
  if (kind === 'sports') return kilroysSports()
  if (kind === 'vid') return videoSaloon(onEject)
  if (kind === 'bluebird') return bluebird()
  if (kind === 'attic') return comedyAttic()
  if (kind === 'brothers') return brothers()
  if (kind === 'yogis') return yogis()
  if (kind === 'taco') return tacoBell()
  if (kind === 'wright') return wrightDining()
  if (kind === 'read') return readHall()
  if (kind === 'media') return mediaSchool()
  return kind === 'union' ? imuInterior() : mcnuttRoom()
}
