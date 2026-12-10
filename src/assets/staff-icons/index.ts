// Central registry of staff icons.
// PNGs are the provided design icons. Thin-line PNGs (bell, box, cal, chart, history, clip,
// andrsrxn_box, export, warning-circle, FAB) are exported with 2 px hairline strokes at 200 px, so
// they render as ~0.3 px lines at UI size; those use SVGs exported from the Figma nodes instead
// (see the Phase 2.1 completion report). The original PNGs are kept untouched.
import andrsrxnBox from './andrsrxn-box.svg'
import bell from './bell.svg'
import box from './box.svg'
import boxSm from './box-sm.svg'
import cal from './cal.svg'
import chart from './chart.svg'
import clear from './clear.svg'
import clip from './clip.svg'
import fabPlus from './fab-plus.svg'
import history from './history.svg'
import home from './home.png'
import purchaseOrder from './Purchase Order.png'
import plus from './plus.svg'
import receive from './Recieve.png'
import search from './search.svg'
import shareExport from './share-export.svg'
import sliders from './sliders.png'
import time from './time.png'
import unavailable from './iconamoon_unavailable.png'
import warning from './ant-design_warning-twotone.png'
import warningCircle from './warning-circle.svg'

export const icons = {
  andrsrxnBox,
  bell,
  box,
  boxSm,
  cal,
  chart,
  clear,
  clip,
  fabPlus,
  history,
  home,
  purchaseOrder,
  plus,
  receive,
  search,
  shareExport,
  sliders,
  time,
  unavailable,
  warning,
  warningCircle,
} as const

export type IconName = keyof typeof icons
