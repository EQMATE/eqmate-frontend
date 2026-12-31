# EQmate Frontend

เว็บยืม–คืนอุปกรณ์ของ EQmate ใช้ React, TypeScript, Vite และ Tailwind CSS ตอนนี้มีโครงหน้า Member ให้เปิดดูและเริ่มทำต่อได้

## รันโปรเจกต์

ใช้ Node.js 22 (ตั้งแต่ 22.12) หรือ Node.js 24 แล้วเปิดเทอร์มินัลในโฟลเดอร์โปรเจกต์

```sh
npm ci
npm run dev
```

## ไฟล์หลักอยู่ตรงไหน

| ตำแหน่ง | รับผิดชอบ |
| --- | --- |
| `src/main.tsx` | จุดเริ่มของ React และไฟล์ CSS กลาง |
| `src/App.tsx` | ตั้งค่า Browser Router และเป็นที่วาง provider ที่ใช้ทั้งแอป |
| `src/routes/AppRoutes.tsx` | กำหนดว่าแต่ละ URL เปิดหน้าไหนและใช้ layout อะไร |
| `src/layouts/MemberLayout.tsx` | เมนูและโครงที่ใช้ร่วมกันในหน้าสมาชิก |
| `src/pages/member/` | รวมไฟล์หน้าของ Member |
| `src/components/ui/` | ปุ่ม Badge หรือ Modal พื้นฐานที่ใช้ได้ทั่วเว็บ |
| `src/components/common/` | ชิ้นส่วนที่ใช้ข้ามฟีเจอร์ เช่น ข้อความเมื่อไม่มีข้อมูล |
| `src/features/<feature>/` | เก็บ types, hooks และโค้ดเรียก API ของฟีเจอร์นั้น ส่วนคอมโพเนนต์อยู่ใน `components/` ข้างในฟีเจอร์ |
| `src/services/` | โค้ดเรียก API ที่ใช้ร่วมกัน เช่น API client |
| `src/hooks/` | React hooks ที่ใช้ข้ามฟีเจอร์ |
| `src/types/` | TypeScript types ที่หลายฟีเจอร์ใช้ร่วมกัน |
| `src/utils/` | ฟังก์ชันกลาง เช่น จัดรูปแบบวันที่ |
| `src/styles/` | CSS ที่ใช้ทั้งเว็บ เช่น สีและระยะห่างที่ใช้ซ้ำ |
| `public/icons/` | ที่วางไอคอนสำหรับติดตั้ง PWA ตามชื่อไฟล์ใน `vite.config.ts` |
| `src/assets/` และ `public/` | ไฟล์ที่ import ในโค้ดอยู่ใน `src/assets/` ส่วนไฟล์ที่เปิดด้วย URL โดยตรงอยู่ใน `public/` |

## โฟลเดอร์ฟีเจอร์

| โฟลเดอร์ใน `src/features/` | งานที่อยู่ในนั้น |
| --- | --- |
| `auth/` | ล็อกอิน ออกจากระบบ และข้อมูลผู้ใช้ที่เข้าสู่ระบบ |
| `equipment/` | รายการอุปกรณ์ ค้นหา ตัวกรอง และรายละเอียดอุปกรณ์ |
| `borrowing/` | ตะกร้า ส่งคำขอ และติดตามการยืม |
| `returns/` | บันทึกการคืนและใบรับคืน |
| `inventory/` | จัดการสต็อก ล็อต และอุปกรณ์รายชิ้น |
| `clubs/` | ค้นหาชมรม สมัครสมาชิก และจัดการชมรม |
| `reliability-score/` | คะแนนความน่าเชื่อถือและเหตุผลของคะแนน |
| `notifications/` | รายการแจ้งเตือนและสถานะอ่านแล้ว |

## หน้าของ Member

ไฟล์ในตารางนี้อยู่ใน `src/pages/member/` ถ้าจะลองเปิดหน้าที่มี `:requestId` ให้ใส่เลขคำขอตัวอย่างลงใน URL เช่น `/member/borrowings/TX-PH-003`

| URL | ไฟล์ | งานของหน้า |
| --- | --- | --- |
| `/member` | `HomePage.tsx` | ภาพรวมการยืมปัจจุบันและรายการกิจกรรม |
| `/member/equipment` | `SearchPage.tsx` | รายการอุปกรณ์ การค้นหา และตัวกรอง |
| `/member/equipment/:equipmentId` | `EquipmentDetailPage.tsx` | ข้อมูลอุปกรณ์ สิทธิ์การยืม และช่วงเวลาที่ว่าง |
| `/member/cart` | `CartPage.tsx` | เลือกอุปกรณ์และปรับจำนวนก่อนส่งคำขอ |
| `/member/borrow/review` | `BorrowReviewPage.tsx` | ตรวจข้อมูลกิจกรรมและรายการอุปกรณ์ก่อนส่ง |
| `/member/borrow/success` | `BorrowSuccessPage.tsx` | แสดงผลหลังส่งคำขอสำเร็จ |
| `/member/borrowings` | `MyBorrowingsPage.tsx` | รายการที่กำลังยืมและสถานะคำขอ |
| `/member/activities/:activityId` | `ActivityDetailPage.tsx` | แสดงคำขอยืมทั้งหมดในกิจกรรมเดียวกัน |
| `/member/borrowings/:requestId` | `BorrowDetailPage.tsx` | ติดตามสถานะของคำขอแต่ละรายการ |
| `/member/history` | `BorrowHistoryPage.tsx` | ค้นหาและกรองรายการย้อนหลัง |
| `/member/returns/:receiptId` | `ReturnReceiptPage.tsx` | รายละเอียดการคืนตามหมายเลขใบรับคืน |
| `/member/reliability-score` | `ReliabilityScorePage.tsx` | แสดงคะแนน เหตุผล และประวัติการเปลี่ยนแปลง |
| `/member/clubs` | `ClubsPage.tsx` | รายการชมรมและทางเข้ารายละเอียด |
| `/member/clubs/:clubId` | `ClubDetailPage.tsx` | ข้อมูลชมรมและการสมัครสมาชิก |
| `/member/notifications` | `NotificationsPage.tsx` | จุดเริ่มต้นสำหรับงานแจ้งเตือนสมาชิก |
| `/member/profile` | `ProfilePage.tsx` | ข้อมูลส่วนตัวและทางเข้าคะแนนความน่าเชื่อถือ |

## หน้าของ Guest, Staff และ Admin

ถ้ารับงานบทบาทไหน ให้สร้างไฟล์ตามชื่อและโฟลเดอร์ในตารางไว้ก่อน แท็บหรือสถานะต่าง ๆ ของหน้าเดียวกันอยู่ในไฟล์เดียวกันได้

| บทบาท | โฟลเดอร์ | ไฟล์ที่เจ้าของงานสร้าง | งานของหน้า |
| --- | --- | --- | --- |
| Guest | `src/pages/guest/` | `EquipmentCatalogPage.tsx`, `EquipmentDetailPage.tsx` | ดูรายการและรายละเอียดอุปกรณ์ พร้อมเงื่อนไขก่อนเข้าเป็นสมาชิกชมรม |
| Guest | `src/pages/guest/` | `ClubsPage.tsx`, `ClubDetailPage.tsx`, `MembershipRequestPage.tsx` | ค้นหาชมรม ดูรายละเอียด สมัคร และติดตามสถานะคำขอ |
| Staff | `src/pages/staff/` | `LoginPage.tsx`, `DashboardPage.tsx` | เข้าสู่ระบบและดูคิวงานประจำวัน |
| Staff | `src/pages/staff/` | `BorrowRequestsPage.tsx`, `BorrowRequestDetailPage.tsx` | ค้นหา ตรวจสอบ อนุมัติ หรือปฏิเสธคำขอยืม |
| Staff | `src/pages/staff/` | `PickupQueuePage.tsx`, `HandoverPage.tsx`, `HandoverReceiptPage.tsx` | จัดคิวรับอุปกรณ์ ยืนยันการส่งมอบ และแสดงใบส่งมอบ |
| Staff | `src/pages/staff/` | `ReturnsPage.tsx`, `ReturnDetailPage.tsx` | จัดคิวและบันทึกการรับคืนทั้งแบบล็อตและรายชิ้น |
| Staff | `src/pages/staff/` | `InventoryPage.tsx`, `InventoryDetailPage.tsx`, `CreateEquipmentPage.tsx` | ค้นหาอุปกรณ์ ดูและแก้ไขข้อมูล เพิ่มอุปกรณ์ และรับสต็อก |
| Staff | `src/pages/staff/` | `BorrowerProfilePage.tsx`, `CalendarPage.tsx`, `InventoryStatsPage.tsx`, `StockMovementPage.tsx` | ดูประวัติและคะแนนผู้ยืม ปฏิทิน สถิติคลัง และประวัติการเคลื่อนไหวของสต็อก |
| Group Admin | `src/pages/group-admin/` | `LoginPage.tsx`, `ClubSettingsPage.tsx`, `BorrowPolicyPage.tsx` | เข้าสู่ระบบ ตั้งค่าชมรม และกำหนดนโยบายการยืม |
| Group Admin | `src/pages/group-admin/` | `StaffManagementPage.tsx`, `MemberManagementPage.tsx` | จัดการเจ้าหน้าที่และสมาชิกของชมรม |
| Group Admin | `src/pages/group-admin/` | `LeadershipHandoverPage.tsx`, `ClubAnalyticsPage.tsx` | โอนสิทธิ์ผู้ดูแลและดูสถิติของชมรม |

ถ้า Guest กับ Member ใช้รายการอุปกรณ์ชุดเดียวกัน ให้เอาส่วนที่ใช้ร่วมกันไปไว้ใน `src/features/equipment/` แล้วเรียกใช้จากไฟล์หน้าของแต่ละบทบาท

## หน้าของ Super Admin

ไฟล์อยู่ใน `src/pages/super-admin/` ใช้ `src/layouts/SuperAdminLayout.tsx` เป็นหน้าเดสก์ท็อป (ตั้งแต่ 1280px และไม่ล้นที่ 1024px) เข้าได้เฉพาะบัญชี Super Admin จาก `/member/login`

| URL | ไฟล์ | งานของหน้า |
| --- | --- | --- |
| `/super-admin` | `OverviewPage.tsx` | เรื่องที่รอพิจารณา ยอดอุปกรณ์ทั้งระบบ และรายการเกินกำหนด |
| `/super-admin/club-requests` | `ClubRequestsPage.tsx` | อนุมัติหรือไม่อนุมัติคำขอเปิดชมรม รวมคำขอที่ส่งจากหน้า Member |
| `/super-admin/transfers` | `OwnershipTransfersPage.tsx` | พิจารณาคำขอโอนประธานชมรม |
| `/super-admin/cases` | `CasesPage.tsx` | ตัดสินเคสร้ายแรง ระงับและปลดระงับสิทธิ์ |
| `/super-admin/clubs` | `ClubsPage.tsx` | ดู ระงับ และเปิดใช้ชมรม |
| `/super-admin/equipment` | `EquipmentPage.tsx` | ดูอุปกรณ์ของทุกชมรม |
| `/super-admin/loans` | `LoansPage.tsx` | ดูรายการยืม–คืน และแก้สถานะที่บันทึกผิด |
| `/super-admin/users` | `UsersPage.tsx` | ดูผู้ใช้ ให้หรือถอนสิทธิ์ Super Admin |
| `/super-admin/archive` | `ArchivePage.tsx` | ดูและกู้คืนอุปกรณ์ที่จัดเก็บ |
| `/super-admin/rules` | `RulesPage.tsx` | แก้กติกากลางและเลือกวันเริ่มใช้ |
| `/super-admin/audit` | `AuditPage.tsx` | ค้นหาว่าใครทำอะไร กับอะไร เมื่อไร |
| `/super-admin/manual` | `ManualPage.tsx` | คู่มือสั้น ๆ ของแต่ละบทบาท |

หน้าเรียกข้อมูลผ่าน hook ใน `src/features/super-admin/api.ts` เท่านั้น ตอนนี้ยังเป็นข้อมูลจำลองที่เก็บใน `sessionStorage` แยกจากข้อมูลของ Staff และ Member ค่าที่ทีมยังไม่ยืนยันอยู่ใน `src/features/super-admin/rules.ts`

โฟลเดอร์ที่ยังไม่มีโค้ดมีไฟล์ `.gitkeep` ไว้ให้ติดไปกับ Git พอ clone แล้วก็เปิดโฟลเดอร์ของตัวเองและเพิ่มไฟล์งานได้เลย

## เริ่มทำหน้าที่รับมา

1. เปิดไฟล์จากตาราง ถ้ามี `PagePlaceholder` อยู่ ให้แทนด้วยหน้าจอที่ทำ ถ้าเพิ่ม URL ใหม่ ให้ใส่ route ใน `AppRoutes.tsx` ด้วย
2. ถ้าเริ่มมีโค้ดหลายไฟล์ในฟีเจอร์เดียวกัน ให้เก็บไว้ด้วยกัน เช่น `features/equipment/`, `features/borrowing/` หรือ `features/clubs/` คอมโพเนนต์ที่ใช้ข้ามฟีเจอร์เก็บไว้ใน `components/common/`
3. ตอนเริ่มงานบทบาทใหม่ ให้สร้างหน้าใน `pages/<role>/` พอระบบล็อกอินพร้อมแล้วค่อยเพิ่ม layout และ route guard

ตอนนี้เปิด URL ของ Member ตรง ๆ จาก dev server ได้ทุกหน้า แต่ยังเป็นหน้าตั้งต้นอยู่ รวมถึงหน้าส่งคำขอสำเร็จ ส่วน API ล็อกอิน และการตรวจสิทธิ์ยังไม่ได้เชื่อม

[แบบ EQmate ใน Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate)

## ทดสอบข้ามบทบาทด้วยข้อมูลจำลอง

เข้า `/member/login` เลือกบัญชีทดสอบ และเลือกชมรมเมื่อเป็น Staff หรือ Group Admin ใช้แท็บเดิมตลอดการทดสอบ ข้อมูลใน `sessionStorage` จะแยกกันตามแท็บ การออกจากระบบล้างบทบาทและชมรม แต่เก็บคำขอไว้ให้บัญชีถัดไปตรวจสอบ ระบบนี้ใช้สาธิตเท่านั้น การตรวจสิทธิ์จริงต้องทำที่เซิร์ฟเวอร์ด้วย

| เส้นทาง | หน้าที่ | เพิ่มหน้าที่ |
| --- | --- | --- |
| `/member` | สมาชิกและ Guest ใช้บัญชี CMU เดียวกัน สิทธิ์ขึ้นกับชมรมเจ้าของอุปกรณ์ | `src/pages/member` |
| `/staff` | เลือกชมรม ดูคิว อนุมัติ ส่งมอบ รับคืน | `src/pages/staff` |
| `/group-admin` | อนุมัติหรือปฏิเสธสมาชิกชมรมที่เลือก | `src/pages/group-admin` |
| `/super-admin` | พิจารณาคำขอและดูแลทุกชมรม (ดูตารางหน้าของ Super Admin) | `src/pages/super-admin` |

เพิ่ม route ใต้ `RequireRole` ใน `src/routes/AppRoutes.tsx` ใช้ layout ตามบทบาท เช่น `MemberLayout` หรือ `SuperAdminLayout` ลิงก์ที่ต้องลงชื่อเข้าใช้จะกลับไปหน้าที่ขอถ้าบทบาทตรงกัน บัญชีผิดบทบาทจะกลับไปหน้าหลักของตัวเอง

### กรณีทดสอบร่วมกัน

- ใช้ Member เลือก EQ-CAM-442 วันที่ 28 พ.ย. 2569 จำนวน 2 ชิ้น กรอกกิจกรรมและเหตุผล แล้วยืนยัน ตรวจเลขคำขอที่หน้าเสร็จสิ้น จากโปรไฟล์เลือกสลับบทบาทเป็น Staff ชมรมถ่ายภาพ ค้นหาเลขเดิม ใส่สถานที่นัดรับและอนุมัติ อัปโหลดภาพส่งมอบ รับคืนครั้งละ 1 ชิ้น สลับกลับ Member เพื่อตรวจยอดค้างและใบรับคืนทั้งสองใบ
- เลือกชมรมดนตรีแล้วสมัครสมาชิก สลับเป็น Group Admin ชมรมดนตรี ตรวจเลขคำขอ ปฏิเสธ แล้วกลับมาสมัครใหม่และอนุมัติ ตรวจสิทธิ์ที่หน้าโปรไฟล์
- จากรายชื่อชมรมขอเปิดชมรมใหม่ สลับไป Super Admin อนุมัติ แล้วเลือก Group Admin ของชมรมใหม่ได้
- ก่อนสมัครชมรมดนตรี ลอง EQ-LEN-205 ที่ต้องใช้ผู้รับรอง และ EQ-AUD-122 ที่ไม่ต้องใช้ โควตา Guest ตัวอย่างคือ 2 ชิ้นต่อคนต่อชมรมต่อวัน คืนในวันเดียวกัน ชมรมนักประดิษฐ์จำกัดเฉพาะสมาชิก
- เปิด `/member/reliability-score?case=overdue` เพื่อตรวจกรณี 4.8 คะแนนแต่ค้างคืนเกิน 24 ชั่วโมง

ปฏิทินจำลองใช้เดือนพฤศจิกายน 2569 และใช้เวลา 24 พ.ย. เวลา 12.00 น. กรุงเทพฯ เป็นจุดอ้างอิงเส้นตาย การจองคิดตามช่วงเวลาในวันนั้น สถานะรออนุมัติไม่หักสต็อก เมื่ออนุมัติให้หักเฉพาะจำนวนที่อนุมัติ และคืนยอดตามจำนวนที่ตรวจรับแล้ว ดู `tracking.ts` สำหรับสถานะคำขอ `staff-decision.ts` สำหรับการตรวจและบันทึกผล และ `booking-policy.ts` สำหรับโควตาและสต็อกใน `src/features/borrowing` จำนวนรับจริง จำนวนคืน และผลตรวจเก็บแยกจากสถานะ รายการที่พบปัญหายังรอตรวจสอบแม้คืนครบ

### รันชุดทดสอบ

ติดตั้ง Google Chrome และใช้ Node.js ตามหัวข้อรันโปรเจกต์ รัน `npm test`, `npm run lint` และ `npm run build` จากนั้นเปิดเซิร์ฟเวอร์ในสองเทอร์มินัลด้วย `npm run dev -- --host 127.0.0.1 --port 5187` และ `npm run preview -- --host 127.0.0.1 --port 5197` ชุด lifecycle ใช้ Vite dev เพื่อนำเข้าโมดูลข้อมูลทดสอบโดยตรง ส่วนชุดอื่นใช้ production build

```sh
node docs/verification/member-request-lifecycle.mjs http://127.0.0.1:5187
node docs/verification/catalog-checkout.mjs http://127.0.0.1:5197
node docs/verification/shared-flows.mjs http://127.0.0.1:5197
node docs/verification/member-routes.mjs http://127.0.0.1:5197
node docs/verification/member-routes.mjs http://127.0.0.1:5197 --offline
```

### ทดสอบการรวมสาขา Staff

ในสาขาทดสอบนี้ Staff ของชมรมถ่ายภาพเปิดแดชบอร์ดและคลังจากคิวร่วมได้ที่ `/staff/dashboard` ข้อมูลคลังของ Staff อ้างอิงเดือนมีนาคม 2569 ส่วนคำขอของ Member อยู่ในคิวร่วมที่ `/staff` เดือนพฤศจิกายน 2569 การจองในคิวร่วมยังไม่ตัดล็อตหรือ Asset ID ของคลังอีกชุด โปรดใช้คิวร่วมสำหรับตรวจเลขคำขอข้ามบทบาท
