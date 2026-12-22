/* RMTLakeDB (DB3) Data Catalog — Metadata (v0.4)
 * 8 Business Groups · 44 views in schema bi_pm
 * Includes complete 9-company sample rows for dynamic company filtering
 * and supports live metadata / per-company sample override via harvest.json.
 */
(function () {
  const CO9 = [
    {tab: 'ROC', names: ['ROC'], codes: ['0470'], buAliases: ['ROC', 'Olefins'], full: 'RAYONG OLEFINS CO., LTD.', ppl: '0470', pl: '0470', sec: 'HD1', cc: '04701042', mo: '4010023456', mn: '2010004512', eq: '000000000010023456', fl: '0470-HD1-P101', wc: 'MECH-HD1', pg: 'ME1'},
    {tab: 'MOC', names: ['MOC'], codes: ['7850'], buAliases: ['MOC', 'Olefins'], full: 'MAP TA PHUT OLEFINS', ppl: '7850', pl: '7850', sec: 'CCS', cc: '78501021', mo: '4020011890', mn: '2020003104', eq: '000000000020004410', fl: '7850-CCS-GD312', wc: 'INST-CCS', pg: 'IE1'},
    {tab: 'TPE', names: ['TPE'], codes: ['0100'], buAliases: ['TPE', 'Polymer', 'Poly'], full: 'THAI POLYETHYLENE', ppl: '0100', pl: '0100', sec: 'LD1', cc: '01000501', mo: '4030005512', mn: '2030001920', eq: '000000000030007788', fl: '0100-LD1-M205', wc: 'ELEC-LD1', pg: 'EM1'},
    {tab: 'MMA', names: ['TMMA'], codes: ['1190'], buAliases: ['MMA', 'TMMA'], full: 'THAI MMA CO., LTD.', ppl: '1190', pl: '1190', sec: 'B01', cc: '11909121', mo: '4040000877', mn: '2040000811', eq: '000000000040000321', fl: '1190-B01-E201', wc: 'MECH-B01', pg: 'ME2'},
    {tab: 'MRR', names: ['MTT', 'RTC'], codes: ['1050', '0790'], buAliases: ['MRR', 'MTT', 'RTC'], full: 'MTT (Map Ta Phut Tank) + RTC', rollup: true, ppl: '1050', pl: '1050', sec: 'TK1', cc: '10502110', mo: '4050004120', mn: '2050002210', eq: '000000000050001122', fl: '1050-TK1-P301', wc: 'MECH-TK1', pg: 'ME1'},
    {tab: 'CPD', names: ['GSC', 'ICO'], codes: ['6140', '2220'], buAliases: ['CPD', 'GSC', 'ICO'], full: 'GSC (Grand Siam) + ICO (SCG ICO)', rollup: true, ppl: '6140', pl: '6140', sec: 'CP1', cc: '61401201', mo: '4060007731', mn: '2060003408', eq: '000000000060004890', fl: '6140-CP1-EX02', wc: 'MECH-CP1', pg: 'ME1'},
    {tab: 'RIL', names: ['RIL'], codes: ['1160'], buAliases: ['RIL'], full: 'RAYONG INDUSTRIAL LAND', ppl: '1160', pl: '1160', sec: 'UT1', cc: '11601010', mo: '4070001188', mn: '2070000950', eq: '000000000010023456', fl: '1160-UT1-CW05', wc: 'MECH-UT1', pg: 'ME1'},
    {tab: 'TPC', names: ['TPC'], codes: ['5260'], buAliases: ['TPC', 'Vinyl'], full: 'THAI PLASTIC AND CHEMICALS', ppl: '5260', pl: '5260', sec: 'PVC', cc: '52604100', mo: '4080009340', mn: '2080004815', eq: '000000000070002211', fl: '5260-PVC-R102', wc: 'MECH-PVC', pg: 'ME1'},
    {tab: 'TPR', names: ['TPR'], codes: ['7790'], buAliases: ['TPR'], full: 'THAI PET RESIN', ppl: '7790', pl: '7790', sec: 'PET', cc: '77901102', mo: '4090002265', mn: '2090001344', eq: '000000000010023456', fl: '7790-PET-P410', wc: 'MECH-PET', pg: 'ME1'}
  ];

  // Expand all 11 SAP company codes (including both codes of rollup groups MRR & CPD)
  const UNITS = [
    {code: '0470', name: 'ROC', full: 'RAYONG OLEFINS CO., LTD.', bu: 'ROC', buGrp: 'Olefins', sec: 'HD1', loc: 'HDPE-1', cc: '04701042', mo: '4010023456', mn: '2010004512', eq: '000000000010023456', fl: '0470-HD1-P101', wc: 'MECH-HD1', pg: 'ME1', mat: '100234567', matDesc: 'MECHANICAL SEAL 2IN', res: '900102341', po: '4500123456', pr: '1001234567', mp: '300001101', tl: 'TL-PUMP-01', vnd: 'V100041', vndName: 'Vendor A (sample)', amt: '18450.00'},
    {code: '7850', name: 'MOC', full: 'MAP TA PHUT OLEFINS', bu: 'MOC', buGrp: 'Olefins', sec: 'CCS', loc: 'CRACKER-2', cc: '78501021', mo: '4020011890', mn: '2020003104', eq: '000000000020004410', fl: '7850-CCS-GD312', wc: 'INST-CCS', pg: 'IE1', mat: '100512990', matDesc: 'CONTROL VALVE TRIM', res: '900102488', po: '4500124001', pr: '1001239001', mp: '300001245', tl: 'TL-VALV-02', vnd: 'V100052', vndName: 'Vendor B (sample)', amt: '12300.00'},
    {code: '0100', name: 'TPE', full: 'THAI POLYETHYLENE', bu: 'Polymer', buGrp: 'Polymer', sec: 'LD1', loc: 'LDPE-1', cc: '01000501', mo: '4030005512', mn: '2030001920', eq: '000000000030007788', fl: '0100-LD1-M205', wc: 'ELEC-LD1', pg: 'EM1', mat: '100877120', matDesc: 'BEARING 6312 C3', res: '900102610', po: '4500125020', pr: '1001240555', mp: '300002210', tl: 'TL-MOTR-03', vnd: 'V100063', vndName: 'Vendor B (sample)', amt: '7420.50'},
    {code: '1190', name: 'TMMA', full: 'THAI MMA CO., LTD.', bu: 'MMA', buGrp: 'MMA', sec: 'B01', loc: 'MMA-1', cc: '11909121', mo: '4040000877', mn: '2040000811', eq: '000000000040000321', fl: '1190-B01-E201', wc: 'MECH-B01', pg: 'ME2', mat: 'W2000145', matDesc: 'EXCHANGER GASKET KIT', res: '900102755', po: '4500125570', pr: '1001241200', mp: '300002890', tl: 'TL-HXCH-04', vnd: 'V100074', vndName: 'Vendor C (sample)', amt: '45200.00'},
    {code: '1050', name: 'MTT', full: 'MAP TA PHUT TANK TERMINAL', bu: 'MRR', buGrp: 'MRR', sec: 'TK1', loc: 'TANK-FARM-1', cc: '10502110', mo: '4050004120', mn: '2050002210', eq: '000000000050001122', fl: '1050-TK1-P301', wc: 'MECH-TK1', pg: 'ME1', mat: '100234567', matDesc: 'TANK PUMP SEAL KIT', res: '900102890', po: '4500126110', pr: '1001242310', mp: '300003105', tl: 'TL-PUMP-01', vnd: 'V100085', vndName: 'Vendor D (sample)', amt: '18500.00'},
    {code: '0790', name: 'RTC', full: 'RAYONG TERMINAL CO., LTD.', bu: 'MRR', buGrp: 'MRR', sec: 'JET', loc: 'JETTY-2', cc: '07903015', mo: '4050004899', mn: '2050002588', eq: '000000000020004410', fl: '0790-JET-V104', wc: 'INST-JET', pg: 'IE1', mat: '100512990', matDesc: 'LOADING ARM VALVE KIT', res: '900102944', po: '4500126420', pr: '1001242890', mp: '300003340', tl: 'TL-VALV-02', vnd: 'V100085', vndName: 'Vendor D (sample)', amt: '9800.00'},
    {code: '6140', name: 'GSC', full: 'GRAND SIAM COMPOSITES', bu: 'CPD', buGrp: 'CPD', sec: 'CP1', loc: 'COMP-LINE-1', cc: '61401201', mo: '4060007731', mn: '2060003408', eq: '000000000060004890', fl: '6140-CP1-EX02', wc: 'MECH-CP1', pg: 'ME1', mat: 'W2000891', matDesc: 'EXTRUDER GEARBOX SEAL', res: '900103012', po: '4500126800', pr: '1001243400', mp: '300003710', tl: 'TL-EXTR-05', vnd: 'V100096', vndName: 'Vendor E (sample)', amt: '27500.00'},
    {code: '2220', name: 'ICO', full: 'SCG ICO POLYMER', bu: 'CPD', buGrp: 'CPD', sec: 'IC1', loc: 'ICO-LINE-2', cc: '22201405', mo: '4060007902', mn: '2060003690', eq: '000000000030007788', fl: '2220-IC1-BL09', wc: 'ELEC-IC1', pg: 'EM1', mat: '100877120', matDesc: 'V-BELT SPB 2500', res: '900103150', po: '4500126950', pr: '1001243912', mp: '300004012', tl: 'TL-MOTR-03', vnd: 'V100052', vndName: 'Vendor B (sample)', amt: '4150.00'},
    {code: '1160', name: 'RIL', full: 'RAYONG INDUSTRIAL LAND', bu: 'RIL', buGrp: 'RIL', sec: 'UT1', loc: 'UTILITY-1', cc: '11601010', mo: '4070001188', mn: '2070000950', eq: '000000000010023456', fl: '1160-UT1-CW05', wc: 'MECH-UT1', pg: 'ME1', mat: '100234567', matDesc: 'CW PUMP COUPLING', res: '900103288', po: '4500127120', pr: '1001244105', mp: '300004500', tl: 'TL-PUMP-01', vnd: 'V100041', vndName: 'Vendor A (sample)', amt: '12000.00'},
    {code: '5260', name: 'TPC', full: 'THAI PLASTIC AND CHEMICALS', bu: 'Vinyl', buGrp: 'Vinyl', sec: 'PVC', loc: 'PVC-PLANT-2', cc: '52604100', mo: '4080009340', mn: '2080004815', eq: '000000000070002211', fl: '5260-PVC-R102', wc: 'MECH-PVC', pg: 'ME1', mat: 'W2000145', matDesc: 'REACTOR AGITATOR SEAL', res: '900103410', po: '4500127540', pr: '1001244680', mp: '300004820', tl: 'TL-REAC-06', vnd: 'V100074', vndName: 'Vendor C (sample)', amt: '64000.00'},
    {code: '7790', name: 'TPR', full: 'THAI PET RESIN', bu: 'TPR', buGrp: 'TPR', sec: 'PET', loc: 'PET-LINE-1', cc: '77901102', mo: '4090002265', mn: '2090001344', eq: '000000000010023456', fl: '7790-PET-P410', wc: 'MECH-PET', pg: 'ME1', mat: '100877120', matDesc: 'PET PUMP BEARING SET', res: '900103555', po: '4500127890', pr: '1001245011', mp: '300005118', tl: 'TL-PUMP-01', vnd: 'V100052', vndName: 'Vendor B (sample)', amt: '8900.00'}
  ];

  window.CATALOG = {
    version: '0.4',
    updated: '2026-12-22',
    about: 'Data Catalog สำหรับฐานข้อมูล RMTLAKEDB (DB3) ครอบคลุม 8 กลุ่มงาน 44 views ใน schema bi_pm (รวม Common Master, Master Asset, ใบแจ้งงาน/ใบสั่งงาน, Cost, PR/PO, Sparepart/Material, EPR/IAR และ KPI) พร้อมตัวอย่างข้อมูลฟิลเตอร์ตามบริษัทครบทั้ง 9 กลุ่มบริษัท',
    source: {
      database: 'RMTLAKEDB',
      schema: 'bi_pm',
      schemaPrefixes: ['bi_pm', 'bi.pm'],
      dboTablePrefixes: ['KPI', 'MS_KPI'],
      endpoint: 'xxxxxxxx.datawarehouse.fabric.microsoft.com',
      endpointNote: 'ชื่อ server จริงขอได้จาก Data Custodian (ทีม Fabric) หลังได้รับอนุมัติสิทธิ์ — ไม่เผยแพร่ใน catalog'
    },

    /* 8 Business Groups matching RMTLakeDB bi_pm architecture */
    domains: [
      {
        id: 'common_master',
        th: 'Common Master',
        short: 'Common Master',
        color: '#d97706',
        scope: 'bi_pm',
        desc: 'ข้อมูลหลักกลางอ้างอิงร่วมทุกสายงาน (Company, Cost Center, Cost Element, Location, Activity Type, Object Type, Planner Group, Plant Section, Vendor, Work Center)',
        owner: 'หัวหน้าฝ่ายวางแผนซ่อมบำรุง (รอยืนยัน)',
        steward: 'ทีม Master Data & Maintenance Planning'
      },
      {
        id: 'master_asset',
        th: 'Master Asset',
        short: 'Master Asset',
        color: '#ea580c',
        scope: 'bi_pm',
        desc: 'ข้อมูลทะเบียนเครื่องจักร ตำแหน่งติดตั้ง (Equipment / Functional Location) และแผนบำรุงรักษาเชิงป้องกัน (Task List & Maintenance Plan)',
        owner: 'หัวหน้าฝ่าย Reliability (รอยืนยัน)',
        steward: 'ทีม Asset Data & PM Planning'
      },
      {
        id: 'mn_mo',
        th: 'ใบแจ้งงาน & ใบสั่งงาน (MN / MO)',
        short: 'ใบแจ้งงาน / MO',
        color: '#2563eb',
        scope: 'bi_pm',
        desc: 'วงจรแจ้งซ่อมและสั่งงานซ่อม (Notification & Maintenance Order) โดยตารางหลักที่แนะนำคือ vMNConclusion และ vMOConclusion',
        owner: 'หัวหน้าฝ่ายวางแผนซ่อมบำรุง (รอยืนยัน)',
        steward: 'ทีม Maintenance Planning'
      },
      {
        id: 'cost',
        th: 'Cost & Budget (VC / FOH)',
        short: 'Cost',
        color: '#059669',
        scope: 'bi_pm',
        desc: 'ติดตามค่าใช้จ่ายซ่อมบำรุงทุก BU (V_CostMonitoring_All_BU) และค่าใช้จ่ายคงที่ FOH จริงเทียบแผน (V_Cost_FOH_Actual / Plan)',
        owner: 'Controller ฝ่ายบัญชีต้นทุน (รอยืนยัน)',
        steward: 'ทีม Cost Control'
      },
      {
        id: 'procure',
        th: 'PR / PO',
        short: 'PR / PO',
        color: '#0891b2',
        scope: 'bi_pm',
        desc: 'ติดตามสถานะการจัดซื้อตั้งแต่ใบขอซื้อ (PR) ใบสั่งซื้อ (PO) การรับของ (GR) จนถึงใบแจ้งหนี้ (Invoice)',
        owner: 'หัวหน้าฝ่ายจัดซื้อ (รอยืนยัน)',
        steward: 'ทีม Procurement Data'
      },
      {
        id: 'sparepart',
        th: 'Sparepart & Material',
        short: 'Sparepart',
        color: '#0d9488',
        scope: 'bi_pm',
        desc: 'ข้อมูลอะไหล่และคลังพัสดุ: การเบิกจอง (Reservation), ยอดคงคลัง (Stock Balance/Enhance), การเคลื่อนไหว, BOM, PO Text และ Aging',
        owner: 'หัวหน้าฝ่ายคลังพัสดุ / วางแผนอะไหล่ (รอยืนยัน)',
        steward: 'ทีม Inventory & Sparepart Control'
      },
      {
        id: 'reliability',
        th: 'Reliability (EPR / IAR)',
        short: 'EPR / IAR',
        color: '#db2777',
        scope: 'bi_pm',
        desc: 'รายงานปัญหาอุปกรณ์และการหยุดโรงงาน (EPR) และรายงานเหตุผิดปกติด้านความปลอดภัย/สิ่งแวดล้อม (IAR)',
        owner: 'หัวหน้าฝ่าย Reliability (รอยืนยัน)',
        steward: 'ทีม Reliability'
      },
      {
        id: 'kpi',
        th: 'KPI (bi_pm)',
        short: 'KPI',
        color: '#7c3aed',
        scope: 'bi_pm',
        desc: 'ตัวเลข KPI รายเดือนระดับผู้บริหารใน schema bi_pm: MT Cost, Safety และ Uptime Loss',
        owner: 'ฝ่าย Performance Management (รอยืนยัน)',
        steward: 'ผู้จัดทำรายงาน KPI'
      },
      {
        id: 'other_bipm',
        th: 'ตาราง bi_pm อื่นๆ (ดึงเพิ่มจาก DB)',
        short: 'Other bi_pm',
        color: '#64748b',
        scope: 'bi_pm',
        desc: 'ตาราง/view อื่นๆ ที่ดึงพบใหม่จาก RMTLAKEDB และรอจัดกลุ่ม',
        owner: 'Data Custodian',
        steward: 'ทีม Fabric / Data Governance'
      }
    ],

    autoGroupRules: [
      {domain: 'kpi', sub: 'KPI', re: '(kpi)'},
      {domain: 'common_master', sub: 'Common Master', re: '(ms_cat_|dim_|master_co|costctr|cost_element|planner|plantsection|vendor|workctr|objtype|location)'},
      {domain: 'master_asset', sub: 'Master Asset', re: '(eqmaster|flmaster|tasklist|mpitem|mpobj|mpschedule|maintplan)'},
      {domain: 'mn_mo', sub: 'MN / MO', re: '(^v?mn|^v?mo|notif|order|backlog)'},
      {domain: 'cost', sub: 'Cost', re: '(cost|foh|budget|spend|actual|plan)'},
      {domain: 'procure', sub: 'PR / PO', re: '(pr_po|procure|purch)'},
      {domain: 'sparepart', sub: 'Sparepart', re: '(reserv|stock|movement|matpo|matspec|matbom|aging|spare|material)'},
      {domain: 'reliability', sub: 'Reliability', re: '(epr|iar|rel|incident|shutdown)'}
    ],

    patterns: [
      {id: 'company', home: 'vMS_CAT_Company', re: '^\\d{4}$', label: 'Company Code (4 หลัก)', w: 16},
      {id: 'coname', home: 'vMS_CAT_Company', re: '^(ROC|MOC|TPE|TMMA|MMA|MTT|RTC|GSC|ICO|RIL|TPC|TPR|MRR|CPD)$', label: 'ชื่อย่อบริษัท', w: 16},
      {id: 'cc', home: 'vMS_CAT_CostCtr', re: '^\\d{8}$', label: 'Cost Center (8 หลัก = Company Code + 4)', w: 12},
      {id: 'mn', home: 'vMNConclusion', re: '^0*20\\d{8}$', label: 'เลขใบแจ้งงาน (MN / Notification)', w: 18},
      {id: 'order', home: 'vMOConclusion', re: '^0*40\\d{8}$', label: 'เลขใบสั่งงานซ่อม (MO / PM Order)', w: 18},
      {id: 'res', home: 'vReservation', re: '^90\\d{7}$', label: 'เลขใบเบิกจองอะไหล่ (Reservation)', w: 18},
      {id: 'mp', home: 'vMPScheduleOrder', re: '^30\\d{7}$', label: 'เลขแผนซ่อม (Maintenance Plan)', w: 16},
      {id: 'po', home: 'vPR_PO_Status', re: '^45\\d{8}(-\\d+)?$', label: 'เลขใบสั่งซื้อ PO', w: 18},
      {id: 'pr', home: 'vPR_PO_Status', re: '^10\\d{8}$', label: 'เลขใบขอซื้อ PR', w: 18},
      {id: 'ce', home: 'vMS_CAT_Cost_Element', re: '^0*5\\d{5}$', label: 'Cost Element / GL (เช่น 521001)', w: 16},
      {id: 'act', home: 'vMS_CAT_MT_CostType', re: '^Z(0[1-6]|2[1-8]|4\\d|5[0-2]|6[1-3]|71|8[12]|99|A[1-4])$', label: 'PM Activity Type (ประเภทงานซ่อม)', w: 18},
      {id: 'mostat', home: 'vMOConclusion', re: '^(INIT|PLND|INPR|WMAT|WMAN|RSCH|WAQC|WAPR|WTPR|PLAN|REDY|WPSD|WPCN|WTPO|RCLS|WACD|CLSD|TECO|OSNO|NOPR|NOCO)$', label: 'สถานะใบแจ้งงาน/ใบสั่งงาน', w: 18},
      {id: 'pg', home: 'vMS_CAT_PlannerGrp', re: '^(ME[12RS]|EM[12]|IE[12]|IM[12]|AM[12]|PM[12]|SFT|OP1)$', label: 'Planner Group', w: 16},
      {id: 'eq', home: 'vEQMaster', re: '^0{6,}\\d{6,}$', label: 'เลข Equipment (มี 0 นำหน้ายาว)', w: 14},
      {id: 'fl', home: 'vFLMaster', re: '^\\d{4}-[A-Z0-9]+-[A-Z0-9-]+$', label: 'Functional Location', w: 14},
      {id: 'mat', home: 'vMatSpec', re: '^(W\\d{6,}|1\\d{8})$', label: 'Material Number (W = มีสัญญา)', w: 12},
      {id: 'vnd', home: 'vMS_CAT_Vendor', re: '^V\\d{6}$', label: 'รหัสผู้ขาย (Vendor Code)', w: 14},
      {id: 'abc', home: 'vEQMaster', re: '^[ABC+]$', label: 'ABC indicator (ความสำคัญเครื่องจักร)', w: 6},
      {id: 'epr', home: 'vMtEPRTrn', re: '^EPR', label: 'เลขเอกสาร EPR', w: 18},
      {id: 'iar', home: 'vMtIARTrn', re: '^IAR', label: 'เลขเอกสาร IAR', w: 18},
      {id: 'level', home: 'vMtIARTrn', re: '^Level\\s?[123]', label: 'ระดับความรุนแรง', w: 12},
      {id: 'date', re: '^(19|20)\\d{2}-?\\d{2}-?\\d{2}$', label: 'วันที่', w: 3},
      {id: 'section', home: 'vMS_CAT_PlannerGrp', re: '^(ME|MER|MES|EE|IE|ROI)$', label: 'Section / ส่วนงาน', w: 10}
    ],

    examples: ['0470', '2010004512', '4010023456', 'Z41', '521001', '900102341', 'PR Wait Release', '100234567', 'shutdown'],

    questions: [
      {q: 'ติดตามค่าซ่อมบำรุงจริง & งบประมาณทุก BU', why: 'ตารางหลักรวมค่าซ่อมทุก BU เชื่อม Cost Center และ Cost Element', t: ['V_CostMonitoring_All_BU', 'V_Cost_FOH_Actual', 'V_Cost_FOH_Plan']},
      {q: 'สรุปใบแจ้งงานซ่อม (Notification) ทั้งหมด', why: 'ตารางเด่นสำหรับดูหัวใบแจ้งงาน สถานะ และเลข MO ที่เปิดต่อ', t: ['vMNConclusion', 'vMNTask', 'vMNActivity']},
      {q: 'สรุปใบสั่งงานซ่อม (MO), สถานะ และ Backlog', why: 'ตารางเด่นของใบสั่งงานพร้อมค่าแรง/อะไหล่ และตาราง Backlog แยกเฉพาะ', t: ['vMOConclusion', 'vMOBacklog', 'vMOComponent']},
      {q: 'PR / PO ค้างอนุมัติ หรือรอรับของ', why: 'สถานะจัดซื้อทุกขั้นตั้งแต่ PR ถึง GR และใบแจ้งหนี้', t: ['vPR_PO_Status', 'vMS_CAT_Vendor']},
      {q: 'สต็อกอะไหล่ การเบิกจอง และ Aging', why: 'เช็กยอดคงคลัง ใบจองอะไหล่ การเบิกจ่าย และอะไหล่ค้างสต็อก', t: ['vStockBalance', 'vReservation', 'vAgingMovement']},
      {q: 'แผน PM, Task List และทะเบียนเครื่องจักร', why: 'ดูทะเบียน Equipment/FL พร้อมรายการแผน PM และรอบการออก MO', t: ['vEQMaster', 'vMPScheduleOrder', 'vTaskList']},
      {q: 'ปัญหาเครื่องจักร (EPR) และเหตุ Safety (IAR)', why: 'รายงานอุปกรณ์เสีย/Shutdown และเหตุผิดปกติ Safety/Environment', t: ['vMtEPRTrn', 'vMtIARTrn']},
      {q: 'KPI รายเดือน: MT Cost, Safety, Uptime Loss', why: 'ตัวเลข KPI สรุปรายเดือนระดับ BU ใน schema bi_pm', t: ['vMS_KPI_MTCost', 'vMS_KPI_Safety', 'vMS_KPI_Uptimeloss']}
    ],

    master: {
      table: 'bi_pm.vMS_CAT_Company',
      note: 'Company Code ซ้ำได้ใน master (ควรใช้ DISTINCT / MIN เพื่อกันยอดเบิ้ล) · ทุกตารางหลักในกลุ่ม Common Master อยู่ใน schema bi_pm และเชื่อมกับ fact ด้วย Company Code / Plant'
    },

    companies: CO9.map(({tab, names, codes, buAliases, full, rollup, ppl, pl}) => ({tab, names, codes, buAliases, full, rollup, ppl, pl})),

    plantNotes: [
      '<b>Plant ในตาราง SAP</b> (<code>V_CostMonitoring_All_BU.Plant</code>, <code>vPR_PO_Status.Plant</code>, <code>vStockBalance.Plant</code>) คือรหัส plant (WERKS) ใช้กรองระดับโรงงานภายในบริษัท',
      '<b>Plant ใน EPR / IAR</b> (<code>vMtEPRTrn.Plant</code>, <code>vMtIARTrn.Plant</code>) เป็น<b>ข้อความชื่อบริษัท</b> ให้กรองด้วย <code>CompanyCode</code> / <code>RequesterCompanyCode</code> แทน',
      '<b>Plant_ ในตาราง KPI</b> (<code>bi_pm.vMS_KPI_*</code>) คือ BU ระดับรายงาน เช่น Vinyl, Polymer, MMA, ROC, MOC, MRR, CPD',
      '<b>PlantSection</b> (เช่น HD1, CCS, LD1, B01, PVC) คือหน่วยผลิตย่อย สามารถดูตารางอ้างอิงกลางได้ที่ <code>bi_pm.vMS_CAT_PlantSection</code>',
      'ตัวอย่างข้อมูลในหน้าเว็บกรองตามบริษัทที่เลือกได้ครบทั้ง 9 กลุ่มบริษัท และจะเปลี่ยนเป็นข้อมูลจริงอัตโนมัติเมื่อโหลด <code>harvest.json</code>'
    ],
    coRecommend: [
      'สร้าง view <code>bi_pm.vDim_Company</code> หนึ่งแถวต่อ Company Code (dedupe จาก vMS_CAT_Company) พร้อม CompanyShortName และ BU group',
      'ใน Power BI ให้ทุก fact เชื่อมกับ dimension นี้ผ่านคอลัมน์ company แล้วตั้ง Row-level security ตาม Company Code:'
    ],
    rlsDax: "-- Power BI role \"Company access\" on table vDim_Company\nVAR me = USERPRINCIPALNAME()\nRETURN\n    vDim_Company[Company Code]\n        IN CALCULATETABLE ( VALUES ( UserCompany[Company Code] ), UserCompany[UPN] = me )",

    tables: [
      /* ══════════════════ 1. COMMON MASTER (10) ══════════════════ */
      {id: 'vMS_CAT_Company', name: 'vMS_CAT_Company', schema: 'bi_pm', domain: 'common_master', sub: 'Company', cert: 'certified', cls: 'internal',
        th: 'Master บริษัท (Company)', en: 'Company master', tags: ['company', 'บริษัท', 'master', 'plant', 'BUKRS'],
        desc: 'ตารางแปลง Company Code (SAP BUKRS) เป็นชื่อย่อและชื่อเต็มของบริษัท ใช้เป็นมิติกลางของทุกตาราง',
        grain: '1 แถวต่อ Company Code (ควร SELECT DISTINCT)', co: 'Company Code', coMode: 'direct', pl: 'Maint. Plant', date: '', src: 'SAP T001', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['Company Code อาจซ้ำ ให้ SELECT DISTINCT [Company Code],[Company Name] ก่อน join เพื่อกันยอดเบิ้ล'],
        cols: [
          {n: 'Company Code', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'PK', p: 'company'},
          {n: 'Company Name', b: 'ชื่อย่อบริษัท', t: 'varchar(100)', sap: '', p: 'coname'},
          {n: 'Full Company Name', b: 'ชื่อเต็มบริษัท', t: 'varchar(255)', sap: 'BUTXT'},
          {n: 'Maint. Planning plant', b: 'Plant ที่วางแผนซ่อม', t: 'varchar(10)', sap: 'IWERK'},
          {n: 'Maint. Plant', b: 'Plant ที่ทำงานซ่อม', t: 'varchar(10)', sap: 'SWERK'}
        ],
        rows: UNITS.map(u => [u.code, u.name, u.full, u.code, u.code])},

      {id: 'vMS_CAT_CostCtr', name: 'vMS_CAT_CostCtr', schema: 'bi_pm', domain: 'common_master', sub: 'Cost Center', cert: 'curated', cls: 'internal',
        th: 'Master ศูนย์ต้นทุน (Cost Center → BU)', en: 'Cost center master', tags: ['cost center', 'BU', 'ศูนย์ต้นทุน', 'KOSTL'],
        desc: 'แปลง Cost Center เป็น BU ใช้จัดกลุ่มค่าใช้จ่ายทั้ง VC และ FOH',
        grain: '1 แถวต่อ Cost Center', co: '', coMode: 'prefix', coCol: 'Cost Center', pl: '', date: '', src: 'SAP CSKS + BU mapping', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['4 หลักแรกของ Cost Center คือ Company Code', 'Cost Center ซ้ำได้ ให้ใช้ MIN(BU) GROUP BY [Cost Center]'],
        cols: [
          {n: 'Cost Center', b: 'ศูนย์ต้นทุน (4 หลักแรก = Company Code)', t: 'varchar', sap: 'KOSTL', k: 'PK', p: 'cc'},
          {n: 'BU', b: 'หน่วยธุรกิจ', t: 'varchar'},
          {n: 'Cost Center Name', b: 'ชื่อศูนย์ต้นทุน', t: 'varchar', sap: 'LTEXT'}
        ],
        rows: UNITS.map(u => [u.cc, u.bu, `${u.name} Maintenance ${u.sec}`])},

      {id: 'vMS_CAT_Cost_Element', name: 'vMS_CAT_Cost_Element', schema: 'bi_pm', domain: 'common_master', sub: 'Cost Element', cert: 'curated', cls: 'internal',
        th: 'Master บัญชีต้นทุน (Cost Element)', en: 'Cost element master', tags: ['cost element', 'GL', 'บัญชีต้นทุน', 'KSTAR', '521001'],
        desc: 'รหัสบัญชีต้นทุน (Cost Element / GL) พร้อมชื่อและหมวดค่าใช้จ่าย เช่น Stocked Spare, Service, FOH',
        grain: '1 แถวต่อ Cost Element', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP CSKA / CSKU', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['521001–521003 = Spare parts stocked · 521101 = Maintenance service · 521999 = Direct material', 'ตัดรหัสขึ้นต้น 00009 ออกในรายงาน VC'],
        cols: [
          {n: 'Cost Element', b: 'รหัสบัญชีต้นทุน', t: 'varchar(10)', sap: 'KSTAR', k: 'PK', p: 'ce'},
          {n: 'Cost Element Name', b: 'ชื่อบัญชีต้นทุน', t: 'varchar(100)', sap: 'LTEXT'},
          {n: 'Cost Group', b: 'กลุ่มค่าใช้จ่าย (VC / FOH)', t: 'varchar(30)'}
        ],
        rows: [
          ['521001', 'Spare parts - Stocked', 'VC - Material'],
          ['521002', 'Consumable & Bearing', 'VC - Material'],
          ['521101', 'Maintenance Service', 'VC - Service'],
          ['521999', 'Material Direct (No Contract)', 'VC - Direct'],
          ['531010', 'Fixed Overhead - Labor', 'FOH'],
          ['532200', 'Fixed Overhead - Facility', 'FOH']
        ]},

      {id: 'vMS_CAT_Location', name: 'vMS_CAT_Location', schema: 'bi_pm', domain: 'common_master', sub: 'Location', cert: 'curated', cls: 'internal',
        th: 'Master พื้นที่ติดตั้ง (Location)', en: 'Plant location master', tags: ['location', 'พื้นที่', 'STORT', 'plant'],
        desc: 'รหัสและชื่อพื้นที่ (Location) ภายในแต่ละ Plant สำหรับระบุตำแหน่งเครื่องจักรและงานซ่อม',
        grain: '1 แถวต่อ Plant × Location', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: '', src: 'SAP T499S', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS', k: 'PK'},
          {n: 'Location', b: 'รหัสพื้นที่', t: 'varchar(20)', sap: 'STORT', k: 'PK'},
          {n: 'LocationName', b: 'ชื่อพื้นที่', t: 'varchar(100)', sap: 'KTEXT'}
        ],
        rows: UNITS.map(u => [u.code, u.code, u.loc, `${u.name} Area ${u.loc}`])},

      {id: 'vMS_CAT_MT_CostType', name: 'vMS_CAT_MT_CostType', schema: 'bi_pm', domain: 'common_master', sub: 'Activity Type', cert: 'curated', cls: 'internal',
        th: 'Master ประเภทงานซ่อม (Activity Type)', en: 'PM activity type to cost category', tags: ['activity type', 'PM', 'CM', 'breakdown', 'ประเภทงาน'],
        desc: 'แปลง PM Activity Type (Z01…ZA4) เป็นหมวดค่าซ่อม เช่น PM Routine, Breakdown, Cleaning และกลุ่ม PM / CM',
        grain: '1 แถวต่อ Activity Type', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP T353I', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['ชื่อคอลัมน์อาจมีช่องว่าง 2 ช่อง: [MT Cost  Type] และค่ามีช่องว่างท้าย เช่น \'4.Breakdown \' ให้ RTRIM ก่อนเทียบ'],
        cols: [
          {n: 'PM Activity Type', b: 'ประเภทงานซ่อม', t: 'varchar', sap: 'ILART', k: 'PK', p: 'act'},
          {n: 'MT Cost  Type', b: 'หมวดค่าซ่อม', t: 'varchar'},
          {n: 'MT Cost  Type_2', b: 'หมวดย่อย (Time / Condition base)', t: 'varchar'},
          {n: 'Order Type Group', b: 'PM หรือ CM', t: 'varchar'}
        ],
        rows: [
          ['Z01', '1.PM Routine', 'PM Time Base', 'PM'],
          ['Z02', '2.PM Inspection', 'PM Time Base', 'PM'],
          ['Z03', '3.PM Condition Base', 'PM Condition Base', 'PM'],
          ['Z41', '4.Breakdown', '', 'CM'],
          ['Z61', '7.Cleaning', '', 'CM'],
          ['Z71', '8.Modification', '', 'CM']
        ]},

      {id: 'vMS_CAT_ObjType', name: 'vMS_CAT_ObjType', schema: 'bi_pm', domain: 'common_master', sub: 'Object Type', cert: 'curated', cls: 'internal',
        th: 'Master ประเภทเครื่องจักร (Object Type)', en: 'Technical object type master', tags: ['object type', 'objtype', 'EQART', 'ประเภทเครื่องจักร', 'pump', 'valve'],
        desc: 'คำอธิบายประเภทเครื่องจักร (Object Type) เช่น Centrifugal Pump, Heat Exchanger, Control Valve ใช้จัดกลุ่มวิเคราะห์ค่าซ่อมและความถี่เสีย',
        grain: '1 แถวต่อ Object Type', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP T370K', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ObjType', b: 'รหัสประเภทวัตถุ', t: 'varchar(20)', sap: 'EQART', k: 'PK'},
          {n: 'ObjTypeDesc', b: 'คำอธิบายประเภทเครื่องจักร', t: 'varchar(120)', sap: 'EARTX'},
          {n: 'AssetCategory', b: 'หมวดหลัก (Rotating/Static/Elec/Inst)', t: 'varchar(40)'}
        ],
        rows: [
          ['PUMP_CENT', 'Centrifugal Pump', 'Rotating'],
          ['COMPRESSOR', 'Process Compressor', 'Rotating'],
          ['EXCHANGER', 'Heat Exchanger', 'Static'],
          ['REACTOR', 'Process Reactor', 'Static'],
          ['CTRLVALVE', 'Control Valve', 'Instrument'],
          ['MOTOR_AC', 'AC Induction Motor', 'Electrical'],
          ['EXTRUDER', 'Polymer Extruder', 'Rotating'],
          ['TANK_STOR', 'Storage Tank', 'Static']
        ]},

      {id: 'vMS_CAT_PlannerGrp', name: 'vMS_CAT_PlannerGrp', schema: 'bi_pm', domain: 'common_master', sub: 'Planner Group', cert: 'curated', cls: 'internal',
        th: 'Master กลุ่มผู้วางแผน (Planner Group → Section)', en: 'Planner group master', tags: ['planner', 'section', 'ส่วนงาน', 'ME', 'EE', 'IE'],
        desc: 'แปลงกลุ่มผู้วางแผน (Planner Group) เป็นส่วนงาน ME / EE / IE / ROI แยกตามบริษัท',
        grain: '1 แถวต่อ Planner Group ต่อบริษัท', co: 'Company Code', coMode: 'direct', pl: '', date: '', src: 'SAP T024I', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['Planner Group ซ้ำข้ามบริษัทได้ ต้อง join คู่กับ Company Code เสมอ'],
        cols: [
          {n: 'Planner Group', b: 'กลุ่มผู้วางแผน', t: 'varchar', sap: 'INGRP', k: 'PK', p: 'pg'},
          {n: 'Section', b: 'ส่วนงาน', t: 'varchar', p: 'section'},
          {n: 'Company Code', b: 'รหัสบริษัท', t: 'varchar', sap: 'BUKRS', k: 'PK', p: 'company'},
          {n: 'Company', b: 'ชื่อย่อบริษัท', t: 'varchar', p: 'coname'},
          {n: 'Planner Grp Description', b: 'คำอธิบาย', t: 'varchar'}
        ],
        rows: UNITS.map(u => [u.pg, u.pg.startsWith('ME') ? 'ME' : u.pg.startsWith('IE') ? 'IE' : 'EE', u.code, u.name, `${u.name} ${u.pg} Planning`])},

      {id: 'vMS_CAT_PlantSection', name: 'vMS_CAT_PlantSection', schema: 'bi_pm', domain: 'common_master', sub: 'Plant Section', cert: 'curated', cls: 'internal',
        th: 'Master หน่วยผลิตย่อย (Plant Section)', en: 'Plant section master', tags: ['plant section', 'หน่วยผลิต', 'BEBER', 'HD1', 'CCS'],
        desc: 'รหัสและชื่อหน่วยผลิตย่อย (Plant Section) ภายในแต่ละโรงงาน พร้อมผู้รับผิดชอบพื้นที่',
        grain: '1 แถวต่อ Plant × Plant Section', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: '', src: 'SAP T357', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS', k: 'PK'},
          {n: 'PlantSection', b: 'รหัสหน่วยผลิตย่อย', t: 'varchar(10)', sap: 'BEBER', k: 'PK'},
          {n: 'PlantSectionDesc', b: 'ชื่อหน่วยผลิต', t: 'varchar(100)', sap: 'FING'}
        ],
        rows: UNITS.map(u => [u.code, u.code, u.sec, `${u.name} Unit ${u.sec}`])},

      {id: 'vMS_CAT_Vendor', name: 'vMS_CAT_Vendor', schema: 'bi_pm', domain: 'common_master', sub: 'Vendor', cert: 'curated', cls: 'confidential',
        th: 'Master ผู้ขาย / ผู้รับเหมา (Vendor)', en: 'Vendor master', tags: ['vendor', 'supplier', 'ผู้ขาย', 'ผู้รับเหมา', 'LIFNR'],
        desc: 'ข้อมูลผู้ขายและผู้รับเหมาซ่อมบำรุง ใช้เชื่อมกับ PR/PO และค่าใช้จ่ายบริการ',
        grain: '1 แถวต่อ Vendor Code', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP LFA1 / LFB1', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'VendorCode', b: 'รหัสผู้ขาย', t: 'varchar(20)', sap: 'LIFNR', k: 'PK', p: 'vnd'},
          {n: 'VendorName', b: 'ชื่อผู้ขาย / ผู้รับเหมา', t: 'varchar(150)', sap: 'NAME1'},
          {n: 'VendorGroup', b: 'กลุ่มผู้ขาย', t: 'varchar(30)', sap: 'KTOKK'},
          {n: 'Country', b: 'ประเทศ', t: 'varchar(10)', sap: 'LAND1'}
        ],
        rows: [
          ['V100041', 'Vendor A (sample)', 'Local Service', 'TH'],
          ['V100052', 'Vendor B (sample)', 'Sparepart Supplier', 'TH'],
          ['V100063', 'Vendor C (sample)', 'Contract Maintenance', 'TH'],
          ['V100074', 'Vendor D (sample)', 'Specialty Mechanical', 'TH'],
          ['V100085', 'Vendor E (sample)', 'OEM Parts', 'JP']
        ]},

      {id: 'vMS_CAT_WorkCtr', name: 'vMS_CAT_WorkCtr', schema: 'bi_pm', domain: 'common_master', sub: 'Work Center', cert: 'curated', cls: 'internal',
        th: 'Master ทีมปฏิบัติงาน (Work Center)', en: 'Maintenance work center master', tags: ['work center', 'ARBPL', 'ทีมซ่อม', 'MECH', 'ELEC', 'INST'],
        desc: 'รหัสและรายละเอียดทีมช่าง / Work Center หลักที่รับผิดชอบงานซ่อมในแต่ละ Plant',
        grain: '1 แถวต่อ Plant × Work Center', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: '', src: 'SAP CRHD / CRTX', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS', k: 'PK'},
          {n: 'WorkCenter', b: 'รหัส Work Center', t: 'varchar(20)', sap: 'ARBPL', k: 'PK'},
          {n: 'WorkCenterDesc', b: 'ชื่อทีมช่าง', t: 'varchar(100)', sap: 'KTEXT'},
          {n: 'CostCenter', b: 'Cost Center ของทีม', t: 'varchar(20)', sap: 'KOSTL', k: 'FK', p: 'cc'}
        ],
        rows: UNITS.map(u => [u.code, u.code, u.wc, `${u.name} Team ${u.wc}`, u.cc])},

      /* ══════════════════ 2. MASTER ASSET (6) ══════════════════ */
      {id: 'vEQMaster', name: 'vEQMaster', schema: 'bi_pm', domain: 'master_asset', sub: 'Equipment', cert: 'curated', cls: 'internal',
        th: 'Master เครื่องจักร (Equipment)', en: 'Equipment master', tags: ['equipment', 'เครื่องจักร', 'อุปกรณ์', 'ABC', 'EQUNR'],
        desc: 'ทะเบียนเครื่องจักรรายตัว ประเภทวัตถุ (ObjType), Functional Location และระดับความสำคัญ ABC',
        grain: '1 แถวต่อ Equipment', co: 'CompanyCode', coMode: 'direct', pl: 'MaintPlant', date: '', src: 'SAP EQUI / EQUZ', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['ABC ที่ใช้รายงาน = ABC ของ Equipment ถ้าว่างใช้ของ Functional Location ถ้าว่างอีกให้เป็น C'],
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'EQNo', b: 'เลข Equipment', t: 'varchar(18)', sap: 'EQUNR', k: 'PK', p: 'eq'},
          {n: 'EQDesc', b: 'ชื่อเครื่องจักร', t: 'varchar(120)', sap: 'EQKTX'},
          {n: 'FLNo', b: 'Functional Location', t: 'varchar(40)', sap: 'TPLNR', k: 'FK', p: 'fl'},
          {n: 'ObjType', b: 'ประเภทวัตถุ', t: 'varchar(20)', sap: 'EQART', k: 'FK'},
          {n: 'ABCInd', b: 'ระดับความสำคัญ A/B/C', t: 'char(1)', sap: 'ABCKZ', p: 'abc'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.eq, `${u.name} Main Equipment ${u.sec}`, u.fl, ['PUMP_CENT','CTRLVALVE','MOTOR_AC','EXCHANGER','TANK_STOR','CTRLVALVE','EXTRUDER','MOTOR_AC','PUMP_CENT','REACTOR','PUMP_CENT'][i], i % 3 === 0 ? 'A' : 'B'])},

      {id: 'vFLMaster', name: 'vFLMaster', schema: 'bi_pm', domain: 'master_asset', sub: 'Functional Location', cert: 'curated', cls: 'internal',
        th: 'Master ตำแหน่งติดตั้ง (Functional Location)', en: 'Functional location master', tags: ['functional location', 'ตำแหน่ง', 'FL', 'TPLNR'],
        desc: 'ตำแหน่งติดตั้งเครื่องจักรในโรงงาน ใช้ระบุพื้นที่และสืบทอดค่า ABC ให้เครื่องจักร',
        grain: '1 แถวต่อ Functional Location', co: '', coMode: 'prefix', coCol: 'FLNo', pl: 'PlantSection', date: '', src: 'SAP IFLOT', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['4 หลักแรกของ FLNo คือรหัส Plant/Company (เช่น 0470-HD1-P101) ใช้กรองแยกบริษัทได้ด้วย LIKE \'<CompanyCode>-%\''],
        cols: [
          {n: 'FLNo', b: 'รหัส Functional Location', t: 'varchar(40)', sap: 'TPLNR', k: 'PK', p: 'fl'},
          {n: 'FLDesc', b: 'ชื่อตำแหน่งติดตั้ง', t: 'varchar(120)', sap: 'PLTXT'},
          {n: 'PlantSection', b: 'หน่วยผลิต', t: 'varchar(10)', sap: 'BEBER'},
          {n: 'ABCInd', b: 'ระดับความสำคัญ', t: 'char(1)', sap: 'ABCKZ', p: 'abc'}
        ],
        rows: UNITS.map((u, i) => [u.fl, `${u.name} ${u.sec} Station`, u.sec, i % 2 === 0 ? 'A' : 'B'])},

      {id: 'vTaskList', name: 'vTaskList', schema: 'bi_pm', domain: 'master_asset', sub: 'Task List', cert: 'curated', cls: 'internal',
        th: 'มาตรฐานขั้นตอนงานซ่อม (Task List)', en: 'Maintenance task list', tags: ['task list', 'PM', 'ขั้นตอนงาน', 'PLNNR', 'work center'],
        desc: 'รายการขั้นตอนมาตรฐานงาน PM, Work Center และชั่วโมงแรงงานมาตรฐานที่ใช้ผูกกับ Maintenance Plan',
        grain: '1 แถวต่อ Task List × Operation', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: '', src: 'SAP PLKO / PLPO', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'TaskListGroup', b: 'รหัส Task List', t: 'varchar(20)', sap: 'PLNNR', k: 'PK'},
          {n: 'GroupCounter', b: 'ลำดับย่อย', t: 'varchar(5)', sap: 'PLNAL', k: 'PK'},
          {n: 'TaskListDesc', b: 'ชื่องานมาตรฐาน', t: 'varchar(120)', sap: 'KTEXT'},
          {n: 'WorkCenter', b: 'ทีมปฏิบัติงาน', t: 'varchar(20)', sap: 'ARBPL', k: 'FK'},
          {n: 'StdDurationHrs', b: 'ชั่วโมงงานมาตรฐาน', t: 'decimal'}
        ],
        rows: UNITS.map(u => [u.code, u.tl, '01', `PM Standard Checklist ${u.sec}`, u.wc, '4.0'])},

      {id: 'vMPItem', name: 'vMPItem', schema: 'bi_pm', domain: 'master_asset', sub: 'Maintenance Plan', cert: 'curated', cls: 'internal',
        th: 'รายการแผนบำรุงรักษา (Maintenance Plan Item)', en: 'Maintenance plan items', tags: ['MP', 'maintenance plan', 'แผนซ่อม', 'WARPL', 'WAPOS'],
        desc: 'รายละเอียด Maintenance Plan Item ผูกแผนซ่อมกับ Equipment, Functional Location, Task List และ Planner Group',
        grain: '1 แถวต่อ Maintenance Item', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: '', src: 'SAP MPOS / MPLA', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MTPNo', b: 'เลขแผนซ่อม', t: 'varchar(20)', sap: 'WARPL', k: 'PK', p: 'mp'},
          {n: 'MPItemNo', b: 'รหัส Item ในแผน', t: 'varchar(20)', sap: 'WAPOS', k: 'PK'},
          {n: 'MPItemDesc', b: 'คำอธิบายแผน PM', t: 'varchar(120)', sap: 'PSTXT'},
          {n: 'EQNo', b: 'เลข Equipment', t: 'varchar(18)', sap: 'EQUNR', k: 'FK', p: 'eq'},
          {n: 'FLNo', b: 'Functional Location', t: 'varchar(40)', sap: 'TPLNR', k: 'FK', p: 'fl'},
          {n: 'TaskListGroup', b: 'Task List ที่ใช้', t: 'varchar(20)', sap: 'PLNNR', k: 'FK'}
        ],
        rows: UNITS.map(u => [u.code, u.mp, `${u.mp}-01`, `3M PM Routine ${u.sec}`, u.eq, u.fl, u.tl])},

      {id: 'vMPObjList', name: 'vMPObjList', schema: 'bi_pm', domain: 'master_asset', sub: 'Maintenance Plan', cert: 'curated', cls: 'internal',
        th: 'รายการเครื่องจักรในแผนซ่อม (MP Object List)', en: 'Maintenance plan object list', tags: ['MP', 'object list', 'equipment', 'แผนซ่อม'],
        desc: 'รายชื่อเครื่องจักรและ Functional Location ทั้งหมดที่อยู่ใน Object List ของแต่ละ Maintenance Plan Item',
        grain: '1 แถวต่อ Plan Item × Equipment/FL', co: 'CompanyCode', coMode: 'direct', pl: '', date: '', src: 'SAP OBJK / MPOS', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MTPNo', b: 'เลขแผนซ่อม', t: 'varchar(20)', sap: 'WARPL', k: 'FK', p: 'mp'},
          {n: 'MPItemNo', b: 'รหัส Item ในแผน', t: 'varchar(20)', sap: 'WAPOS', k: 'FK'},
          {n: 'EQNo', b: 'เลข Equipment', t: 'varchar(18)', sap: 'EQUNR', k: 'FK', p: 'eq'},
          {n: 'FLNo', b: 'Functional Location', t: 'varchar(40)', sap: 'TPLNR', k: 'FK', p: 'fl'}
        ],
        rows: UNITS.map(u => [u.code, u.mp, `${u.mp}-01`, u.eq, u.fl])},

      {id: 'vMPScheduleOrder', name: 'vMPScheduleOrder', schema: 'bi_pm', domain: 'master_asset', sub: 'Maintenance Plan', cert: 'curated', cls: 'internal',
        th: 'ตารางรอบแผน PM และใบสั่งงาน (MP Schedule Order)', en: 'Maintenance plan schedule & orders', tags: ['MP', 'schedule', 'PM compliance', 'call date', 'แผนซ่อม'],
        desc: 'ตารางกำหนดการ (Call Date / Planned Date) ของแผน PM และเลขใบสั่งงาน (MO) ที่ระบบสร้างขึ้น เพื่อวัด PM Compliance',
        grain: '1 แถวต่อแผนซ่อม × รอบ Call', co: 'CompanyCode', coMode: 'direct', pl: '', date: 'PlannedDate', src: 'SAP MHIS / MPLA', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MTPNo', b: 'เลขแผนซ่อม', t: 'varchar(20)', sap: 'WARPL', k: 'PK', p: 'mp'},
          {n: 'CallNo', b: 'ครั้งที่ Call', t: 'int', sap: 'ABNUM', k: 'PK'},
          {n: 'PlannedDate', b: 'วันที่ครบกำหนดตามแผน', t: 'date', sap: 'NPLDA', p: 'date'},
          {n: 'MONo', b: 'เลขใบสั่งงานที่ถูกสร้าง', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'ScheduleStatus', b: 'สถานะรอบแผน', t: 'varchar(30)'}
        ],
        rows: UNITS.map(u => [u.code, u.mp, '12', '2026-11-15', u.mo, 'Called / Order Created'])},

      /* ══════════════════ 3. ใบแจ้งงาน & ใบสั่งงาน (11) ══════════════════ */
      {id: 'vMNConclusion', name: 'vMNConclusion', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบแจ้งงาน (MN)', cert: 'certified', cls: 'internal', featured: true,
        th: 'สรุปใบแจ้งงานซ่อม (MN Conclusion)', en: 'Maintenance notification summary', tags: ['MN', 'notification', 'ใบแจ้งงาน', 'เด่น', 'QMNUM', 'แจ้งซ่อม'],
        desc: 'ตารางหลัก (เด่น) ของหัวใบแจ้งงานซ่อม (Maintenance Notification) ทุกบริษัท พร้อมผู้แจ้ง สถานะ ความเร่งด่วน เครื่องจักร และเลขใบสั่งงาน (MO) ที่เปิดรองรับ',
        grain: '1 แถวต่อใบแจ้งงาน (MNNo)', co: 'ComCode', coMode: 'direct', pl: 'Plant', date: 'CreateDate', src: 'SAP QMEL / QMIH / JEST', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['ตารางหลักที่แนะนำสำหรับรายงานจำนวนใบแจ้งงาน, Notification Backlog และอัตราการเปิด MO จาก MN', 'เชื่อมกับใบสั่งงานผ่านคอลัมน์ MONo → vMOConclusion.MONo'],
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MNNo', b: 'เลขใบแจ้งงาน', t: 'varchar(12)', sap: 'QMNUM', k: 'PK', p: 'mn'},
          {n: 'MNType', b: 'ประเภทใบแจ้งงาน (M1/M2/M3)', t: 'varchar(10)', sap: 'QMART'},
          {n: 'MNDesc', b: 'รายละเอียดอาการเสีย / แจ้งซ่อม', t: 'varchar(200)', sap: 'QMTXT'},
          {n: 'MNStatus', b: 'สถานะใบแจ้งงาน', t: 'varchar(20)', sap: 'JEST', p: 'mostat'},
          {n: 'Priority', b: 'ความเร่งด่วน', t: 'varchar(10)', sap: 'PRIOK'},
          {n: 'CreateDate', b: 'วันที่แจ้งงาน', t: 'date', sap: 'ERDAT', p: 'date'},
          {n: 'EQNo', b: 'เลข Equipment', t: 'varchar(18)', sap: 'EQUNR', k: 'FK', p: 'eq'},
          {n: 'FLNo', b: 'Functional Location', t: 'varchar(40)', sap: 'TPLNR', k: 'FK', p: 'fl'},
          {n: 'PlannerGrp', b: 'กลุ่มผู้วางแผน', t: 'varchar(10)', sap: 'INGRP', k: 'FK', p: 'pg'},
          {n: 'MONo', b: 'เลขใบสั่งงานที่เปิดต่อ', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.mn, i % 2 === 0 ? 'M2' : 'M1', `${u.name} ${u.sec} abnormal vibration / leak`, i % 3 === 0 ? 'NOPR' : 'OSNO', i % 2 === 0 ? '2-High' : '3-Medium', '2026-11-01', u.eq, u.fl, u.pg, u.mo])},

      {id: 'vMOConclusion', name: 'vMOConclusion', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบสั่งงาน (MO)', cert: 'certified', cls: 'internal', featured: true,
        th: 'สรุปใบสั่งงานซ่อม (MO Conclusion)', en: 'Maintenance order summary', tags: ['MO', 'order', 'work order', 'ใบสั่งงาน', 'เด่น', 'backlog', 'AUFNR'],
        desc: 'ตารางหลัก (เด่น) ของหัวใบสั่งงานซ่อม (Maintenance Order) ทุกบริษัท พร้อมสถานะ ประเภทงาน วันที่ตามแผน และยอดค่าแรง/อะไหล่/บริการ แผนเทียบจริง',
        grain: '1 แถวต่อใบสั่งงาน (MONo)', co: 'ComCode', coMode: 'direct', pl: '', date: 'CreateDate', src: 'SAP AUFK / AFIH / JEST', refresh: 'ตามรอบ pipeline Fabric',
        rules: [
          'Activity type: Z01–Z04, Z06 = PM · Z41–Z52 = CM (Breakdown) · Z61–Z63 = Cleaning · Z81–Z82 = TA',
          'Breakdown ที่ไม่ได้วางแผน = ActType ช่วง CM และ MTPNo ว่าง',
          'คอลัมน์ค่าอะไหล่จริงสะกดว่า SpartPartActualAmt (สะกดผิดในต้นทาง)'
        ],
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'PK', p: 'order'},
          {n: 'ActType', b: 'ประเภทงานซ่อม', t: 'varchar(10)', sap: 'ILART', k: 'FK', p: 'act'},
          {n: 'MOUsrStatus', b: 'สถานะใบสั่งงาน', t: 'varchar(20)', sap: 'JEST', p: 'mostat'},
          {n: 'MTPNo', b: 'เลขแผนซ่อม', t: 'varchar(20)', sap: 'WARPL', k: 'FK', p: 'mp'},
          {n: 'CreateDate', b: 'วันที่สร้าง', t: 'date', sap: 'ERDAT', p: 'date'},
          {n: 'BasicSDate', b: 'วันเริ่มตามแผน', t: 'date', sap: 'GSTRP', p: 'date'},
          {n: 'BasicEDate', b: 'วันเสร็จตามแผน', t: 'date', sap: 'GLTRP', p: 'date'},
          {n: 'PlannerGrp', b: 'กลุ่มผู้วางแผน', t: 'varchar(10)', sap: 'INGRP', k: 'FK', p: 'pg'},
          {n: 'EQNo', b: 'เลข Equipment', t: 'varchar(18)', sap: 'EQUNR', k: 'FK', p: 'eq'},
          {n: 'FLNo', b: 'Functional Location', t: 'varchar(40)', sap: 'TPLNR', k: 'FK', p: 'fl'},
          {n: 'SettlementRecv1', b: 'Cost Center ที่รับต้นทุน', t: 'varchar(20)', sap: 'COBRB', k: 'FK', p: 'cc'},
          {n: 'SpartPartActualAmt', b: 'ค่าอะไหล่ (จริง)', t: 'decimal'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.mo, i % 2 === 0 ? 'Z41' : 'Z01', ['INPR','RCLS','WMAT','REDY','INPR','WMAT','PLND','RCLS','REDY','INPR','PLND'][i], i % 2 === 0 ? '' : u.mp, '2026-11-02', '2026-11-05', '2026-11-09', u.pg, u.eq, u.fl, u.cc, u.amt])},

      {id: 'vMNActionLog', name: 'vMNActionLog', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบแจ้งงาน (MN)', cert: 'curated', cls: 'internal',
        th: 'ประวัติการเปลี่ยนแปลงใบแจ้งงาน (MN Action Log)', en: 'Notification status action log', tags: ['MN', 'log', 'history', 'audit', 'ใบแจ้งงาน'],
        desc: 'บันทึกประวัติการเปลี่ยนสถานะและเวลาดำเนินการแต่ละขั้นของใบแจ้งงาน (MN)',
        grain: '1 แถวต่อเหตุการณ์เปลี่ยนสถานะ MN', co: 'ComCode', coMode: 'direct', pl: '', date: 'ActionDate', src: 'SAP JCDS / QMEL', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MNNo', b: 'เลขใบแจ้งงาน', t: 'varchar(12)', sap: 'QMNUM', k: 'FK', p: 'mn'},
          {n: 'ActionDate', b: 'วันที่เปลี่ยนสถานะ', t: 'date', sap: 'UDATE', p: 'date'},
          {n: 'StatusCode', b: 'สถานะที่เปลี่ยน', t: 'varchar(20)', p: 'mostat'},
          {n: 'ActionBy', b: 'ผู้ดำเนินการ', t: 'varchar(60)'}
        ],
        rows: UNITS.map(u => [u.code, u.mn, '2026-11-02', 'NOPR', 'Planner (sample)'])},

      {id: 'vMNActivity', name: 'vMNActivity', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบแจ้งงาน (MN)', cert: 'curated', cls: 'internal',
        th: 'กิจกรรมการแก้ไขในใบแจ้งงาน (MN Activity)', en: 'Notification activities', tags: ['MN', 'activity', 'แก้ไข', 'QMMA'],
        desc: 'รายละเอียดกิจกรรม/การแก้ไขที่บันทึกไว้ในใบแจ้งงานซ่อม',
        grain: '1 แถวต่อใบแจ้งงาน × กิจกรรม', co: 'ComCode', coMode: 'direct', pl: '', date: 'StartDate', src: 'SAP QMMA', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MNNo', b: 'เลขใบแจ้งงาน', t: 'varchar(12)', sap: 'QMNUM', k: 'FK', p: 'mn'},
          {n: 'ActivityCode', b: 'รหัสกิจกรรม', t: 'varchar(20)', sap: 'MNCOD'},
          {n: 'ActivityText', b: 'รายละเอียดการแก้ไข', t: 'varchar(200)', sap: 'MATXT'},
          {n: 'StartDate', b: 'วันที่ดำเนินการ', t: 'date', p: 'date'}
        ],
        rows: UNITS.map(u => [u.code, u.mn, 'ACT-01', `Initial inspection & isolation (${u.sec})`, '2026-11-02'])},

      {id: 'vMNAttachment', name: 'vMNAttachment', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบแจ้งงาน (MN)', cert: 'curated', cls: 'internal',
        th: 'ไฟล์แนบใบแจ้งงาน (MN Attachment)', en: 'Notification attachments', tags: ['MN', 'attachment', 'ไฟล์แนบ', 'รูปภาพ'],
        desc: 'รายการไฟล์แนบและรูปภาพประกอบที่อัปโหลดในใบแจ้งงาน (MN)',
        grain: '1 แถวต่อไฟล์แนบใน MN', co: 'ComCode', coMode: 'direct', pl: '', date: 'UploadDate', src: 'SAP GOS / DMS', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MNNo', b: 'เลขใบแจ้งงาน', t: 'varchar(12)', sap: 'QMNUM', k: 'FK', p: 'mn'},
          {n: 'FileName', b: 'ชื่อไฟล์แนบ', t: 'varchar(200)'},
          {n: 'FileType', b: 'ประเภทไฟล์', t: 'varchar(20)'},
          {n: 'UploadDate', b: 'วันที่อัปโหลด', t: 'date', p: 'date'}
        ],
        rows: UNITS.map(u => [u.code, u.mn, `photo_${u.sec}_leak.jpg`, 'JPG', '2026-11-01'])},

      {id: 'vMNCatalog', name: 'vMNCatalog', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบแจ้งงาน (MN)', cert: 'curated', cls: 'internal',
        th: 'รหัสอาการเสียและสาเหตุ (MN Catalog)', en: 'Notification damage & cause catalog', tags: ['MN', 'catalog', 'damage', 'cause', 'สาเหตุ', 'QMFE'],
        desc: 'รหัสชิ้นส่วนที่เสีย (Object Part), ลักษณะความเสียหาย (Damage) และสาเหตุ (Cause) เพื่อวิเคราะห์ Reliability / Bad Actor',
        grain: '1 แถวต่อใบแจ้งงาน × รหัสความเสียหาย', co: 'ComCode', coMode: 'direct', pl: '', date: '', src: 'SAP QMFE / QMUR', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MNNo', b: 'เลขใบแจ้งงาน', t: 'varchar(12)', sap: 'QMNUM', k: 'FK', p: 'mn'},
          {n: 'ObjectPart', b: 'ชิ้นส่วนที่เสีย', t: 'varchar(40)', sap: 'OTEIL'},
          {n: 'DamageCode', b: 'ลักษณะความเสียหาย', t: 'varchar(40)', sap: 'FECOD'},
          {n: 'CauseCode', b: 'รหัสสาเหตุ', t: 'varchar(40)', sap: 'URCOD'}
        ],
        rows: UNITS.map(u => [u.code, u.mn, 'SEAL / BEARING', 'LEAK / WEAR', 'AGING / FATIGUE'])},

      {id: 'vMNTask', name: 'vMNTask', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบแจ้งงาน (MN)', cert: 'curated', cls: 'internal',
        th: 'งานย่อยในใบแจ้งงาน (MN Task)', en: 'Notification tasks', tags: ['MN', 'task', 'งานย่อย', 'QMSM'],
        desc: 'รายการงานย่อย (Task) ที่มอบหมายในใบแจ้งงาน พร้อมกำหนดเสร็จและสถานะปิดงาน',
        grain: '1 แถวต่อใบแจ้งงาน × Task', co: 'ComCode', coMode: 'direct', pl: '', date: 'PlannedFinishDate', src: 'SAP QMSM', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MNNo', b: 'เลขใบแจ้งงาน', t: 'varchar(12)', sap: 'QMNUM', k: 'FK', p: 'mn'},
          {n: 'TaskNo', b: 'ลำดับงานย่อย', t: 'varchar(10)', sap: 'MANUM', k: 'PK'},
          {n: 'TaskDesc', b: 'รายละเอียดงานย่อย', t: 'varchar(200)', sap: 'MATXT'},
          {n: 'PlannedFinishDate', b: 'กำหนดเสร็จ', t: 'date', p: 'date'},
          {n: 'TaskStatus', b: 'สถานะ', t: 'varchar(20)'}
        ],
        rows: UNITS.map(u => [u.code, u.mn, '0010', `Prepare scaffold & permit (${u.sec})`, '2026-11-04', 'Completed'])},

      {id: 'vMOActionLog', name: 'vMOActionLog', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบสั่งงาน (MO)', cert: 'curated', cls: 'internal',
        th: 'ประวัติการเปลี่ยนแปลงใบสั่งงาน (MO Action Log)', en: 'Order status action log', tags: ['MO', 'log', 'status', 'history', 'ใบสั่งงาน'],
        desc: 'บันทึกประวัติการเปลี่ยนสถานะของใบสั่งงานซ่อม (MO) ใช้วัด Lead Time แต่ละขั้นตอน (เช่น INIT → PLND → REDY → CLSD)',
        grain: '1 แถวต่อเหตุการณ์เปลี่ยนสถานะ MO', co: 'ComCode', coMode: 'direct', pl: '', date: 'ActionDate', src: 'SAP JCDS / AUFK', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'ActionDate', b: 'วันที่เปลี่ยนสถานะ', t: 'date', sap: 'UDATE', p: 'date'},
          {n: 'MOUsrStatus', b: 'สถานะใบสั่งงาน', t: 'varchar(20)', p: 'mostat'},
          {n: 'ActionBy', b: 'ผู้ดำเนินการ', t: 'varchar(60)'}
        ],
        rows: UNITS.map(u => [u.code, u.mo, '2026-11-03', 'INPR', 'Supervisor (sample)'])},

      {id: 'vMOAttachment', name: 'vMOAttachment', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบสั่งงาน (MO)', cert: 'curated', cls: 'internal',
        th: 'ไฟล์แนบใบสั่งงาน (MO Attachment)', en: 'Order attachments', tags: ['MO', 'attachment', 'ไฟล์แนบ', 'drawing', 'report'],
        desc: 'รายการไฟล์แนบ เช่น Drawing, Work Permit, Inspection Report ที่ผูกกับใบสั่งงาน (MO)',
        grain: '1 แถวต่อไฟล์แนบใน MO', co: 'ComCode', coMode: 'direct', pl: '', date: 'UploadDate', src: 'SAP GOS / DMS', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'FileName', b: 'ชื่อไฟล์แนบ', t: 'varchar(200)'},
          {n: 'FileType', b: 'ประเภทไฟล์', t: 'varchar(20)'},
          {n: 'UploadDate', b: 'วันที่อัปโหลด', t: 'date', p: 'date'}
        ],
        rows: UNITS.map(u => [u.code, u.mo, `MO_${u.mo}_report.pdf`, 'PDF', '2026-11-05'])},

      {id: 'vMOBacklog', name: 'vMOBacklog', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบสั่งงาน (MO)', cert: 'curated', cls: 'internal',
        th: 'งานค้างซ่อมบำรุง (MO Backlog)', en: 'Maintenance order backlog', tags: ['MO', 'backlog', 'งานค้าง', 'aging', 'overdue'],
        desc: 'รายการใบสั่งงานที่ยังค้างดำเนินการ (Backlog) พร้อมอายุงานค้าง (Aging Days), สถานะรออะไหล่/รอแรงงาน และกลุ่มผู้วางแผน',
        grain: '1 แถวต่อใบสั่งงานค้าง (MONo)', co: 'ComCode', coMode: 'direct', pl: '', date: 'BasicEDate', src: 'SAP AUFK / AFIH / JEST', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['ไม่นับ Planner Group SFT, AM1, AM2, OP1 ใน backlog มาตรฐาน'],
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'PK', p: 'order'},
          {n: 'MOUsrStatus', b: 'สถานะงานค้าง', t: 'varchar(20)', p: 'mostat'},
          {n: 'PlannerGrp', b: 'กลุ่มผู้วางแผน', t: 'varchar(10)', sap: 'INGRP', k: 'FK', p: 'pg'},
          {n: 'WorkCenter', b: 'ทีมซ่อมหลัก', t: 'varchar(20)', sap: 'ARBPL', k: 'FK'},
          {n: 'BasicEDate', b: 'วันเสร็จตามแผน', t: 'date', p: 'date'},
          {n: 'BacklogDays', b: 'จำนวนวันค้าง', t: 'int'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.mo, i % 2 === 0 ? 'WMAT' : 'PLND', u.pg, u.wc, '2026-11-09', String(14 + i * 5)])},

      {id: 'vMOComponent', name: 'vMOComponent', schema: 'bi_pm', domain: 'mn_mo', sub: 'ใบสั่งงาน (MO)', cert: 'curated', cls: 'internal',
        th: 'รายการอะไหล่/วัสดุในใบสั่งงาน (MO Component)', en: 'Order material components', tags: ['MO', 'component', 'อะไหล่', 'material', 'RESB'],
        desc: 'รายการอะไหล่และวัสดุที่วางแผนเบิกใช้ในใบสั่งงานแต่ละใบ เชื่อมกับ Material Master และใบจอง (Reservation)',
        grain: '1 แถวต่อใบสั่งงาน × รายการวัสดุ', co: 'ComCode', coMode: 'direct', pl: 'Plant', date: 'ReqDate', src: 'SAP RESB', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'ResNo', b: 'เลขใบจอง (Reservation)', t: 'varchar(12)', sap: 'RSNUM', k: 'FK', p: 'res'},
          {n: 'MatNo', b: 'เลขวัสดุ / อะไหล่', t: 'varchar(18)', sap: 'MATNR', k: 'FK', p: 'mat'},
          {n: 'MatDesc', b: 'ชื่ออะไหล่', t: 'varchar(120)', sap: 'MAKTX'},
          {n: 'ReqQty', b: 'จำนวนที่ขอใช้', t: 'decimal'},
          {n: 'WithdrawnQty', b: 'จำนวนที่เบิกจริง', t: 'decimal'},
          {n: 'ReqDate', b: 'วันที่ต้องการใช้', t: 'date', p: 'date'}
        ],
        rows: UNITS.map(u => [u.code, u.mo, u.res, u.mat, u.matDesc, '2', '2', '2026-11-05'])},

      /* ══════════════════ 4. COST (3) ══════════════════ */
      {id: 'V_CostMonitoring_All_BU', name: 'V_CostMonitoring_All_BU', schema: 'bi_pm', domain: 'cost', sub: 'Cost Monitoring (VC)', cert: 'certified', cls: 'confidential', featured: true,
        th: 'ติดตามค่าใช้จ่ายซ่อมบำรุงทุก BU (Cost Monitoring)', en: 'Maintenance cost monitoring (all BUs)', tags: ['cost', 'monitoring', 'actual', 'VC', 'ค่าใช้จ่าย', 'ค่าซ่อม', 'ค่าอะไหล่', 'ค่าบริการ'],
        desc: 'ตารางหลักสำหรับติดตามค่าใช้จ่ายซ่อมบำรุง (Cost Monitoring) รวมทุกบริษัทและทุก BU ระบุใบสั่งงาน Cost Center Cost Element PO และวัสดุ',
        grain: '1 แถวต่อรายการบัญชีต้นทุน', co: 'Company_Code', coMode: 'direct', pl: 'Plant', date: 'Posting_Date', src: 'SAP COEP / COBK + TMMA', refresh: 'ตามรอบ pipeline Fabric',
        filters: ["Cost_Element NOT LIKE '00009%'"],
        rules: [
          'ตัดรายการ Cost_Element ขึ้นต้น 00009 ออกทุกครั้ง และกรอง Company_Code IS NOT NULL',
          'Posting_Date แนะนำแปลงด้วย TRY_CONVERT(DATE, Posting_Date) ก่อนกรองช่วงวัน',
          'Stocked = Cost_Element 521001–521003 · Service = 521101 · Direct no-contract = 521999'
        ],
        cols: [
          {n: 'Posting_Date', b: 'วันที่ลงบัญชี', t: 'date', sap: 'BUDAT', p: 'date'},
          {n: 'Company_Code', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Company_Short_Name', b: 'ชื่อย่อบริษัท', t: 'varchar(20)', p: 'coname'},
          {n: 'BU', b: 'หน่วยธุรกิจ', t: 'varchar(40)'},
          {n: 'Plant', b: 'Plant', t: 'varchar(10)', sap: 'WERKS'},
          {n: 'Cost_Center', b: 'ศูนย์ต้นทุน', t: 'varchar(20)', sap: 'KOSTL', k: 'FK', p: 'cc'},
          {n: 'Cost_Element', b: 'รหัสบัญชีต้นทุน', t: 'varchar(10)', sap: 'KSTAR', k: 'FK', p: 'ce'},
          {n: 'Value_Object_Currency', b: 'จำนวนเงิน (บาท)', t: 'decimal', sap: 'WOGBTR'},
          {n: 'PM_Order', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'PO', b: 'เลข PO', t: 'varchar(20)', sap: 'EBELN', k: 'FK', p: 'po'},
          {n: 'Material_Number', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'FK', p: 'mat'}
        ],
        rows: UNITS.map((u, i) => ['2026-11-10', u.code, u.name, u.bu, u.code, u.cc, i % 2 === 0 ? '521001' : '521101', u.amt, u.mo, u.po, u.mat])},

      {id: 'V_Cost_FOH_Actual', name: 'V_Cost_FOH_Actual', schema: 'bi_pm', domain: 'cost', sub: 'FOH Actual', cert: 'curated', cls: 'confidential',
        th: 'ค่าใช้จ่ายคงที่ (FOH) จริง', en: 'Fixed overhead actuals', tags: ['FOH', 'fixed cost', 'ค่าใช้จ่ายคงที่', 'actual', 'reversal'],
        desc: 'ค่าใช้จ่ายคงที่ (Fixed Overhead) จริงระดับบริษัท / Cost Center / Cost Element จากระบบบัญชี FI-CO',
        grain: '1 แถวต่อรายการลงบัญชี FOH', co: 'CompanyCode', coMode: 'direct', pl: '', date: 'PostingDate', src: 'SAP FI-CO', refresh: 'ตามรอบ pipeline Fabric',
        filters: ["(ReversalFlag IS NULL OR ReversalFlag <> N'X')"],
        rules: ['ตัดรายการกลับรายการออกทุกครั้ง: ReversalFlag IS NULL OR ReversalFlag <> \'X\''],
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'PostingDate', b: 'วันที่ลงบัญชี', t: 'date', sap: 'BUDAT', p: 'date'},
          {n: 'CostCenterNo', b: 'ศูนย์ต้นทุน', t: 'varchar(20)', sap: 'KOSTL', k: 'FK', p: 'cc'},
          {n: 'CostElement', b: 'บัญชีต้นทุน', t: 'varchar(10)', sap: 'KSTAR', k: 'FK', p: 'ce'},
          {n: 'Amount', b: 'จำนวนเงิน (บาท)', t: 'decimal'},
          {n: 'ReversalFlag', b: 'X = กลับรายการ', t: 'char(1)', sap: 'STFLG'}
        ],
        rows: UNITS.map((u, i) => [u.code, '2026-11-30', u.cc, i % 2 === 0 ? '531010' : '532200', String((40 + i * 15) * 1000) + '.00', ''])},

      {id: 'V_Cost_FOH_Plan', name: 'V_Cost_FOH_Plan', schema: 'bi_pm', domain: 'cost', sub: 'FOH Plan', cert: 'curated', cls: 'confidential',
        th: 'งบประมาณค่าใช้จ่ายคงที่ (FOH Plan)', en: 'Fixed overhead plan', tags: ['FOH', 'plan', 'budget', 'งบประมาณ', 'แผน'],
        desc: 'งบประมาณ FOH รายเดือนระดับบริษัท / Cost Center / Cost Element ใช้เปรียบเทียบกับ V_Cost_FOH_Actual',
        grain: '1 แถวต่อบริษัท × ปี × งวด × Cost Center × Cost Element', co: 'CompanyCode', coMode: 'direct', pl: '', date: 'Year', src: 'SAP CO Planning', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['Year เป็นข้อความ 4 หลัก Period คือ 1–12 · สกุลเงินตั้งต้น THB'],
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Year', b: 'ปี', t: 'varchar(4)', sap: 'GJAHR'},
          {n: 'Period', b: 'งวด (เดือน)', t: 'int', sap: 'PERIO'},
          {n: 'CostCenterNo', b: 'ศูนย์ต้นทุน', t: 'varchar(20)', sap: 'KOSTL', k: 'FK', p: 'cc'},
          {n: 'CostElement', b: 'บัญชีต้นทุน', t: 'varchar(10)', sap: 'KSTAR', k: 'FK', p: 'ce'},
          {n: 'Amount', b: 'งบประมาณ (บาท)', t: 'decimal'},
          {n: 'Currency', b: 'สกุลเงิน', t: 'varchar(5)', sap: 'WAERS'}
        ],
        rows: UNITS.map((u, i) => [u.code, '2026', '11', u.cc, i % 2 === 0 ? '531010' : '532200', String((42 + i * 15) * 1000) + '.00', 'THB'])},

      /* ══════════════════ 5. PR / PO (1) ══════════════════ */
      {id: 'vPR_PO_Status', name: 'vPR_PO_Status', schema: 'bi_pm', domain: 'procure', sub: 'PR / PO / GR', cert: 'certified', cls: 'confidential',
        th: 'สถานะ PR → PO → GR → Invoice', en: 'PR/PO/GR status', tags: ['PR', 'PO', 'GR', 'จัดซื้อ', 'ขอซื้อ', 'สั่งซื้อ', 'vendor', 'accrual'],
        desc: 'ติดตามรายการขอซื้อ/สั่งซื้อทุกขั้น ตั้งแต่ PR รออนุมัติ ถึงรับของและใบแจ้งหนี้ ผูกกับใบสั่งงานและ Cost Center',
        grain: '1 แถวต่อรายการ PR / PO', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: 'PRRequestDate', src: 'SAP EBAN / EKKO / EKPO / EKBE', refresh: 'ตามรอบ pipeline Fabric',
        rules: [
          'PR ที่ยังเปิด: PRClosed เป็น 0, ว่าง หรือ NULL · DeliveryCompletedInd = X คือส่งของครบ',
          'GR ที่ยังไม่มีใบแจ้งหนี้ (accrual): QuantityInvoiced < GRQuantity'
        ],
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'Plant', t: 'varchar(10)', sap: 'WERKS'},
          {n: 'PRNumber', b: 'เลข PR', t: 'varchar(20)', sap: 'BANFN', p: 'pr'},
          {n: 'PONumber', b: 'เลข PO', t: 'varchar(20)', sap: 'EBELN', p: 'po'},
          {n: 'PO_Item', b: 'คีย์รวม PO-รายการ', t: 'varchar(25)', k: 'PK', p: 'po'},
          {n: 'PRRequestDate', b: 'วันที่ขอซื้อ', t: 'date', sap: 'BADAT', p: 'date'},
          {n: 'VendorCode', b: 'รหัสผู้ขาย', t: 'varchar(20)', sap: 'LIFNR', k: 'FK', p: 'vnd'},
          {n: 'VendorName', b: 'ผู้ขาย', t: 'varchar(120)', sap: 'LFA1-NAME1'},
          {n: 'ALLSTATUS', b: 'สถานะรวม', t: 'varchar(40)'},
          {n: 'OrderNumber', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'CostCenter', b: 'ศูนย์ต้นทุน', t: 'varchar(20)', sap: 'KOSTL', k: 'FK', p: 'cc'},
          {n: 'GrossOrderValueOrderCurr', b: 'มูลค่า PO', t: 'decimal', sap: 'BRTWR'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.code, u.pr, u.po, `${u.po}-10`, '2026-10-25', u.vnd, u.vndName, i % 3 === 0 ? 'PR Wait Release' : i % 2 === 0 ? 'Wait GR' : 'Completed', u.mo, u.cc, u.amt])},

      /* ══════════════════ 6. SPAREPART & MATERIAL (8) ══════════════════ */
      {id: 'vReservation', name: 'vReservation', schema: 'bi_pm', domain: 'sparepart', sub: 'Reservation', cert: 'curated', cls: 'internal',
        th: 'ใบเบิกจองอะไหล่ (Reservation)', en: 'Material reservations', tags: ['reservation', 'เบิกจอง', 'อะไหล่', 'RSNUM', 'RESB'],
        desc: 'รายการใบเบิกจองอะไหล่จากคลังพัสดุสำหรับใบสั่งงานซ่อม (MO) พร้อมจำนวนจอง จำนวนเบิกจริง และสถานะคงค้าง',
        grain: '1 แถวต่อ Reservation × Item', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: 'ReqDate', src: 'SAP RKPF / RESB', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS'},
          {n: 'ResNo', b: 'เลขใบเบิกจอง', t: 'varchar(12)', sap: 'RSNUM', k: 'PK', p: 'res'},
          {n: 'ResItem', b: 'ลำดับรายการ', t: 'varchar(6)', sap: 'RSPOS', k: 'PK'},
          {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'FK', p: 'mat'},
          {n: 'ReqQty', b: 'จำนวนที่จอง', t: 'decimal', sap: 'BDMNG'},
          {n: 'WithdrawnQty', b: 'จำนวนที่เบิกแล้ว', t: 'decimal', sap: 'ENMNG'},
          {n: 'ReqDate', b: 'วันที่ต้องการเบิก', t: 'date', sap: 'BDTER', p: 'date'}
        ],
        rows: UNITS.map(u => [u.code, u.code, u.res, '0001', u.mo, u.mat, '2', '1', '2026-11-05'])},

      {id: 'vStockBalance', name: 'vStockBalance', schema: 'bi_pm', domain: 'sparepart', sub: 'Stock', cert: 'certified', cls: 'confidential',
        th: 'ยอดสต็อกอะไหล่คงคลัง (Stock Balance)', en: 'Sparepart stock balance', tags: ['stock', 'inventory', 'คงคลัง', 'อะไหล่', 'MARD', 'MBEW'],
        desc: 'ยอดคงคลังอะไหล่ปัจจุบันแยกตาม Plant และ Storage Location พร้อมมูลค่าสต็อกและหน่วยนับ',
        grain: '1 แถวต่อ Plant × Storage Location × Material', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: 'AsOfDate', src: 'SAP MARD / MBEW', refresh: 'รายวัน (ตามรอบ pipeline Fabric)',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS', k: 'PK'},
          {n: 'StorageLoc', b: 'คลังจัดเก็บ', t: 'varchar(10)', sap: 'LGORT', k: 'PK'},
          {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'PK', p: 'mat'},
          {n: 'MatDesc', b: 'ชื่ออะไหล่', t: 'varchar(120)', sap: 'MAKTX'},
          {n: 'UnrestrictedQty', b: 'จำนวนคงคลังพร้อมใช้', t: 'decimal', sap: 'LABST'},
          {n: 'StockValueTHB', b: 'มูลค่าสต็อก (บาท)', t: 'decimal', sap: 'SALK3'},
          {n: 'AsOfDate', b: 'ข้อมูล ณ วันที่', t: 'date', p: 'date'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.code, 'WH01', u.mat, u.matDesc, String(6 + i * 2), String((15 + i * 7) * 1000) + '.00', '2026-11-20'])},

      {id: 'vStockEnhance', name: 'vStockEnhance', schema: 'bi_pm', domain: 'sparepart', sub: 'Stock', cert: 'curated', cls: 'confidential',
        th: 'ข้อมูลสต็อกขยาย + Min/Max & MRP (Stock Enhance)', en: 'Enhanced stock with MRP & reorder point', tags: ['stock', 'MRP', 'reorder', 'min max', 'safety stock', 'MARC'],
        desc: 'ข้อมูลสต็อกขยายเพิ่มเติมด้วยค่า Min/Max, Reorder Point, Safety Stock, Lead Time และสถานะ Stock-out / Overstock',
        grain: '1 แถวต่อ Plant × Material', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: '', src: 'SAP MARC / MARD', refresh: 'รายวัน (ตามรอบ pipeline Fabric)',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS', k: 'PK'},
          {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'PK', p: 'mat'},
          {n: 'MRPType', b: 'ประเภท MRP (VB/PD/ND)', t: 'varchar(10)', sap: 'DISMM'},
          {n: 'ReorderPoint', b: 'จุดสั่งซื้อซ้ำ (Min)', t: 'decimal', sap: 'MINBE'},
          {n: 'MaxStockLevel', b: 'สต็อกสูงสุด (Max)', t: 'decimal', sap: 'MABST'},
          {n: 'OnHandQty', b: 'ยอดคงเหลือปัจจุบัน', t: 'decimal'},
          {n: 'StockHealth', b: 'สถานะ (Normal / Low / Over)', t: 'varchar(20)'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.code, u.mat, 'VB', '4', '12', String(3 + (i % 10)), i % 3 === 0 ? 'Low Stock' : 'Normal'])},

      {id: 'vMovement', name: 'vMovement', schema: 'bi_pm', domain: 'sparepart', sub: 'Movement', cert: 'curated', cls: 'confidential',
        th: 'การเคลื่อนไหวพัสดุ (Material Movement)', en: 'Inventory goods movements', tags: ['movement', 'GI', 'GR', 'เบิกจ่าย', 'MSEG', 'MKPF', '261', '101'],
        desc: 'รายการรับเข้า-เบิกจ่ายอะไหล่ (Goods Receipt 101, Goods Issue to MO 261/262) พร้อมมูลค่าและเลขใบสั่งงาน',
        grain: '1 แถวต่อเอกสารคลัง × รายการ', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: 'PostingDate', src: 'SAP MKPF / MSEG / MATDOC', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS'},
          {n: 'MatDocNo', b: 'เลขเอกสารเคลื่อนไหว', t: 'varchar(15)', sap: 'MBLNR', k: 'PK'},
          {n: 'PostingDate', b: 'วันที่เคลื่อนไหว', t: 'date', sap: 'BUDAT', p: 'date'},
          {n: 'MovementType', b: 'ประเภท (101=GR, 261=GI)', t: 'varchar(10)', sap: 'BWART'},
          {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'FK', p: 'mat'},
          {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'FK', p: 'order'},
          {n: 'Qty', b: 'จำนวน', t: 'decimal', sap: 'MENGE'},
          {n: 'AmountTHB', b: 'มูลค่า (บาท)', t: 'decimal', sap: 'DMBTR'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.code, `4900182${100 + i}`, '2026-11-08', '261', u.mat, u.mo, '-2', u.amt])},

      {id: 'vMatPOText', name: 'vMatPOText', schema: 'bi_pm', domain: 'sparepart', sub: 'Material Spec', cert: 'curated', cls: 'internal',
        th: 'คำอธิบายวัสดุสำหรับสั่งซื้อ (Material PO Text)', en: 'Material purchase order text', tags: ['PO text', 'material', 'spec', 'สเปกอะไหล่', 'STXL'],
        desc: 'ข้อความสเปกแบบละเอียด (Purchase Order Long Text) ของรหัสวัสดุแต่ละตัว สำหรับตรวจสอบรุ่น พาร์ทนัมเบอร์ และสเปกสั่งซื้อ',
        grain: '1 แถวต่อ Material', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP STXH / STXL (BEST)', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'PK', p: 'mat'},
          {n: 'ShortText', b: 'ชื่อย่อวัสดุ', t: 'varchar(120)', sap: 'MAKTX'},
          {n: 'POText', b: 'รายละเอียดสเปกเต็มสำหรับ PO', t: 'varchar(1000)'}
        ],
        rows: [
          ['100234567', 'MECHANICAL SEAL 2IN', 'MECHANICAL SEAL, CARTRIDGE TYPE, SIZE 2 INCH, SIC/SIC/VITON, FOR PUMP P-101A'],
          ['100512990', 'CONTROL VALVE TRIM', 'CONTROL VALVE TRIM SET, 316SS, EQUAL PERCENTAGE, CLASS IV'],
          ['100877120', 'BEARING 6312 C3', 'DEEP GROOVE BALL BEARING, 6312-2Z/C3, SKF OR EQUIVALENT'],
          ['W2000145', 'EXCHANGER GASKET KIT', 'SPIRAL WOUND GASKET KIT, 316L/GRAPHITE, ASME B16.20'],
          ['W2000891', 'EXTRUDER GEARBOX SEAL', 'OIL SEAL VITON HIGH-TEMP, EXTRUDER GEARBOX INPUT SHAFT']
        ]},

      {id: 'vMatSpec', name: 'vMatSpec', schema: 'bi_pm', domain: 'sparepart', sub: 'Material Spec', cert: 'curated', cls: 'internal',
        th: 'Master วัสดุ / อะไหล่ (Material Spec)', en: 'Material master & specification', tags: ['material', 'วัสดุ', 'อะไหล่', 'spare', 'UNSPSC', 'MATNR'],
        desc: 'ข้อมูลวัสดุและอะไหล่ พร้อมรหัส UNSPSC, Material Group และหน่วยนับพื้นฐาน',
        grain: '1 แถวต่อ Material', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP MARA / MAKT', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['ExtMatGrp คือรหัส UNSPSC ให้เติม 0 ข้างหน้าจนครบ 8 หลักก่อน map'],
        cols: [
          {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'PK', p: 'mat'},
          {n: 'MatDesc', b: 'ชื่อวัสดุ', t: 'varchar(120)', sap: 'MAKTX'},
          {n: 'ExtMatGrp', b: 'รหัส UNSPSC', t: 'varchar(20)', sap: 'EXTWG'},
          {n: 'BaseUOM', b: 'หน่วยนับ', t: 'varchar(10)', sap: 'MEINS'}
        ],
        rows: [
          ['100234567', 'MECHANICAL SEAL 2IN', '40151700', 'EA'],
          ['100877120', 'BEARING 6312 C3', '31171500', 'EA'],
          ['W2000145', 'EXCHANGER GASKET KIT', '72101500', 'SET'],
          ['100512990', 'CONTROL VALVE TRIM', '40141600', 'SET'],
          ['W2000891', 'EXTRUDER GEARBOX SEAL', '73152100', 'EA']
        ]},

      {id: 'vMatBOM', name: 'vMatBOM', schema: 'bi_pm', domain: 'sparepart', sub: 'BOM', cert: 'curated', cls: 'internal',
        th: 'โครงสร้างอะไหล่ประจำเครื่องจักร (Material BOM)', en: 'Equipment bill of materials', tags: ['BOM', 'sparepart', 'equipment', 'IBIP', 'STPO', 'EQST'],
        desc: 'รายการอะไหล่ (BOM) ที่ผูกกับเครื่องจักรแต่ละตัว ใช้ค้นหาว่าเครื่องจักรไหนใช้อะไหล่รหัสอะไรและจำนวนกี่ชิ้น',
        grain: '1 แถวต่อ Equipment × Component Material', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: '', src: 'SAP EQST / STPO', refresh: 'ตามรอบ pipeline Fabric',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS'},
          {n: 'EQNo', b: 'เลข Equipment', t: 'varchar(18)', sap: 'EQUNR', k: 'FK', p: 'eq'},
          {n: 'BOMNo', b: 'เลขที่ BOM', t: 'varchar(12)', sap: 'STLNR', k: 'PK'},
          {n: 'MatNo', b: 'เลขวัสดุอะไหล่', t: 'varchar(18)', sap: 'IDNRK', k: 'FK', p: 'mat'},
          {n: 'ComponentQty', b: 'จำนวนที่ติดตั้งต่อเครื่อง', t: 'decimal', sap: 'MENGE'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.code, u.eq, `BOM-${1000 + i}`, u.mat, '2'])},

      {id: 'vAgingMovement', name: 'vAgingMovement', schema: 'bi_pm', domain: 'sparepart', sub: 'Aging', cert: 'curated', cls: 'confidential',
        th: 'อายุสต็อกและการไม่เคลื่อนไหว (Aging Movement)', en: 'Slow-moving & dead stock aging', tags: ['aging', 'dead stock', 'slow moving', 'อะไหล่ค้างสต็อก', 'stock'],
        desc: 'วิเคราะห์อายุสต็อกและจำนวนวันที่ไม่มีการเบิกใช้งาน (Slow-moving / Dead stock) แยกตาม Plant และกลุ่มอายุ (1–3 ปี, >3 ปี)',
        grain: '1 แถวต่อ Plant × Material', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: 'LastMovementDate', src: 'SAP MARD + MATDOC Aging', refresh: 'รายเดือน / รายสัปดาห์',
        cols: [
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'รหัส Plant', t: 'varchar(10)', sap: 'WERKS', k: 'PK'},
          {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'PK', p: 'mat'},
          {n: 'LastMovementDate', b: 'วันที่เคลื่อนไหวล่าสุด', t: 'date', p: 'date'},
          {n: 'AgingDays', b: 'จำนวนวันที่ไม่เคลื่อนไหว', t: 'int'},
          {n: 'AgingBucket', b: 'ช่วงอายุ (<1Y / 1-3Y / >3Y)', t: 'varchar(20)'},
          {n: 'StockValueTHB', b: 'มูลค่าค้างสต็อก (บาท)', t: 'decimal'}
        ],
        rows: UNITS.map((u, i) => [u.code, u.code, u.mat, '2024-06-15', String(380 + i * 95), i % 2 === 0 ? '1-3 Years' : '>3 Years', String((18 + i * 9) * 1000) + '.00'])},

      /* ══════════════════ 7. RELIABILITY: EPR / IAR (2 — คงตามเดิม) ══════════════════ */
      {id: 'vMtEPRTrn', name: 'vMtEPRTrn', schema: 'bi_pm', domain: 'reliability', sub: 'EPR', cert: 'curated', cls: 'internal',
        th: 'รายงานปัญหาเครื่องจักร (EPR)', en: 'Equipment problem reports', tags: ['EPR', 'BLEPR', 'ปัญหา', 'เครื่องจักรเสีย', 'shutdown', 'incident', 'reliability'],
        desc: 'รายงานปัญหาอุปกรณ์ หมวดปัญหา สถานะโรงงานขณะเกิดเหตุ (Shutdown ทั้งโรงงาน / หน่วยย่อย) และการเชื่อมกับ IAR',
        grain: '1 แถวต่อรายงาน EPR', co: 'CompanyCode', coMode: 'direct', pl: 'PlantSection', date: 'CreatedDate', src: 'ระบบ EPR (นอก SAP)', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['Plant เป็นข้อความชื่อบริษัท ไม่ใช่รหัส ให้กรองด้วย CompanyCode', 'Plant shutdown: UPPER(PlantStatus) LIKE \'%SHUTDOWN%\' · Unit shutdown: ใช้ SubPlantStatus', 'ตัดสถานะที่มีคำว่า delete / cancel / reject ออก', 'IsInterfaceIAR = 1 คือมี IAR ที่เชื่อมกัน'],
        cols: [
          {n: 'DocumentNo', b: 'เลขเอกสาร EPR', t: 'varchar', k: 'PK', p: 'epr'},
          {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar', k: 'FK', p: 'company'},
          {n: 'Plant', b: 'ชื่อบริษัท (ข้อความ)', t: 'varchar'},
          {n: 'PlantSection', b: 'หน่วยผลิต', t: 'varchar'},
          {n: 'CreatedDate', b: 'วันที่สร้าง', t: 'date', p: 'date'},
          {n: 'IncidentDate', b: 'วันที่เกิดเหตุ', t: 'date', p: 'date'},
          {n: 'Status', b: 'สถานะ', t: 'varchar'},
          {n: 'SubjectProblem', b: 'หัวข้อปัญหา', t: 'varchar'},
          {n: 'MainCategoryProblems', b: 'หมวดปัญหา', t: 'varchar'},
          {n: 'EquipmentType', b: 'ประเภทอุปกรณ์', t: 'varchar'},
          {n: 'PlantStatus', b: 'สถานะโรงงาน', t: 'varchar'},
          {n: 'SubPlantStatus', b: 'สถานะหน่วยย่อย', t: 'varchar'},
          {n: 'IsInterfaceIAR', b: 'เชื่อม IAR (1/0)', t: 'bit'}
        ],
        rows: UNITS.map((u, i) => [`EPR-2611-00${42 + i * 3}`, u.code, u.full, u.sec, '2026-11-10', '2026-11-09', i % 2 === 0 ? 'In Progress' : 'Closed', `${u.sec} equipment abnormal leak`, i % 2 === 0 ? 'Mechanical' : 'Instrument', 'Pump', 'Running', i % 2 === 0 ? 'Shutdown' : 'Running', i % 3 === 0 ? '1' : '0'])},

      {id: 'vMtIARTrn', name: 'vMtIARTrn', schema: 'bi_pm', domain: 'reliability', sub: 'IAR', cert: 'curated', cls: 'internal',
        th: 'รายงานเหตุผิดปกติ Safety / Environment (IAR)', en: 'Incident / abnormal reports', tags: ['IAR', 'safety', 'environment', 'ความปลอดภัย', 'สิ่งแวดล้อม', 'incident', 'Level'],
        desc: 'รายงานเหตุผิดปกติด้านความปลอดภัยและสิ่งแวดล้อม พร้อมระดับความรุนแรงและอุปกรณ์ที่เกี่ยวข้อง',
        grain: '1 แถวต่อรายงาน IAR', co: 'RequesterCompanyCode', coMode: 'direct', pl: 'Plant', date: 'SubmittedDate', src: 'ระบบ IAR (นอก SAP)', refresh: 'ตามรอบ pipeline Fabric',
        rules: ['ความรุนแรง = ระดับที่แย่กว่าระหว่าง SafetyLevel และ EnvironmentLevel (Level 1 รุนแรงสุด)', 'สถานะที่มีคำว่า approve นับว่าปิดแล้ว'],
        cols: [
          {n: 'UniqueId', b: 'รหัสระบบ', t: 'varchar', k: 'PK'},
          {n: 'DocumentNo', b: 'เลขเอกสาร IAR', t: 'varchar', p: 'iar'},
          {n: 'RequesterCompanyCode', b: 'รหัสบริษัทผู้แจ้ง', t: 'varchar', k: 'FK', p: 'company'},
          {n: 'RequesterCompanyName', b: 'ชื่อบริษัทผู้แจ้ง', t: 'varchar'},
          {n: 'SubmittedDate', b: 'วันที่ส่ง', t: 'date', p: 'date'},
          {n: 'ReportType', b: 'ประเภทรายงาน', t: 'varchar'},
          {n: 'Status', b: 'สถานะ', t: 'varchar'},
          {n: 'AbnormalRequestTitle', b: 'หัวข้อ', t: 'varchar'},
          {n: 'Plant', b: 'ชื่อบริษัท (ข้อความ)', t: 'varchar'},
          {n: 'EquipmentNo', b: 'เลขอุปกรณ์', t: 'varchar'},
          {n: 'SafetyLevel', b: 'ระดับ Safety', t: 'varchar', p: 'level'},
          {n: 'EnvironmentLevel', b: 'ระดับ Environment', t: 'varchar', p: 'level'}
        ],
        rows: UNITS.map((u, i) => [`a1f0-00${10 + i}`, `IAR-2611-00${12 + i * 2}`, u.code, u.name, '2026-11-11', i % 3 === 0 ? 'Incident' : 'Abnormal', i % 2 === 0 ? 'Approved' : 'In Progress', `Safety check near ${u.sec}`, u.full, u.eq, i % 3 === 0 ? 'Level 2' : 'Level 3', ''])},

      /* ══════════════════ 8. KPI (3 — schema bi_pm) ══════════════════ */
      {id: 'vMS_KPI_MTCost', name: 'vMS_KPI_MTCost', schema: 'bi_pm', domain: 'kpi', sub: 'KPI Cost', cert: 'curated', cls: 'confidential',
        th: 'KPI ค่าซ่อมบำรุง แผน vs จริง รายเดือน', en: 'Monthly maintenance cost KPI', tags: ['KPI', 'MT cost', 'plan', 'actual', 'รายเดือน', 'ผู้บริหาร'],
        desc: 'ตัวเลขสรุปค่าซ่อมบำรุงรายเดือนระดับ BU (แผนและจริง) ใน schema bi_pm ที่ใช้รายงานผู้บริหาร',
        grain: '1 แถวต่อ ปี × เดือน × BU × ประเภท (Plan/Actual)', co: '', coMode: 'bu', coCol: 'Plant_', pl: 'Plant_', date: 'Year', src: 'ไฟล์ KPI โหลดเข้า bi_pm', refresh: 'รายเดือน',
        rules: ['Plant_ คือ BU: TPC = Vinyl, TPE = Polymer, TMMA = MMA'],
        cols: [
          {n: 'Year', b: 'ปี', t: 'int'}, {n: 'Month', b: 'เดือน', t: 'int'},
          {n: 'Plant_', b: 'BU', t: 'varchar', p: 'coname'},
          {n: 'Type Cost', b: 'Plan / Actual', t: 'varchar'},
          {n: 'Cost', b: 'จำนวนเงิน', t: 'decimal'}
        ],
        rows: [
          ['2026', '11', 'ROC', 'Plan', '41000000'], ['2026', '11', 'ROC', 'Actual', '38750000'],
          ['2026', '11', 'MOC', 'Actual', '34200000'],
          ['2026', '11', 'Polymer', 'Actual', '22100000'],
          ['2026', '11', 'MMA', 'Actual', '14800000'],
          ['2026', '11', 'MRR', 'Actual', '9500000'],
          ['2026', '11', 'CPD', 'Actual', '8200000'],
          ['2026', '11', 'RIL', 'Actual', '4600000'],
          ['2026', '11', 'Vinyl', 'Actual', '19300000'],
          ['2026', '11', 'TPR', 'Actual', '7100000']
        ]},

      {id: 'vMS_KPI_Safety', name: 'vMS_KPI_Safety', schema: 'bi_pm', domain: 'kpi', sub: 'KPI Safety', cert: 'curated', cls: 'internal',
        th: 'KPI Safety รายเดือน', en: 'Monthly safety KPI', tags: ['safety', 'KPI', 'contractor', 'ผู้รับเหมา', 'ความปลอดภัย'],
        desc: 'จำนวนเหตุด้านความปลอดภัยรายเดือน แยกระดับความรุนแรงและผู้รับเหมา ใน schema bi_pm',
        grain: '1 แถวต่อ BU × ปี × เดือน × ระดับ × ประเภทเหตุ', co: '', coMode: 'bu', coCol: 'BU', pl: 'BU', date: 'Year', src: 'ไฟล์ KPI โหลดเข้า bi_pm', refresh: 'รายเดือน',
        rules: ['ระวังชื่อคอลัมน์ผู้รับเหมาในต้นทางบางชุดอาจสะกด [Contractor Copany]'],
        cols: [
          {n: 'BU', b: 'BU', t: 'varchar'}, {n: 'Year', b: 'ปี', t: 'int'}, {n: 'Month', b: 'เดือน', t: 'int'},
          {n: 'Severity', b: 'ระดับ', t: 'varchar', p: 'level'},
          {n: 'Incident Type', b: 'ประเภทเหตุ', t: 'varchar'},
          {n: 'Contractor Company', b: 'บริษัทผู้รับเหมา', t: 'varchar'},
          {n: 'Total', b: 'จำนวน', t: 'int'}
        ],
        rows: [
          ['Olefins', '2026', '11', 'Level 3', 'First aid', 'Contractor X (sample)', '2'],
          ['Polymer', '2026', '11', 'Level 3', 'Near miss', 'Contractor Y (sample)', '1'],
          ['MMA', '2026', '11', 'Level 3', 'First aid', 'Contractor Z (sample)', '1'],
          ['MRR', '2026', '11', 'Level 3', 'Near miss', 'Contractor X (sample)', '1'],
          ['CPD', '2026', '11', 'Level 2', 'Equipment', 'Contractor W (sample)', '1'],
          ['RIL', '2026', '11', 'Level 3', 'Near miss', 'Contractor X (sample)', '0'],
          ['Vinyl', '2026', '11', 'Level 2', 'Gas leak', 'Contractor Z (sample)', '1'],
          ['TPR', '2026', '11', 'Level 3', 'Near miss', 'Contractor Y (sample)', '1']
        ]},

      {id: 'vMS_KPI_Uptimeloss', name: 'vMS_KPI_Uptimeloss', schema: 'bi_pm', domain: 'kpi', sub: 'KPI Uptime', cert: 'curated', cls: 'internal',
        th: 'KPI Uptime Loss จากงานซ่อม', en: 'Uptime loss KPI', tags: ['uptime', 'downtime', 'shutdown', 'turndown', 'KPI', 'ชั่วโมงสูญเสีย'],
        desc: 'ชั่วโมงและเปอร์เซ็นต์ uptime ที่เสียจากเหตุงานซ่อม แยกตามประเภทการหยุด ใน schema bi_pm',
        grain: '1 แถวต่อเหตุการณ์หยุด', co: '', coMode: 'bu', coCol: 'Plant_', pl: 'Plant_', date: '', src: 'ไฟล์ KPI โหลดเข้า bi_pm', refresh: 'รายเดือน',
        rules: ["นับเฉพาะ [S/D Type] IN ('Eq','DLSD','FurnaceSD','Turndown') หรือ LIKE 'Turndown Eq%' ยกเว้น 'Turndown Eq_NFL'"],
        cols: [
          {n: 'BU1', b: 'BU ระดับ 1', t: 'varchar'}, {n: 'Plant_', b: 'BU / plant', t: 'varchar', p: 'coname'},
          {n: 'S/D Type', b: 'ประเภทการหยุด', t: 'varchar'},
          {n: 'EQ No.', b: 'เลข Equipment', t: 'varchar', p: 'eq'},
          {n: 'FL No.', b: 'Functional Location', t: 'varchar', p: 'fl'},
          {n: 'Uptime Loss by RMT__%_', b: '% uptime ที่เสีย', t: 'decimal'},
          {n: 'Hrs. Loss__Hrs._', b: 'ชั่วโมงที่เสีย', t: 'decimal'}
        ],
        rows: [
          ['Olefins', 'ROC', 'Eq', '000000000010023456', '0470-HD1-P101', '0.42', '36'],
          ['Olefins', 'MOC', 'Turndown', '000000000020004410', '7850-CCS-GD312', '0.18', '14'],
          ['Poly', 'TPE', 'Turndown Eq', '000000000030007788', '0100-LD1-M205', '0.15', '12'],
          ['MMA', 'MMA', 'Turndown', '000000000040000321', '1190-B01-E201', '0.21', '18'],
          ['MRR', 'MRR', 'Eq', '000000000050001122', '1050-TK1-P301', '0.11', '9'],
          ['CPD', 'CPD', 'Eq', '000000000060004890', '6140-CP1-EX02', '0.28', '24'],
          ['RIL', 'RIL', 'Turndown', '000000000010023456', '1160-UT1-CW05', '0.05', '4'],
          ['Vinyl', 'Vinyl', 'Eq', '000000000070002211', '5260-PVC-R102', '0.35', '30'],
          ['TPR', 'TPR', 'Turndown Eq', '000000000010023456', '7790-PET-P410', '0.12', '10']
        ]}
    ],

    /* Relationships across all 8 groups */
    fks: [
      /* Common Master */
      {from: 'vMS_CAT_PlannerGrp', fc: 'Company Code', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMS_CAT_Location', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMS_CAT_PlantSection', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMS_CAT_WorkCtr', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMS_CAT_WorkCtr', fc: 'CostCenter', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},

      /* Master Asset & Maintenance Plans */
      {from: 'vEQMaster', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vEQMaster', fc: 'FLNo', to: 'vFLMaster', tc: 'FLNo'},
      {from: 'vEQMaster', fc: 'ObjType', to: 'vMS_CAT_ObjType', tc: 'ObjType'},
      {from: 'vTaskList', fc: 'WorkCenter', to: 'vMS_CAT_WorkCtr', tc: 'WorkCenter'},
      {from: 'vMPItem', fc: 'EQNo', to: 'vEQMaster', tc: 'EQNo'},
      {from: 'vMPItem', fc: 'FLNo', to: 'vFLMaster', tc: 'FLNo'},
      {from: 'vMPItem', fc: 'TaskListGroup', to: 'vTaskList', tc: 'TaskListGroup'},
      {from: 'vMPObjList', fc: 'MTPNo', to: 'vMPItem', tc: 'MTPNo'},
      {from: 'vMPObjList', fc: 'EQNo', to: 'vEQMaster', tc: 'EQNo'},
      {from: 'vMPScheduleOrder', fc: 'MTPNo', to: 'vMPItem', tc: 'MTPNo'},
      {from: 'vMPScheduleOrder', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo', note: 'MO ที่ออกตามแผน PM'},

      /* MN / MO */
      {from: 'vMNConclusion', fc: 'ComCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMNConclusion', fc: 'EQNo', to: 'vEQMaster', tc: 'EQNo'},
      {from: 'vMNConclusion', fc: 'FLNo', to: 'vFLMaster', tc: 'FLNo'},
      {from: 'vMNConclusion', fc: 'PlannerGrp', to: 'vMS_CAT_PlannerGrp', tc: 'Planner Group'},
      {from: 'vMNConclusion', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo', note: 'ใบแจ้งงาน → ใบสั่งงาน'},
      {from: 'vMNActionLog', fc: 'MNNo', to: 'vMNConclusion', tc: 'MNNo'},
      {from: 'vMNActivity', fc: 'MNNo', to: 'vMNConclusion', tc: 'MNNo'},
      {from: 'vMNAttachment', fc: 'MNNo', to: 'vMNConclusion', tc: 'MNNo'},
      {from: 'vMNCatalog', fc: 'MNNo', to: 'vMNConclusion', tc: 'MNNo'},
      {from: 'vMNTask', fc: 'MNNo', to: 'vMNConclusion', tc: 'MNNo'},

      {from: 'vMOConclusion', fc: 'ComCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMOConclusion', fc: 'ActType', to: 'vMS_CAT_MT_CostType', tc: 'PM Activity Type'},
      {from: 'vMOConclusion', fc: 'PlannerGrp', to: 'vMS_CAT_PlannerGrp', tc: 'Planner Group', note: 'join คู่กับ Company Code'},
      {from: 'vMOConclusion', fc: 'EQNo', to: 'vEQMaster', tc: 'EQNo'},
      {from: 'vMOConclusion', fc: 'FLNo', to: 'vFLMaster', tc: 'FLNo'},
      {from: 'vMOConclusion', fc: 'SettlementRecv1', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
      {from: 'vMOActionLog', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo'},
      {from: 'vMOAttachment', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo'},
      {from: 'vMOBacklog', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo'},
      {from: 'vMOBacklog', fc: 'WorkCenter', to: 'vMS_CAT_WorkCtr', tc: 'WorkCenter'},
      {from: 'vMOComponent', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo'},
      {from: 'vMOComponent', fc: 'MatNo', to: 'vMatSpec', tc: 'MatNo'},
      {from: 'vMOComponent', fc: 'ResNo', to: 'vReservation', tc: 'ResNo'},

      /* Cost */
      {from: 'V_CostMonitoring_All_BU', fc: 'Company_Code', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'V_CostMonitoring_All_BU', fc: 'Cost_Center', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
      {from: 'V_CostMonitoring_All_BU', fc: 'Cost_Element', to: 'vMS_CAT_Cost_Element', tc: 'Cost Element'},
      {from: 'V_CostMonitoring_All_BU', fc: 'PM_Order', to: 'vMOConclusion', tc: 'MONo', note: 'ค่าใช้จ่ายของใบสั่งงาน'},
      {from: 'V_CostMonitoring_All_BU', fc: 'PO', to: 'vPR_PO_Status', tc: 'PONumber'},
      {from: 'V_CostMonitoring_All_BU', fc: 'Material_Number', to: 'vMatSpec', tc: 'MatNo'},
      {from: 'V_Cost_FOH_Actual', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'V_Cost_FOH_Actual', fc: 'CostCenterNo', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
      {from: 'V_Cost_FOH_Actual', fc: 'CostElement', to: 'vMS_CAT_Cost_Element', tc: 'Cost Element'},
      {from: 'V_Cost_FOH_Plan', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'V_Cost_FOH_Plan', fc: 'CostCenterNo', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
      {from: 'V_Cost_FOH_Plan', fc: 'CostElement', to: 'vMS_CAT_Cost_Element', tc: 'Cost Element'},

      /* Procurement */
      {from: 'vPR_PO_Status', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vPR_PO_Status', fc: 'OrderNumber', to: 'vMOConclusion', tc: 'MONo'},
      {from: 'vPR_PO_Status', fc: 'CostCenter', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
      {from: 'vPR_PO_Status', fc: 'VendorCode', to: 'vMS_CAT_Vendor', tc: 'VendorCode'},

      /* Sparepart & Material */
      {from: 'vReservation', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vReservation', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo'},
      {from: 'vReservation', fc: 'MatNo', to: 'vMatSpec', tc: 'MatNo'},
      {from: 'vStockBalance', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vStockBalance', fc: 'MatNo', to: 'vMatSpec', tc: 'MatNo'},
      {from: 'vStockEnhance', fc: 'MatNo', to: 'vStockBalance', tc: 'MatNo'},
      {from: 'vMovement', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMovement', fc: 'MatNo', to: 'vMatSpec', tc: 'MatNo'},
      {from: 'vMovement', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo'},
      {from: 'vMatPOText', fc: 'MatNo', to: 'vMatSpec', tc: 'MatNo'},
      {from: 'vMatBOM', fc: 'EQNo', to: 'vEQMaster', tc: 'EQNo'},
      {from: 'vMatBOM', fc: 'MatNo', to: 'vMatSpec', tc: 'MatNo'},
      {from: 'vAgingMovement', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vAgingMovement', fc: 'MatNo', to: 'vMatSpec', tc: 'MatNo'},

      /* Reliability */
      {from: 'vMtEPRTrn', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
      {from: 'vMtIARTrn', fc: 'RequesterCompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true}
    ],

    connect: {
      access: [
        'ค้นหาตารางที่ต้องการใน catalog นี้ และดูชั้นความลับ',
        'ส่งคำขอถึง Data Steward ของ domain ระบุตาราง บริษัท และวัตถุประสงค์',
        'Data Owner อนุมัติ (บังคับสำหรับข้อมูล Confidential)',
        'Data Custodian เพิ่มบัญชีเข้า security group ของบริษัทนั้นบน Fabric',
        'เชื่อมต่อได้ · สิทธิ์ถูกทบทวนทุก 6 เดือน'
      ],
      tiers: [
        {k: 'ใช้ก่อน', t: 'Power BI semantic model ที่ Certified', d: 'มี measure และ RLS ตามบริษัทพร้อม เหมาะกับผู้ใช้ทั่วไป (Analyze in Excel ได้)'},
        {k: 'ถ้าต้องการรายละเอียด', t: 'View ใน bi_pm ที่ Certified / Curated', d: 'ดึงตรงจาก SQL endpoint ต้องกรองบริษัทเอง'},
        {k: 'เฉพาะ analyst', t: 'ตาราง Raw / stg', d: 'โครงสร้างอาจเปลี่ยน ไม่มีคำอธิบายครบ ใช้เพื่อตรวจสอบย้อนกลับเท่านั้น'}
      ]
    },

    gov: {
      intro: 'ยึดกรอบ DAMA-DMBOK 2 สำหรับการกำกับดูแลข้อมูลบน RMTLAKEDB (Microsoft Fabric) และพร้อมต่อยอดขึ้น Microsoft Purview',
      pillars: [
        {t: 'Metadata management', d: 'ทุกตารางมีคำอธิบายธุรกิจ คอลัมน์ คีย์ และที่มา', here: '44 views ใน data.js + รองรับ harvest.json'},
        {t: 'Data ownership & stewardship', d: 'ทุก domain มี owner อนุมัติสิทธิ์ และ steward ดูแลความถูกต้อง', here: 'owner / steward ครบทั้ง 8 กลุ่มงาน'},
        {t: 'Data security & classification', d: 'แบ่งชั้นความลับ และจำกัดสิทธิ์ตามบริษัท', here: 'badge Internal / Confidential และข้อเสนอ RLS'},
        {t: 'Reference & master data', d: 'มี master กลางตัวเดียวต่อเรื่อง และไม่ซ้ำ', here: '10 views ในกลุ่ม Common Master'},
        {t: 'Data quality', d: 'กำหนดกฎที่ตรวจได้ และติดตามผล', here: 'กฎ DQ จากโค้ดและข้อมูลจริง'},
        {t: 'Data architecture & lineage', d: 'รู้ว่าข้อมูลมาจากไหน เชื่อมกันอย่างไร', here: 'ER diagram ครอบคลุมทั้ง 8 กลุ่มงาน'}
      ],
      roles: [
        {r: 'Data Owner', who: 'ผู้บริหารเจ้าของ domain', d: 'อนุมัติสิทธิ์ ข้อมูล Confidential, รับรองตาราง Certified, ตัดสินนิยามตัวเลขทางการ'},
        {r: 'Data Steward', who: 'ผู้เชี่ยวชาญธุรกิจของ domain', d: 'ดูแลคำอธิบายใน catalog, กฎ DQ, ตอบคำถามผู้ใช้, รับคำขอสิทธิ์'},
        {r: 'Data Custodian', who: 'ทีม IT / Fabric admin', d: 'ดูแล pipeline, security group, endpoint, backup และ performance'},
        {r: 'Data Consumer', who: 'ผู้ใช้ Excel / Power BI', d: 'ใช้ข้อมูลตามสิทธิ์, กรองบริษัทเสมอ, แจ้งปัญหาคุณภาพข้อมูล'},
        {r: 'Data Analyst', who: 'ผู้สร้างรายงาน / semantic model', d: 'สร้าง model ตามมาตรฐาน, ขอ certification, ไม่แชร์ข้อมูลดิบข้ามบริษัท'},
        {r: 'Governance council', who: 'ตัวแทน owner ทุก domain', d: 'ทบทวนมาตรฐานรายไตรมาส ตัดสินข้อขัดแย้งนิยาม'}
      ],
      cert: [
        {k: 'certified', medal: 'Gold', d: 'Owner รับรองแล้ว ผ่านกฎ DQ มีคำอธิบายครบ ใช้ทำตัวเลขทางการได้'},
        {k: 'curated', medal: 'Silver', d: 'มีคำอธิบายและ join ที่ตรวจแล้ว แต่ยังไม่ได้รับรองเป็นตัวเลขทางการ'},
        {k: 'raw', medal: 'Bronze', d: 'สำเนาจากต้นทาง คำอธิบายไม่ครบ ใช้ตรวจสอบย้อนกลับเท่านั้น'}
      ],
      cls: [
        {k: 'Internal', d: 'พนักงานที่ได้รับสิทธิ์ดูได้ เช่น Common Master, Asset, MN/MO, EPR/IAR'},
        {k: 'Confidential', d: 'ข้อมูลเงิน สต็อก และผู้ขาย (Cost, PR/PO, Stock, Vendor, KPI Cost) ต้องได้รับอนุมัติและจำกัดตามบริษัท'},
        {k: 'Restricted', d: 'ข้อมูลส่วนบุคคล เปิดเฉพาะผู้มีหน้าที่ ปิดบังใน semantic model ตาม PDPA'}
      ],
      meta: [
        {k: 'Technical name', d: 'schema.table ตามจริง'},
        {k: 'Business name (TH/EN)', d: 'ชื่อที่ผู้ใช้เข้าใจ'},
        {k: 'Description & grain', d: 'ใช้ทำอะไร 1 แถวคืออะไร'},
        {k: 'Owner & steward', d: 'ผู้รับผิดชอบที่ติดต่อได้'},
        {k: 'Classification & certification', d: 'ชั้นความลับ และระดับความเชื่อถือ'},
        {k: 'Company / plant / date column', d: 'คอลัมน์ที่ต้องใช้กรอง'},
        {k: 'Source & lineage', d: 'ตาราง SAP หรือระบบต้นทาง'},
        {k: 'Refresh cadence', d: 'รอบอัปเดต และเวลาที่ข้อมูลพร้อม'},
        {k: 'Keys & joins', d: 'PK และความสัมพันธ์ที่ใช้ได้'},
        {k: 'Business rules', d: 'เงื่อนไขที่ต้องใส่ทุกครั้ง'},
        {k: 'Sample values', d: 'ตัวอย่างค่าเพื่อค้นหาจากตัวอย่าง'},
        {k: 'Known issues', d: 'ข้อจำกัดที่ผู้ใช้ต้องรู้'}
      ],
      dq: [
        {dim: 'Uniqueness', rule: 'Company Code ใน master ต้องไม่ซ้ำ (ควรใช้ DISTINCT กันยอดเบิ้ล)', t: 'vMS_CAT_Company', s: 'พบปัญหา'},
        {dim: 'Uniqueness', rule: 'Cost Center หนึ่งตัวต้องมี BU เดียว (ใช้ MIN(BU))', t: 'vMS_CAT_CostCtr', s: 'พบปัญหา'},
        {dim: 'Uniqueness', rule: 'Planner Group ต้อง join คู่กับ Company Code', t: 'vMS_CAT_PlannerGrp', s: 'พบปัญหา'},
        {dim: 'Completeness', rule: 'Company_Code ต้องไม่เป็น NULL และตัด Cost_Element 00009%', t: 'V_CostMonitoring_All_BU', s: 'กรองอยู่แล้วใน query'},
        {dim: 'Consistency', rule: 'ทุกรายงาน FOH ต้องตัด ReversalFlag = X', t: 'V_Cost_FOH_Actual', s: 'พบปัญหา'},
        {dim: 'Consistency', rule: 'นิยามใบสั่งงานปิดแล้วต้องเหมือนกัน (RCLS/WACD เทียบ CLSD/TECO)', t: 'vMOConclusion', s: 'พบปัญหา'},
        {dim: 'Validity', rule: 'Plant ใน EPR / IAR ต้องกรองผ่าน CompanyCode ไม่ใช่ข้อความชื่อบริษัท', t: 'vMtEPRTrn, vMtIARTrn', s: 'พบปัญหา'},
        {dim: 'Timeliness', rule: 'MAX(Posting_Date) ห่างจากวันนี้ไม่เกิน 1 วันทำการ', t: 'V_CostMonitoring_All_BU', s: 'ต้องสร้างกฎ'}
      ],
      naming: [
        {k: 'Company code', std: 'CompanyCode ทุกตาราง', now: 'Company_Code, ComCode, [Company Code], RequesterCompanyCode'},
        {k: 'Plant', std: 'PlantCode = รหัส SAP WERKS · PlantName แยก', now: 'Plant (ข้อความใน EPR), Plant_ (BU ใน KPI)'},
        {k: 'ช่องว่าง / อักขระพิเศษ', std: 'PascalCase ไม่มีช่องว่างหรือวงเล็บ', now: '[MT Cost  Type], [Uptime Loss by RMT__%_], [S/D Type]'},
        {k: 'การสะกด', std: 'ตรวจคำก่อน publish', now: 'SpartPartActualAmt'},
        {k: 'ชื่อ view', std: 'v + Domain + Entity เช่น vMOConclusion, vMS_KPI_MTCost', now: 'V_ / v ปนกัน (V_CostMonitoring_All_BU vs vMOConclusion)'}
      ],
      roadmap: [
        {p: 'Phase 1 · เสร็จแล้ว', t: 'Catalog 8 กลุ่ม · 44 views', d: 'ครบทุกสายงานใน bi_pm (Common Master, Master Asset, MN/MO, Cost, PR/PO, Sparepart, EPR/IAR, KPI) พร้อมตัวอย่างแยกบริษัท'},
        {p: 'Phase 2 · พร้อมใช้งาน', t: 'Harvest metadata สดจาก RMTLAKEDB', d: 'รัน scripts/harvest_rmtlakedb.py ดึงคอลัมน์จริงและตัวอย่างข้อมูลแยกตามบริษัท พร้อม mask ข้อมูลอ่อนไหว'},
        {p: 'Phase 3', t: 'Microsoft Purview', d: 'scan Fabric, business glossary, lineage อัตโนมัติ และ endorsement ใน Fabric'},
        {p: 'Phase 4', t: 'Semantic model + RLS', d: 'Certified model ต่อ domain พร้อม RLS ตามบริษัท และ workflow ขอสิทธิ์'}
      ]
    }
  };
})();
