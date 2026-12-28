import camera from '../../assets/member/account/club-camera.svg'
import microphone from '../../assets/member/account/club-microphone.svg'
import tent from '../../assets/member/account/club-tent.svg'
import speaker from '../../assets/member/catalog/speaker.svg'
import { creativeMediaClub, filmClub, inventorsClubId } from './club-directory'

export const clubArtwork: Record<string, string> = {
  [inventorsClubId]: microphone,
  [filmClub.id]: camera,
  [creativeMediaClub.id]: camera,
  'CL-02': camera,
  'CL-03': camera,
  'CL-04': speaker,
  'CL-07': tent,
}
