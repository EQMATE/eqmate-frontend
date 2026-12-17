# EQmate · ผลตรวจงาน Jira ของ TT _ICY

17 ธันวาคม 2569 · ตรวจงานที่มอบหมายใน KAN ทุกสถานะเทียบกับรายการเริ่มต้น 54 งาน

**Done 39 งาน** · In Review 11 งาน · In Progress 4 งาน

พัฒนาต่อจากหน้า Member และต้นแบบที่มีอยู่เดิม ยังไม่มีหลักฐานแยกว่างานใดผ่านครบตั้งแต่ก่อนเริ่มตรวจ จึงไม่นับงานเดิมซ้ำ

## หลักฐานและข้อจำกัด

ตรวจ GitHub ที่ [EQMATE/eqmate-frontend](https://github.com/EQMATE/eqmate-frontend) ตาม origin ในเครื่อง เนื่องจาก MemeKP/EQMATE ตอบ 404 สาขา feat/frontend/member ตรงกับ remote ที่ 3766795 ส่วน main อยู่ที่ d28a6d1 และการค้นหา PR จาก Member ไม่พบรายการ

Build รวม TypeScript, lint และ tests 7 ข้อผ่านบน Member ส่วน build ของ main พบ TS6133 จำนวน 30 จุด การรวมงาน Staff อยู่ใน Member แล้ว คิวร่วมใช้ /staff ส่วน /staff/dashboard ยังใช้ข้อมูลจำลองอีกชุด

Chrome ทดสอบ 31 เส้นทาง Member ที่ 320, 390, 429, 768 และ 1280 px ทั้งออนไลน์และออฟไลน์ เปิด PWA จากไอคอนบน macOS ไปถึง Catalog และตรวจ 8 หน้า Staff ที่ 4 ขนาดจอ ทดสอบยืมคืนและสมัครชมรมในแท็บเดียวผ่าน sessionStorage ใช้ข้อมูลจำลองตาม Sprint 2

Figma ตรวจ 45 เฟรมใหม่และปลายทาง 129 จุดในขอบเขตที่อ่าน รวมเฟรมเดิม ทดสอบเส้นทางหลักใน Present ผ่าน Chrome การค้นหาในต้นแบบใช้ตัวเลือกคำค้น ตัวอย่างโควตา Guest คือ 2 ชิ้นต่อคนต่อวันและคืนในวันเดียวกัน

## งานที่ยังเปิดและสิ่งที่ต้องทำต่อ

- [KAN-122](https://panitadon.atlassian.net/browse/KAN-122) **In Progress** แสดงคะแนนและเหตุผลที่ได้รับ — ตรวจลิงก์จากโปรไฟล์ไปคะแนน 1043:59261 แล้วพบปลายทางเหตุผล 1043:59502 และกติกา 1043:59540 มีตัวอย่างค้างคืน 1043:59294 และคะแนนต่ำกว่า 2.0 ที่ 1043:59429 ต้องยืนยันกติกาที่ทีมรับรองก่อนปิดงาน โดยเฉพาะกรณีค้างคืนที่ตัวอย่างใน Figma แสดง 5.0 และตัวอย่างในแอปใช้ 4.8

- [KAN-134](https://panitadon.atlassian.net/browse/KAN-134) **In Progress** เชื่อมผลอนุมัติสมาชิกกับ Group Admin — ตรวจฝั่ง Group Admin 708:3682 และ 708:4040 พบตัวอย่างชมรมถ่ายภาพและผู้สมัครคนละรายกับ Pending 1043:55996 ของชมรมนักประดิษฐ์ ยังไม่พบเลขคำขอร่วม ต้องตกลงเลขอ้างอิง ผู้สมัคร และชมรมกับเจ้าของต้นแบบ Group Admin เพื่อเชื่อมผลเดียวกัน

- [KAN-193](https://panitadon.atlassian.net/browse/KAN-193) **In Review** [Frontend][Shared] โครงสร้างโปรเจกต์และ Routing — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-195](https://panitadon.atlassian.net/browse/KAN-195) **In Review** [Frontend][Shared] Mock Authentication และข้อมูลร่วม — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-196](https://panitadon.atlassian.net/browse/KAN-196) **In Review** [Frontend][Member/Guest] ค้นหาและเลือกอุปกรณ์ — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-197](https://panitadon.atlassian.net/browse/KAN-197) **In Progress** [Frontend][Shared] Responsive, PWA และทดสอบรวม — PWA เปิดจากไอคอนบน Chrome macOS ได้ ทั้งสองเส้นทางข้ามบทบาทผ่านในชุดจำลองเดียวกันที่ /staff ส่วน /staff/dashboard ใช้ข้อมูลแยก รอผลทดสอบร่วมของทีม การตรวจ responsive รายบทบาท และ build หลัง merge เข้า main

- [KAN-198](https://panitadon.atlassian.net/browse/KAN-198) **In Review** [Frontend][Member/Guest] ตะกร้าและส่งคำขอยืม — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-199](https://panitadon.atlassian.net/browse/KAN-199) **In Review** [Frontend][Member/Guest] ติดตามคำขอและรับอุปกรณ์ — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-200](https://panitadon.atlassian.net/browse/KAN-200) **In Review** [Frontend][Member/Guest] ระหว่างยืม การคืน และประวัติ — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-201](https://panitadon.atlassian.net/browse/KAN-201) **In Review** [Frontend][Member/Guest] แก้ไขและยกเลิกคำขอ — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-203](https://panitadon.atlassian.net/browse/KAN-203) **In Review** [Frontend][Member/Guest] โปรไฟล์และสมาชิกชมรม — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-205](https://panitadon.atlassian.net/browse/KAN-205) **In Review** [Frontend][Member/Guest] Guest และการยืมข้ามชมรม — ทีมตรวจโค้ดและ merge เข้า branch กลางตามเกณฑ์ของงานแม่

- [KAN-223](https://panitadon.atlassian.net/browse/KAN-223) **In Review** ตกลงข้อมูลและสถานะกลาง — Member และคิว /staff ใช้ tracking.ts แยกสถานะจากยอดรับ คืน และค้างแล้ว ส่วน /staff/dashboard ยังใช้ชุดมีนาคมแยกจากคิวพฤศจิกายน ต้องเทียบชื่อสถานะและข้อมูลส่งมอบกับทีมก่อนยืนยันครบทุกฝั่ง

- [KAN-227](https://panitadon.atlassian.net/browse/KAN-227) **In Review** ตรวจ Responsive ทุกบทบาท — ตรวจ Member 31 เส้นทาง 5 ขนาดจอทั้งออนไลน์และออฟไลน์ รวมถึงหน้าหลัก 4 บทบาท และหน้า Staff 8 หน้า 4 ขนาดจอแล้ว ขอให้แต่ละคนตรวจเมนู รายการ ฟอร์ม และปุ่มหลักบนขนาดจอที่ทีมตกลง แล้วลงผลที่นี่

- [KAN-228](https://panitadon.atlassian.net/browse/KAN-228) **In Progress** แก้บั๊กที่ขวางเดโมและตรวจ build — main ยังอยู่ที่ d28a6d1 ผล build บนสาขานี้มี TS6133 จำนวน 30 จุด ต้องผ่าน review และ merge แล้วตรวจ build บน main พร้อมทดสอบเส้นทางเดิมซ้ำ

## ผลตรวจรายงานย่อยและงานแม่

### [KAN-122](https://panitadon.atlassian.net/browse/KAN-122) · In Progress · แสดงคะแนนและเหตุผลที่ได้รับ

ตรวจลิงก์จากโปรไฟล์ไปคะแนน 1043:59261 แล้วพบปลายทางเหตุผล 1043:59502 และกติกา 1043:59540 มีตัวอย่างค้างคืน 1043:59294 และคะแนนต่ำกว่า 2.0 ที่ 1043:59429 ต้องยืนยันกติกาที่ทีมรับรองก่อนปิดงาน โดยเฉพาะกรณีค้างคืนที่ตัวอย่างใน Figma แสดง 5.0 และตัวอย่างในแอปใช้ 4.8

[เปิด Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-59261) งานต้นแบบไม่มี Git commit

### [KAN-123](https://panitadon.atlassian.net/browse/KAN-123) · Done · เชื่อมเมนูข้อมูลส่วนตัวและตั้งค่า

เมนูข้อมูลส่วนตัว สถานะสมาชิก และตั้งค่ามีปลายทางและปุ่มกลับโปรไฟล์ ตรวจสวิตช์แจ้งเตือนทั้งเปิดและปิดแล้ว

ตรวจใน Present ผ่าน Chrome จากไฟล์ออนไลน์แล้ว กดเปิดข้อมูลส่วนตัวและตั้งค่าจากโปรไฟล์ แล้วกดกลับถึง 1043:43984 ทั้งสองกรณี

[เปิดต้นแบบ](https://www.figma.com/proto/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-43984&page-id=0%3A1) งานออกแบบอยู่ใน Figma ไม่มี Git commit

### [KAN-124](https://panitadon.atlassian.net/browse/KAN-124) · Done · แสดงชมรมและบทบาทของตัวเอง

หน้าแสดงสิทธิ์แยกสมาชิกชมรมถ่ายภาพและคอมพิวเตอร์จาก Guest ของดนตรีและนักประดิษฐ์ พร้อมลิงก์เข้าแต่ละชมรม

ตรวจใน Present ผ่าน Chrome จากไฟล์ออนไลน์แล้ว เข้าเมนูสถานะสมาชิก เห็นสมาชิกสองชมรมและ Guest สองชมรม

[เปิดต้นแบบ](https://www.figma.com/proto/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1132-21091&page-id=0%3A1) งานออกแบบอยู่ใน Figma ไม่มี Git commit

### [KAN-125](https://panitadon.atlassian.net/browse/KAN-125) · Done · ทำหน้ารายชื่อชมรม

เพิ่มต้นแบบเลือกคำค้นตัวอย่าง 4 แบบ รวมกรณีไม่พบผล ล้างคำค้น เปิดชมรมของฉัน และเส้นทางดูอุปกรณ์จากการ์ด ใช้คำค้นที่เตรียมไว้ในต้นแบบ

ตรวจใน Present ผ่าน Chrome จากไฟล์ออนไลน์แล้ว เปิดชมรมของฉัน กลับโปรไฟล์ ค้นด้วยตัวเลือกถ่ายภาพและเปิดอุปกรณ์ถึง 1132:21491

[เปิดต้นแบบ](https://www.figma.com/proto/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-56082&page-id=0%3A1) งานออกแบบอยู่ใน Figma ไม่มี Git commit

### [KAN-126](https://panitadon.atlassian.net/browse/KAN-126) · Done · ทำคำขอเข้าร่วมชมรม

แก้ชื่อชมรมในข้อความให้ตรงกับบัตร ทดสอบใน Present จากปุ่มสมัคร 1043:55845 ไปยัง Pending 1043:55996 พบข้อความรอ Group Admin ของชมรมนักประดิษฐ์

[เปิดเฟรมใน Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-55996)
ตรวจข้อความและปลายทางจาก Figma Desktop งานออกแบบอยู่ในไฟล์ Figma ไม่มี Git commit

### [KAN-127](https://panitadon.atlassian.net/browse/KAN-127) · Done · ยกเลิกคำขอสมาชิก

ตรวจปุ่มยกเลิกจาก Pending ถึงหน้ายืนยัน ตรวจซ้ำผ่าน Figma MCP บนเซิร์ฟเวอร์ว่าปุ่มยืนยันไป 1132:22353 ซึ่งเป็นผลยกเลิกแล้ว และปุ่มเก็บคำขอไว้กลับไป Pending 1043:55996

[เปิดเฟรมใน Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1132-22305)
ตรวจข้อความและปลายทางจาก Figma Desktop งานออกแบบอยู่ในไฟล์ Figma ไม่มี Git commit

### [KAN-128](https://panitadon.atlassian.net/browse/KAN-128) · Done · แสดงผลอนุมัติสมาชิก

แสดงสิทธิ์ใหม่เป็นสมาชิกชมรมนักประดิษฐ์ เปิดรายชื่อสมาชิก 3 ชมรมและรายการอุปกรณ์เฉพาะสมาชิกได้ เป็นกรณีตัวอย่างผลอนุมัติ การเชื่อมผู้อนุมัติติดตามใน KAN-134

ตรวจใน Present ผ่าน Chrome จากไฟล์ออนไลน์แล้ว กดดูชมรมของฉันหลังอนุมัติ พบป้ายสมาชิกใหม่ แล้วกดเข้ารายการอุปกรณ์ 1132:22506

[เปิดต้นแบบ](https://www.figma.com/proto/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1132-22405&page-id=0%3A1) งานออกแบบอยู่ใน Figma ไม่มี Git commit

### [KAN-129](https://panitadon.atlassian.net/browse/KAN-129) · Done · แสดงผลปฏิเสธสมาชิก

แสดงผลปฏิเสธโดยไม่ระบุเหตุผล ปุ่มสมัครใหม่เชื่อมไปหน้าสมัครชมรมนักประดิษฐ์ 1043:55845 และต่อไป Pending

ตรวจใน Present ผ่าน Chrome จากไฟล์ออนไลน์แล้ว กดสมัครใหม่หลังปฏิเสธ ไปหน้าสมัครและส่งถึง Pending 1043:55996

[เปิดต้นแบบ](https://www.figma.com/proto/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1132-22548&page-id=0%3A1) งานออกแบบอยู่ใน Figma ไม่มี Git commit

### [KAN-130](https://panitadon.atlassian.net/browse/KAN-130) · Done · แสดงว่าเป็น Guest ของชมรมไหน

ระบุ Guest ของชมรมถ่ายภาพและบัญชี CMU ชัดเจน ตรวจข้อความและการจัดวางในไฟล์จริง

[เปิดเฟรมใน Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-55685)
ตรวจข้อความและปลายทางจาก Figma Desktop งานออกแบบอยู่ในไฟล์ Figma ไม่มี Git commit

### [KAN-131](https://panitadon.atlassian.net/browse/KAN-131) · Done · แสดงนโยบายก่อนยืม

ระบุว่า Guest ยืมได้เฉพาะรายการที่เปิดให้ยืม พร้อมกรณีเฉพาะสมาชิกชมรมนักประดิษฐ์ใน 1043:55845 ตรวจข้อความทั้งสองเฟรม

[เปิดเฟรมใน Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-55685)
ตรวจข้อความและปลายทางจาก Figma Desktop งานออกแบบอยู่ในไฟล์ Figma ไม่มี Git commit

### [KAN-132](https://panitadon.atlassian.net/browse/KAN-132) · Done · แสดงโควตาต่อคน

ตรวจข้อความโควตาตัวอย่าง 2 ชิ้นต่อคนต่อวัน และคืนภายในวันเดียวกัน ตรงกับกรณีทดสอบ Guest ในแอป

[เปิดเฟรมใน Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-55685)
ตรวจข้อความและปลายทางจาก Figma Desktop งานออกแบบอยู่ในไฟล์ Figma ไม่มี Git commit

### [KAN-133](https://panitadon.atlassian.net/browse/KAN-133) · Done · เชื่อม Guest ไปส่งคำขอยืม

ตรวจลิงก์จากนโยบายผ่านปุ่มไว้ภายหลัง ไป Catalog เลือกการ์ดหน่วยความจำหรือแบตเตอรี่ ตรวจทาน ส่งคำขอ และเห็นผลรอเจ้าหน้าที่ที่ 1132:22700 หรือ 1132:22854 โดยไม่ต้องสมัคร

ตรวจใน Present ผ่าน Chrome จากไฟล์ออนไลน์แล้ว เลือกการ์ดหน่วยความจำจาก Catalog ผ่านหน้าตรวจทาน กดส่งและถึงหน้าส่งแล้ว 1132:22700

[เปิดต้นแบบ](https://www.figma.com/proto/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=1043-55571&page-id=0%3A1) งานออกแบบอยู่ใน Figma ไม่มี Git commit

### [KAN-134](https://panitadon.atlassian.net/browse/KAN-134) · In Progress · เชื่อมผลอนุมัติสมาชิกกับ Group Admin

ตรวจฝั่ง Group Admin 708:3682 และ 708:4040 พบตัวอย่างชมรมถ่ายภาพและผู้สมัครคนละรายกับ Pending 1043:55996 ของชมรมนักประดิษฐ์ ยังไม่พบเลขคำขอร่วม ต้องตกลงเลขอ้างอิง ผู้สมัคร และชมรมกับเจ้าของต้นแบบ Group Admin เพื่อเชื่อมผลเดียวกัน

[เปิด Figma](https://www.figma.com/design/UyNIgBb9QAP5rZKUCojP56/EQmate?node-id=708-4040) งานต้นแบบไม่มี Git commit

### [KAN-193](https://panitadon.atlassian.net/browse/KAN-193) · In Review · [Frontend][Shared] โครงสร้างโปรเจกต์และ Routing

จัดเส้นทาง 4 บทบาท ตรวจสิทธิ์ก่อนแสดงหน้า และบันทึกวิธีเพิ่มหน้าไว้ใน README

3ae0b00 · AppRoutes.tsx, RequireRole.tsx, RoleLayout.tsx, MemberLayout.tsx

เปิดลิงก์ตรง รีเฟรช กลับหลังล็อกอิน ปฏิเสธบัญชีผิดบทบาท ออกจากระบบ และแสดงหน้า 404 ผ่าน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-195](https://panitadon.atlassian.net/browse/KAN-195) · In Review · [Frontend][Shared] Mock Authentication และข้อมูลร่วม

ใช้บัญชีจำลองและบริบทชมรมร่วมกัน คิว Staff กับ Member ใช้เลขคำขอเดียวกัน แยกสถานะ จำนวนรับ คืน และค้าง

3ae0b00, 432e3f3 · session.ts, MemberLoginPage.tsx, tracking.ts, staff-decision.ts, LandingPage.tsx

ทดสอบสลับบทบาทและชมรมในแท็บเดียวกัน ตั้งแต่ส่งคำขอจนคืนครบผ่าน เก็บข้อมูลใน sessionStorage

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-196](https://panitadon.atlassian.net/browse/KAN-196) · In Review · [Frontend][Member/Guest] ค้นหาและเลือกอุปกรณ์

ปรับการค้นหา ตัวกรอง และยอดว่างใน Catalog รายละเอียดและปฏิทินตามสิทธิ์และช่วงเวลา

432e3f3 · SearchPage.tsx, EquipmentDetailPage.tsx, EquipmentAvailabilityPage.tsx, catalog-filters.ts, booking-policy.ts

ทดสอบค้นหาพร้อมตัวกรอง ล้างค่า ไม่พบผล เปิดแล้วกลับ ช่วงที่ไม่มีของ ไม่มีสิทธิ์ และยอดหลังอนุมัติผ่าน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-197](https://panitadon.atlassian.net/browse/KAN-197) · In Progress · [Frontend][Shared] Responsive, PWA และทดสอบรวม

รวม main เข้าสาขาทดสอบ แก้ import ที่ทำให้ TypeScript ไม่ผ่าน เพิ่มชุดทดสอบข้ามบทบาทและออฟไลน์

ac0f6a1, 2886c5e · src/pages/staff, src/layouts/StaffLayout.tsx, docs/verification/\*.mjs, README.md

Chrome บน macOS ติดตั้งจาก build เปิดผ่านไอคอนแบบ standalone และเข้า Catalog ได้ ตรวจ Member 31 เส้นทางออนไลน์และออฟไลน์ที่ 320, 390, 429, 768, 1280 px และตรวจหน้าหลัก 4 บทบาทที่ 320, 390, 768, 1280 px ผ่าน ทั้งการยืมจนคืนครบและเปิดชมรมจนได้สิทธิ์ Group Admin ผ่านในแท็บเดียวกัน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

PWA เปิดจากไอคอนบน Chrome macOS ได้ ทั้งสองเส้นทางข้ามบทบาทผ่านในชุดจำลองเดียวกันที่ /staff ส่วน /staff/dashboard ใช้ข้อมูลแยก รอผลทดสอบร่วมของทีม การตรวจ responsive รายบทบาท และ build หลัง merge เข้า main

### [KAN-198](https://panitadon.atlassian.net/browse/KAN-198) · In Review · [Frontend][Member/Guest] ตะกร้าและส่งคำขอยืม

เชื่อมตะกร้าแยกชมรมกับแบบฟอร์ม ตรวจทาน และส่งคำขอ ตรวจสต็อกอีกครั้งก่อนส่ง

432e3f3 · CartPage.tsx, CartBorrowFormPage.tsx, BorrowReviewPage.tsx, submission.ts, booking-policy.ts

ทดสอบเพิ่ม ลด ลบ ส่งสองชมรม ช่องบังคับ และแก้ไขเมื่อของไม่พอผ่าน Pending ไม่กันยอด อนุมัติแล้วจึงกันตามช่วงเวลา ใช้ปฏิทินจำลอง พ.ย. 2569 รอยืนยันความละเอียดเวลากับทีม

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-199](https://panitadon.atlassian.net/browse/KAN-199) · In Review · [Frontend][Member/Guest] ติดตามคำขอและรับอุปกรณ์

แยกจำนวนที่ขอกับอนุมัติ แสดงนัดรับและหลักฐาน รอ Staff ยืนยันก่อนเปลี่ยนเป็นกำลังยืม

432e3f3 · tracking.ts, BorrowDetailPage.tsx, EquipmentPickupPage.tsx, BookingSchedule.tsx, LandingPage.tsx

ทดสอบรออนุมัติ อนุมัติเต็มและบางส่วน ปฏิเสธ จุดรับ หลักฐาน และส่งมอบผ่าน ใช้ปุ่มผู้ยืมเพื่อบันทึกหลักฐาน รอทีมยืนยันรูปแบบสุดท้าย

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-200](https://panitadon.atlassian.net/browse/KAN-200) · In Review · [Frontend][Member/Guest] ระหว่างยืม การคืน และประวัติ

เชื่อมรายการปัจจุบัน กำหนดคืน ประวัติ และใบรับคืนกับผลตรวจของ Staff

432e3f3 · MyBorrowingsPage.tsx, return-history.ts, BorrowHistoryPage.tsx, ReturnDetailPage.tsx, ReturnReceiptPage.tsx

ทดสอบเกินกำหนด คืนบางส่วน ค้นหาและกรอง เปิดใบรับคืนสองครั้ง คืนครบ และคืนครบแต่มีปัญหายังรอตรวจผ่าน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-201](https://panitadon.atlassian.net/browse/KAN-201) · In Review · [Frontend][Member/Guest] แก้ไขและยกเลิกคำขอ

ตรวจเส้นตายก่อนนัดรับ 24 ชั่วโมง รองรับแก้ไข ลดจำนวน ย้อนกลับและยืนยันยกเลิก พร้อมอัปเดตคิว Staff

432e3f3 · RequestActions.tsx, RequestEditPage.tsx, BorrowDetailPage.tsx, tracking.ts

ทดสอบก่อนและหลังเส้นตาย ลิงก์ตรง ย้อนกลับ ยกเลิก แก้ไขเหตุผล และตรวจยอดที่ Staff เห็นผ่าน ใช้เวลาจำลอง 24 พ.ย. 2569 เที่ยงตรง

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-203](https://panitadon.atlassian.net/browse/KAN-203) · In Review · [Frontend][Member/Guest] โปรไฟล์และสมาชิกชมรม

แสดงบทบาทรายชมรมและเหตุผลจำกัดสิทธิ์ เชื่อมการสมัครกับผลจาก Group Admin

3ae0b00 · ProfilePage.tsx, ClubsPage.tsx, ClubDetailPage.tsx, club-directory.ts, score-data.ts, MembershipPage.tsx

ทดสอบยกเลิก ปฏิเสธ สมัครใหม่ อนุมัติ ตรวจเลขคำขอเดียวกัน และกรณี 4.8 คะแนนแต่ค้างคืนเกิน 24 ชั่วโมงผ่าน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-205](https://panitadon.atlassian.net/browse/KAN-205) · In Review · [Frontend][Member/Guest] Guest และการยืมข้ามชมรม

ตรวจสิทธิ์ตามชมรม โควตา และผู้รับรองทั้งก่อนส่งและตอนตรวจทาน จำกัดการแสดงอีเมลเฉพาะคำขอที่เกี่ยวข้อง

432e3f3 · guest-policy.ts, GuarantorField.tsx, booking-policy.ts, BorrowReviewPage.tsx, submission.ts, LandingPage.tsx

ทดสอบผ่านทั้งกรณีอนุญาต ขาดผู้รับรอง อีเมลผิด เกินโควตา และสมาชิกเท่านั้น ใช้ค่าเดโม 2 ชิ้นต่อคนต่อชมรมต่อวัน คืนภายในวันเดียวกัน รอทีมยืนยันนโยบาย

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

รอ Code Review และ merge เข้า branch กลางตามเกณฑ์งานนี้ ยังไม่พบ PR จากสาขา Member ใน GitHub

### [KAN-216](https://panitadon.atlassian.net/browse/KAN-216) · Done · จัดโครงสร้างหน้าแยกตามบทบาท

จัดเส้นทาง 4 บทบาท ตรวจสิทธิ์ก่อนแสดงหน้า และบันทึกวิธีเพิ่มหน้าไว้ใน README

3ae0b00 · AppRoutes.tsx, RequireRole.tsx, RoleLayout.tsx, MemberLayout.tsx

เปิดลิงก์ตรง รีเฟรช กลับหลังล็อกอิน ปฏิเสธบัญชีผิดบทบาท ออกจากระบบ และแสดงหน้า 404 ผ่าน

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ตรวจ README ส่วนการเพิ่ม Route และเปิดหน้าหลักทั้ง 4 บทบาทจาก AppRoutes ผ่าน shared-flows.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-217](https://panitadon.atlassian.net/browse/KAN-217) · Done · เชื่อมเมนูกับ Routes

จัดเส้นทาง 4 บทบาท ตรวจสิทธิ์ก่อนแสดงหน้า และบันทึกวิธีเพิ่มหน้าไว้ใน README

3ae0b00 · AppRoutes.tsx, RequireRole.tsx, RoleLayout.tsx, MemberLayout.tsx

เปิดลิงก์ตรง รีเฟรช กลับหลังล็อกอิน ปฏิเสธบัญชีผิดบทบาท ออกจากระบบ และแสดงหน้า 404 ผ่าน

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
เปิด URL ตรง รีเฟรช และตรวจหน้า 404  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-218](https://panitadon.atlassian.net/browse/KAN-218) · Done · เชื่อม Route Guard

จัดเส้นทาง 4 บทบาท ตรวจสิทธิ์ก่อนแสดงหน้า และบันทึกวิธีเพิ่มหน้าไว้ใน README

3ae0b00 · AppRoutes.tsx, RequireRole.tsx, RoleLayout.tsx, MemberLayout.tsx

เปิดลิงก์ตรง รีเฟรช กลับหลังล็อกอิน ปฏิเสธบัญชีผิดบทบาท ออกจากระบบ และแสดงหน้า 404 ผ่าน

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
ทดสอบลิงก์ตรงก่อนล็อกอินและบัญชี Member เปิด /staff แล้วกลับหน้าตามสิทธิ์  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-222](https://panitadon.atlassian.net/browse/KAN-222) · Done · ทำ Mock Login และสลับบทบาท

ใช้บัญชีจำลองและบริบทชมรมร่วมกัน คิว Staff กับ Member ใช้เลขคำขอเดียวกัน แยกสถานะ จำนวนรับ คืน และค้าง

3ae0b00, 432e3f3 · session.ts, MemberLoginPage.tsx, tracking.ts, staff-decision.ts, LandingPage.tsx

ทดสอบสลับบทบาทและชมรมในแท็บเดียวกัน ตั้งแต่ส่งคำขอจนคืนครบผ่าน เก็บข้อมูลใน sessionStorage

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
เข้าทั้งสี่บทบาท เปลี่ยนบริบทชมรมของ Staff และ Group Admin ออกจากบัญชี แล้วเปิด URL จำกัดสิทธิ์กลับไปหน้า login ผ่าน shared-flows.mjs และ stock-integration.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-223](https://panitadon.atlassian.net/browse/KAN-223) · In Review · ตกลงข้อมูลและสถานะกลาง

ใช้บัญชีจำลองและบริบทชมรมร่วมกัน คิว Staff กับ Member ใช้เลขคำขอเดียวกัน แยกสถานะ จำนวนรับ คืน และค้าง

3ae0b00, 432e3f3 · session.ts, MemberLoginPage.tsx, tracking.ts, staff-decision.ts, LandingPage.tsx

ทดสอบสลับบทบาทและชมรมในแท็บเดียวกัน ตั้งแต่ส่งคำขอจนคืนครบผ่าน เก็บข้อมูลใน sessionStorage

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

Member และคิว /staff ใช้ tracking.ts แยกสถานะจากยอดรับ คืน และค้างแล้ว ส่วน /staff/dashboard ยังใช้ชุดมีนาคมแยกจากคิวพฤศจิกายน ต้องเทียบชื่อสถานะและข้อมูลส่งมอบกับทีมก่อนยืนยันครบทุกฝั่ง

### [KAN-224](https://panitadon.atlassian.net/browse/KAN-224) · Done · เตรียม Mock Data ข้ามบทบาท

ใช้บัญชีจำลองและบริบทชมรมร่วมกัน คิว Staff กับ Member ใช้เลขคำขอเดียวกัน แยกสถานะ จำนวนรับ คืน และค้าง

3ae0b00, 432e3f3 · session.ts, MemberLoginPage.tsx, tracking.ts, staff-decision.ts, LandingPage.tsx

ทดสอบสลับบทบาทและชมรมในแท็บเดียวกัน ตั้งแต่ส่งคำขอจนคืนครบผ่าน เก็บข้อมูลใน sessionStorage

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
TX-PH-007 ใช้รหัสเดียวกันระหว่าง Member และคิวร่วม Staff จนครบอนุมัติ ส่งมอบ คืนบางส่วน และคืนครบ แดชบอร์ดคลัง Staff ที่ /staff/dashboard ยังใช้ชุดข้อมูลอีกชุด  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-225](https://panitadon.atlassian.net/browse/KAN-225) · Done · ทดสอบติดตั้งและเปิด PWA

รวม main เข้าสาขาทดสอบ แก้ import ที่ทำให้ TypeScript ไม่ผ่าน เพิ่มชุดทดสอบข้ามบทบาทและออฟไลน์

ac0f6a1, 2886c5e · src/pages/staff, src/layouts/StaffLayout.tsx, docs/verification/\*.mjs, README.md

Chrome บน macOS ติดตั้งจาก build เปิดผ่านไอคอนแบบ standalone และเข้า Catalog ได้ ตรวจ Member 31 เส้นทางออนไลน์และออฟไลน์ที่ 320, 390, 429, 768, 1280 px และตรวจหน้าหลัก 4 บทบาทที่ 320, 390, 768, 1280 px ผ่าน ทั้งการยืมจนคืนครบและเปิดชมรมจนได้สิทธิ์ Group Admin ผ่านในแท็บเดียวกัน

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ติดตั้ง PWA จาก build ใน Chrome บน macOS และทดสอบซ้ำจากไอคอน EQmate.app เปิดแบบ standalone ได้ ลงชื่อเข้าใช้แล้วเข้าหน้า /member/equipment สำเร็จ

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-226](https://panitadon.atlassian.net/browse/KAN-226) · Done · ทดสอบ flow ข้ามบทบาท

รวม main เข้าสาขาทดสอบ แก้ import ที่ทำให้ TypeScript ไม่ผ่าน เพิ่มชุดทดสอบข้ามบทบาทและออฟไลน์

ac0f6a1, 2886c5e · src/pages/staff, src/layouts/StaffLayout.tsx, docs/verification/\*.mjs, README.md

Chrome บน macOS ติดตั้งจาก build เปิดผ่านไอคอนแบบ standalone และเข้า Catalog ได้ ตรวจ Member 31 เส้นทางออนไลน์และออฟไลน์ที่ 320, 390, 429, 768, 1280 px และตรวจหน้าหลัก 4 บทบาทที่ 320, 390, 768, 1280 px ผ่าน ทั้งการยืมจนคืนครบและเปิดชมรมจนได้สิทธิ์ Group Admin ผ่านในแท็บเดียวกัน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

ทดสอบ Chrome ในแท็บเดียวผ่านทั้งสองเส้นทางด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs คำขอ TX-PH-007 จำนวน 2 ชิ้นผ่านอนุมัติ ส่งมอบ คืนครั้งละ 1 ชิ้น ยอดค้างจาก 1 เป็น 0 และปิดรายการ อีกเส้นทางส่งคำขอสร้างชมรม ผ่าน Super Admin แล้วเปิดบัญชี Group Admin ของชมรมใหม่ได้ ขอเชิญทีมทดสอบซ้ำตาม README และบันทึกผลร่วมใน KAN-197

### [KAN-227](https://panitadon.atlassian.net/browse/KAN-227) · In Review · ตรวจ Responsive ทุกบทบาท

รวม main เข้าสาขาทดสอบ แก้ import ที่ทำให้ TypeScript ไม่ผ่าน เพิ่มชุดทดสอบข้ามบทบาทและออฟไลน์

ac0f6a1, 2886c5e · src/pages/staff, src/layouts/StaffLayout.tsx, docs/verification/\*.mjs, README.md

Chrome บน macOS ติดตั้งจาก build เปิดผ่านไอคอนแบบ standalone และเข้า Catalog ได้ ตรวจ Member 31 เส้นทางออนไลน์และออฟไลน์ที่ 320, 390, 429, 768, 1280 px และตรวจหน้าหลัก 4 บทบาทที่ 320, 390, 768, 1280 px ผ่าน ทั้งการยืมจนคืนครบและเปิดชมรมจนได้สิทธิ์ Group Admin ผ่านในแท็บเดียวกัน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

ตรวจ Member 31 เส้นทาง 5 ขนาดจอทั้งออนไลน์และออฟไลน์ รวมถึงหน้าหลัก 4 บทบาท และหน้า Staff 8 หน้า 4 ขนาดจอแล้ว ขอให้แต่ละคนตรวจเมนู รายการ ฟอร์ม และปุ่มหลักบนขนาดจอที่ทีมตกลง แล้วลงผลที่นี่

### [KAN-228](https://panitadon.atlassian.net/browse/KAN-228) · In Progress · แก้บั๊กที่ขวางเดโมและตรวจ build

รวม main เข้าสาขาทดสอบ แก้ import ที่ทำให้ TypeScript ไม่ผ่าน เพิ่มชุดทดสอบข้ามบทบาทและออฟไลน์

ac0f6a1, 2886c5e · src/pages/staff, src/layouts/StaffLayout.tsx, docs/verification/\*.mjs, README.md

Chrome บน macOS ติดตั้งจาก build เปิดผ่านไอคอนแบบ standalone และเข้า Catalog ได้ ตรวจ Member 31 เส้นทางออนไลน์และออฟไลน์ที่ 320, 390, 429, 768, 1280 px และตรวจหน้าหลัก 4 บทบาทที่ 320, 390, 768, 1280 px ผ่าน ทั้งการยืมจนคืนครบและเปิดชมรมจนได้สิทธิ์ Group Admin ผ่านในแท็บเดียวกัน

ตรวจบน [feat/frontend/member ที่ 3766795](https://github.com/EQMATE/eqmate-frontend/commit/376679520bd3ee5ef6060e55938e428250871133) ผ่าน build, TypeScript, lint และ 7 tests รวมถึงชุดทดสอบ Chrome ใน docs/verification

main ยังอยู่ที่ d28a6d1 ผล build บนสาขานี้มี TS6133 จำนวน 30 จุด ต้องผ่าน review และ merge แล้วตรวจ build บน main พร้อมทดสอบเส้นทางเดิมซ้ำ

### [KAN-229](https://panitadon.atlassian.net/browse/KAN-229) · Done · ทำการค้นหาและตัวกรอง

ปรับการค้นหา ตัวกรอง และยอดว่างใน Catalog รายละเอียดและปฏิทินตามสิทธิ์และช่วงเวลา

432e3f3 · SearchPage.tsx, EquipmentDetailPage.tsx, EquipmentAvailabilityPage.tsx, catalog-filters.ts, booking-policy.ts

ทดสอบค้นหาพร้อมตัวกรอง ล้างค่า ไม่พบผล เปิดแล้วกลับ ช่วงที่ไม่มีของ ไม่มีสิทธิ์ และยอดหลังอนุมัติผ่าน

ตรวจซ้ำที่ feat/frontend/member 3766795 ผ่าน build, lint และ 7 tests รวมถึง docs/verification/catalog-checkout.mjs ใน Chrome  
Chrome ทดสอบคำค้นร่วมตัวกรอง ล้างตัวกรอง และข้อความเมื่อไม่พบผล  
เกณฑ์งานย่อยผ่านครบ งานแม่ยังรอ Code Review และ merge ตามเกณฑ์ของงานแม่

### [KAN-230](https://panitadon.atlassian.net/browse/KAN-230) · Done · ทำหน้าแรก รายการ และรายละเอียดอุปกรณ์

ปรับการค้นหา ตัวกรอง และยอดว่างใน Catalog รายละเอียดและปฏิทินตามสิทธิ์และช่วงเวลา

432e3f3 · SearchPage.tsx, EquipmentDetailPage.tsx, EquipmentAvailabilityPage.tsx, catalog-filters.ts, booking-policy.ts

ทดสอบค้นหาพร้อมตัวกรอง ล้างค่า ไม่พบผล เปิดแล้วกลับ ช่วงที่ไม่มีของ ไม่มีสิทธิ์ และยอดหลังอนุมัติผ่าน

ตรวจซ้ำที่ feat/frontend/member 3766795 ผ่าน build, lint และ 7 tests รวมถึง docs/verification/catalog-checkout.mjs ใน Chrome  
Chrome เปิดรายละเอียด เห็นข้อมูลชมรมและกดกลับไปหน้ารายการ  
เกณฑ์งานย่อยผ่านครบ งานแม่ยังรอ Code Review และ merge ตามเกณฑ์ของงานแม่

### [KAN-231](https://panitadon.atlassian.net/browse/KAN-231) · Done · แสดงจำนวนว่างและสิทธิ์ก่อนเลือกของ

ปรับการค้นหา ตัวกรอง และยอดว่างใน Catalog รายละเอียดและปฏิทินตามสิทธิ์และช่วงเวลา

432e3f3 · SearchPage.tsx, EquipmentDetailPage.tsx, EquipmentAvailabilityPage.tsx, catalog-filters.ts, booking-policy.ts

ทดสอบค้นหาพร้อมตัวกรอง ล้างค่า ไม่พบผล เปิดแล้วกลับ ช่วงที่ไม่มีของ ไม่มีสิทธิ์ และยอดหลังอนุมัติผ่าน

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ปฏิทินวันที่ 21 ไม่มีของว่าง วันที่ 26 ว่าง 3/5 หลังอนุมัติวันที่ 28 ว่าง 2/5 และวันที่ 29 ว่าง 3/5 อุปกรณ์ EQ-ROB-204 ระบุว่าเฉพาะสมาชิก ตรวจใน catalog-checkout.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-232](https://panitadon.atlassian.net/browse/KAN-232) · Done · ทำหน้าตรวจทานและส่งคำขอ

เชื่อมตะกร้าแยกชมรมกับแบบฟอร์ม ตรวจทาน และส่งคำขอ ตรวจสต็อกอีกครั้งก่อนส่ง

432e3f3 · CartPage.tsx, CartBorrowFormPage.tsx, BorrowReviewPage.tsx, submission.ts, booking-policy.ts

ทดสอบเพิ่ม ลด ลบ ส่งสองชมรม ช่องบังคับ และแก้ไขเมื่อของไม่พอผ่าน Pending ไม่กันยอด อนุมัติแล้วจึงกันตามช่วงเวลา ใช้ปฏิทินจำลอง พ.ย. 2569 รอยืนยันความละเอียดเวลากับทีม

ตรวจซ้ำที่ feat/frontend/member 3766795 ผ่าน build, lint และ 7 tests รวมถึง docs/verification/catalog-checkout.mjs ใน Chrome  
Chrome ส่งคำขอแล้วเห็น Pending และตรวจสต็อกว่ายังไม่มีการกันยอด  
เกณฑ์งานย่อยผ่านครบ งานแม่ยังรอ Code Review และ merge ตามเกณฑ์ของงานแม่

### [KAN-233](https://panitadon.atlassian.net/browse/KAN-233) · Done · ทำฟอร์มช่วงยืมและกิจกรรม

เชื่อมตะกร้าแยกชมรมกับแบบฟอร์ม ตรวจทาน และส่งคำขอ ตรวจสต็อกอีกครั้งก่อนส่ง

432e3f3 · CartPage.tsx, CartBorrowFormPage.tsx, BorrowReviewPage.tsx, submission.ts, booking-policy.ts

ทดสอบเพิ่ม ลด ลบ ส่งสองชมรม ช่องบังคับ และแก้ไขเมื่อของไม่พอผ่าน Pending ไม่กันยอด อนุมัติแล้วจึงกันตามช่วงเวลา ใช้ปฏิทินจำลอง พ.ย. 2569 รอยืนยันความละเอียดเวลากับทีม

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ตรวจช่องบังคับและจำลองสต็อกเปลี่ยนขณะยืนยัน กลับไปแก้โดยชื่อกิจกรรมยังอยู่ เลือกวันใหม่แล้วส่งได้ใน catalog-checkout.mjs ใช้ช่วงเวลารายชั่วโมงตามหน้าปัจจุบัน

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-234](https://panitadon.atlassian.net/browse/KAN-234) · Done · ทำตะกร้าแยกตามชมรม

เชื่อมตะกร้าแยกชมรมกับแบบฟอร์ม ตรวจทาน และส่งคำขอ ตรวจสต็อกอีกครั้งก่อนส่ง

432e3f3 · CartPage.tsx, CartBorrowFormPage.tsx, BorrowReviewPage.tsx, submission.ts, booking-policy.ts

ทดสอบเพิ่ม ลด ลบ ส่งสองชมรม ช่องบังคับ และแก้ไขเมื่อของไม่พอผ่าน Pending ไม่กันยอด อนุมัติแล้วจึงกันตามช่วงเวลา ใช้ปฏิทินจำลอง พ.ย. 2569 รอยืนยันความละเอียดเวลากับทีม

ตรวจซ้ำที่ feat/frontend/member 3766795 ผ่าน build, lint และ 7 tests รวมถึง docs/verification/catalog-checkout.mjs ใน Chrome  
Chrome เพิ่ม ลด ลบ แยกตะกร้าตามชมรม และตรวจข้อจำกัดจำนวนก่อนส่ง  
เกณฑ์งานย่อยผ่านครบ งานแม่ยังรอ Code Review และ merge ตามเกณฑ์ของงานแม่

### [KAN-235](https://panitadon.atlassian.net/browse/KAN-235) · Done · ทำรายการและรายละเอียดคำขอ

แยกจำนวนที่ขอกับอนุมัติ แสดงนัดรับและหลักฐาน รอ Staff ยืนยันก่อนเปลี่ยนเป็นกำลังยืม

432e3f3 · tracking.ts, BorrowDetailPage.tsx, EquipmentPickupPage.tsx, BookingSchedule.tsx, LandingPage.tsx

ทดสอบรออนุมัติ อนุมัติเต็มและบางส่วน ปฏิเสธ จุดรับ หลักฐาน และส่งมอบผ่าน ใช้ปุ่มผู้ยืมเพื่อบันทึกหลักฐาน รอทีมยืนยันรูปแบบสุดท้าย

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
ทดสอบสถานะรออนุมัติ อนุมัติเต็มและบางส่วน และปฏิเสธ  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-236](https://panitadon.atlassian.net/browse/KAN-236) · Done · แสดงนัดรับและหลักฐานส่งมอบ

แยกจำนวนที่ขอกับอนุมัติ แสดงนัดรับและหลักฐาน รอ Staff ยืนยันก่อนเปลี่ยนเป็นกำลังยืม

432e3f3 · tracking.ts, BorrowDetailPage.tsx, EquipmentPickupPage.tsx, BookingSchedule.tsx, LandingPage.tsx

ทดสอบรออนุมัติ อนุมัติเต็มและบางส่วน ปฏิเสธ จุดรับ หลักฐาน และส่งมอบผ่าน ใช้ปุ่มผู้ยืมเพื่อบันทึกหลักฐาน รอทีมยืนยันรูปแบบสุดท้าย

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
หน้า TX-PH-003 แสดงวัน เวลา จุดรับคืน และทดสอบ TX-PH-007 เก็บรูปหลักฐาน เปิดใบรับหลัง Staff ยืนยันแล้วพบรูปใน member-request-lifecycle.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-237](https://panitadon.atlassian.net/browse/KAN-237) · Done · เชื่อมสถานะหลัง Staff ส่งมอบ

แยกจำนวนที่ขอกับอนุมัติ แสดงนัดรับและหลักฐาน รอ Staff ยืนยันก่อนเปลี่ยนเป็นกำลังยืม

432e3f3 · tracking.ts, BorrowDetailPage.tsx, EquipmentPickupPage.tsx, BookingSchedule.tsx, LandingPage.tsx

ทดสอบรออนุมัติ อนุมัติเต็มและบางส่วน ปฏิเสธ จุดรับ หลักฐาน และส่งมอบผ่าน ใช้ปุ่มผู้ยืมเพื่อบันทึกหลักฐาน รอทีมยืนยันรูปแบบสุดท้าย

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
ยืนยันจาก Staff แล้วคำขอเดิมเข้าสถานะกำลังยืม  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-238](https://panitadon.atlassian.net/browse/KAN-238) · Done · ทำขั้นตอนยกเลิกคำขอ

ตรวจเส้นตายก่อนนัดรับ 24 ชั่วโมง รองรับแก้ไข ลดจำนวน ย้อนกลับและยืนยันยกเลิก พร้อมอัปเดตคิว Staff

432e3f3 · RequestActions.tsx, RequestEditPage.tsx, BorrowDetailPage.tsx, tracking.ts

ทดสอบก่อนและหลังเส้นตาย ลิงก์ตรง ย้อนกลับ ยกเลิก แก้ไขเหตุผล และตรวจยอดที่ Staff เห็นผ่าน ใช้เวลาจำลอง 24 พ.ย. 2569 เที่ยงตรง

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
TX-PH-009 กดกลับแล้วคงสถานะรออนุมัติ จากนั้นเลือกเหตุผลและยืนยันจนเห็นยกเลิกแล้วใน member-request-lifecycle.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-239](https://panitadon.atlassian.net/browse/KAN-239) · Done · กำหนดเงื่อนไขแก้ไขและลดจำนวน

ตรวจเส้นตายก่อนนัดรับ 24 ชั่วโมง รองรับแก้ไข ลดจำนวน ย้อนกลับและยืนยันยกเลิก พร้อมอัปเดตคิว Staff

432e3f3 · RequestActions.tsx, RequestEditPage.tsx, BorrowDetailPage.tsx, tracking.ts

ทดสอบก่อนและหลังเส้นตาย ลิงก์ตรง ย้อนกลับ ยกเลิก แก้ไขเหตุผล และตรวจยอดที่ Staff เห็นผ่าน ใช้เวลาจำลอง 24 พ.ย. 2569 เที่ยงตรง

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ตรวจปุ่มแก้ไขก่อนเส้นตายและเหตุผลเมื่อเหลือน้อยกว่า 1 วัน รวมถึงเปิด URL แก้ไขโดยตรง ตรวจขอบ 24 ชั่วโมงใน booking-policy.test.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-240](https://panitadon.atlassian.net/browse/KAN-240) · Done · เชื่อมผลแก้ไขกับรายการและคิว Staff

ตรวจเส้นตายก่อนนัดรับ 24 ชั่วโมง รองรับแก้ไข ลดจำนวน ย้อนกลับและยืนยันยกเลิก พร้อมอัปเดตคิว Staff

432e3f3 · RequestActions.tsx, RequestEditPage.tsx, BorrowDetailPage.tsx, tracking.ts

ทดสอบก่อนและหลังเส้นตาย ลิงก์ตรง ย้อนกลับ ยกเลิก แก้ไขเหตุผล และตรวจยอดที่ Staff เห็นผ่าน ใช้เวลาจำลอง 24 พ.ย. 2569 เที่ยงตรง

ทดสอบ Chrome บน feat/frontend/member 3766795 ด้วย member-request-lifecycle.mjs และตรวจหน้าจอเพิ่มเติม  
TX-PH-009 แสดงยกเลิกแล้วทั้งรายละเอียด รายการ Member และคิว Staff ตรวจเพิ่มว่าเหตุผลแก้ไข TX-PH-010 และจำนวนที่ลด TX-PH-012 ปรากฏฝั่ง Staff

### [KAN-241](https://panitadon.atlassian.net/browse/KAN-241) · Done · ทำประวัติและใบรับคืน

เชื่อมรายการปัจจุบัน กำหนดคืน ประวัติ และใบรับคืนกับผลตรวจของ Staff

432e3f3 · MyBorrowingsPage.tsx, return-history.ts, BorrowHistoryPage.tsx, ReturnDetailPage.tsx, ReturnReceiptPage.tsx

ทดสอบเกินกำหนด คืนบางส่วน ค้นหาและกรอง เปิดใบรับคืนสองครั้ง คืนครบ และคืนครบแต่มีปัญหายังรอตรวจผ่าน

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ค้นหา TX-PH-007 ในประวัติ กรองคืนบางส่วน เปิดรายละเอียดและใบรับคืนครั้งแรก พบผลตรวจสภาพปกติใน member-request-lifecycle.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-242](https://panitadon.atlassian.net/browse/KAN-242) · Done · แสดงผลทยอยคืน

เชื่อมรายการปัจจุบัน กำหนดคืน ประวัติ และใบรับคืนกับผลตรวจของ Staff

432e3f3 · MyBorrowingsPage.tsx, return-history.ts, BorrowHistoryPage.tsx, ReturnDetailPage.tsx, ReturnReceiptPage.tsx

ทดสอบเกินกำหนด คืนบางส่วน ค้นหาและกรอง เปิดใบรับคืนสองครั้ง คืนครบ และคืนครบแต่มีปัญหายังรอตรวจผ่าน

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
ทดสอบคืนบางส่วน คืนครบ และรายการที่ยังเปิดเมื่อมีปัญหา  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-243](https://panitadon.atlassian.net/browse/KAN-243) · Done · แสดงรายการกำลังยืมและกำหนดคืน

เชื่อมรายการปัจจุบัน กำหนดคืน ประวัติ และใบรับคืนกับผลตรวจของ Staff

432e3f3 · MyBorrowingsPage.tsx, return-history.ts, BorrowHistoryPage.tsx, ReturnDetailPage.tsx, ReturnReceiptPage.tsx

ทดสอบเกินกำหนด คืนบางส่วน ค้นหาและกรอง เปิดใบรับคืนสองครั้ง คืนครบ และคืนครบแต่มีปัญหายังรอตรวจผ่าน

ทดสอบ Chrome บน feat/frontend/member 3766795 ด้วย member-request-lifecycle.mjs และตรวจหน้าจอเพิ่มเติม  
TX-PH-013 แสดงเกินกำหนดในรายการ กดเปิดแล้วพบแบตเตอรี่สำรองกล้อง EQ-CAM-442 ค้าง 2 ชิ้น พร้อมกำหนดคืน 23 พ.ย. 2569 เวลา 15.00 น.

### [KAN-244](https://panitadon.atlassian.net/browse/KAN-244) · Done · ทำขั้นตอนขอเข้าชมรม

แสดงบทบาทรายชมรมและเหตุผลจำกัดสิทธิ์ เชื่อมการสมัครกับผลจาก Group Admin

3ae0b00 · ProfilePage.tsx, ClubsPage.tsx, ClubDetailPage.tsx, club-directory.ts, score-data.ts, MembershipPage.tsx

ทดสอบยกเลิก ปฏิเสธ สมัครใหม่ อนุมัติ ตรวจเลขคำขอเดียวกัน และกรณี 4.8 คะแนนแต่ค้างคืนเกิน 24 ชั่วโมงผ่าน

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
ทดสอบยกเลิก ปฏิเสธ สมัครใหม่ และอนุมัติข้ามบทบาท  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-245](https://panitadon.atlassian.net/browse/KAN-245) · Done · แสดงคะแนนและข้อจำกัดการยืม

แสดงบทบาทรายชมรมและเหตุผลจำกัดสิทธิ์ เชื่อมการสมัครกับผลจาก Group Admin

3ae0b00 · ProfilePage.tsx, ClubsPage.tsx, ClubDetailPage.tsx, club-directory.ts, score-data.ts, MembershipPage.tsx

ทดสอบยกเลิก ปฏิเสธ สมัครใหม่ อนุมัติ ตรวจเลขคำขอเดียวกัน และกรณี 4.8 คะแนนแต่ค้างคืนเกิน 24 ชั่วโมงผ่าน

ตรวจบน feat/frontend/member 3766795 ผ่าน build, lint, tests 7 ข้อ และ Chrome ด้วย docs/verification/shared-flows.mjs และ member-request-lifecycle.mjs  
คะแนน 4.8 พร้อมเหตุผลค้างคืนเกิน 24 ชั่วโมงและข้อความจำกัดการยืม  
เกณฑ์งานย่อยผ่าน งานแม่ยังอยู่ในขั้นตอนของทีม

### [KAN-246](https://panitadon.atlassian.net/browse/KAN-246) · Done · ทำโปรไฟล์และบทบาทในชมรม

แสดงบทบาทรายชมรมและเหตุผลจำกัดสิทธิ์ เชื่อมการสมัครกับผลจาก Group Admin

3ae0b00 · ProfilePage.tsx, ClubsPage.tsx, ClubDetailPage.tsx, club-directory.ts, score-data.ts, MembershipPage.tsx

ทดสอบยกเลิก ปฏิเสธ สมัครใหม่ อนุมัติ ตรวจเลขคำขอเดียวกัน และกรณี 4.8 คะแนนแต่ค้างคืนเกิน 24 ชั่วโมงผ่าน

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ตรวจหน้า /member/profile เห็นสมาชิกชมรมถ่ายภาพและคอมพิวเตอร์ พร้อม Guest ของชมรมดนตรีและนักประดิษฐ์แยกกัน

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-247](https://panitadon.atlassian.net/browse/KAN-247) · Done · ทดสอบการยืมข้ามชมรม

ตรวจสิทธิ์ตามชมรม โควตา และผู้รับรองทั้งก่อนส่งและตอนตรวจทาน จำกัดการแสดงอีเมลเฉพาะคำขอที่เกี่ยวข้อง

432e3f3 · guest-policy.ts, GuarantorField.tsx, booking-policy.ts, BorrowReviewPage.tsx, submission.ts, LandingPage.tsx

ทดสอบผ่านทั้งกรณีอนุญาต ขาดผู้รับรอง อีเมลผิด เกินโควตา และสมาชิกเท่านั้น ใช้ค่าเดโม 2 ชิ้นต่อคนต่อชมรมต่อวัน คืนภายในวันเดียวกัน รอทีมยืนยันนโยบาย

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ทดสอบเคสส่งผ่าน ขาดผู้รับรอง อีเมลผิด โควตาเกิน และเฉพาะสมาชิก ใน catalog-checkout.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-248](https://panitadon.atlassian.net/browse/KAN-248) · Done · เชื่อมข้อมูลผู้รับรองกับคำขอ

ตรวจสิทธิ์ตามชมรม โควตา และผู้รับรองทั้งก่อนส่งและตอนตรวจทาน จำกัดการแสดงอีเมลเฉพาะคำขอที่เกี่ยวข้อง

432e3f3 · guest-policy.ts, GuarantorField.tsx, booking-policy.ts, BorrowReviewPage.tsx, submission.ts, LandingPage.tsx

ทดสอบผ่านทั้งกรณีอนุญาต ขาดผู้รับรอง อีเมลผิด เกินโควตา และสมาชิกเท่านั้น ใช้ค่าเดโม 2 ชิ้นต่อคนต่อชมรมต่อวัน คืนภายในวันเดียวกัน รอทีมยืนยันนโยบาย

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ตรวจอีเมลผู้รับรองในหน้าตรวจทานและบทบาท Staff ของชมรมที่เกี่ยวข้อง พร้อมตรวจว่าคำขออีกชมรมในตะกร้าเดียวกันไม่มีอีเมลนี้ใน catalog-checkout.mjs

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

### [KAN-249](https://panitadon.atlassian.net/browse/KAN-249) · Done · แสดงสิทธิ์และโควตาของชมรมเจ้าของ

ตรวจสิทธิ์ตามชมรม โควตา และผู้รับรองทั้งก่อนส่งและตอนตรวจทาน จำกัดการแสดงอีเมลเฉพาะคำขอที่เกี่ยวข้อง

432e3f3 · guest-policy.ts, GuarantorField.tsx, booking-policy.ts, BorrowReviewPage.tsx, submission.ts, LandingPage.tsx

ทดสอบผ่านทั้งกรณีอนุญาต ขาดผู้รับรอง อีเมลผิด เกินโควตา และสมาชิกเท่านั้น ใช้ค่าเดโม 2 ชิ้นต่อคนต่อชมรมต่อวัน คืนภายในวันเดียวกัน รอทีมยืนยันนโยบาย

ผลตรวจเกณฑ์งานย่อยบน feat/frontend/member 3766795 ใน Chrome  
ตรวจ EQ-LEN-205 แสดง Guest ชมรมดนตรี ยืมสูงสุด 2 ชิ้นต่อคนต่อวัน คืนวันเดียวกันและต้องมีผู้รับรอง ส่วน EQ-ROB-204 จำกัดเฉพาะสมาชิก

ผ่าน build, lint และ tests 7 ข้อ เกณฑ์ review และ merge ยังติดตามในงานแม่

## ประวัติ Git ในสาขา Member

~~~text
3766795 Merge stock into isolated role integration and verify club access (KAN-197 KAN-224 KAN-228)
2886c5e test(pwa): verify role handoffs, guest quotas and offline routes (KAN-197 KAN-225 KAN-226 KAN-227 KAN-228)
432e3f3 feat(borrowing): share stock, guest checkout and staff decisions through returns (KAN-196 KAN-198 KAN-199 KAN-200 KAN-201 KAN-205 KAN-224)
3ae0b00 feat(auth): guard role routes and share club membership decisions (KAN-193 KAN-195 KAN-203)
ac0f6a1 Merge origin/main staff scaffolding and API proxy into member flows (KAN-193 KAN-228)
~~~

## ไฟล์เปลี่ยนแปลงเทียบกับ beb7faa

รวมไฟล์จาก main และงาน Staff ของทีมด้วย รหัส A หมายถึงเพิ่ม M หมายถึงแก้ไข D หมายถึงลบ และ R หมายถึงย้ายชื่อ

~~~text
M	.gitignore
M	README.md
A	docs/verification/booking-policy.test.mjs
A	docs/verification/catalog-checkout.mjs
A	docs/verification/member-request-lifecycle.mjs
A	docs/verification/member-routes.mjs
A	docs/verification/shared-flows.mjs
A	docs/verification/stock-integration.mjs
M	index.html
M	package-lock.json
M	package.json
M	pnpm-lock.yaml
A	public/icons/.gitkeep
D	src/App.css
M	src/App.tsx
A	src/app/providers.tsx
A	src/app/queryClient.ts
A	src/assets/staff-bg.webp
A	src/assets/staff-icons/Purchase Order.png
A	src/assets/staff-icons/Recieve.png
A	src/assets/staff-icons/alert-thin.svg
A	src/assets/staff-icons/alert.svg
A	src/assets/staff-icons/andrsrxn-box.svg
A	src/assets/staff-icons/ant-design_warning-twotone.png
A	src/assets/staff-icons/arrow-down.svg
A	src/assets/staff-icons/arrow-right.svg
A	src/assets/staff-icons/arrow-up.svg
A	src/assets/staff-icons/back-chevron.png
A	src/assets/staff-icons/bell.svg
A	src/assets/staff-icons/box-sm.svg
A	src/assets/staff-icons/box.svg
A	src/assets/staff-icons/cal.svg
A	src/assets/staff-icons/calendar-field.svg
A	src/assets/staff-icons/calendar-time.svg
A	src/assets/staff-icons/camera.svg
A	src/assets/staff-icons/cart.svg
A	src/assets/staff-icons/chart.svg
A	src/assets/staff-icons/check-32.svg
A	src/assets/staff-icons/check-bold.svg
A	src/assets/staff-icons/check.svg
A	src/assets/staff-icons/chevron-down.svg
A	src/assets/staff-icons/chevron-right.png
A	src/assets/staff-icons/circle-alert.svg
A	src/assets/staff-icons/circle-check.svg
A	src/assets/staff-icons/clear.svg
A	src/assets/staff-icons/clip.svg
A	src/assets/staff-icons/clock-16.svg
A	src/assets/staff-icons/clock.svg
A	src/assets/staff-icons/close.svg
A	src/assets/staff-icons/edit.svg
A	src/assets/staff-icons/error-filled.png
A	src/assets/staff-icons/fab-plus.svg
A	src/assets/staff-icons/history.svg
A	src/assets/staff-icons/home.png
A	src/assets/staff-icons/iconamoon_unavailable.png
A	src/assets/staff-icons/image.svg
A	src/assets/staff-icons/index.ts
A	src/assets/staff-icons/info-16.svg
A	src/assets/staff-icons/info.svg
A	src/assets/staff-icons/layers.svg
A	src/assets/staff-icons/mail.svg
A	src/assets/staff-icons/plus.svg
A	src/assets/staff-icons/search.svg
A	src/assets/staff-icons/share-export.svg
A	src/assets/staff-icons/shield.svg
A	src/assets/staff-icons/sliders.png
A	src/assets/staff-icons/sparkle.svg
A	src/assets/staff-icons/swap.svg
A	src/assets/staff-icons/tag.svg
A	src/assets/staff-icons/time.png
A	src/assets/staff-icons/trash-sm.svg
A	src/assets/staff-icons/trash.svg
A	src/assets/staff-icons/warning-alt.svg
A	src/assets/staff-icons/warning-circle.svg
A	src/assets/staff-icons/wrench-light.svg
A	src/assets/staff-icons/wrench.svg
A	src/assets/staff-icons/x-bold.svg
A	src/assets/staff-icons/x.svg
A	src/components/common/AlertBanner.tsx
A	src/components/common/BackHeader.tsx
A	src/components/common/BottomNav.tsx
A	src/components/common/DiscardDialog.tsx
A	src/components/common/ModeToggle.tsx
A	src/components/common/OfflineBanner.tsx
A	src/components/common/PageTitle.tsx
A	src/components/common/StaffHeader.tsx
A	src/components/common/StatCard.tsx
A	src/components/common/States.tsx
A	src/components/common/Timeline.tsx
A	src/components/common/UnsavedNotice.tsx
A	src/components/common/navConfig.ts
A	src/components/ui/Avatar.tsx
A	src/components/ui/Badge.tsx
A	src/components/ui/BottomSheet.tsx
A	src/components/ui/Button.tsx
A	src/components/ui/Chip.tsx
A	src/components/ui/Dialog.tsx
A	src/components/ui/Icon.tsx
A	src/components/ui/PhotoTile.tsx
A	src/components/ui/PhotoUpload.tsx
A	src/components/ui/QuantityStepper.tsx
A	src/components/ui/SearchBar.tsx
A	src/components/ui/SegmentedTabs.tsx
A	src/components/ui/Toast.tsx
A	src/components/ui/card.ts
A	src/components/ui/toastStore.ts
A	src/config/operatingHours.ts
A	src/features/auth/api.ts
A	src/features/auth/mocks.ts
A	src/features/auth/session.ts
A	src/features/auth/types.ts
M	src/features/borrowing/activity-preview.ts
A	src/features/borrowing/api.ts
A	src/features/borrowing/approval.ts
M	src/features/borrowing/booking-policy.ts
M	src/features/borrowing/booking.ts
M	src/features/borrowing/components/ActivePickupLoan.tsx
A	src/features/borrowing/components/ApprovalSummaryCard.tsx
A	src/features/borrowing/components/ApproveRequestDialog.tsx
A	src/features/borrowing/components/ApprovedRequestView.tsx
M	src/features/borrowing/components/BookingSchedule.tsx
A	src/features/borrowing/components/BorrowerSummaryCard.tsx
A	src/features/borrowing/components/CancelNoShowDialog.tsx
A	src/features/borrowing/components/GuarantorField.tsx
A	src/features/borrowing/components/HandoverCards.tsx
A	src/features/borrowing/components/HandoverChecklist.tsx
A	src/features/borrowing/components/HandoverConfirmView.tsx
A	src/features/borrowing/components/HandoverDoneView.tsx
A	src/features/borrowing/components/HandoverListView.tsx
A	src/features/borrowing/components/HandoverReceipt.tsx
A	src/features/borrowing/components/HandoverReceiptView.tsx
A	src/features/borrowing/components/HandoverScreen.tsx
A	src/features/borrowing/components/NoShowView.tsx
A	src/features/borrowing/components/PickupCard.tsx
M	src/features/borrowing/components/ReducedRequestReceipt.tsx
A	src/features/borrowing/components/RejectRequestSheet.tsx
A	src/features/borrowing/components/RequestActions.tsx
A	src/features/borrowing/components/RequestCards.tsx
A	src/features/borrowing/components/RequestFilterSheet.tsx
A	src/features/borrowing/components/RequestInfoCards.tsx
A	src/features/borrowing/components/RequestListView.tsx
A	src/features/borrowing/components/ReturnDetailView.tsx
A	src/features/borrowing/components/ReturnDoneView.tsx
A	src/features/borrowing/components/ReturnListView.tsx
A	src/features/borrowing/components/ReturnParts.tsx
A	src/features/borrowing/components/ReturnQueueCard.tsx
A	src/features/borrowing/components/ReviewItemCard.tsx
A	src/features/borrowing/components/ReviewRequestView.tsx
A	src/features/borrowing/components/SectionHeader.tsx
A	src/features/borrowing/guest-policy.ts
A	src/features/borrowing/handover.ts
A	src/features/borrowing/handoverApi.ts
A	src/features/borrowing/handoverMocks.ts
A	src/features/borrowing/handoverTypes.ts
A	src/features/borrowing/mocks.ts
M	src/features/borrowing/request-changes.ts
A	src/features/borrowing/requestFilters.ts
A	src/features/borrowing/requestList.ts
A	src/features/borrowing/returnDisplay.ts
A	src/features/borrowing/returnForm.ts
A	src/features/borrowing/returns.ts
A	src/features/borrowing/reviewVariant.ts
A	src/features/borrowing/staff-decision.ts
M	src/features/borrowing/submission.ts
M	src/features/borrowing/tracking.ts
A	src/features/borrowing/types.ts
A	src/features/calendar/components/CalendarView.tsx
A	src/features/calendar/components/EventCard.tsx
A	src/features/calendar/week.ts
M	src/features/clubs/club-directory.ts
M	src/features/equipment/catalog-filters.ts
A	src/features/inventory/api.ts
A	src/features/inventory/components/AssetStub.tsx
A	src/features/inventory/components/ConditionCard.tsx
A	src/features/inventory/components/CreateEquipmentView.tsx
A	src/features/inventory/components/CreateStepInfo.tsx
A	src/features/inventory/components/CreateStepLot.tsx
A	src/features/inventory/components/CreateStepPreview.tsx
A	src/features/inventory/components/CreateStepUnits.tsx
A	src/features/inventory/components/DeleteEquipmentDialog.tsx
A	src/features/inventory/components/EditEquipmentView.tsx
A	src/features/inventory/components/EquipmentCard.tsx
A	src/features/inventory/components/EquipmentDetailView.tsx
A	src/features/inventory/components/EquipmentTicket.tsx
A	src/features/inventory/components/FormFields.tsx
A	src/features/inventory/components/InsightsView.tsx
A	src/features/inventory/components/LotStub.tsx
A	src/features/inventory/components/MovementHistoryView.tsx
A	src/features/inventory/components/ReceiveStockView.tsx
A	src/features/inventory/components/StatisticsView.tsx
A	src/features/inventory/components/StatsTabs.tsx
A	src/features/inventory/components/StockFilterSheet.tsx
A	src/features/inventory/components/WizardParts.tsx
A	src/features/inventory/components/wizardStyles.ts
A	src/features/inventory/condition.ts
A	src/features/inventory/filters.ts
A	src/features/inventory/insightsMocks.ts
A	src/features/inventory/intake.ts
A	src/features/inventory/mock-images/mic.webp
A	src/features/inventory/mock-images/sandisk.webp
A	src/features/inventory/mock-images/sony.webp
A	src/features/inventory/mocks.ts
A	src/features/inventory/movements.ts
A	src/features/inventory/statistics.ts
A	src/features/inventory/store.ts
A	src/features/inventory/types.ts
A	src/features/inventory/utils.ts
A	src/features/inventory/wizardDraft.ts
M	src/features/reliability-score/score-data.ts
M	src/features/returns/return-history.ts
A	src/hooks/useDebouncedSync.ts
A	src/hooks/useModalBehavior.ts
A	src/hooks/useOnlineStatus.ts
A	src/hooks/useUnsavedWarning.ts
M	src/index.css
M	src/layouts/MemberLayout.tsx
A	src/layouts/RoleLayout.tsx
A	src/layouts/StaffLayout.tsx
M	src/main.tsx
A	src/pages/group-admin/.gitkeep
A	src/pages/group-admin/MembershipPage.tsx
A	src/pages/guest/.gitkeep
M	src/pages/member/BorrowDetailPage.tsx
M	src/pages/member/BorrowHistoryPage.tsx
M	src/pages/member/BorrowReviewPage.tsx
M	src/pages/member/CartBorrowFormPage.tsx
M	src/pages/member/CartPage.tsx
M	src/pages/member/ClubActivationPage.tsx
M	src/pages/member/ClubDetailPage.tsx
M	src/pages/member/ClubsPage.tsx
M	src/pages/member/EquipmentAvailabilityPage.tsx
M	src/pages/member/EquipmentDetailPage.tsx
M	src/pages/member/EquipmentPickupPage.tsx
M	src/pages/member/MemberLoginPage.tsx
M	src/pages/member/MyBorrowingsPage.tsx
M	src/pages/member/ProfilePage.tsx
M	src/pages/member/RequestEditPage.tsx
M	src/pages/member/ReturnDetailPage.tsx
M	src/pages/member/ReturnReceiptPage.tsx
M	src/pages/member/SearchPage.tsx
A	src/pages/staff/BorrowerHistoryPage.tsx
A	src/pages/staff/BorrowerProfilePage.tsx
A	src/pages/staff/BorrowerRecordCompensationPage.tsx
A	src/pages/staff/BorrowerRestrictedPage.tsx
A	src/pages/staff/CreateEquipmentPage.tsx
A	src/pages/staff/CreatePoolPage.tsx
A	src/pages/staff/CreateTrackablePage.tsx
A	src/pages/staff/EditPoolPage.tsx
A	src/pages/staff/EditTrackablePage.tsx
A	src/pages/staff/HandoverConfirmPage.tsx
A	src/pages/staff/HandoverDetailPage.tsx
A	src/pages/staff/HandoverDonePage.tsx
A	src/pages/staff/HandoverListPage.tsx
A	src/pages/staff/LandingPage.tsx
A	src/pages/staff/NotPickupPage.tsx
A	src/pages/staff/NotificationsPage.tsx
A	src/pages/staff/PoolDetailPage.tsx
A	src/pages/staff/RequestApproveDetailPage.tsx
A	src/pages/staff/RequestApprovedPage.tsx
A	src/pages/staff/RequestListPage.tsx
A	src/pages/staff/ReturnDetailPage.tsx
A	src/pages/staff/ReturnDonePage.tsx
A	src/pages/staff/ReturnListPage.tsx
A	src/pages/staff/ScorePolicyPage.tsx
A	src/pages/staff/SharedQueuePage.tsx
A	src/pages/staff/StaffCalendarPage.tsx
A	src/pages/staff/StockLandingPage.tsx
A	src/pages/staff/StockMovementHistoryPage.tsx
A	src/pages/staff/StockReceivePage.tsx
A	src/pages/staff/StockStatisticsPage.tsx
A	src/pages/staff/TrackableDetailPage.tsx
A	src/pages/super-admin/.gitkeep
A	src/pages/super-admin/ActivationsPage.tsx
M	src/routes/AppRoutes.tsx
A	src/routes/RequireRole.tsx
A	src/services/.gitkeep
A	src/services/apiClient.ts
A	src/services/calendarEvents.ts
A	src/services/mockDelay.ts
A	src/services/mockToday.ts
A	src/services/pickupRule.ts
A	src/services/reservedCodes.ts
A	src/services/staffNotifier.ts
A	src/services/staffWorkflow.ts
A	src/styles/.gitkeep
A	src/styles/roles.css
A	src/test/renderWithProviders.tsx
A	src/test/role-routes.test.tsx
A	src/test/setup.ts
A	src/types/.gitkeep
A	src/types/auth.ts
A	src/utils/.gitkeep
A	src/utils/cn.ts
A	src/utils/date.ts
M	vite.config.ts
~~~
