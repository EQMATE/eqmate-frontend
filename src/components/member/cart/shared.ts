import camera from '../../../assets/member/account/club-camera.svg'
import lens from '../../../assets/member/cart/lens.svg'
import battery from '../../../assets/member/cart/battery.svg'
import memory from '../../../assets/member/cart/memory.svg'
import tripod from '../../../assets/member/cart/tripod.svg'

import { creativeMediaTripodId } from '../../../features/equipment/catalog'

export const cartIllustrations: Record<string, string> = {
  'EQ-CAM-108': camera,
  'EQ-CAM-110': camera,
  'EQ-LEN-205': lens,
  'EQ-CAM-442': battery,
  'EQ-SD-005': memory,
  'EQ-TRI-102': tripod,
  'EQ-TRI-210': tripod,
  'EQ-TRI-310': tripod,
  [creativeMediaTripodId]: tripod,
}
