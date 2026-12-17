# EQmate Member screen inventory

[EQmate Copy](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-)

Routes are proposed. A frame can represent a screen, a state, a component or reference material.

## Implementation order

1. Shared Member layout, home, catalog and profile.
2. Equipment eligibility, availability, and booking selections.
3. Cart, review, submission, activity and request tracking.
4. Amendments, cancellation, pickup, returns, history and receipts.
5. Reliability, club membership and feedback cases. Verify each group in a browser before advancing.

## Frames

| Node | Frame and state | Proposed route | Shared Figma instances |
| --- | --- | --- | --- |
| [932:38777](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-38777) | material-symbols:logout-rounded | Review context | — |
| [932:38778](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-38778) | Icon Slot · Availability — Detached source | Component or reference | — |
| [932:38872](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-38872) | 01 · MEMBER — Home & Account | Section | — |
| [932:38873](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-38873) | Member · Login — Sign in with CMU Account | /member/login | EQmate / CMU login |
| [932:38917](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-38917) | Member profile, established account | /member/profile | EQmate/Bottom navigation |
| [932:39069](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39069) | Member profile, new account with zero loans | /member/profile?case=new | EQmate/Bottom navigation |
| [932:39221](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39221) | Reliability Score, new account before the first event | /member/reliability-score?case=new | — |
| [932:39337](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39337) | Reliability Score, alternate 4.0 overdue mockup | Review context. Compare with the linked overdue case at 932:54132. | — |
| [932:39478](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39478) | Reliability Score, identical render of 932:39337 | Review context. No additional route. | — |
| [932:39619](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39619) | 02 · MEMBER — Catalog & Equipment Details | Section | — |
| [932:39620](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39620) | Member · Search Results — Compare borrowing eligibility | /member/equipment | EQmate/Icon/Plus, EQmate/Chip, EQmate/Search icon/Info, EQmate / Search, EQmate/Bottom navigation |
| [932:39764](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39764) | Member · Filter Open — Search screen with filter sheet | /member/equipment | EQmate/Bottom navigation, EQmate / Search |
| [932:39973](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-39973) | Member · No Results — Compact search variant | /member/equipment?q=โดรน | EQmate / Search, EQmate/Chip, EQmate/Bottom navigation |
| [932:40031](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-40031) | Member · Equipment Details — Eligible to borrow | /member/equipment/:equipmentId | — |
| [932:40197](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-40197) | Member · Equipment Details — No stock available | /member/equipment/:equipmentId | — |
| [932:40357](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-40357) | Member · Equipment Details — Special approval required | /member/equipment/:equipmentId | — |
| [932:40542](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-40542) | Member · Equipment Catalog — Browse and select equipment | /member/equipment | EQmate / Search, EQmate/Chip, EQmate/Search icon/Info, EQmate/Bottom navigation |
| [932:40683](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-40683) | 03 · MEMBER — Availability & Time Selection | Section | — |
| [932:40684](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-40684) | Member · Availability — Eligible borrowing case | /member/equipment/:equipmentId/availability | — |
| [932:41089](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-41089) | Member · Availability — Eligible borrowing case | /member/equipment/:equipmentId/availability | — |
| [932:41486](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-41486) | Member · Availability — Special approval case | /member/equipment/:equipmentId/availability | — |
| [932:41915](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-41915) | Member · Direct borrow — Submitted / selected equipment | /member/borrow/success | Success check — EQmate existing component |
| [932:42055](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-42055) | Member · Availability — No stock in selected time | /member/equipment/:equipmentId/availability | — |
| [932:42378](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-42378) | Member · Direct borrow — Review selected equipment | /member/borrow/review | — |
| [932:42531](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-42531) | Member · Direct borrow — Request detail / selected equipment | /member/borrowings/:requestId | — |
| [932:42602](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-42602) | Guest · Availability — Club membership required | Other-role reference | — |
| [932:42943](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-42943) | 05 · MEMBER — Review & Request Tracking | Section | — |
| [932:42944](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-42944) | Member · Cart checkout review, multiple clubs | /member/borrow/review | Shared booking schedule |
| [932:43098](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-43098) | Member · Cart checkout success, separate requests | /member/borrow/success | Success check — EQmate existing component |
| [932:43239](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-43239) | Member · Availability — Eligible borrowing case | /member/borrowings/:requestId?submission=:activityId | — |
| [932:54438](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54438) | Member · Booking picker — start | /member/equipment/:equipmentId/availability | — |
| [932:54446](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54446) | Member · Booking picker — end | /member/equipment/:equipmentId/availability | — |
| [932:54454](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54454) | Member · Booking picker — day | /member/equipment/:equipmentId/availability | — |
| [932:43311](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-43311) | 04 · MEMBER — Cart & Borrow Request | Section | — |
| [932:43312](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-43312) | Member · Cart — Mixed eligibility and unavailable items | /member/cart | — |
| [932:43685](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-43685) | Member · Cart — Review three items and quantities | /member/cart | EQmate/Bottom navigation, Existing EQmate / Minus, Existing EQmate / Plus, Existing EQmate / Equipment placeholder, EQmate / Shared case header |
| [932:43979](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-43979) | Member · Cart — Stock changed and quantity correction | /member/cart?case=cart-stock | EQmate/Bottom navigation, Existing EQmate / Minus, Existing EQmate / Plus, Existing EQmate / Equipment placeholder, EQmate / Shared case header |
| [932:44174](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-44174) | Member · Cart — Existing pending request restriction | /member/cart?case=pending-request | EQmate/Bottom navigation, Existing EQmate / Minus, Existing EQmate / Plus, Existing EQmate / Equipment placeholder, EQmate / Shared case header |
| [932:44371](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-44371) | Member · Borrow Request — Multi-club form reference | /member/borrow/form | — |
| [932:44789](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-44789) | Member · Cart request form before review | /member/borrow/form | EQmate / Shared case header |
| [932:45214](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45214) | START HERE · MEMBER — Requests & activity overview | Section | — |
| [932:45215](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45215) | 01 · APPROVED — Direct requests & multi-club activity | Section | — |
| [932:45219](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45219) | KAN-97 / Home — Approved activities / START | /member | EQmate / ดูทั้งหมด, EQmate / Search, EQmate/Bottom navigation |
| [932:45399](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45399) | Member · Activity Detail — ACT-261126-00 / Active | /member/activities/:activityId | — |
| [932:45442](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45442) | Member · Request Detail — TX-PH-001 / ACT-261126-00 | /member/borrowings/:requestId | EQmate/Badge |
| [932:45552](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45552) | Member · Activity Detail — ACT-261127-02 | /member/activities/:activityId | — |
| [932:45594](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45594) | Member · Request Detail — TX-MU-002 / Ready to collect | /member/borrowings/:requestId | EQmate/Badge |
| [932:45617](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45617) | 02 · PENDING — Home → Activity → Request | Section | — |
| [932:45621](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45621) | KAN-97 / Home — Pending activities | /member?tab=pending | EQmate / ดูทั้งหมด, EQmate / Search, EQmate/Bottom navigation |
| [932:45788](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45788) | Member · Activity Detail — ACT-261126-01 / Pending tab context | /member/activities/ACT-261126-01?tab=pending | — |
| [932:45922](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45922) | KAN-97 / Pending request / TX-MU-001 / YELLOW | /member/borrowings/:requestId | EQmate/Badge |
| [932:45958](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45958) | Member · Request Detail — Partial approval 2 of 3 / TX-PH-003 | /member/borrowings/:requestId | EQmate/Badge |
| [932:45980](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45980) | 03 · REJECTED — Home → Request → Reapply | Section | — |
| [932:45984](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-45984) | KAN-97 / Home — Rejected activities | /member?tab=rejected | EQmate / ดูทั้งหมด, EQmate / Search, EQmate/Bottom navigation |
| [932:46148](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-46148) | Member · Activity Detail — ACT-261125-03 | /member/activities/:activityId | — |
| [932:46190](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-46190) | Member · Request Detail — TX-PH-004 / Rejected | /member/borrowings/:requestId | EQmate/Badge |
| [932:46277](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-46277) | 04 · REAPPLY — Rejected → New time → Review → Submit | Section | — |
| [932:46278](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-46278) | Member · Reapply — Change time / from TX-PH-004 | /member/equipment/:equipmentId/availability | EQmate/Bottom navigation, EQmate / Shared case header |
| [932:46710](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-46710) | Member · Reapply — Review new tripod request | /member/borrow/review | — |
| [932:46871](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-46871) | Member · Reapply — Submitted TX-PH-006 | /member/borrow/success | Success check — EQmate existing component |
| [932:47019](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47019) | Member · Request Detail — TX-PH-006 / Resubmitted pending | /member/borrowings/:requestId (from submission) | EQmate/Badge |
| [932:47037](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47037) | Member · Activity Detail — ACT-261125-03 / Resubmitted pending | /member/activities/:activityId | — |
| [932:47085](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47085) | KAN-108 · Self-Service Equipment Pickup | Section | — |
| [932:47086](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47086) | KAN-97 / Member pickup / TX-PH-003 / YELLOW | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:47103](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47103) | KAN-97 / Member Active / TX-PH-003 / YELLOW | /member/borrowings/:requestId | EQmate/Badge |
| [932:47120](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47120) | KAN-108 · Member — Self pickup receipt / TX-PH-003 | /member/borrowings/:requestId/pickup/receipt | EQmate/Badge |
| [932:47136](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47136) | KAN-108 · Member — empty / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:47152](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47152) | KAN-108 · Member — photo / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:47168](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47168) | KAN-108 · Member — Activity after pickup / ACT-261126-01 | /member/activities/:activityId | — |
| [932:47210](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47210) | KAN-108 · Member — Home after pickup / TX-PH-003 | /member | EQmate / ดูทั้งหมด, EQmate / Search, EQmate/Bottom navigation |
| [932:47344](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47344) | Member · รายละเอียดเกินกำหนด / TX-PH-003 | /member/borrowings/:requestId/return?state=overdue | EQmate / Pickup–return location — reused file icons |
| [932:47480](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47480) | Member · รายละเอียดการคืน / TX-PH-003 | /member/borrowings/:requestId/return | EQmate/Badge |
| [932:47623](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47623) | Member · ใบรับคืน RT-PH-003-01 | /member/returns/:receiptId | EQmate / Member equipment return receipt, EQmate/Icon/Check |
| [932:47719](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47719) | Member · ประวัติการยืม–คืน / กิจกรรมหลายชมรม | /member/history | EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate/Badge, EQmate/Icon/Arrow, EQmate/Bottom navigation |
| [932:47901](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47901) | Member · ใบรับคืน RT-PH-003-02 | /member/returns/:receiptId | EQmate / Member equipment return receipt, EQmate/Icon/Check |
| [932:47995](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47995) | KAN-108 · Case examples — Errors, partial pickup & music | Section | — |
| [932:47996](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-47996) | START · KAN-108 prototype cases | Component or reference | — |
| [932:48007](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48007) | 01 · Two-photo pickup | Section | — |
| [932:48008](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48008) | KAN-108 · Member — photo2 / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48024](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48024) | KAN-108 · Member — Self pickup receipt / TX-PH-001 | /member/borrowings/:requestId/pickup/receipt | EQmate/Badge |
| [932:48040](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48040) | 02 · Partial pickup | Section | — |
| [932:48041](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48041) | KAN-108 · Member — partial / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48057](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48057) | KAN-108 · Member — partialPhoto / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48073](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48073) | KAN-108 · Member — partialActive / TX-PH-003 | /member/borrowings/:requestId (partial pickup) | EQmate/Badge |
| [932:48090](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48090) | KAN-108 · Member — partialReceipt / TX-PH-003 | /member/borrowings/:requestId/pickup/receipt | EQmate/Badge |
| [932:48106](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48106) | KAN-108 · Member — Activity partial pickup / ACT-261126-01 | /member/activities/:activityId | — |
| [932:48148](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48148) | KAN-108 · Member — Home partial pickup / TX-PH-003 | /member | EQmate / ดูทั้งหมด, EQmate / Search, EQmate/Bottom navigation |
| [932:48281](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48281) | KAN-108 · Staff — Partial self pickup / TX-PH-003 | Other-role reference | — |
| [932:48389](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48389) | KAN-108 · Staff — Partial pickup notification | Other-role reference | — |
| [932:48411](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48411) | 03 · Report pickup issues | Section | — |
| [932:48412](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48412) | KAN-108 · Member — issue / TX-PH-003 | /member/borrowings/:requestId/pickup | — |
| [932:48434](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48434) | KAN-108 · Member — zero / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48450](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48450) | KAN-108 · Member — zero evidence attached / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48466](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48466) | KAN-108 · Member — zero reported / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48481](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48481) | KAN-108 · Member — damage / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48497](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48497) | KAN-108 · Member — damage evidence attached / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48513](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48513) | KAN-108 · Member — damage reported / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48528](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48528) | KAN-108 · Member — wrongId / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48544](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48544) | KAN-108 · Member — wrongId evidence attached / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48560](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48560) | KAN-108 · Member — wrongId reported / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48575](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48575) | KAN-108 · Member — access / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48591](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48591) | KAN-108 · Member — access evidence attached / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48607](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48607) | KAN-108 · Member — access reported / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48622](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48622) | 04 · Early or late pickup | Section | — |
| [932:48623](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48623) | KAN-108 · Member — before / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48639](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48639) | KAN-108 · Member — late / TX-PH-003 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48656](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48656) | 05 · Music Club pickup | Section | — |
| [932:48657](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48657) | KAN-108 · Member — Music empty / TX-MU-002 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48672](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48672) | KAN-108 · Member — Music photo / TX-MU-002 | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [932:48687](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48687) | KAN-108 · Member — Music active / TX-MU-002 | /member/borrowings/TX-MU-002 | EQmate/Badge |
| [932:48704](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48704) | KAN-108 · Member — Music receipt / TX-MU-002 | /member/borrowings/:requestId/pickup/receipt | EQmate/Badge |
| [932:48720](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48720) | KAN-108 · Overlays — Saving, retry & photo viewers | Section | — |
| [932:48721](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48721) | KAN-108 · Popup — saving | /member/borrowings/:requestId/pickup | — |
| [932:48723](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48723) | KAN-108 · Popup — error | /member/borrowings/:requestId/pickup | — |
| [932:48725](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48725) | KAN-108 · Popup — reported | /member/borrowings/:requestId/pickup | — |
| [932:48727](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48727) | KAN-108 · Member — image / TX-PH-003 | /member/borrowings/:requestId/pickup | — |
| [932:48742](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48742) | KAN-108 · Image overlay — Partial pickup / TX-PH-003 | /member/borrowings/:requestId/pickup | — |
| [932:48757](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48757) | KAN-108 · Popup — Saving partial | /member/borrowings/:requestId/pickup | — |
| [932:48759](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48759) | KAN-108 · Popup — Retry partial | /member/borrowings/:requestId/pickup | — |
| [932:48761](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48761) | KAN-108 · Popup — Saving music | /member/borrowings/:requestId/pickup | — |
| [932:48763](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48763) | KAN-108 · Popup — Retry music | /member/borrowings/:requestId/pickup | — |
| [932:48765](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48765) | KAN-108 · Popup — Pickup window unavailable | /member/borrowings/:requestId/pickup | — |
| [932:48767](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48767) | SUPER ADMIN · Administration | Section | — |
| [932:48915](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48915) | MEMBER · Account, history & references | Section | — |
| [932:48916](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-48916) | USER - Profile | Super Admin · excluded | — |
| [932:49096](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49096) | USER - History | Super Admin · excluded | — |
| [932:49206](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49206) | USER - History | Super Admin · excluded | — |
| [932:49332](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49332) | USER - History | Super Admin · excluded | — |
| [932:49579](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49579) | USER - History | Super Admin · excluded | — |
| [932:49704](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49704) | KAN-97 / Activity requests / ACT-261126-01 / YELLOW | /member/activities/ACT-261126-01 | EQmate/Badge |
| [932:49722](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49722) | REFERENCE · TX-PH-002 rejected — different request, outside main flow | /member/borrowings/TX-PH-002?case=rejected-request | EQmate/Badge |
| [932:49740](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49740) | GUEST · Clubs & membership | Section | — |
| [932:49741](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49741) | GUEST - Equipment | Other-role reference | EQmate/Bottom navigation |
| [932:49941](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-49941) | GUEST - Request to Join Club | Other-role reference | — |
| [932:50130](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-50130) | GUEST - Request to Join Club | Other-role reference | — |
| [932:50251](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-50251) | GUEST - Request to Join Club | Other-role reference | — |
| [932:50413](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-50413) | Guest · Catalog — Before joining Photography Club | Other-role reference | EQmate / Search, EQmate/Badge, EQmate/Icon button, EQmate/Bottom navigation |
| [932:50527](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-50527) | Guest · Limited Policy — Before Photography Club membership | Other-role reference | EQmate / Search, EQmate/Badge, EQmate/Icon button, EQmate / CHECK AVAILABILITY, EQmate / สมัครเข้าร่วมชมรม, EQmate / ไว้ภายหลัง, EQmate/Bottom navigation |
| [932:50687](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-50687) | Guest · Members Only — Inventors Club access restriction | Other-role reference | EQmate / Search, EQmate/Badge, EQmate/Icon button, EQmate / CHECK AVAILABILITY, EQmate / สมัครเข้าร่วมชมรม, EQmate / กลับ, EQmate/Bottom navigation |
| [932:50838](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-50838) | Membership · Pending — Track a club join request | /member/clubs/CL-08, pending state | EQmate / กลับสู่หน้าแรก, EQmate / ยกเลิกคำขอ |
| [932:50924](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-50924) | Member and Guest · Clubs — Find and join clubs | /member/clubs | EQmate / Search, EQmate / วิชาการ, EQmate / Create club, EQmate/Icon/Plus, EQmate/Button, EQmate/Club icon/Robotics, EQmate / ทั้งหมด, EQmate / ชมรมของฉัน |
| [932:51018](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51018) | Guest · Availability — Club membership required | Other-role reference | — |
| [932:51359](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51359) | Guest · Equipment Details — Members-only restriction | Other-role reference | — |
| [932:51512](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51512) | KAN-98 · Member Edit & Cancel Request | Section | — |
| [932:51513](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51513) | 01 · Edit pending request | Section | — |
| [932:51514](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51514) | Member · Edit Request — TX-MU-001 | /member/borrowings/:requestId/edit | EQmate/Bottom navigation, EQmate / Shared case header |
| [932:51949](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51949) | Member · Review Changes — TX-MU-001 | /member/borrowings/TX-MU-001/edit (review) | EQmate/Badge |
| [932:51967](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51967) | 02 · Amend approved request | Section | — |
| [932:51968](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51968) | Member · Edit Approved Request — TX-PH-003 | /member/borrowings/:requestId/edit | EQmate/Badge |
| [932:51986](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-51986) | Member · Review Approved Changes — TX-PH-003 | /member/borrowings/:requestId/edit (review) | EQmate/Badge |
| [932:52004](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52004) | 03 · Cancel, track & verify | Section | — |
| [932:52005](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52005) | Member · Cancel Reason — shared transaction context | /member/borrowings/:requestId/cancel | — |
| [932:52021](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52021) | Member · Review Cancellation — shared context | /member/borrowings/:requestId/cancel | EQmate/Button |
| [932:52029](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52029) | Member · Request Detail — Cancellation result / shared TX | /member/borrowings/:requestId | EQmate/Badge |
| [932:52061](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52061) | Member · History — Cancelled & cancellation under review | /member/history (cancellation filter) | EQmate/Button |
| [932:52203](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52203) | 04 · Shared dialogs & feedback | Section | — |
| [932:52204](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52204) | KAN-98 · Popup — Saving cancellation | /member/borrowings/:requestId/cancel, saving state | EQmate / Pickup status popup — reused dialog styles |
| [932:52207](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52207) | KAN-98 · Popup — Saving cancellation · retry | /member/borrowings/:requestId/cancel, retry in saving state | EQmate / Pickup status popup — reused dialog styles |
| [932:52210](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52210) | KAN-98 · Popup — Cancellation error | /member/borrowings/:requestId/cancel?case=cancel-retry, failed state | EQmate / Pickup status popup — reused dialog styles |
| [932:52213](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52213) | KAN-98 · Popup — Edit validation | /member/borrowings/:requestId/edit | EQmate / Pickup status popup — reused dialog styles |
| [932:52215](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52215) | KAN-98 · Popup — Discard unsaved changes | /member/borrowings/:requestId/edit (discard dialog) | EQmate / Pickup status popup — reused dialog styles |
| [932:52217](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52217) | KAN-98 · Popup — Select return time | /member/borrowings/:requestId/edit (time dialog) | — |
| [932:52223](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52223) | KAN-98 · Popup — Choose approved amendment date | /member/borrowings/:requestId/edit | EQmate / Pickup status popup — reused dialog styles |
| [932:52225](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52225) | KAN-98 · Popup — Cancellation verification notification | /member/notifications (dialog) | EQmate / Pickup status popup — reused dialog styles |
| [932:52228](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52228) | KAN-98 · Popup — Request status changed | /member/borrowings/:requestId/edit (status conflict) | EQmate / Pickup status popup — reused dialog styles |
| [932:52230](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52230) | 05 · Prototype cases & assumptions | Section | — |
| [932:52231](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52231) | KAN-98 · Prototype case launcher — DOCUMENTATION | Component or reference | — |
| [932:52239](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52239) | Member · การยืมปัจจุบัน | /member/borrowings | EQmate / ดูทั้งหมด, EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate / Member request card — pickup & return, EQmate/Bottom navigation |
| [932:52412](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52412) | Member · ประวัติการยืม–คืน / ทั้งหมด | /member/history | EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate/Badge, EQmate/Icon/Arrow, EQmate/Bottom navigation |
| [932:52546](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52546) | Member · ประวัติการยืม–คืน / ก่อนการคืนครั้งแรก | /member/history?case=no-returns | EQmate / Search, EQmate/Chip, EQmate/Bottom navigation |
| [932:52603](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52603) | Member · ตัวอย่างปุ่มกรอง | Review context | — |
| [932:52610](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52610) | Member · ตัวกรองประวัติ | /member/history | EQmate/Button |
| [932:52638](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52638) | Member · ประวัติการยืม–คืน / ค้นหาไม่พบ | /member/history?q=โดรน | EQmate / Search, EQmate/Chip, EQmate/Bottom navigation |
| [932:52697](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52697) | Member · ประวัติการยืม–คืน / ไม่ตรงตัวกรอง | /member/history?q=TX-MU-001&filter=คืนล่าช้า | EQmate / Search, EQmate/Chip, EQmate/Bottom navigation |
| [932:52756](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52756) | Member · เลือกคำค้น | /member/history | EQmate/Button |
| [932:52763](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52763) | Member · ประวัติการยืม–คืน / คืนครบแล้ว | /member/history?filter=คืนครบแล้ว | EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate/Badge, EQmate/Icon/Arrow, EQmate/Bottom navigation |
| [932:52896](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-52896) | Member · ประวัติการยืม–คืน / คืนบางส่วน | /member/history?filter=คืนบางส่วน | EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate/Badge, EQmate/Icon/Arrow, EQmate/Bottom navigation |
| [932:53027](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53027) | Member · ประวัติการยืม–คืน / มีปัญหา | /member/history?filter=มีปัญหา | EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate/Badge, EQmate/Icon/Arrow, EQmate/Bottom navigation |
| [932:53158](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53158) | Member · ประวัติการยืม–คืน / คืนล่าช้า | /member/history?filter=คืนล่าช้า | EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate/Badge, EQmate/Icon/Arrow, EQmate/Bottom navigation |
| [932:53290](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53290) | Member · ประวัติการยืม–คืน / TX-MU-001 | /member/history?q=TX-MU-001 | EQmate / Search, EQmate/Chip, EQmate / Member return history card, EQmate/Badge, EQmate/Icon/Arrow, EQmate/Bottom navigation |
| [932:53421](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53421) | Member · รายละเอียดการคืน / TX-MU-002 | /member/borrowings/:requestId/return | EQmate/Badge |
| [932:53593](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53593) | Member · รายละเอียดการคืน / TX-MU-001 | /member/borrowings/:requestId/return | EQmate/Badge |
| [932:53765](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53765) | Member · รายละเอียดการคืน / TX-PH-001 | /member/borrowings/:requestId/return | EQmate/Badge |
| [932:53938](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53938) | Member · ตัวกรอง / TX-MU-001 | /member/history | EQmate/Button |
| [932:53966](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53966) | Member · ตัวกรอง / กิจกรรมหลายชมรม | /member/history | EQmate/Button |
| [932:53994](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-53994) | Member · ตัวกรอง / ค้นหาไม่พบ | /member/history | EQmate/Button |
| [932:54022](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54022) | Member · ตัวกรอง / ก่อนการคืนครั้งแรก | /member/history | EQmate/Button |
| [932:54050](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54050) | EQmate · Reliability Score V2 — Member cases | Section | — |
| [932:54051](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54051) | Shared score components · reuse only | Component or reference | — |
| [932:54099](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54099) | 01 · คะแนนปกติ — ประวัติหลายประเภท | /member/reliability-score | EQmate / Reliability score summary, EQmate / Score event & action row |
| [932:54132](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54132) | 03 · ค้างคืน — ระงับก่อนหักคะแนน | /member/reliability-score?case=overdue | EQmate / Reliability score summary, EQmate / Score event & action row |
| [932:54171](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54171) | 04 · รอตรวจสอบ — ยังไม่ยืนยันความรับผิด | /member/reliability-score?case=investigation | EQmate / Reliability score summary, EQmate / Score event & action row |
| [932:54204](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54204) | 05 · ระงับจากภาระหรือคำสั่ง | /member/reliability-score?case=severe | EQmate / Reliability score summary, EQmate / Score event & action row |
| [932:54237](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54237) | 02 · เฝ้าระวัง — ยังยืมได้ | /member/reliability-score?case=watch | EQmate / Reliability score summary, EQmate / Score event & action row |
| [932:54267](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54267) | 06 · ระงับจากคะแนนต่ำกว่า 2.0 | /member/reliability-score?case=restricted | EQmate / Reliability score summary, EQmate / Score event & action row |
| [932:54300](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54300) | 07 · ระงับหลายเงื่อนไข | /member/reliability-score?case=combined | EQmate / Reliability score summary, EQmate / Score event & action row |
| [932:54340](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54340) | 08 · รายละเอียดเหตุผลคะแนน | /member/reliability-score/events/late-return | EQmate/Badge, EQmate/Button |
| [932:54378](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54378) | 09 · กติกาการคิดคะแนน | /member/reliability-score/rules | EQmate/Button |
| [932:54410](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54410) | Design notes · reusable states (not an app screen) | Component or reference | — |
| [932:54418](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54418) | ARCHIVE · Membership centered popup (replaced by dropdown) | Component or reference | — |
| [932:54432](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54432) | Member · Membership dropdown — Home | /member (membership menu) | — |
| [932:54434](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54434) | Membership menu | Component or reference | — |
| [932:54435](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54435) | Member · Membership dropdown — Equipment & History | /member/equipment (membership menu) | — |
| [932:54437](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54437) | Membership menu | Component or reference | — |
| [932:54462](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54462) | MEMBER · Catalog details — usability cases | Section | — |
| [932:54463](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54463) | Member · Equipment Details — ขาตั้งกล้อง | /member/equipment/:equipmentId | — |
| [932:54629](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54629) | Member · Equipment Details — แผ่นสะท้อนแสงสำหรับถ่ายภาพ | /member/equipment/:equipmentId | — |
| [932:54795](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54795) | Member · Equipment Details — การ์ดหน่วยความจำ | /member/equipment/:equipmentId | — |
| [932:54961](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-54961) | Member · Equipment Details — กล้อง DSLR Canon EOS 5D | /member/equipment/:equipmentId | — |
| [932:55127](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-55127) | Member · Equipment Details — กล้อง Action GoPro | /member/equipment/:equipmentId | — |
| [932:55293](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-55293) | Member · Equipment Details — เลนส์กล้อง 50mm f/1.8 | /member/equipment/:equipmentId | — |
| [932:55459](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-55459) | Member · Cart — selected item demo | /member/cart | EQmate/Bottom navigation, Existing EQmate / Minus, Existing EQmate / Plus, Existing EQmate / Equipment placeholder, EQmate / Shared case header |
| [932:55775](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-55775) | Member · Search results — battery demo | /member/equipment?q=แบตเตอรี่สำรองกล้อง | EQmate/Icon/Plus, EQmate/Chip, EQmate/Search icon/Info, EQmate / Search, EQmate/Bottom navigation |
| [932:55919](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=932-55919) | Member · เลือกคำค้นอุปกรณ์ — usability | /member/equipment | — |
| [3004:10878](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-10878) | MEMBER · Feedback fixes — 5 requirements | Section | — |
| [3004:10879](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-10879) | MEMBER · Feedback fixes — QA entry | Component or reference | — |
| [3004:10922](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-10922) | 01 · No-show — cancelled / first warning | /member/borrowings/TX-PH-003?case=no-show-first | EQmate/Badge |
| [3004:10939](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-10939) | 01 · No-show — cancelled / repeat | /member/borrowings/TX-PH-003?case=repeat-no-show | EQmate/Badge |
| [3004:10956](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-10956) | 01 · No-show — score history / warning | /member/reliability-score/events/no-show-first?case=no-show-first | EQmate/Badge, EQmate/Button |
| [3004:10973](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-10973) | 01 · No-show — score history / repeat | /member/reliability-score/events/no-show-repeat?case=repeat-no-show | EQmate/Badge, EQmate/Button |
| [3004:10990](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-10990) | 02 · Damage — during Active / report | /member/borrowings/:requestId/issue | EQmate/Badge |
| [3004:11019](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11019) | 02 · Damage — evidence attached | /member/borrowings/:requestId/issue | EQmate/Badge |
| [3004:11039](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11039) | 02 · Damage — reported / investigation | /member/borrowings/TX-PH-003/issue/status | EQmate/Badge, EQmate/Button |
| [3004:11065](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11065) | 02 · Damage — no responsibility | /member/borrowings/TX-PH-003/issue/status?case=no-liability | EQmate/Badge, EQmate/Button |
| [3004:11082](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11082) | 02 · Damage — confirmed severe | /member/borrowings/TX-PH-003/issue/status?case=confirmed-severe | EQmate/Badge, EQmate/Button |
| [3004:11105](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11105) | 02 · Damage — clarification / appeal | /member/borrowings/TX-PH-003/issue/clarification | EQmate/Badge |
| [3004:11125](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11125) | 02 · Damage — appeal submitted | /member/borrow/success?case=damage-appeal&request=TX-PH-003 | EQmate/Badge, EQmate/Button |
| [3004:11159](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11159) | 02 · Damage — compensation verified | /member/borrowings/TX-PH-003/issue/status?case=compensation-verified | EQmate/Badge, EQmate/Button |
| [3004:11205](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11205) | 03 · Approved — reduce quantity | /member/borrowings/:requestId/reduce | EQmate/Badge |
| [3004:11228](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11228) | 03 · Approved — reduction review | /member/borrowings/:requestId/reduce (review) | EQmate/Badge |
| [3004:11248](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11248) | 03 · Approved — reduction saved | /member/borrowings/:requestId (reduction result) | EQmate/Badge |
| [3004:11305](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11305) | 03 · Pickup — voluntary partial completed | /member/borrowings/:requestId (pickup result) | EQmate/Badge |
| [3004:11325](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11325) | 03 · Active — return early / no cancellation | /member/borrowings/TX-PH-003/return?state=early | EQmate/Badge |
| [3004:11345](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3004-11345) | 04 · Availability — stock changed during submit | /member/borrow/review?case=stock-change | — |
| [3005:11014](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11014) | QA · System outcomes — not application screen | Review context | — |
| [3005:11040](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11040) | 03 · Approved — select new quantity | /member/borrowings/:requestId/reduce | EQmate/Badge |
| [3005:11063](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11063) | 03 · QA example — approved 10 | /member/borrowings/TX-DEMO-010/reduce | EQmate/Badge |
| [3005:11080](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11080) | 03 · QA example — review 10 to 5 | /member/borrowings/TX-DEMO-010/reduce (review) | EQmate/Badge |
| [3005:11103](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11103) | 03 · QA example — 5 remaining | /member/borrowings/TX-DEMO-010 | EQmate/Badge |
| [3005:11117](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11117) | 03 · Pickup — voluntary partial evidence | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [3005:11137](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11137) | 03 · Pickup — voluntary partial confirmation | /member/borrowings/:requestId/pickup | EQmate/Badge |
| [3005:11154](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11154) | 03 · Active — music early return | /member/borrowings/TX-MU-002/return?state=early | EQmate/Badge |
| [3005:11171](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11171) | 02 · Damage — Music active report | /member/borrowings/TX-MU-002/issue | EQmate/Badge |
| [3005:11191](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11191) | 02 · Damage — Music report saved | /member/borrowings/TX-MU-002/issue/status | EQmate/Badge |
| [3005:11205](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11205) | 04 · QA example — review before stock conflict | /member/borrow/review | — |
| [3005:11225](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3005-11225) | 01 · No-show — existing score event detail | /member/reliability-score/events/no-show-warning | EQmate/Badge, EQmate/Button |
| [3007:11076](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3007-11076) | 01 · Cancellation history — first no-show | /member/history?filter=ประวัติการยกเลิกคำขอ&case=no-show-first | EQmate/Button |
| [3007:11093](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3007-11093) | 01 · Cancellation history — repeated no-show | /member/history?filter=ประวัติการยกเลิกคำขอ&case=repeat-no-show | EQmate/Button |
| [3007:11130](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3007-11130) | 03 · Reduced reservation — evidence | /member/borrowings/TX-PH-003/pickup | EQmate/Badge |
| [3007:11147](https://www.figma.com/design/uUWS6ObuuVzaMTwmM4VTAn/EQmate--Copy-?node-id=3007-11147) | 03 · Reduced reservation — active | /member/borrowings/TX-PH-003 | EQmate/Badge |

## Prototype transitions

Each entry gives the trigger, navigation action and destination IDs directly from Figma. An empty destination is unspecified.

- 932:39620: ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:54961, ON_CLICK/NAVIGATE/, ON_CLICK/NAVIGATE/932:54463, ON_CLICK/NAVIGATE/932:55127, ON_CLICK/NAVIGATE/932:55293, ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:55919, ON_CLICK/NAVIGATE/932:39764, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:41089: ON_CLICK/NAVIGATE/, ON_CLICK/NAVIGATE/932:40031
- 932:43098: ON_CLICK/NAVIGATE/932:45621
- 932:44174: ON_CLICK/NAVIGATE/
- 932:45621: ON_CLICK/OVERLAY/932:54432, ON_CLICK/NAVIGATE/932:52239, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:45984, ON_CLICK/NAVIGATE/932:42531, ON_CLICK/NAVIGATE/932:45788, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:46710: ON_CLICK/NAVIGATE/932:46278, ON_CLICK/NAVIGATE/932:46871
- 932:47152: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/OVERLAY/932:48727, ON_CLICK/NAVIGATE/932:48008, ON_CLICK/NAVIGATE/932:47136, ON_CLICK/NAVIGATE/932:47086
- 932:47996: ON_CLICK/NAVIGATE/932:47086, ON_CLICK/NAVIGATE/932:48623, ON_CLICK/NAVIGATE/932:48639, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/NAVIGATE/932:48041, ON_CLICK/NAVIGATE/932:48008, ON_CLICK/NAVIGATE/932:45594, ON_CLICK/NAVIGATE/3004:10879
- 932:48148: ON_CLICK/OVERLAY/932:54432, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/NAVIGATE/932:45984, ON_CLICK/NAVIGATE/932:45442, ON_CLICK/NAVIGATE/932:48106, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:48528: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48544, ON_CLICK/NAVIGATE/932:48560
- 932:48657: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48672, ON_CLICK/NAVIGATE/932:45594
- 932:48742: ON_CLICK/BACK/, ON_CLICK/CLOSE/
- 932:51514: ON_CLICK/OVERLAY/932:52217, ON_CLICK/OVERLAY/932:52213
- 932:52204: AFTER_TIMEOUT/SWAP/932:52210
- 932:52228: ON_CLICK/CLOSE/
- 932:52697: ON_CLICK/NAVIGATE/932:53290, ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:53938, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:53593: ON_CLICK/BACK/
- 932:55127: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:40684, ON_CLICK/NAVIGATE/932:55459
- 3004:10956: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/3004:10922
- 3004:11125: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/3004:11039, ON_CLICK/NAVIGATE/932:54171
- 3005:11014: ON_CLICK/NAVIGATE/3004:10922, ON_CLICK/NAVIGATE/3004:10939, ON_CLICK/NAVIGATE/3004:11065, ON_CLICK/NAVIGATE/3004:11082, ON_CLICK/NAVIGATE/3004:11159, ON_CLICK/NAVIGATE/3004:10879
- 3005:11171: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48497, ON_CLICK/NAVIGATE/932:48513, ON_CLICK/NAVIGATE/3005:11191, ON_CLICK/NAVIGATE/932:48687
- 932:39764: ON_CLICK/OVERLAY/932:54435, ON_CLICK/NAVIGATE/, ON_CLICK/NAVIGATE/932:39620
- 932:41486: ON_CLICK/NAVIGATE/932:40357, ON_CLICK/NAVIGATE/932:40684
- 932:43239: ON_CLICK/NAVIGATE/932:45621
- 932:44371: ON_CLICK/NAVIGATE/932:43685, ON_CLICK/NAVIGATE/932:43312, ON_CLICK/NAVIGATE/932:42944
- 932:45788: ON_CLICK/NAVIGATE/932:45621, ON_CLICK/BACK/
- 932:46871: ON_CLICK/NAVIGATE/932:47019, ON_CLICK/NAVIGATE/932:47037
- 932:47168: ON_CLICK/NAVIGATE/932:47103, ON_CLICK/NAVIGATE/932:45922, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/NAVIGATE/932:47210
- 932:48008: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/OVERLAY/932:48727, ON_CLICK/NAVIGATE/932:47136, ON_CLICK/NAVIGATE/932:47086
- 932:48412: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:48041, ON_CLICK/NAVIGATE/932:48434, ON_CLICK/NAVIGATE/932:48481, ON_CLICK/NAVIGATE/932:48528, ON_CLICK/NAVIGATE/932:48575, ON_CLICK/NAVIGATE/932:47086
- 932:48544: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48528, ON_CLICK/NAVIGATE/932:48560
- 932:48672: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48657, ON_CLICK/NAVIGATE/932:45594
- 932:50413: ON_CLICK/NAVIGATE/932:50527
- 932:51949: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:51514
- 932:52207: AFTER_TIMEOUT/NAVIGATE/932:52029
- 932:52231: ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:47210
- 932:52756: ON_CLICK/NAVIGATE/932:47719, ON_CLICK/NAVIGATE/932:53290, ON_CLICK/NAVIGATE/932:52638, ON_CLICK/CLOSE/
- 932:53765: ON_CLICK/BACK/
- 932:54171: ON_CLICK/NAVIGATE/3004:11039
- 932:54418: ON_CLICK/CLOSE/
- 932:55293: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:40684, ON_CLICK/NAVIGATE/932:55459
- 3004:10973: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/3004:10939
- 3004:11159: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480
- 3005:11040: ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/3004:11205, ON_CLICK/OVERLAY/932:52223, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:51968
- 3005:11191: ON_CLICK/NAVIGATE/932:45552, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48008, ON_CLICK/NAVIGATE/932:48657, ON_CLICK/NAVIGATE/932:48704, ON_CLICK/NAVIGATE/3005:11154, ON_CLICK/NAVIGATE/932:48687
- 932:38873: ON_CLICK/NAVIGATE/932:45219
- 932:39973: ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:55919, ON_CLICK/NAVIGATE/932:39764, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:41915: ON_CLICK/NAVIGATE/932:42531, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/NAVIGATE/932:45219
- 932:54438: ON_CLICK/CLOSE/
- 932:44789: ON_CLICK/NAVIGATE/932:43685, ON_CLICK/NAVIGATE/932:42944
- 932:45922: ON_CLICK/NAVIGATE/932:45788, ON_CLICK/NAVIGATE/932:40031
- 932:47019: ON_CLICK/NAVIGATE/932:46871, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:46190, ON_CLICK/NAVIGATE/932:47037
- 932:47210: ON_CLICK/OVERLAY/932:54432, ON_CLICK/NAVIGATE/932:52239, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/NAVIGATE/932:45984, ON_CLICK/NAVIGATE/932:45442, ON_CLICK/NAVIGATE/932:47168, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:48024: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:45442, ON_CLICK/NAVIGATE/932:45219
- 932:48434: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48450, ON_CLICK/NAVIGATE/932:48466
- 932:48560: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:47086
- 932:48687: ON_CLICK/NAVIGATE/932:45552, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48704, ON_CLICK/NAVIGATE/3005:11154
- 932:48759: ON_CLICK/CLOSE/, ON_CLICK/SWAP/932:48757
- 932:50527: ON_CLICK/NAVIGATE/932:50924, ON_CLICK/NAVIGATE/932:50413
- 932:51968: ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:52223, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/3005:11040, ON_CLICK/NAVIGATE/932:40542
- 932:52210: ON_CLICK/SWAP/932:52021, ON_CLICK/SWAP/932:52207
- 932:52239: ON_CLICK/NAVIGATE/932:47344, ON_CLICK/NAVIGATE/932:45442, ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/OVERLAY/932:52610, ON_CLICK/NAVIGATE/932:53421, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/932:53593, ON_CLICK/NAVIGATE/932:53765, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:52763: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:52610, ON_CLICK/NAVIGATE/932:53421, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/932:53593, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:53938: ON_CLICK/NAVIGATE/932:53290, ON_CLICK/NAVIGATE/932:52697, ON_CLICK/NAVIGATE/932:52061, ON_CLICK/CLOSE/
- 932:54204: ON_CLICK/NAVIGATE/3004:11082
- 932:54432: ON_CLICK/CLOSE/
- 932:55459: ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/, ON_CLICK/NAVIGATE/932:40684
- 3004:10990: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48497, ON_CLICK/NAVIGATE/3004:11019, ON_CLICK/NAVIGATE/932:48513, ON_CLICK/NAVIGATE/3004:11039, ON_CLICK/NAVIGATE/932:47103
- 3004:11205: ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/3005:11040, ON_CLICK/OVERLAY/932:52223, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/3004:11228, ON_CLICK/NAVIGATE/932:51968
- 3005:11063: ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:52223, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/3005:11080, ON_CLICK/NAVIGATE/3004:10879
- 3005:11205: ON_CLICK/NAVIGATE/932:40684, ON_CLICK/OVERLAY/3004:11345
- 932:38917: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542
- 932:40031: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:40684, ON_CLICK/NAVIGATE/932:55459
- 932:42055: ON_CLICK/NAVIGATE/932:40197, ON_CLICK/OVERLAY/
- 932:54446: ON_CLICK/CLOSE/
- 932:45219: ON_CLICK/OVERLAY/932:54432, ON_CLICK/NAVIGATE/932:52239, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/NAVIGATE/932:45984, ON_CLICK/NAVIGATE/932:45442, ON_CLICK/NAVIGATE/932:45788, ON_CLICK/NAVIGATE/932:39620, ON_CLICK/NAVIGATE/932:39764, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:45958: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031
- 932:47037: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:47019, ON_CLICK/NAVIGATE/932:46190, ON_CLICK/NAVIGATE/932:46871
- 932:47344: ON_CLICK/BACK/
- 932:48041: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48057, ON_CLICK/NAVIGATE/932:47086
- 932:48450: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48434, ON_CLICK/NAVIGATE/932:48466
- 932:48575: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48591, ON_CLICK/NAVIGATE/932:48607
- 932:48704: ON_CLICK/NAVIGATE/932:48687, ON_CLICK/NAVIGATE/932:40031
- 932:49704: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:45621
- 932:50687: ON_CLICK/NAVIGATE/932:50838
- 932:51986: ON_CLICK/NAVIGATE/932:51968, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:45958
- 932:52213: ON_CLICK/CLOSE/
- 932:52412: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/OVERLAY/932:52610, ON_CLICK/NAVIGATE/932:53421, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/932:53593, ON_CLICK/NAVIGATE/932:53765, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:52896: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:52610, ON_CLICK/NAVIGATE/932:53765, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:53966: ON_CLICK/NAVIGATE/932:47719, ON_CLICK/NAVIGATE/932:52061, ON_CLICK/CLOSE/
- 932:54435: ON_CLICK/CLOSE/
- 932:55775: ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:54961, ON_CLICK/NAVIGATE/, ON_CLICK/NAVIGATE/932:54463, ON_CLICK/NAVIGATE/932:55127, ON_CLICK/NAVIGATE/932:55293, ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:55919, ON_CLICK/NAVIGATE/932:39764, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 3004:11019: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48481, ON_CLICK/NAVIGATE/932:48513, ON_CLICK/NAVIGATE/3004:11039, ON_CLICK/NAVIGATE/3004:10990
- 3004:11228: ON_CLICK/NAVIGATE/932:51968, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/3004:11248, ON_CLICK/NAVIGATE/3004:11205, ON_CLICK/NAVIGATE/932:52228
- 3005:11080: ON_CLICK/NAVIGATE/932:51968, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/3005:11103, ON_CLICK/NAVIGATE/3005:11063, ON_CLICK/NAVIGATE/932:52228
- 3005:11225: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480
- 932:39069: ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:52412
- 932:40197: ON_CLICK/NAVIGATE/932:42055
- 932:42378: ON_CLICK/NAVIGATE/932:40684, ON_CLICK/NAVIGATE/932:41915
- 932:54454: ON_CLICK/CLOSE/
- 932:45399: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:45442, ON_CLICK/NAVIGATE/932:45219
- 932:45984: ON_CLICK/OVERLAY/932:54432, ON_CLICK/NAVIGATE/932:52239, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/NAVIGATE/932:46190, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:47086: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/3005:11117
- 932:47480: ON_CLICK/NAVIGATE/3004:11039, ON_CLICK/NAVIGATE/932:47623, ON_CLICK/NAVIGATE/932:47901, ON_CLICK/BACK/
- 932:48057: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/OVERLAY/932:48742, ON_CLICK/NAVIGATE/932:48041, ON_CLICK/NAVIGATE/932:47086
- 932:48466: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:47086
- 932:48591: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48575, ON_CLICK/NAVIGATE/932:48607
- 932:48763: ON_CLICK/CLOSE/, ON_CLICK/SWAP/932:48761
- 932:49722: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031
- 932:52005: ON_CLICK/CLOSE/
- 932:52215: ON_CLICK/CLOSE/, ON_CLICK/NAVIGATE/932:45922
- 932:52546: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:54022, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:53027: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:52610, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:53994: ON_CLICK/NAVIGATE/932:52638, ON_CLICK/NAVIGATE/932:52061, ON_CLICK/CLOSE/
- 932:54463: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40542
- 932:55919: ON_CLICK/NAVIGATE/932:55775, ON_CLICK/NAVIGATE/932:39620, ON_CLICK/NAVIGATE/932:39973, ON_CLICK/CLOSE/
- 3004:11039: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/3004:11105, ON_CLICK/NAVIGATE/932:54171, ON_CLICK/NAVIGATE/932:47103
- 3004:11248: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/3005:11117, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/3004:11228, ON_CLICK/NAVIGATE/3007:11130
- 3005:11103: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/3005:11117, ON_CLICK/NAVIGATE/3004:10879
- 3007:11076: ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/3004:10922, ON_CLICK/NAVIGATE/932:52029, ON_CLICK/NAVIGATE/3004:10956, ON_CLICK/NAVIGATE/932:52412
- 932:40357: ON_CLICK/NAVIGATE/932:41486
- 932:42531: ON_CLICK/NAVIGATE/932:41915
- 932:43312: ON_CLICK/NAVIGATE/932:43685
- 932:45442: ON_CLICK/NAVIGATE/, ON_CLICK/NAVIGATE/932:48024, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/BACK/
- 932:46148: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:46190, ON_CLICK/NAVIGATE/932:45984
- 932:47103: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47210, ON_CLICK/NAVIGATE/932:47120, ON_CLICK/NAVIGATE/3004:11325
- 932:47623: ON_CLICK/BACK/
- 932:48073: ON_CLICK/NAVIGATE/932:48148, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48090, ON_CLICK/NAVIGATE/3004:10990
- 932:48481: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48497, ON_CLICK/NAVIGATE/932:48513
- 932:48607: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:47086
- 932:48723: ON_CLICK/CLOSE/, ON_CLICK/SWAP/932:48721
- 932:48765: ON_CLICK/CLOSE/
- 932:52021: ON_CLICK/SWAP/932:52005
- 932:52217: ON_CLICK/SWAP/932:52213, ON_CLICK/CLOSE/
- 932:52603: ON_CLICK/OVERLAY/932:52610
- 932:53158: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:52610, ON_CLICK/NAVIGATE/932:53421, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:54022: ON_CLICK/NAVIGATE/932:52546, ON_CLICK/NAVIGATE/932:52061, ON_CLICK/CLOSE/
- 932:54629: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40542
- 3004:10879: ON_CLICK/NAVIGATE/932:48639, ON_CLICK/NAVIGATE/3004:10990, ON_CLICK/NAVIGATE/932:51968, ON_CLICK/NAVIGATE/3005:11205, ON_CLICK/NAVIGATE/932:42378, ON_CLICK/NAVIGATE/3005:11014, ON_CLICK/NAVIGATE/3005:11063
- 3004:11065: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480
- 3004:11305: ON_CLICK/NAVIGATE/932:48148, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48057, ON_CLICK/NAVIGATE/932:48008, ON_CLICK/NAVIGATE/932:48090, ON_CLICK/NAVIGATE/3004:10990, ON_CLICK/NAVIGATE/932:45219
- 3005:11117: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48057, ON_CLICK/NAVIGATE/3005:11137, ON_CLICK/NAVIGATE/932:47086
- 3007:11093: ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/3004:10939, ON_CLICK/NAVIGATE/932:52029, ON_CLICK/NAVIGATE/3004:10973, ON_CLICK/NAVIGATE/932:52412
- 932:40542: ON_CLICK/NAVIGATE/, ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:55919, ON_CLICK/NAVIGATE/932:39764, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:55293, ON_CLICK/NAVIGATE/932:54961, ON_CLICK/NAVIGATE/932:54463, ON_CLICK/NAVIGATE/932:54629, ON_CLICK/NAVIGATE/932:54795, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:38917
- 932:42602: ON_CLICK/NAVIGATE/
- 932:43685: ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/, ON_CLICK/NAVIGATE/932:44789
- 932:45552: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:45219
- 932:46190: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:45984, ON_CLICK/NAVIGATE/932:46278
- 932:47120: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:48727, ON_CLICK/NAVIGATE/932:47103, ON_CLICK/NAVIGATE/932:47210
- 932:47719: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:53966, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/932:53593, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:48090: ON_CLICK/NAVIGATE/932:48073, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:48742, ON_CLICK/NAVIGATE/932:48148
- 932:48497: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48481, ON_CLICK/NAVIGATE/932:48513
- 932:48623: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:47086
- 932:51018: ON_CLICK/NAVIGATE/932:51359, ON_CLICK/NAVIGATE/932:50687
- 932:52029: ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/OVERLAY/932:52225
- 932:52223: ON_CLICK/CLOSE/
- 932:52610: ON_CLICK/NAVIGATE/932:52412, ON_CLICK/NAVIGATE/932:52763, ON_CLICK/NAVIGATE/932:52896, ON_CLICK/NAVIGATE/932:53027, ON_CLICK/NAVIGATE/932:53158, ON_CLICK/NAVIGATE/932:52061, ON_CLICK/CLOSE/
- 932:53290: ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:53938, ON_CLICK/NAVIGATE/932:53593, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:54340: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480
- 932:54795: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:40684, ON_CLICK/NAVIGATE/932:55459
- 3004:10922: ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:52223, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/3004:10956, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/3007:11076
- 3004:11082: ON_CLICK/NAVIGATE/932:54099, ON_CLICK/NAVIGATE/932:47480, ON_CLICK/NAVIGATE/3004:11105, ON_CLICK/NAVIGATE/932:54204
- 3004:11325: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47210, ON_CLICK/NAVIGATE/932:47120, ON_CLICK/NAVIGATE/3004:11325, ON_CLICK/NAVIGATE/3004:10990, ON_CLICK/NAVIGATE/932:47103
- 3005:11137: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/OVERLAY/932:48742, ON_CLICK/NAVIGATE/932:48008, ON_CLICK/NAVIGATE/932:48041, ON_CLICK/NAVIGATE/932:47086, ON_CLICK/NAVIGATE/3004:11305, ON_CLICK/NAVIGATE/3005:11117
- 3007:11130: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/OVERLAY/932:48727, ON_CLICK/NAVIGATE/932:48008, ON_CLICK/NAVIGATE/932:47136, ON_CLICK/NAVIGATE/932:47086, ON_CLICK/NAVIGATE/3007:11147, ON_CLICK/NAVIGATE/3004:11248
- 932:40684: ON_CLICK/OVERLAY/932:54438, ON_CLICK/OVERLAY/932:54446, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:54454, ON_CLICK/NAVIGATE/932:42378, ON_CLICK/NAVIGATE/932:55459
- 932:42944: ON_CLICK/NAVIGATE/932:44789, ON_CLICK/NAVIGATE/932:43098, ON_CLICK/NAVIGATE/932:43685
- 932:43979: ON_CLICK/NAVIGATE/
- 932:45594: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412
- 932:46278: ON_CLICK/NAVIGATE/932:46190, ON_CLICK/NAVIGATE/932:46710
- 932:47136: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/NAVIGATE/932:47086
- 932:47901: ON_CLICK/BACK/
- 932:48106: ON_CLICK/NAVIGATE/932:48073, ON_CLICK/NAVIGATE/932:45922, ON_CLICK/NAVIGATE/932:45621, ON_CLICK/NAVIGATE/932:48148
- 932:48513: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:47086
- 932:48639: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:47086
- 932:48727: ON_CLICK/BACK/, ON_CLICK/CLOSE/
- 932:51359: ON_CLICK/NAVIGATE/932:50687
- 932:52061: ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:52029
- 932:52225: ON_CLICK/CLOSE/, ON_CLICK/NAVIGATE/932:52029
- 932:52638: ON_CLICK/NAVIGATE/932:52412, ON_CLICK/OVERLAY/932:54435, ON_CLICK/OVERLAY/932:52756, ON_CLICK/OVERLAY/932:53994, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/932:40542, ON_CLICK/NAVIGATE/932:38917
- 932:53421: ON_CLICK/BACK/
- 932:54099: ON_CLICK/NAVIGATE/932:38917, ON_CLICK/NAVIGATE/3005:11225, ON_CLICK/NAVIGATE/932:54340, ON_CLICK/NAVIGATE/932:54378
- 932:54378: ON_CLICK/NAVIGATE/932:54099
- 932:54961: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40542
- 3004:10939: ON_CLICK/NAVIGATE/932:45958, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/OVERLAY/932:52223, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/3004:10973, ON_CLICK/NAVIGATE/932:45219, ON_CLICK/NAVIGATE/3007:11093
- 3004:11105: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48497, ON_CLICK/NAVIGATE/932:48513, ON_CLICK/NAVIGATE/3004:11125, ON_CLICK/NAVIGATE/3004:11039
- 3004:11345: ON_CLICK/NAVIGATE/932:40684
- 3005:11154: ON_CLICK/NAVIGATE/932:45552, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47152, ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:48412, ON_CLICK/NAVIGATE/932:48008, ON_CLICK/NAVIGATE/932:48657, ON_CLICK/NAVIGATE/932:48704, ON_CLICK/NAVIGATE/3005:11154, ON_CLICK/NAVIGATE/3005:11171, ON_CLICK/NAVIGATE/932:48687
- 3007:11147: ON_CLICK/BACK/, ON_CLICK/NAVIGATE/932:40031, ON_CLICK/NAVIGATE/932:47210, ON_CLICK/NAVIGATE/932:47120, ON_CLICK/NAVIGATE/3004:11325, ON_CLICK/NAVIGATE/932:45219

## Verification log

### Member route sweep

The [route checker](verification/member-routes.mjs) matches one example against each route declared under Member, opens the expected view, decodes its images and checks the layout at 320, 390, 429 and 768 px. The 31 examples passed in the dev server and against a production build with the network disabled after the service worker took control. Chromium recorded no JavaScript exceptions or console errors. Receipt and issue examples use disposable pickup and report records in the verification tab. This sweep verifies route rendering. The individual frame and workflow checks are recorded below.

The inventory above contains 250 rows. 189 point to a Member route, including overlays, variants and at least one detached icon source. At the time of this sweep, 134 of those node IDs appeared explicitly in the existing verification log. An ID mention does not establish visual or interaction coverage, and the 55 unmatched IDs need classification before reporting a total for implemented screens.

### Availability pickers

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:54438, 932:54446, 932:54454 | /member/equipment/EQ-CAM-442/availability | Open the start time, end time and date overlays from the matching fields. Both date fields and the calendar share the same day. | Opened all four controls at 320, 390, 429 and 768 px. Checked the 280 px dialog width, option text, Escape and focus restoration. Picked November 27 from the return field, checked both date fields and the selected calendar day, then added the item to the cart for 10:00–16:00. |

Compared the 429 px dialog captures with the three Figma frames and used the original Figma icons on the controls. The quick picker shows November 26 and 27 as designed. The calendar remains available for the other days of the month. The same interaction checks passed on the new production build after disabling the network. Captures: /tmp/eqmate-picker-{0,1,2}.png.

| Route | Implementation | Browser evidence | Still open |
| --- | --- | --- | --- |
| /member | Home cards, activity status and search | Headless Chromium loaded both cameras and switched activity status. Widths 320, 390, 429 and 768px had no horizontal overflow. Screenshot at /tmp/eqmate-member-home-mobile.png | Finish activity filters, follow links to implemented destinations, and match the Figma typography and navigation assets per state. |
| /member/equipment | Catalog, search, filter sheet and empty results | Headless Chromium verified four catalog items, two results after the availability toggle, the empty result for an unmatched term and image decoding. Widths 320, 390, 429 and 768px had no horizontal overflow. Screenshot at /tmp/eqmate-member-catalog-mobile.png | Finish Figma search predicates and alternate states, with working equipment detail links. Compare the gradient and type against the Figma screenshots. |

Baseline: the clean `feat/frontend/member` branch started from the Vite starter. Copied the Member route and folder structure from the local `main` tree without merging. Lint, TypeScript build and Vite build passed after introducing the Home and Catalog screens. Other Member routes still have placeholders from the team structure.

### Equipment, booking, submission and tracking

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:40031, 932:40197, 932:40357, 932:54463–932:55293 | /member/equipment/:equipmentId | Equipment information, stock and permission variants | Loaded eligible, members-only and special approval fixtures. |
| 932:40684, 932:41486, 932:42055 | /member/equipment/:equipmentId/availability | Mock November calendar, time selection, quantity and request form | Selected a full day and a day with stock. Tested direct handoff with inputs retained when editing. |
| 932:55459 | /member/cart | Select products by club, change quantities and remove items | Added an item, increased the quantity, checked out and confirmed that the submitted item cleared. |
| 932:42378, 932:44789 | /member/borrow/review | Review selected items and confirm mock submission | Submitted through the cart and direct flows. |
| 932:41915 | /member/borrow/success | Stored mock requests and displayed submitted request IDs | Confirmed success and opened the stored request. |
| 932:42531, 932:45788, 932:52239 | /member/borrowings/:requestId, /member/activities/:activityId, /member/borrowings | Request tracking and grouped activities | Followed the success link to the pending request and its activity. Checked that the borrowings list contained both new mock activities. |

Chromium checks used 320, 390, 429 and 768px and recorded no horizontal overflow on these routes. The browser check script is at /tmp/eqmate-booking-check.mjs. ESLint, TypeScript and the Vite production build passed.

Visual matching remains open. The current type falls back on the system font when Prompt is unavailable. Compare spacing, icons, overlay behavior and each alternate Figma frame before marking a route verified for fidelity. Mock booking and submissions live in sessionStorage. They do not represent real availability, approvals or requests. The cart stock-change and existing-request cases, request edits after submission, and pickup and return flows still need implementation.

### Request changes, pickup and returns

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:51514, 932:51949, 932:51968, 3004:11205 | /member/borrowings/:requestId/edit and /reduce | Time edit, review, and quantity reduction with released stock | Changed a pending request to end at 16:00. Reduced an approved request from two units to one and confirmed the other club's request stayed independent. |
| 932:52005, 932:52021, 932:52029 | /member/borrowings/:requestId/cancel | Reason selection and cancellation confirmation | Verified disabled review before reason selection, saved the reason, and confirmed zero reserved units released for a pending request. |
| 932:47152, 932:47120, 932:48041, 932:48412, 932:48623 | /member/borrowings/:requestId/pickup and /pickup/receipt | Photo evidence, full and partial pickup, issue report, and pickup receipt | Tested early pickup, evidence requirement, preview, full and partial pickup, active state and damage report. |
| 932:52412, 932:52610, 932:52061 | /member/history | Return history, search and filters, including cancelled requests | Loaded the four return fixtures and filtered to the request with damage. |
| 932:47480, 932:47344 | /member/borrowings/:requestId/return | Return status, overdue and return instructions for current loans | Opened return details from history and checked the damage notice and overdue case. |
| 932:47623, 932:47901 | /member/returns/:receiptId | Two illustrated return-receipt states for TX-PH-003 | Opened both receipts and checked recorded time, condition and route identity. |

The final lint, TypeScript and Vite production build passed. Browser checks and captures are in /tmp/eqmate-request-change-check.mjs, /tmp/eqmate-pickup-check.mjs, and /tmp/eqmate-return-check.mjs. The overdue and historical returns are prototype snapshots. Actual pickup window enforcement, confirmation by staff, lasting evidence storage, and updates to inventory or score require backend data. Figma fidelity remains open, including typography, exact overlays, and per-case icon and card layout.

### Account, club membership, score and follow-up cases

| Figma Node | State | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:54432, 932:54435 | Membership disclosure on /member, /member/equipment, /member/history and /member/borrowings | Show the Photography and Computer Club links in the Figma order. Derive the trigger count from confirmed membership records. Close on outside click, Escape, or when keyboard focus leaves. | Verified 224 px menu fit at 320, 390, 429 and 768 px across the four pages. Opened with Enter, moved to a club with Tab, dismissed with Escape and checked focus restoration. Dismissed with a pointer click outside and opened the Computer Club from its link. |

The Figma header says 3 while the dropdown and confirmed demo records contain 2. The implementation shows 2. Captures: /tmp/eqmate-membership-menu-{home,equipment,history,borrowings}.png.

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:38873, 932:38917, 932:39069 | /member/login, /member/profile | Demo CMU entry, profile, personal information and links to score/history/clubs | Opened the demo entry, profile and personal information dialog. Verified that the local Prompt font was usable. |
| 932:50924, 932:50838, 932:50687 | /member/clubs, /member/clubs/CL-08 | 24-club directory, two Inventors Club items, policy sheet, pending application and cancellation | Verified filtered navigation, equipment links, the policy sheet, Bangkok submission date, reload, cancellation and two confirmed club cards. Checked widths of 320, 390, 429 and 768 px. |
| 932:50130, 932:50251 | /member/clubs/new | Member submits club activation request with borrowing settings | Entered details, continued to the policy step and verified a pending demo request. |
| 932:54099–932:54378, 932:39221, 3004:10973 | /member/reliability-score, /rules and /events/:eventId | Score, reasons, policy and alternate cases via the local case query | Checked normal, new, warning, overdue, investigation, confirmed severe, low score and combined restrictions, plus rules and event detail. |
| 932:52225 | /member/notifications | Demo cancellation-related updates link back to the request | Opened the route. The Figma node is an overlay, and the project still needs a design decision for a standalone notification inbox. |
| 932:46278, 932:46710, 932:46871, 932:47019, 932:47037 | /member/equipment/:equipmentId/availability, /member/borrow/review, /member/borrow/success | Reapply for a rejected booking and keep the original request | Selected the available day, created TX-PH-006, and checked that ACT-261125-03 displayed both the rejected and pending requests. |
| 3004:10990, 3004:11039, 3004:11105 | /member/borrowings/:requestId/issue, /status and /clarification | Active loan damage report, pending review and clarification | Submitted a report after confirming pickup, checked that the pending review showed no deduction, and submitted a clarification. |

Chrome checks ran against the development server using /tmp/eqmate-club-flow-check.mjs, /tmp/eqmate-account-check.mjs, /tmp/eqmate-reapply-check.mjs, /tmp/eqmate-damage-check.mjs and the previous booking and return checks. The club membership demo uses session storage. It displays Bangkok time and keeps the two confirmed memberships separate from the pending application. The policy sheet reuses the restriction content from the Guest reference in the Member flow. Its backdrop shows the Member club detail, and the browser viewport omits the simulated phone status bar. The app serves Prompt locally under the SIL Open Font License.

Compared the directory, policy sheet and pending request with their Figma renders at 429 px. Captures are at /tmp/eqmate-member-club-{directory,policy,pending}-verified.png. The production PWA check also decoded the Arduino image, opened the policy and reloaded a pending application while offline. The production precache now contains 40 entries. Actual membership approval and notifications require the backend.

No CMU authentication or real records are created. Follow-up still needs support for additional confirmed damage outcomes, the booking stock-change and existing-pending case behavior, and cross-route effects of score restrictions. Screen open checks and visual comparisons cover selected cases only. The original design assets, overlay layouts, no-show states and all route/variant checks must be audited before declaring fidelity complete.

### Eligibility, stock changes and final review examples

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:43312, 932:43979, 932:44174 | /member/cart | Keep ineligible lines, select only eligible equipment, reduce quantity when stock changes, remove with confirmation, and follow the pending request | Four mixed lines, three excluded, pending detail, downward quantity correction and confirmed removal passed. |
| 3004:11345, 3005:11205 | /member/borrow/review | Recheck stock before saving, show actual latest count, return to edit without losing the draft | No mock request was written on conflict. Kept the title and submitted successfully after selecting another day. |
| 932:54132, 932:54204, 932:54267, 932:54300 | Equipment detail, availability, cart and review | Carry the selected demo borrowing restriction through the booking path | Confirmed both detail and calendar block a restricted member. |
| 3004:10922, 3004:10939, 3004:10973, 3007:11076, 3007:11093 | /member/history, request details, score event | No-show examples preserve released reservations, first warning and repeat deduction | Followed cancellation history to both request and score details. Checked 0.0 and −0.2. |
| 3004:11065, 3004:11082, 3004:11159 | /member/borrowings/:requestId/issue/status | No liability, confirmed serious damage and compensation review outcomes | Loaded all three outcomes and checked permission and score text. |

For a browser demonstration, open the Cart after adding a battery and use `?case=cart-stock` or `?case=pending-request`. Open battery availability with `?case=stock-change` for the conflict during submit. Use `?case=restricted` on equipment detail to check the restriction. Actual pending requests created in the demo block a second request for the same item in an overlapping time window. The production overlap rule still needs confirmation. The case query reproduces the approved example data without changing existing session records.

Opened all 30 registered Member route patterns with valid sample parameters in Chromium through /tmp/eqmate-member-routes-check.mjs. The direct Review and Success URL checks cover their empty states. Their populated paths were exercised separately in the booking and reapplication checks. At 320, 390, 429 and 768px the checks found no horizontal overflow, uncaught page errors or broken visible image elements on the tested routes. This does not establish visual parity for each Figma frame. ESLint and the production build passed. The existing PWA manifest still points to icons that are absent in the branch.

The cancellation retry example (932:52204 and 932:52210) is available through the cancellation URL with `?case=cancel-retry`. Chromium verified that the first failure did not write a change and retry wrote exactly one change. The early return example (3004:11325 and 3005:11154) is available from a request after self-pickup. The browser check confirmed that opening the instructions leaves the loan active until Staff records a return. Evidence is captured by /tmp/eqmate-cancel-return-check.mjs.

### Visual alignment for shared Member screens

Compared Chromium captures at 429 px with the Figma images for Home (932:45219), Catalog (932:40542), History (932:52412), Profile (932:38917), Score (932:54099), Availability (932:40684), and Equipment Detail (932:40031). Aligned the Figma system status area by comparing the browser content below its 42 px. The Figma gradient images have alpha and are composited over white. Corrected that base and used the crop proportions from the corresponding design. At five sampled positions along the left edge, the mean absolute RGB difference dropped to 0.0–1.6 points per channel across those seven screens in the comparison run. This is a background check only.

Reused the selected-tab icons for Home, Equipment, History and Profile from each Figma frame. Added local Sarabun fonts with their license for the bottom navigation, score and history. Retested the equipment filter sheet (932:39764), search suggestions (932:55919 and 932:52756), no equipment results (932:39973), and three empty history states (932:52546, 932:52638 and 932:52697). The browser test confirmed that filter changes apply after the submit button, that all radio labels fit at 320–768 px, and that the history action clears the correct filter or search term. Updated screenshots are in /tmp/eqmate-member-fidelity-*.png.

Lint, production build and the Chromium pass across 30 routes succeeded at this stage. Remaining visual comparison is frame-by-frame. The later Production PWA section records the background asset changes and installation checks.

### Editing conflicts and unsaved changes

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:52213 | /member/borrowings/:requestId/edit | Check available quantities before review and before saving. Keep the chosen dates in the form when stock is insufficient. | Tried November 21 for the Canon camera using the existing unavailable-day mock. The dialog opened, the draft stayed in the form, and storage received no change. |
| 932:52215 | /member/borrowings/:requestId/edit and /reduce | Confirm before leaving a changed draft using either in-page back control. | Kept editing and confirmed the date stayed selected. Then discarded and confirmed storage remained unchanged. |
| 932:52228 | /member/borrowings/:requestId/edit and /reduce | Capture the mock request revision when the editor opens. Reject saving over a newer update and link to the latest details. | Updated the mock request after entering review, attempted to save, and opened the current cancelled request. The newer record remained intact. |

The Chromium checks and captures are in /tmp/eqmate-edit-edge-check.mjs and /tmp/eqmate-member-edit-*.png. The revision uses the browser's append-only mock change log. Live approval events, real inventory and cross-device edits need backend data.

### Approved changes and cancellation history

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:51986 | /member/borrowings/:requestId/edit and request detail | Compare the existing reservation with the proposed period before sending the amendment. Retain the existing reservation while the amendment is pending. | Changed TX-PH-003 from November 26 to November 27. Review and request detail showed both periods and the original two reserved units. Pickup remained unavailable while waiting. |
| 3004:11248, 3005:11063, 3005:11080, 3005:11103 | /member/borrowings/TX-DEMO-010/reduce and request detail | Separate Figma QA request for a ten-unit reservation. Record previous, remaining, and released quantities. | Reduced ten to five, reloaded the result, checked five units released and followed the flow to pickup with five approved units. |
| 932:52029, 932:52061 | /member/borrowings/:requestId and /member/history?filter=ประวัติการยกเลิกคำขอ | Clarify a zero-unit release and render cancellation history as its own view with return navigation. | Checked cancelled details, the empty history state, and both filled no-show examples. |

Compared the 429 px screenshots for approved amendment review and empty cancellation history with the Figma frames. The cancellation view now uses the header, gradient crop and plain text from the reference. The edit view now shows approval badges and groups the proposed dates and reservation message. The date controls and request card still differ from Figma. Captures and browser assertions are at /tmp/eqmate-amendment-check.mjs and /tmp/eqmate-member-{amendment-review,amendment-pending,reduction-qa-review,reduction-qa-result,cancellation-history-empty}.png.

### Cancellation verification

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:52061 | /member/history (cancellation filter) | Show pending and final cancellation records separately by request. | TX-PH-003 appeared as awaiting review with two units still reserved, then as cancelled after the demo verification. The music club request stayed pending approval. |
| 932:52225 | /member/notifications (dialog) | Show the club's verification notice only after the mock result is available. Reuse the Member dialog and open the latest request from the main action. | Checked the notice, Escape, return focus, and navigation to the verified result. The final detail showed two units released and storage held one cancellation event. |

Open `/member/borrowings/TX-PH-003/cancel?case=cancel-review` before changing that request. The case simulates verification after 15 seconds and the result appears on the next page open or reload. The ordinary cancellation paths retain their existing behavior. The frontend has no production rule for deciding which requests require verification. The real club result and reserved quantity must come from the backend. The standalone notification list is still a local UI for reaching the Figma dialog. Compared the centered popup at 429 px and checked its fit at 320, 390, 429 and 768 px. Evidence is at /tmp/eqmate-cancellation-verification-check.mjs and /tmp/eqmate-member-cancellation-{pending,verification,verified}.png.

### Tracking after submission and current loans

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:41915, 932:42531, 932:45621 | /member/borrow/success, /member/borrowings/:requestId?submission=… and /member?tab=pending | Preserve the originating result when opening the pending request. Show the requested quantity, lending period, pickup location and purpose. Open the pending activities tab directly from success. | Created two submissions through direct and cart entry, returned from request detail to the same success response and found both activities on the pending tab. |
| 932:45788 | /member/activities/ACT-261126-01?tab=pending | Show the number of clubs and requests, per-status counts, and separate request links. Reuse the request card with the Figma equipment photos. Align the heading, card sizing, status badges and action with the 429 px frame. | Compared the rendered page with Figma and checked the pending and partially approved counts. Opened TX-PH-003 and TX-MU-001 from their own cards and used the return action to reopen the pending tab. Checked image decoding, badge containment and horizontal overflow at 320, 390, 429 and 768 px. Captures: /tmp/eqmate-activity-pending-{before,after}.png. |
| 932:45958 | /member/borrowings/TX-PH-003 | Show the request summary, two equipment cards, the club note and the pickup/return schedule. | Checked both approval counts, the 212 px schedule and its Maps link, opened the battery detail and the cancellation dialog, and confirmed that TX-MU-001 still renders its pending detail. Checked 320, 390, 429 and 768 px. Capture: /tmp/eqmate-request-detail-verified.png. |
| 932:46871, 932:47019, 932:47037 | /member/borrow/success, /member/borrowings/:requestId?submission=… and /member/activities/:activityId | Connect reapplication success, the new pending request, the original rejected request and their shared activity. | Created TX-PH-006 from TX-PH-004 and checked that the activity displayed both requests with independent statuses. |
| 932:52239 | /member/borrowings | Show current loans separately from activity history. Link overdue, partially returned and picked-up demo requests to their corresponding return details. | Confirmed the overdue TX-PH-003 and partially returned TX-PH-001 cards, then opened the overdue return detail through its card. |

The current loans screen now uses the reference heading, tighter card typography, 48 px photos and the original map and overdue detail links. Compared the 429 px capture with Figma and checked for horizontal overflow at 320, 390, 429 and 768 px. Activity names retain a darker color for legibility. Capture: /tmp/eqmate-current-loans-verified.png.

Aligned the home and current loans header with the avatar and club control dimensions in Figma. Updated the navigation corners and active indicator for both views. At 429 px the avatar measures 48 px, the club control 134 × 36 px, and the current loans navigation 113 px high. Checked the active tabs across home, current loans, equipment, history and account at 320, 390, 429 and 768 px. Followed the equipment tab and opened the club list. The web app uses its own viewport and the Figma device status bar is excluded from the geometry comparison. Nav link centers still differ from Figma. Captures: /tmp/eqmate-shell-{before,after}-{home,loans}.png.

Compared 429 px browser captures against the pending request, activity detail and current loans reference frames. Reused the existing schedule, location, external-link and chevron assets with two corrections from Figma: the amber clock and microphone photograph. Current-loan fixtures use the overdue snapshot from 932:52239 while the same demo request can appear at earlier or later points in other prototype flows. The actual status and due date will come from the API. The preview does not establish pixel parity. Captures and assertions are in /tmp/eqmate-booking-check.mjs and /tmp/eqmate-member-{request-detail,activity-detail,current-loans}.png.

### Pending and rejected request details

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:45922 | /member/borrowings/TX-MU-001 | Show the requested microphone, amber badges, pickup and return schedule, and edit and cancel actions. Use the activity as the back destination. | Checked the reference at 429 px, all four viewport widths, the round trip through the activity, the edit form and cancellation dialog. The equipment link opens the actual microphone. |
| 932:46190 | /member/borrowings/TX-PH-004 | Show the original schedule, rejection reason and next demo availability. Use the booking policy for the count shown in the availability note. | Compared the 429 px reference and checked all four widths. Followed the reapplication action, submitted the new request and revisited the original to confirm it stayed rejected. |

Captures: /tmp/eqmate-pending-music-after.png and /tmp/eqmate-rejected-after.png.

### Pickup evidence and partial outcomes

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:47086 | /member/borrowings/TX-PH-003/pickup?step=details | Open the pickup overview from the partial approval detail. Show approved quantities, shelf A2, and the pickup window before entering confirmation. | Opened the overview from the request, checked the four viewport widths, and followed the equipment, issue, normal pickup, cancellation and voluntary partial pickup links. Verified that confirmation still requires an attachment and back navigation returns to the overview. Repeated the flow offline on the production build. |

Capture: /tmp/eqmate-pickup-intro.png.

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:47152, 932:48008, 932:48727 | /member/borrowings/TX-PH-003/pickup | Show actual uploaded thumbnails, add a second image from the gallery, and open the selected image in a labelled preview. Keep the existing two-image limit and allow replacing a photo from the management control. | Added two separate images, matched the second thumbnail to its preview, closed with Escape and checked focus returned. Removed the first image, verified the second stayed, uploaded a replacement and confirmed that both persisted on the receipt after reload. Checked preview fit at 320, 390, 429 and 768 px. |

The two-image gallery marks the limit instead of showing an active add control at capacity. The preview is a dialog with the real image and request label. Captures: /tmp/eqmate-pickup-photo-{one,two}.png.

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:48412, 932:48434, 932:48450, 932:48466, 932:48481, 932:48497, 932:48513 | /member/borrowings/TX-PH-003/pickup | Present report categories as buttons before the issue form. All four pickup issue categories allow reports without a photo as shown in Figma. Damage discovered before pickup uses this report flow. | Submitted a missing equipment report without a photo and a damage report with one photo, then reloaded both confirmations. Checked that ordinary pickup still requires evidence, the partial pickup choice opens the quantity controls, and the late issue flow returns to its request. Verified report confirmations at 320, 390, 429 and 768 px. |


| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:48528, 932:48544, 932:48560, 932:48575, 932:48591, 932:48607 | /member/borrowings/TX-PH-003/pickup | Show zero received and keep the two reserved units when reporting an incorrect asset ID or an inaccessible pickup location. Use the optional attachment in these two cases and show a reloadable report confirmation. | Submitted an incorrect ID with one photo and an inaccessible pickup without a photo. Reloaded each confirmation and found one report record, zero received, and two retained units. Reopened the first photo after reload. Checked confirmation layout at 320, 390, 429 and 768 px. |

The form retains the separate review step and real uploaded thumbnails. From the confirmation, the issue control opens the saved report details. Captures: /tmp/eqmate-pickup-issue-{wrong-id,access}-{empty,reported}.png and /tmp/eqmate-pickup-issue-wrong-id-attached.png.

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:45442, 932:48024 | /member/borrowings/TX-PH-001 and /member/borrowings/TX-PH-001/pickup/receipt | Show the earlier pickup of two cameras and one tripod from the same item records used to calculate the current returns. Reuse the request and equipment cards and the schedule. Preserve access to the later return record. | Followed the evidence link and returned to the request. Checked the asset IDs, photos, and counts at 320, 390, 429 and 768 px. Followed the latest return link and verified received 3, returned 2, and outstanding 1. The current loans list retained its partial return status. |

The pickup evidence images are the demo images shown in Figma. The camera and tripod exports match the existing catalog files byte for byte. The reference shows the original pickup and the later return screen continues to show the current totals. Captures: /tmp/eqmate-returned-request-after.png and /tmp/eqmate-historical-pickup-receipt.png.

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:45594 | /member/borrowings/TX-MU-002 | Compose the ready request from the existing request card, equipment card and schedule. Show the 09:00–10:00 pickup window, self-pickup instructions, and report, collect and cancel actions. | Compared the 429 px capture with Figma and checked 320, 390, 429 and 768 px. Opened the matching microphone detail, issue form, pickup evidence form and cancellation dialog. Checked the Maps link target. Captures: /tmp/eqmate-ready-{before,after}.png. |

The prototype's reused equipment card still points to the photography battery. The frontend links the card to the wireless microphone on this request.

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:47120, 932:47136, 932:47152 | /member/borrowings/:requestId/pickup and /pickup/receipt | Capture the actual confirmation time, show the received quantities and evidence, and link back to the request and current loans. | Confirmed full pickup with evidence. Opened its preview and confirmed the active loan. Checked the saved confirmation timestamp and Thai time display in the extended test. |
| 3005:11117, 3005:11137, 3004:11305 | /member/borrowings/:requestId/pickup, /pickup/receipt and request detail | Record voluntary partial pickup and calculate the released reservation. Present the actual received quantity and the no-show distinction. | Received one of two items voluntarily. Verified one released reservation and one received item. |
| 932:48041, 932:48057, 932:48073, 932:48090 | /member/borrowings/:requestId/pickup, /pickup/receipt, /cancel and request detail | Keep the reservation for a missing item. Allow a request to cancel the missing remainder without cancelling the active loan. | Received one of two items with a missing item, confirmed the reservation stayed at one, requested cancellation of the remainder, and checked the return detail still contained the received item. |
| 932:48041, 932:48057, 932:48742, 3005:11117, 3005:11137 | /member/borrowings/TX-PH-003/pickup | Keep the actual count visible in the summary and photo preview. Show the missing item by name or explain the reservation release for voluntary partial pickup. Require a shortfall for either partial path. | With a photo attached, tested that receiving zero or all approved units cannot be confirmed from either partial path. Received 1 of 2 units in both cases, checked the preview and the two distinct reservation outcomes, then checked the review at 320, 390, 429 and 768 px. Captures: /tmp/eqmate-partial-{voluntary,missing}-review.png. |
| 932:48466, 932:48623, 932:48639 | /member/borrowings/:requestId/pickup?window=early or late, and request detail | Block confirmation outside the pickup window. Allow a late issue report with evidence and keep the reservation when nothing was received. | Early pickup had no upload control. A late access report retained both reserved units and produced no pickup record. A change to the request while in review blocked the stale save. |

Compared the pickup and receipt cards with the Figma renders at 429 px and verified the attached image decoded in Chromium. The timestamp reflects the local demo action, and the approved labels and reservation outcomes come from the mock tracking record. Actual club notifications, stock changes, pickup windows and verification of the cancelled remainder need backend data. Evidence is at /tmp/eqmate-pickup-outcomes-check.mjs and /tmp/eqmate-member-pickup-{voluntary-review,voluntary-receipt,missing-review,missing-receipt}.png.

### Production PWA

The baseline build opened offline with missing backgrounds, equipment photos and Prompt fonts. Both icon URLs returned HTML, and Chromium flagged `no-acceptable-icon`. The new build includes 192 px and 512 px PNG icons made from the existing Figma equipment navigation glyph on a white square. This is the provisional install icon since the design file has no standalone app icon. Chromium decoded both sizes and reported no installability errors. The test did not install the app on a physical device. [Chromium installability criteria](https://web.dev/articles/install-criteria)

Resampled the four Figma background rasters to 1346 px wide and encoded them as lossless WebP. The original PNGs remain available in source, and the production build includes only the WebP variants. The same CSS crop and positioning are used. Across eight paired Chromium screenshots at 429 and 768 px, the mean absolute channel difference per screenshot was 0.08–0.28 on a 0–255 scale. The 429 px catalog comparison had 1,460 of 398,541 pixels with at least one channel differing by more than 3.

| Route | Before | After |
| --- | ---: | ---: |
| Home | 18.77 MB | 1.77 MB |
| Catalog | 20.63 MB | 2.21 MB |
| Profile | 14.79 MB | 1.53 MB |
| Equipment detail | 16.70 MB | 1.49 MB |

The table sums decoded resource body sizes by unique asset URL on each rendered route. Seven lower-traffic page modules now load on demand, and the entry JavaScript fell from 505.18 to 450.47 kB before gzip. Workbox precaches 39 entries, including local fonts, images and route chunks. The cache payload is about 4.5 MB. [Vite PWA static assets guide](https://vite-pwa-org.netlify.app/guide/static-assets.html)

With Chrome's HTTP cache disabled and the service worker installed, all 30 Member route patterns loaded after the network was turned off. Images and fonts decoded and no horizontal overflow appeared at 320, 390, 429 or 768 px. The first visit needs a network connection. The offline check uses existing local mock data and does not demonstrate production writes or synchronization. Browser evidence is at /tmp/eqmate-pwa-{baseline,optimized}.json and /tmp/eqmate-pwa-member-routes-check.mjs.

### Return history and receipt batches

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:47719, 932:53765 | /member/history and /member/borrowings/TX-PH-001/return | Apply the equipment search to the return records. Display two Canon cameras returned and one tripod still due. | Searched for the tripod and opened the matching request. Checked received 3, returned 2, and outstanding 1. |
| 932:53421, 932:53593 | /member/borrowings/:requestId/return | Display the music club's wireless microphone and the dates and location from each return snapshot. | Checked TX-MU-002 displays the wireless microphone with MU-MIC-001. |
| 932:47480, 932:47623, 932:47901 | /member/borrowings/TX-PH-003/return and /member/returns/:receiptId | Derive the return totals and remaining units from the same return batches. Preserve the search and filter when following receipts back to history. | Followed both receipt links from history. The 15:40 receipt showed one unit remaining and normal condition. The 15:50 receipt showed zero remaining and a damaged memory card. The return detail showed two returned, and the back link restored the issue filter. |
| 932:47480, 3004:11039 | /member/borrowings/TX-PH-003/issue/status?case=return-investigation | Open the pending investigation from the damaged item and show that no deduction has been recorded. | Opened the investigation, verified the no-deduction message, and followed its back link to the same return. |
| 932:47344 | /member/borrowings/TX-PH-003/return?state=overdue | Use the overdue snapshot with two units still due, a location link and no return receipts. | Opened the overdue case and checked its warning, return links and responsive widths. |

Compared 429 px captures with the reference for the full return, overdue case, first receipt and partial return. Added the original Figma glyphs and applied the Sarabun typography to the return section. Evidence is at /tmp/eqmate-return-check.mjs and /tmp/eqmate-member-{return-detail,return-receipt-first,return-receipt,return-partial,return-music,overdue}.png. The batches are historical demo snapshots. Staff confirmation, inventory updates and an official receipt require backend data.

The updated production build was also checked with the service worker offline. All 30 Member route patterns still loaded with decodable assets at 320, 390, 429 and 768 px.

### Score navigation and event evidence

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:54099, 932:54340, 3005:11225 | /member/reliability-score and /events/:eventId | Show the verified return timing and late deduction, or the first no-show warning and the repeated-event rule. Use the same recorded return for the date, time, club and destination. | Followed two history rows. Checked the final return at 15:50, the −0.5 deduction and both receipts. Verified the first warning is 0.0 with no change to borrowing access. |
| 932:54132, 932:54267, 932:54300, 932:54378 | /member/reliability-score, /rules, profile and equipment | Use the same restriction data as the booking flow. Keep the selected score case in navigation and send each overdue action to its own request. Render the correct filled and empty stars. | Checked full-score overdue blocking, the two simultaneous restrictions, the back link from rules, the correct TX-PH-017 destination, and the disabled booking action after navigating through profile and Home. |
| 932:54171, 3004:11039, 3004:11159 | /member/reliability-score and /member/borrowings/:requestId/issue/status | Open the pending review directly and preserve the score context through the investigation and compensation links. | Checked investigation remains eligible without a deduction. Opened compensation from the severe event and confirmed it leads to the compensation result. |

Compared the overdue, combined and late-event layouts with the Figma captures at 429 px. Reused Sarabun and the original Figma permission icons, empty star and clock glyph. The combined fixture identifies TX-PH-017 and its club, and shows a limited overdue view because Figma does not specify the equipment lines or due time for that request. The case query is for demonstrations. Production score, permissions and dispute decisions need backend data. Evidence is at /tmp/eqmate-score-navigation-check.mjs and /tmp/eqmate-member-score-{late-event,first-warning,combined,combined-rules}.png.

### Member entry, profiles and starter score

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:38873 | /member/login | CMU demo entry with the Figma gradient, brand art, Sarabun and button placement | Opened the demo entry, followed it to Home and compared the screen at 429 px. |
| 932:38917, 932:39069 | /member/profile and /member/profile?case=new | Shared profile layout with the original photos, student IDs and account-specific loan counts | Verified Nattawut's separate photo and ID, zero loan counts, and preserved case on profile-to-score navigation. |
| 932:39221 | /member/reliability-score?case=new | Starter score 5.0 with five stars, usable borrowing permissions and empty score history | Opened from the new profile, checked all five stars and followed the back control to the same new profile. |

The 429 px captures are in /tmp/eqmate-profile-variants-{reference,before,after}-*.png. The Figma phone status area is cropped out of the three account screenshots before comparison. Mean absolute RGB channel differences on the 0–255 scale fell from 7.29 to 1.75 for login, 11.92 to 8.98 for the established profile, 13.38 to 9.85 for the new profile, and 8.68 to 4.99 for the starter score. Differences remain in type, device corners and spacing. Both profile photos matched the downloaded Figma assets byte for byte.

932:39337 and 932:39478 returned byte-identical images. Their 4.0 score with five filled stars and an overdue deduction conflicts with the linked overdue case at 932:54132, which shows an unresolved loan with no deduction at that point. The current demo follows the linked case. The demo has separate profile and score fixtures and a shared set of sample transactions. Real CMU authentication, account data and transaction histories require the backend.

### Cart selection and editing

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:43685, 932:55459 | /member/cart | Cart count, club groups, item conditions, quantity controls and a persistent selection summary | Selected a subset, collapsed and reopened a club, verified partial selection at club and cart level, and kept the subset when returning from review. |
| 932:43312 | /member/cart | Show available stock separately from membership restrictions. Keep blocked items visible and apply the one-unit limit for the special-approval lens. | Verified that the members-only camera shows 2/2 in stock with a disabled checkbox, and that both blocked items stay out of the review while all three eligible items appear. |
| 932:43979, 932:44174 | /member/cart?case=cart-stock or case=pending-request | Place the stock correction or pending request link below the club cards when one item needs attention. Keep eligible lines selectable. | Reduced the battery from two to one, followed the pending link to TX-PH-002, and verified a blocked line never counted toward checkout. |

Reused the Figma equipment photos already in the catalog and added the cart gradient and smaller control glyphs from the source frames. The edit button exposes individual removal. Cancelling or failing to save leaves the cart unchanged, and the user can retry after a failed save. Compared the 429 px browser captures with the regular, stock, pending and mixed Figma cases and checked horizontal overflow at 320, 390, 429 and 768 px. Captures and checks are in /tmp/eqmate-member-cart-variants-{reference,after}-*.png, /tmp/eqmate-cart-variants-check.mjs, /tmp/eqmate-cart-markup-check.mjs and /tmp/eqmate-policy-check.mjs. The stock case keeps the checkout footer available for other eligible items. The 43979 capture ends at the correction action. Live stock and checkout still use local fixtures.

The production PWA check also opened the populated cart while offline, decoded the equipment and control images, applied the stock correction and opened the checkout review.

### Cart request form, review and submission receipt

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:44789 | /member/borrow/form | Separate cart checkout form with selected club groups, date and time controls, purpose and consent. Preserve individual windows until a shared time is chosen. | Kept the original windows before editing. A shared date that would overlap a pending microphone request blocked review. A valid date remained selected after edits from both review and cart. |
| 932:42378, 932:42944, 932:46710 | /member/borrow/review | Shared schedule summary with end time, duration and pickup locations. Preserve the request fields on the form round trip and check for eligibility again at submit. | Checked direct stock conflict, no persisted submission before confirmation, and a two-club review with one time window and two pickup locations. |
| 932:41915, 932:43098, 932:46871 | /member/borrow/success | Show the submitted request for each club, total items, pickup schedule and links to the correct request detail. | Verified two pending requests, reload, both detail links, the return link to the receipt, and exact removal of the submitted cart lines. The unselected line remained. |

Compared the 429 px captures with the Figma form, review, standard receipt and reapplication receipt. Captures are at /tmp/eqmate-member-submit-*.png and /tmp/eqmate-member-{success,reapply-success}.png. The four-width development checks and interaction assertions are in /tmp/eqmate-submit-check.mjs, /tmp/eqmate-cart-request-form-check.mjs and /tmp/eqmate-review-markup-check.mjs. Reused the form header, calendar styling and pickup map assets. Review and success share BookingSchedule. A demo pending request makes November 26 unavailable for the selected microphone, so the successful two-club test uses November 27. It checked the restored date, 10:00 start, 16:00 end, title, purpose and consent. The receipt displays the mock IDs assigned at submission. The 31 sample Member URLs loaded in the development and offline checks. In the offline production check a stocked cart item continued through form, review and a local receipt. Live availability, official request IDs and approval still require the backend.

### Catalog filters and equipment detail

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:40542, 932:39620, 932:39764 | /member/equipment | Keep search, applied filters and sort in the URL. Search the full demo catalog when filters apply and show the selected date's stock. | Checked sound and tools filters, Canon alias, stock for members-only items, score gating and deferred filter application. Returned from details and from the calendar to the same search and filters. |
| 932:40031, 932:40197, 932:40357 | /member/equipment/:equipmentId | Reuse the detail layout for ready, unavailable and special approval. Use the club, stock, permission and pickup glyphs from Figma. | Checked quantities, permitted actions and the printer's special-approval message. |
| 932:54463, 932:54629, 932:54795, 932:54961, 932:55127, 932:55293 | /member/equipment/:equipmentId | Tripod, reflector, memory card, Canon, GoPro and lens use the same layout. Keep physical stock separate from borrowing permission. | All six rendered with decodable photographs. Verified stock and the presence or absence of borrowing and cart links. |
| 932:40031, 932:40684, 932:55459 | /member/equipment/:equipmentId/availability?intent=cart | Get a date, window and quantity before adding an item directly from the detail page. Use a catalog date when one was selected. | The battery showed 0/5 for November 21 in detail, opened that date in the calendar and blocked adding it. November 26 allowed two units to be added without creating a request. |

Compared nine Chromium captures at 429 px with the Figma detail frames and checked horizontal overflow at 320, 390, 429 and 768 px. All nine equipment image files matched the Figma exports byte for byte. Some Figma references display a filled progress bar alongside 0 units. The demo derives the bar from the same count shown in text. There are still type and spacing differences in the comparison. Camera model naming varies between the club and catalog frames. Both names find the same equipment ID. The add-to-cart trigger needs a booking window, so it opens the calendar before saving. The test kept an existing memory-card line when adding the battery. Captures and assertions are in /tmp/eqmate-detail-reference-*.png, /tmp/eqmate-member-detail-check-*.png, /tmp/eqmate-catalog-state-check.mjs and /tmp/eqmate-equipment-detail-variants-check.mjs. Stock and permission still use demo data.

The request form and success modules now load on navigation. The production entry bundle is 492.95 kB before gzip and both route modules remain in the offline cache.

### Cancellation save states and receipt

| Figma Node | Route or state | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:52005 and 932:52021 | /member/borrowings/:requestId/cancel | Require a reason and show the requested, approved and reserved quantities before confirmation. | Confirmed that review requires a reason and shows 1 requested, 0 approved and 0 reserved for TX-MU-001. |
| 932:52204, 932:52207 and 932:52210 | Saving and retry states of the same dialog | Keep one pending mock save per dialog. Cancel that timer when the user leaves. Keep the reason on failure and reject updates to stale request data. | Reproduced a cancellation that still saved after browser Back. Verified no saved change after the fix. Tried rapid duplicate clicks, failed save, review and retry. Confirmed exactly one stored cancellation and recovered an independently edited request without overwriting it. |
| 932:52029 | /member/borrowings/:requestId, settled cancellation | Show the original item, released reservation, pickup and return details, submitted reason and activity link. Reuse BookingSchedule for the displayed dates. | Checked a zero-release request and a verified request that released two units. Confirmed the original request remains in the activity and that a return date two days after pickup remains distinct on the receipt. |

Compared the 429 px review, saving, failure and receipt captures with Figma. Checked the failure and receipt for horizontal overflow at 320, 390, 429 and 768 px. Evidence is in /tmp/eqmate-cancel-lifecycle-check.mjs, /tmp/eqmate-cancellation-receipt-check.mjs, /tmp/eqmate-cancellation-verification-check.mjs and /tmp/eqmate-member-cancel-lifecycle-*.png. Cancelling a queued mock save is local browser behavior. The production backend still needs to report whether a submitted cancellation actually committed.

### Home activity cards and pickup status

| Figma Node | Route or state | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:45219, 932:45621, 932:45984, 932:46148 | /member, /member?tab=pending, /member?tab=rejected and the linked activity | Show the activity ID, photo, status, request and club counts, schedule and map. Read tab counts from the tracked requests. Pass the selected tab to Activity Detail. Use the Figma activity title and purpose across the rejected card, activity detail and reapplication. | The pending activity showed two requests from two clubs, including one partial approval. The rejected card showed the TX-PH-004 reason. The detail back link returned to the selected tab, and search could be cleared after no matches. |
| 932:47210, 932:48148 | /member after confirming pickup | Derive the approved activity card from the same pickup record as the receipt. Keep the two current-loan cards as the reference snapshot shown above the activity list. | Reproduced a stale card before the change. Full pickup showed two received items. Partial pickup with a missing item showed one received and one awaiting review. |

Checked four widths in Chromium and compared the 429 px capture with the Figma viewport and activity card layer properties. The activity cards sit mostly below the clipped Figma viewport. The individual card export was transparent, so the lower section has a layer-by-layer comparison only. Compared three activity thumbnails, the schedule icon and the chevron byte for byte with Figma. Evidence is in /tmp/eqmate-home-pickup-check.mjs and /tmp/eqmate-member-home-after-{full,partial}-pickup.png.

The production build loads Activity Detail on navigation and precaches its chunk. Chromium opened all 31 Member route patterns offline and checked that cancellation removed the pending activity, that a retry wrote one cancellation, and that the rejected activity opened and could return to its tab. The entry bundle was 496.73 kB before gzip.

### Pickup saving, window and Music Club

| Figma Node | Route or state | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:48721, 932:48723, 932:48757, 932:48759, 932:48761, 932:48763 | /member/borrowings/:requestId/pickup?case=pickup-retry | Show saving, retry and return-to-review in a modal. Keep the selected quantity and attached photos. Cancel a queued write when leaving the route. | The baseline wrote immediately without showing saving. Verified no stored entry after failure or after browser Back before the write. Retried full, partial and Music Club pickup. Checked two photos, the missing item reservation and a single stored change after rapid confirm clicks. |
| 932:48623, 932:48639, 932:48765, 932:48725 | /member/borrowings/:requestId/pickup?window=early or late | Show the pickup period, due date and window message. Keep early pickup disabled, allow a late report and acknowledge saving the report before returning to its request. | Opened and dismissed the early window popup, confirmed no upload or write and checked the 09:00–10:00 period. Submitted a late access report and saw a single report with the reservation intact. |

The before and late screens share the detailed schedule and status cards. The early screenshot in Figma displays a received count inside the equipment card; the implementation keeps the item marked as not received because the collection is blocked. The late branch uses the same issue picker without the partial pickup option. Checked the window state persisted when returning to the pickup overview and reentering the flow, including an early URL that requested issue mode. Verified both screens and the unavailable dialog at 320, 390, 429 and 768 px. Captures: /tmp/eqmate-window-{early-after,late-after,unavailable-dialog,reported-dialog}.png.
| 932:48657, 932:48672, 932:48687, 932:48704 | /member/borrowings/TX-MU-002 and its pickup and receipt routes | Use the original wireless microphone photo, EQ-AUD-122 and asset MU-MIC-001. Show the activity title and request summary on the pickup card. Read old demo pickup counts saved under the former equipment ID. | Confirmed the incorrect lens in the baseline. The microphone photo matched the Figma export byte for byte. Checked the empty form, saving, retry, receipt and reload of a legacy pickup entry. The active request and current return showed MU-MIC-001. |

Compared the 429 px captures with the Music pickup, active request, receipt and the saving, failed, window and reported overlays. The demo keeps a review step and shows the evidence the user attaches. The application uses the browser timestamp for the receipt in place of the example time in Figma. In the offline production check, the Music pickup saved one local entry after retry and opened its receipt. Club notifications and official confirmation still require the backend. Evidence is in /tmp/eqmate-pickup-save-check.mjs and /tmp/eqmate-member-pickup-*.png.

### Active loan after pickup

| Figma Node | State | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:47103, 932:48687 | /member/borrowings/:requestId after full pickup | Render the compact request summary, equipment cards, confirmation and actual pickup schedule. Share the equipment card and schedule with the earlier borrowing steps. | Checked both photography items, a Music Club microphone with MU-MIC-001 and the link to its return. A mock pickup at 02:12 UTC displayed 09:12 in Bangkok. Older mock records without timestamps displayed that time was unavailable. |
| 932:48073 and 3004:11305 | /member/borrowings/:requestId after partial pickup | Keep all approved rows in the active view. Explain when a missing item awaits review and when a declined item has released its reservation. | The missing row showed zero received, and the receipt contained only the item actually received. Confirmed the remainder cancellation flow retained the active loan and reservation while awaiting review. The voluntary row showed the release and no no-show penalty. |

Compared the four reference layouts at 429 px and checked full, voluntary and missing outcomes at 320, 390, 429 and 768 px. The interface keeps direct links for reporting damage, current return and early return. Production now loads the request detail on navigation and precaches the module. The entry bundle is 479.25 kB before gzip. After retrying the Music pickup offline, Chromium opened the active loan and followed its receipt link. Evidence is in /tmp/eqmate-active-pickup-check.mjs, /tmp/eqmate-pickup-outcomes-check.mjs and /tmp/eqmate-member-pickup-active-*-figma.png.

### Activity status after pickup

| Figma Node | State | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:45399 | /member/activities/ACT-261126-00?tab=approved | Render the pickup snapshot with the Canon photo, two cameras, one tripod and the due time, using the same return fixture as the request detail. | Compared the 429 px reference, checked widths of 320, 390, 429 and 768 px, and opened TX-PH-001 from its card. |
| 932:45552 | /member/activities/ACT-261127-02?tab=approved | Show the Music Club, one approved microphone and the Figma activity purpose. Derive the ready badge from the current request status. | Checked all four widths, opened the ready detail and returned to Home. An accepted demo pickup record changed the activity to the active loan state. |

Captures: /tmp/eqmate-activity-ACT-261126-00-after.png and /tmp/eqmate-activity-ACT-261127-02-after.png.

| Figma Node | State | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:47168 and 932:48106 | /member/activities/ACT-261126-01 after full or partial pickup | Derive the activity totals and club request badges from the saved pickup. Keep the independent Music Club request pending. Open the active loan from the Photography Club request and preserve the approved Home tab on return. | Full pickup showed one active and one pending request. Missing partial pickup showed one partial and one pending request, with one item awaiting review. After voluntary release, both the activity and Home showed an active loan with the release shown in the card. |
| 932:45788 | /member/activities/ACT-261126-01?tab=pending | Use the pending layout when there is no pickup and return to the caller's tab. | Confirmed the partial approval, the pending club and the return to the pending Home tab. |

Compared the 429 px captures with the Figma activity frames and checked all three pickup outcomes for overflow at 320, 390, 429 and 768 px. After the Music Club pickup retry offline, the activity showed one active request and its request card opened the active loan. Evidence is in /tmp/eqmate-activity-pickup-check.mjs and /tmp/eqmate-member-activity-pickup-*.png.

### Approved amendment date and review

| Figma Node | State | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:51968 and 932:52223 | /member/borrowings/:requestId/edit, approved | Show the activity and approved count, and offer the next available demo day in the date dialog. Use the same capacity check to offer the date and validate on review and save. Keep quantity reduction and equipment search accessible from the form. | Opened the dialog and checked that November 27 could accommodate two units. Close kept November 26. Selecting November 27 updated the pickup and return draft with zero saved changes. The reduction shortcut prompted before discarding the changed date. |
| 932:51949 and 932:51986 | /member/borrowings/:requestId/edit, review | Present the request and use the shared schedule for proposed dates, times and pickup location. For approved requests, compare the existing period and state that the existing reservation remains while the amendment is pending. | Verified the approved November 26 → 27 comparison and two reserved units after save. Pending review showed the edited 16:00 return time and the Music Club map. |

Compared the date dialog and the two review captures at 429 px, and checked the controls and schedule at 320, 390 and 768 px as well. The review schedule shows the proposed period for both statuses. The approved reference repeats the old date in its bottom schedule even though the comparison above it shows the new date. The offline browser check opened the date dialog and reached review with the existing reservation intact. Evidence is in /tmp/eqmate-approved-edit-check.mjs, /tmp/eqmate-edit-edge-check.mjs and /tmp/eqmate-member-{approved,pending}-edit-*.png.

### Pending request calendar and fields

| Figma Node | State | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:51514 and 932:52213 | /member/borrowings/TX-MU-001/edit | Share the November grid with equipment availability. Show the original schedule, editable quantity and purpose, and the activity title. Derive the quantity limit and save validation from the same per-day data. | The calendar showed November 25 full, November 26 with two units and November 27 with one. A two-unit draft survived switching to a one-unit day and a blocked review. The full day was rejected too. |
| 932:51949 | /member/borrowings/TX-MU-001/edit, review | Show the changed schedule, quantity and edited purpose. Store quantity and purpose on this request. Continue to read older date-only edit records. | Confirmed a new purpose, two microphones and a 16:00 return time through review, save and reload. TX-PH-003 and the shared activity retained their prior values. Approved edits continued to preserve the existing reservation. |

Compared the calendar and review at 429 px and checked for horizontal overflow at 320, 390 and 768 px. Chromium loaded all 31 Member routes offline, selected November 27 on the pending calendar and reached review. The demo uses a November 2026 calendar and Figma stock examples. The form also retains the existing ability to select a different return day. The attachment section shows the empty state modeled for this mock request. Evidence is in /tmp/eqmate-pending-calendar-check.mjs, /tmp/eqmate-pending-edit-storage-check.mjs and /tmp/eqmate-member-pending-edit-calendar*.png.

### History filters, search and cross-check of frame labels

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:52763, 932:52896, 932:53027, 932:53158, 932:53290 | /member/history | Use the same card for complete, partial, issue, late and TX search results. Match the card height to its optional note. | Checked 3 complete, 1 partial, 1 with an issue, 2 late, 4 total. A two-club activity filtered by issue opened TX-PH-003 and returned with the query and status intact. |
| 932:52756, 932:53938, 932:53966, 932:53994, 932:54022 | /member/history | Match the two selection dialogs. Opening cancellations drops the invisible query and restores the previous query and filter on return. | Tested suggestions, no matches, resetting a filter, clearing a search, no returns, cancellation navigation and Escape. Checked dialog width at 320, 390, 429 and 768 px. |
| 932:48916, 932:49096, 932:49206, 932:49332, 932:49579 | Excluded | Figma screenshots show Super Admin risk monitoring, club approvals, management, audit and system policy. | No changes to Super Admin. |
| 932:41089, 932:55775 | /member/equipment and /member/equipment/EQ-CAM-442/availability | Reused the exact eligibility and calendar assets and added the Figma info icon. The calendar reflects selected times, unlike the inconsistent sample caption in the frame. | Tested a single battery result, navigation to detail, full day 21 and day 26 with three available at 09:00–15:00. |
| 932:54237 | /member/reliability-score?case=watch | Existing watch case at 2.0 with a late return. | Compared the summary and opened the TX-PH-014 event. Text weight and score row spacing still differ slightly. |
| 932:43239, 932:49704 | /member/borrowings/TX-PH-003 and /member/activities/ACT-261126-01 | The first frame is a pending submission despite its availability label. The second uses a separate activity request layout. | Pending follow-up. The current no-tab activity layout matches the pending Home branch rather than the separate request list. |

Chromium ran the production history, catalog, calendar and watch checks. The offline sweep passed 31/31 routes across 320, 390, 429 and 768 px. Lint, TypeScript and production build passed. Temporary checks are /tmp/eq-history-test.mjs and /tmp/eq-catalog-verify.mjs. The shared header retains the two actual demo memberships.

### Club requests, damage review and reduced pickup

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:49704, 932:43239 | /member/activities/ACT-261126-01 and /member/borrowings/:requestId?submission=:activityId | Share RequestCard and BookingSchedule. A multi-club activity opened from a request shows choices, separate statuses and a grouped schedule. The pending Home tab keeps its activity summary. Display one time range for submitted items with identical times, preserve separate periods otherwise. | Opened both club choices and returned. Seeded a two-club submission, opened its two-item request, returned from activity selection to the same submission and then to the success screen. |
| 3004:10990, 3004:11019, 3004:11039, 3004:11105, 3004:11125 | /member/borrowings/TX-PH-003/issue, /status, /clarification and /member/borrow/success?case=damage-appeal | Use received quantities, allow choosing the affected item, keep original and follow-up images separate. | Selected the SD card, attached, removed and reattached a photo, submitted the report and a clarification with another photo. Follow-up showed both images and the selected equipment. |
| 3005:11171, 3005:11191 | /member/borrowings/TX-MU-002/issue and /status | Music Club has a one-item form and saved report with its real pickup time, return schedule and location. | Seeded one microphone, filed a report and checked the resulting schedule. |
| 3004:10956 | /member/reliability-score/events/no-show-first?case=no-show-first | First no-show warning with pickup date, checks, two released units, zero deduction and repeat warning. | Opened the score event and compared the warning, active permission and actions at 429 px. |
| 3005:11040, 3004:11205, 3004:11228 | /member/borrowings/TX-PH-003/reduce | Choose an item, decrement or restore its quantity, then review before saving. | Changed each item separately, restored the battery and reduced the memory card to zero. |
| 3007:11130, 3007:11147 | /member/borrowings/TX-PH-003/pickup and /member/borrowings/TX-PH-003 | Confirm reduced pickup once, show only received stock, retain evidence and connect early return to issue reporting. | Uploaded an image, confirmed one battery, reopened the request and followed early return through to the issue form. All three screens showed only the one remaining item. Figma header says two while its body says one. Use actual received count. The demo records current pickup time, which can be later than the fixed November demo due date. |
| 932:52217, 932:52213 | /member/borrowings/TX-MU-001/edit | Shared AvailabilityPicker with a time validation dialog. The existing 16:00 option and explicit close button remain. | At 320, 390, 429 and 768 px, 08:00 and 09:00 were rejected for a same-day 09:00 pickup, retaining 15:00. A 16:00 selection reached review. |
| 932:54434, 932:54437, 932:38778 | Component references | Two identical club menu instances and a detached availability icon. | Compared the menus to the dropdown reference. These are not standalone screens. |

Tests use isolated tabs with demo session data. The activity and damage tests seed the submission and pickup respectively. The reduction test drives the controls from reduction to early return. The pickup issue regression script was updated in /tmp to select the category by button instead of the former select element. It passed all four categories with and without a photo. Membership, pickup introduction, partial pickup, photo management and pickup-window checks also passed. Diagnostic files are /tmp/eq-{choices,damage,reduce,time}.mjs and /tmp/h-*.png.

Latest production build after shared picker and stepper changes passed npm run lint, npm run build (tsc -b and Vite), git diff --check and the six targeted checks for choices, damage, reduction, time, history and catalog. Both online and offline sweeps passed 31/31 routes at four widths without logged runtime errors. Route loading is not proof of every Figma variant. Follow-up audit still needs the reference multi-club form 932:44371 and rejected example 932:49722, as well as reconciliation of the full screen table with the current implementation.

### Final reference and empty-state checks

| Figma Node | Route | Implementation | Browser verification |
| --- | --- | --- | --- |
| 932:44371, 932:44789, 932:42944, 932:43098 | /member/cart → /member/borrow/form → /member/borrow/review → /member/borrow/success | Use BookingCalendarGrid for the shared schedule and group the selection by owner. The count follows the actual selected items. | Seeded two batteries, one memory card and one lens in the cart. Day 21 disabled review. Day 26 allowed submission. Verified two requests with 3 and 1 units, then opened the first request and activity. |
| 932:49722 | /member/borrowings/TX-PH-002?case=rejected-request | Two rejected items share the request summary, rejection reason and original schedule. Keep this reference separate from the pending request with the same ID. | Checked two cards, zero approved, navigation to the catalog, the independent pending variant, and TX-PH-004 reapplication at four widths. |
| 932:39973, 932:55919 | /member/equipment | Search suggestions and compact no-match controls. | Chose the drone suggestion, verified the empty state and cleared it to return to the list. |
| 932:52546, 932:52638, 932:52697 | /member/history | Empty history, unmatched search and unmatched filter. | Compared all three examples. Clearing the search and resetting the filter each restored the expected results. |
| 3004:11325, 3005:11154 | /member/borrowings/:requestId/return?state=early | Use the received items, pickup time, due date and location from the active loan. | Exercised photography and music cases, confirmed opening early return did not mutate the loan and followed the issue link. Also tested one remaining battery after reduction. |
