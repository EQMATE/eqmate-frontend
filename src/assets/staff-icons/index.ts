// Central registry of staff icons.
// PNGs are the provided design icons. Thin-line PNGs (bell, box, cal, chart, history, clip,
// andrsrxn_box, export, warning-circle, FAB) are exported with 2 px hairline strokes at 200 px, so
// they render as ~0.3 px lines at UI size; those use SVGs exported from the Figma nodes instead
// (see the Phase 2.1 completion report). The original PNGs are kept untouched.
// Round 2 exports (detail / review screens): alert, check, check-bold, close, edit, shield, trash,
// trash-sm, x, x-bold (SVG from Figma `icon/*` nodes) and back-chevron (PNG: the Figma "Back" node
// `1:5428` is a raster image fill, so it cannot be exported as a true SVG).
// Round D (request list): chevron-right (`1:619`) and error-filled (`1:850`) are PNG: both Figma nodes are
// raster image fills, so no true SVG exists (same as back-chevron).
// Handover exports (Phase 2.6): SVGs from `1:1087`, `1:1206`, `1:3452`, `1:3569`, `1:3679`, `1:6285`.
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
import checkBold from './check-bold.svg'
import clear from './clear.svg'
import clip from './clip.svg'
import close from './close.svg'
import edit from './edit.svg'
import fabPlus from './fab-plus.svg'
import history from './history.svg'
import home from './home.png'
import image from './image.svg'
import info from './info.svg'
import purchaseOrder from './Purchase Order.png'
import plus from './plus.svg'
import receive from './Recieve.png'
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
  checkBold,
  clear,
  clip,
  close,
  edit,
  fabPlus,
  history,
  home,
  image,
  info,
  purchaseOrder,
  plus,
  receive,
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
