# ความคืบหน้าฝั่งสมาชิก EQmate

สมาชิกทดลองค้นหาอุปกรณ์ ดูวันที่ว่าง ส่งคำขอ ติดตามผล รับของ และดูหลักฐานการคืนได้แล้ว ข้อมูลที่ใช้สาธิตอยู่ในเครื่อง คำขอที่ส่งยังไปไม่ถึงเจ้าหน้าที่จริง

## เทียบกับแบบใน Figma

จาก 250 รายการ มี **189 รายการที่เป็นหน้าหรือสถานะของสมาชิก** ทั้ง 189 รายการมีหน้าที่รองรับในโค้ด รวมเป็น 24 ไฟล์หน้าและ 31 เส้นทาง เช่น การค้นหาที่พบของและไม่พบของใช้หน้าเดียวกัน อีก 61 รายการแบ่งเป็นหัวข้อ 30 รายการ งานของบทบาทอื่น 17 รายการ และชิ้นส่วน คำอธิบาย แบบเก่าหรือแบบซ้ำ 14 รายการ

เปิด [ตารางเทียบทีละเฟรม](member-frame-checks.md) เพื่อดูแบบ เส้นทาง ไฟล์ที่ทำหน้าจอ และผลตรวจของแต่ละกลุ่ม ส่วน [บันทึกการทำงาน](member-screen-inventory.md) เรียงตามช่วงที่ตรวจ จึงมีทั้งปัญหาที่พบระหว่างทำและผลหลังแก้ ให้ยึดตารางกับผลทดสอบรอบล่าสุดด้านล่างเป็นหลัก

## งานที่ทำตามลำดับ

1. ตรวจโครงเดิมและแยกเฟรมใน Figma ตามขั้นตอนการใช้งาน รวมเมนู กล่องยืนยัน และสถานะต่าง ๆ ไว้กับหน้าที่เปิดใช้งาน
2. ทำทางเข้าของสมาชิก หน้าหลัก ค้นหา ตัวกรอง รายละเอียดอุปกรณ์ สิทธิ์ยืมและวันว่าง รวมถึงกรณีไม่พบผลลัพธ์
3. เชื่อมตะกร้าหลายชมรม เลือกจำนวน วัน เวลา ตรวจรายการ ส่งคำขอ และกลับไปดูกิจกรรมที่เกี่ยวข้อง
4. ทำหน้าติดตามผล แก้ไข ลดจำนวน ยกเลิก ยื่นใหม่ รับของบางส่วน แนบรูป แจ้งปัญหา และดูรายการที่รับจริง
5. ทำหน้าคืนก่อนกำหนด เกินกำหนด ประวัติ ใบรับคืน คะแนนและข้อจำกัด รวมถึงชมรม การแจ้งเตือนและโปรไฟล์
6. ตรวจผ่านเบราว์เซอร์และเทียบภาพตัวอย่างกับ Figma แล้วทดสอบซ้ำบนไฟล์ที่ build สำหรับใช้งานจริง

## ส่วนที่ใช้ร่วมกัน

ใช้ MemberLayout เดิมดูแลเมนูและกรอบหน้า โครงตั้งต้นยังไม่มีปุ่มหรือกล่องโต้ตอบสำเร็จรูปใน components/ui ส่วนที่เพิ่มระหว่างพัฒนาฝั่งสมาชิกและนำกลับมาใช้มีดังนี้

| ส่วนประกอบ | ทำไมจึงแยกออกมา |
|---|---|
| MemberFlowHeading, SearchSuggestions | ใช้หัวหน้าจอและรายการคำแนะนำแบบเดียวกันในหลายหน้า |
| CatalogFilterSheet | รวมการเลือกตัวกรองและการนำค่าไปใช้ในหน้าค้นหา |
| BookingCalendarGrid, BookingSchedule | ใช้ปฏิทินร่วมกันทั้งตอนดูวันว่างและกรอกคำขอ แสดงวันรับและคืนจากข้อมูลชุดเดียวกัน |
| RequestCard, PickupEquipmentCard | ใช้โครงบัตรเดิม เปลี่ยนจำนวนและสถานะตามรายการที่ยืมและรับจริง |
| RequestCancelDialog, ReducedRequestReceipt | แยกขั้นยืนยันการยกเลิกและหลักฐานหลังลดจำนวนออกจากหน้ารายละเอียด |
| ActivePickupLoan, HistoricalPickup | แยกรายการที่ยังดำเนินการได้ออกจากประวัติการรับของที่เปิดอ่านย้อนหลัง |
| AvailabilityPicker | เลือกวันและเวลาในหน้าดูช่วงว่าง โดยใช้ปฏิทินเดิม |

สองไฟล์คอมโพเนนต์ที่เพิ่มในรอบล่าสุดคือ AvailabilityPicker และ HistoricalPickup ส่วนข้อมูลตัวอย่างและการเปลี่ยนสถานะอยู่ใน src/features เช่น borrowing/tracking.ts, booking.ts, pickup.ts และ request-changes.ts

## ผลตรวจรอบล่าสุด

- [ออนไลน์](verification/member-preview/eq-online.log) และ [ออฟไลน์หลังโหลดเก็บแคช](verification/member-preview/eq-offline.log) ผ่านอย่างละ 31/31 เส้นทางที่ความกว้าง 320, 390, 429 และ 768 พิกเซล ไม่พบหน้าล้นแนวนอนหรือข้อผิดพลาดในคอนโซลจากชุดตรวจนี้
- ทดสอบเพิ่ม 15 ชุด เช่น เลือกของหลายชมรม ส่งคำขอที่ถูกปฏิเสธอีกครั้ง รับของไม่ครบ แนบและลบรูป แจ้งปัญหา ตรวจเวลา และคืนก่อนกำหนด ดู [บันทึกและภาพตัวอย่าง](verification/member-preview/) หรือ [สคริปต์ตรวจเส้นทาง](verification/member-routes.mjs)
- npm run lint และ [npm run build](verification/member-preview/eq-production-build.log) ผ่าน รวมการตรวจ TypeScript ด้วย tsc -b และสร้าง service worker ที่เก็บไฟล์ไว้ 53 รายการ โปรเจกต์ไม่มีสคริปต์ npm test
- git diff --check ผ่านสำหรับงานรอบนี้ เมื่อเทียบโครงตั้งต้น 107083e พบช่องว่างท้ายบรรทัดในไฟล์ใบอนุญาตฟอนต์ 2 ไฟล์ที่มีอยู่ก่อนรอบนี้ จึงคงต้นฉบับไว้ โฟลเดอร์หน้าของอีก 4 บทบาทไม่มีการเปลี่ยนแปลง ไม่ได้ทดสอบการทำงานทุกหน้าของบทบาทอื่น
- ตรวจภาพตัวแทนและขั้นตอนร่วมของแต่ละกลุ่ม ยังไม่ได้เทียบภาพแยกครบ 189 รายการแบบพิกเซลต่อพิกเซล หรือทดสอบติดตั้งบนโทรศัพท์จริง

## จุดที่ต่างจากแบบและงานต่อ

- จำนวนชมรมและยอดรวมคำนวณจากข้อมูลที่เลือกจริง ตัวอย่างมี 2 ชมรม แม้ป้ายในแบบแสดง 3 หลังลดจำนวนและรับของแล้ว หน้าคืนจะนับเฉพาะของที่รับ
- แบบคะแนนเก่า 932:39337 และ 932:39478 แสดง 4.0 พร้อมดาวเต็ม 5 ดวง กรณีเกินกำหนดที่รอตรวจสอบใช้แบบ 932:54132 ตามลิงก์ในต้นแบบ
- ปฏิทินตัวอย่างใช้เดือนพฤศจิกายน 2026 ส่วนเวลารับของมาจากเครื่อง จึงอาจเห็นวันที่รับจริงอยู่หลังกำหนดคืนของตัวอย่าง
- ขั้นต่อไปต้องเชื่อมบัญชี CMU สิทธิ์และสมาชิกชมรม จำนวนคงเหลือ วันว่าง คำขอและผลอนุมัติ การเก็บรูป การรับคืน ใบรับคืน คะแนนและการแจ้งเตือนกับระบบจริง แล้วทดสอบข้ามบัญชีกับเจ้าหน้าที่ รวมถึงกรณีเครือข่ายหลุดระหว่างบันทึก การเปิดหน้าออฟไลน์ที่ทดสอบแล้วไม่ได้ยืนยันว่าซิงก์คำขอได้

## หลักจาก poteto-mode ที่ใช้ตัดสินใจ

- Sequence Work into Verifiable Units แบ่งตรวจตามลำดับตั้งแต่ค้นหาไปจนถึงคืนของ เพื่อย้อนดูได้ว่าข้อมูลหายไปขั้นไหน
- Subtract Before You Add ตัดปฏิทินที่ซ้ำในแบบฟอร์ม แล้วใช้ BookingCalendarGrid ร่วมกับหน้าดูวันว่าง
- Fix Root Causes ให้หน้าคืนอ่านจำนวนที่รับจริง ป้องกันการแสดงของที่ไม่ได้รับเมื่อมีการลดจำนวน
- Build the Lever และ Prove It Works ใช้สคริปต์ไล่เปิดเส้นทางใน Chrome ซ้ำทั้งออนไลน์และออฟไลน์ และแยกผลเปิดหน้าออกจากผลทดลองกดใช้งาน

## ไฟล์ที่เกี่ยวข้อง

รายการนี้เทียบกับโครงตั้งต้น 107083e จึงรวมงานเดิมบนสาขา feat/frontend/member ด้วย คอลัมน์สุดท้ายแยกงานที่ยังไม่ได้ commit เทียบกับ HEAD เอกสารใน docs อยู่ใน .gitignore และเก็บไว้เฉพาะเครื่อง

| ไฟล์ | เทียบโครงตั้งต้น | รอบนี้ |
|---|---|---|
| `index.html` | แก้ไข | เดิม |
| `public/icons/icon-192.png` | เพิ่ม | เดิม |
| `public/icons/icon-512.png` | เพิ่ม | เดิม |
| `src/assets/member/account/chevron.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-academic.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-arduino.jpg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-camera.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-cancel.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-computer.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-info.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-pending.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-plus.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/clubs-robot.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-allowed.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-blocked.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-book.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-empty.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-info.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-new-allowed.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-star-empty.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-star-part.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-star-rest.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-star.svg` | เพิ่ม | เดิม |
| `src/assets/member/account/score-watch.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/add.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/arrow.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/background.webp` | เพิ่ม | เดิม |
| `src/assets/member/cart/basket.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/block.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/caret.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/check.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/eligible.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/minus.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/plus.svg` | เพิ่ม | เดิม |
| `src/assets/member/cart/warning.svg` | เพิ่ม | เดิม |
| `src/assets/member/catalog/background.webp` | เพิ่ม | เดิม |
| `src/assets/member/catalog/permission-info.svg` | เพิ่ม | เพิ่ม |
| `src/assets/member/detail/background.webp` | เพิ่ม | เดิม |
| `src/assets/member/detail/booking-battery.png` | เพิ่ม | เดิม |
| `src/assets/member/detail/booking-external.svg` | เพิ่ม | เดิม |
| `src/assets/member/detail/booking-location.svg` | เพิ่ม | เดิม |
| `src/assets/member/detail/booking-picker-caret.svg` | เพิ่ม | เพิ่ม |
| `src/assets/member/detail/booking-picker-date.svg` | เพิ่ม | เพิ่ม |
| `src/assets/member/detail/gopro.png` | เพิ่ม | เดิม |
| `src/assets/member/detail/printer.png` | เพิ่ม | เดิม |
| `src/assets/member/detail/projector.png` | เพิ่ม | เดิม |
| `src/assets/member/detail/special-review.svg` | เพิ่ม | เดิม |
| `src/assets/member/filters/equipment-empty.svg` | เพิ่ม | เดิม |
| `src/assets/member/filters/filter-calendar.svg` | เพิ่ม | เดิม |
| `src/assets/member/filters/history-filter-empty.svg` | เพิ่ม | เดิม |
| `src/assets/member/filters/history-no-returns.svg` | เพิ่ม | เดิม |
| `src/assets/member/filters/history-search-empty.svg` | เพิ่ม | เดิม |
| `src/assets/member/fonts/OFL.txt` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Prompt-Bold.ttf` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Prompt-Medium.ttf` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Prompt-Regular.ttf` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Prompt-SemiBold.ttf` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Sarabun-Bold.ttf` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Sarabun-Medium.ttf` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Sarabun-OFL.txt` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Sarabun-Regular.ttf` | เพิ่ม | เดิม |
| `src/assets/member/fonts/Sarabun-SemiBold.ttf` | เพิ่ม | เดิม |
| `src/assets/member/history/Group.svg` | เพิ่ม | เดิม |
| `src/assets/member/history/Group1.svg` | เพิ่ม | เดิม |
| `src/assets/member/history/Group2.svg` | เพิ่ม | เดิม |
| `src/assets/member/history/Group3.svg` | เพิ่ม | เดิม |
| `src/assets/member/history/Group4.svg` | เพิ่ม | เดิม |
| `src/assets/member/history/ReturnArrow.svg` | เพิ่ม | เดิม |
| `src/assets/member/home/background.webp` | เพิ่ม | เดิม |
| `src/assets/member/login/background.webp` | เพิ่ม | เดิม |
| `src/assets/member/profile/background.webp` | เพิ่ม | เดิม |
| `src/assets/member/profile/new-member.jpg` | เพิ่ม | เดิม |
| `src/assets/member/review/accepted.svg` | เพิ่ม | เดิม |
| `src/assets/member/review/calendar.svg` | เพิ่ม | เดิม |
| `src/assets/member/review/document.svg` | เพิ่ม | เดิม |
| `src/assets/member/review/form-background.webp` | เพิ่ม | เดิม |
| `src/assets/member/review/review-background.webp` | เพิ่ม | เดิม |
| `src/assets/member/review/schedule.svg` | เพิ่ม | เดิม |
| `src/assets/member/review/success-arrow.svg` | เพิ่ม | เดิม |
| `src/assets/member/review/success-background.webp` | เพิ่ม | เดิม |
| `src/assets/member/review/success.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/microphone.jpg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/pickup-issue-camera.svg` | เพิ่ม | เพิ่ม |
| `src/assets/member/transactions/request-edit.svg` | เพิ่ม | เพิ่ม |
| `src/assets/member/transactions/request-pending-clock.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-battery.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-check.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-chevron.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-clock.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-document.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-info.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-memory.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-overdueBattery.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-overdueMemory.svg` | เพิ่ม | เดิม |
| `src/assets/member/transactions/return-receipt.svg` | เพิ่ม | เดิม |
| `src/components/common/MemberFlowHeading.tsx` | เพิ่ม | เดิม |
| `src/components/common/SearchSuggestions.tsx` | เพิ่ม | เดิม |
| `src/features/borrowing/activity-preview.ts` | เพิ่ม | เดิม |
| `src/features/borrowing/booking-policy.ts` | เพิ่ม | เดิม |
| `src/features/borrowing/booking.ts` | เพิ่ม | แก้ไข |
| `src/features/borrowing/components/ActivePickupLoan.tsx` | เพิ่ม | แก้ไข |
| `src/features/borrowing/components/AvailabilityPicker.tsx` | เพิ่ม | เพิ่ม |
| `src/features/borrowing/components/BookingCalendarGrid.tsx` | เพิ่ม | แก้ไข |
| `src/features/borrowing/components/BookingSchedule.tsx` | เพิ่ม | แก้ไข |
| `src/features/borrowing/components/HistoricalPickup.tsx` | เพิ่ม | เพิ่ม |
| `src/features/borrowing/components/PickupEquipmentCard.tsx` | เพิ่ม | แก้ไข |
| `src/features/borrowing/components/ReducedRequestReceipt.tsx` | เพิ่ม | เดิม |
| `src/features/borrowing/components/RequestCancelDialog.tsx` | เพิ่ม | เดิม |
| `src/features/borrowing/components/RequestCard.tsx` | เพิ่ม | แก้ไข |
| `src/features/borrowing/pickup.ts` | เพิ่ม | เดิม |
| `src/features/borrowing/request-changes.ts` | เพิ่ม | แก้ไข |
| `src/features/borrowing/submission.ts` | เพิ่ม | เดิม |
| `src/features/borrowing/tracking.ts` | เพิ่ม | แก้ไข |
| `src/features/clubs/club-directory.ts` | เพิ่ม | เดิม |
| `src/features/equipment/catalog-filters.ts` | เพิ่ม | เดิม |
| `src/features/equipment/catalog.ts` | เพิ่ม | เดิม |
| `src/features/equipment/components/CatalogFilterSheet.tsx` | เพิ่ม | เดิม |
| `src/features/reliability-score/review-outcomes.ts` | เพิ่ม | เดิม |
| `src/features/reliability-score/score-data.ts` | เพิ่ม | แก้ไข |
| `src/features/returns/return-history.ts` | เพิ่ม | เดิม |
| `src/layouts/MemberLayout.tsx` | แก้ไข | แก้ไข |
| `src/pages/member/ActivityDetailPage.tsx` | แก้ไข | แก้ไข |
| `src/pages/member/BorrowDetailPage.tsx` | แก้ไข | แก้ไข |
| `src/pages/member/BorrowHistoryPage.tsx` | แก้ไข | แก้ไข |
| `src/pages/member/BorrowReviewPage.tsx` | แก้ไข | เดิม |
| `src/pages/member/BorrowSuccessPage.tsx` | แก้ไข | แก้ไข |
| `src/pages/member/CartBorrowFormPage.tsx` | เพิ่ม | แก้ไข |
| `src/pages/member/CartPage.tsx` | แก้ไข | เดิม |
| `src/pages/member/ClubActivationPage.tsx` | เพิ่ม | เดิม |
| `src/pages/member/ClubDetailPage.tsx` | แก้ไข | เดิม |
| `src/pages/member/ClubsPage.tsx` | แก้ไข | เดิม |
| `src/pages/member/EquipmentAvailabilityPage.tsx` | เพิ่ม | แก้ไข |
| `src/pages/member/EquipmentDamagePage.tsx` | เพิ่ม | แก้ไข |
| `src/pages/member/EquipmentDetailPage.tsx` | แก้ไข | แก้ไข |
| `src/pages/member/EquipmentPickupPage.tsx` | เพิ่ม | แก้ไข |
| `src/pages/member/HomePage.tsx` | แก้ไข | เดิม |
| `src/pages/member/MemberLoginPage.tsx` | เพิ่ม | เดิม |
| `src/pages/member/MyBorrowingsPage.tsx` | แก้ไข | เดิม |
| `src/pages/member/NotificationsPage.tsx` | แก้ไข | เดิม |
| `src/pages/member/ProfilePage.tsx` | แก้ไข | เดิม |
| `src/pages/member/ReliabilityScorePage.tsx` | แก้ไข | แก้ไข |
| `src/pages/member/RequestEditPage.tsx` | เพิ่ม | แก้ไข |
| `src/pages/member/ReturnDetailPage.tsx` | เพิ่ม | แก้ไข |
| `src/pages/member/ReturnReceiptPage.tsx` | แก้ไข | เดิม |
| `src/pages/member/SearchPage.tsx` | แก้ไข | แก้ไข |
| `src/routes/AppRoutes.tsx` | แก้ไข | เดิม |
| `src/styles/member.css` | เพิ่ม | แก้ไข |
| `vite.config.ts` | แก้ไข | เดิม |
