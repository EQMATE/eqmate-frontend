// Central registry of staff icons.
// PNGs are the provided design icons. Thin-line PNGs (bell, box, cal, chart, history, clip,
// andrsrxn_box, export, warning-circle, FAB) are exported with 2 px hairline strokes at 200 px, so
// they render as ~0.3 px lines at UI size; those use SVGs exported from the Figma nodes instead
// (see the Phase 2.1 completion report). Unused PNGs were removed in round D4 (AC-D4.4); the PNGs left
// are the ones imported below.
// Round 2 exports (detail / review screens): alert, check, check-bold, close, edit, shield, trash,
// trash-sm, x, x-bold (SVG from Figma `icon/*` nodes) and back-chevron (PNG: the Figma "Back" node
// `1:5428` is a raster image fill, so it cannot be exported as a true SVG).
// Round D (request list): chevron-right (`1:619`) and error-filled (`1:850`) are PNG: both Figma nodes are
// raster image fills, so no true SVG exists (same as back-chevron).
// Handover exports (Phase 2.6): SVGs from `1:1087`, `1:1206`, `1:3452`, `1:3569`, `1:3679`, `1:6285`.
// Round E (Approved screen `1:2992`): check-32 (`1:3005`, 32 px stroke 3), info-16 (`1:3033`, 16 px stroke 2.5)
// and clock-16 (`1:3198`, 16 px stroke 2), SVG from the Figma `icon/*` nodes.
// Home Bar redesign (`73:568` request, `73:531` stock): nav-*.svg from nodes `73:513`, `73:515`, `73:521`,
// `73:526`, `73:546`, `73:506`, `73:555`, `73:509`, `73:565` (nav-stat: export background removed).
// Homepage Borrow [NEW] (`122:576`): pencil-plus from `122:823` "andrsrxn:pencil-plus" (18 px; the export's
// frame background and button layers removed, paths unchanged).
// Borrower score stars: score-star-lg (`1:4007`, 130 px), score-star-sm (`1:4008`, 80 px) and score-star-outline
// (`1:7500`, 60 px). Multi-colour: use as <img>, not with Icon.
import alert from './alert.svg'
import alertThin from './alert-thin.svg'
import arrowRight from './arrow-right.svg'
import calendarField from './calendar-field.svg'
import calendarTime from './calendar-time.svg'
import chevronDown from './chevron-down.svg'
import chevronRight from './chevron-right.png'
import errorFilled from './error-filled.png'
import camera from './camera.svg'
import circleAlert from './circle-alert.svg'
import circleCheck from './circle-check.svg'
import clock from './clock.svg'
import clock16 from './clock-16.svg'
import layers from './layers.svg'
import mail from './mail.svg'
import tag from './tag.svg'
import andrsrxnBox from './andrsrxn-box.svg'
import backChevron from './back-chevron.png'
import bell from './bell.svg'
import box from './box.svg'
import boxSm from './box-sm.svg'
import cal from './cal.svg'
import chart from './chart.svg'
import check from './check.svg'
import check32 from './check-32.svg'
import checkBold from './check-bold.svg'
import clear from './clear.svg'
import clip from './clip.svg'
import close from './close.svg'
import edit from './edit.svg'
import fabPlus from './fab-plus.svg'
import history from './history.svg'
import home from './home.png'
import image from './image.svg'
import navAdd from './nav-add.svg'
import navBox from './nav-box.svg'
import navCalendar from './nav-calendar.svg'
import navHandover from './nav-handover.svg'
import navHistory from './nav-history.svg'
import navHome from './nav-home.svg'
import navRequest from './nav-request.svg'
import navReturn from './nav-return.svg'
import navStat from './nav-stat.svg'
import info from './info.svg'
import info16 from './info-16.svg'
import purchaseOrder from './Purchase Order.png'
import plus from './plus.svg'
import pencilPlus from './pencil-plus.svg'
import gps from './gps.svg'
import mapPin from './map-pin.svg'
import minus from './minus.svg'
import receive from './Recieve.png'
import scoreStarLg from './score-star-lg.svg'
import scoreStarOutline from './score-star-outline.svg'
import scoreStarSm from './score-star-sm.svg'
import search from './search.svg'
import shareExport from './share-export.svg'
import shield from './shield.svg'
import sparkle from './sparkle.svg'
import swap from './swap.svg'
import cart from './cart.svg'
import sliders from './sliders.png'
import time from './time.png'
import trash from './trash.svg'
import trashSm from './trash-sm.svg'
import unavailable from './iconamoon_unavailable.png'
import warning from './ant-design_warning-twotone.png'
import warningAlt from './warning-alt.svg'
import warningCircle from './warning-circle.svg'
import wrench from './wrench.svg'
import wrenchLight from './wrench-light.svg'
import x from './x.svg'
import xBold from './x-bold.svg'

export const icons = {
  alert,
  alertThin,
  arrowRight,
  calendarField,
  calendarTime,
  chevronDown,
  chevronRight,
  errorFilled,
  camera,
  circleAlert,
  circleCheck,
  clock,
  clock16,
  layers,
  mail,
  tag,
  andrsrxnBox,
  backChevron,
  bell,
  box,
  boxSm,
  cal,
  chart,
  check,
  check32,
  checkBold,
  clear,
  clip,
  close,
  edit,
  fabPlus,
  history,
  home,
  image,
  navAdd,
  navBox,
  navCalendar,
  navHandover,
  navHistory,
  navHome,
  navRequest,
  navReturn,
  navStat,
  info,
  info16,
  purchaseOrder,
  plus,
  pencilPlus,
  gps,
  mapPin,
  minus,
  receive,
  scoreStarLg,
  scoreStarOutline,
  scoreStarSm,
  search,
  shareExport,
  shield,
  sparkle,
  swap,
  cart,
  sliders,
  time,
  trash,
  trashSm,
  unavailable,
  warning,
  warningAlt,
  warningCircle,
  wrench,
  wrenchLight,
  x,
  xBold,
} as const

export type IconName = keyof typeof icons
