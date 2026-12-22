/* RMTLakeDB (DB3) data catalog — metadata
 * Source of truth for the catalog page (index.html). Maintained by Data Stewards.
 * Focused on schemas starting with bi_pm / bi.pm (plus optional dbo KPI views).
 * Supports live metadata & per-company sample override via harvest.json (Phase 2).
 *
 * Column fields: n = technical name, b = business meaning, t = type, sap = SAP field,
 *                k = PK/FK, p = value pattern id (see patterns), d = extra note
 * Table fields:  domain = business group id, sub = sub-group label,
 *                co = direct company code column, coMode = direct|prefix|bu|fixed|shared,
 *                coCol = column used for prefix/bu filtering when co is empty,
 *                fixedCo = array of company codes if table only holds specific companies
 */
window.CATALOG = {
  version: '0.3',
  updated: '2026-12-22',
  about: 'Catalog สำหรับฐานข้อมูล RMTLAKEDB (DB3) ครอบคลุม schema ที่ขึ้นต้นด้วย bi_pm / bi.pm และ schema dbo ที่ขึ้นต้นด้วย KPI (dbo.KPI* / dbo.MS_KPI_*) จัดกลุ่มใหม่ตามสายงาน และรองรับการดึง metadata และตัวอย่างข้อมูลสดแยกตามบริษัทผ่าน harvest.json',
  source: {
    database: 'RMTLAKEDB',
    schema: 'bi_pm',
    schemaPrefixes: ['bi_pm', 'bi.pm'],
    dboTablePrefixes: ['KPI', 'MS_KPI'],
    endpoint: 'xxxxxxxx.datawarehouse.fabric.microsoft.com',
    endpointNote: 'ชื่อ server จริงขอได้จาก Data Custodian (ทีม Fabric) หลังได้รับอนุมัติสิทธิ์ — ไม่เผยแพร่ใน catalog'
  },

  /* Re-grouped domains for bi_pm* / bi.pm* schemas (+ optional dbo KPI) */
  domains: [
    {
      id: 'master_asset',
      th: 'ข้อมูลหลัก & สินทรัพย์ (Master & Asset)',
      short: 'Master & Asset',
      color: '#d97706',
      scope: 'bi_pm',
      desc: 'ตารางมิติอ้างอิงกลาง (Company, Cost Center, Planner Group, Activity Type) และข้อมูลเครื่องจักร ตำแหน่งติดตั้ง วัสดุ/อะไหล่',
      owner: 'หัวหน้าฝ่ายวางแผนซ่อมบำรุง / Reliability (รอยืนยัน)',
      steward: 'ทีม Maintenance Planning & Asset Data (รอยืนยัน)'
    },
    {
      id: 'work_order',
      th: 'ใบสั่งงาน & จัดซื้อ (MO & PR/PO)',
      short: 'MO & PR/PO',
      color: '#2563eb',
      scope: 'bi_pm',
      desc: 'วงจรงานซ่อมบำรุงตั้งแต่ใบสั่งงาน (MO) สถานะ Backlog ไปจนถึงการขอซื้อ สั่งซื้อ รับของ และใบแจ้งหนี้ (PR → PO → GR)',
      owner: 'หัวหน้าฝ่ายวางแผนซ่อมบำรุง / จัดซื้อ (รอยืนยัน)',
      steward: 'ทีม Maintenance Planning & Procurement Data (รอยืนยัน)'
    },
    {
      id: 'cost_budget',
      th: 'ต้นทุน & งบประมาณ (VC & FOH)',
      short: 'Cost & Budget',
      color: '#059669',
      scope: 'bi_pm',
      desc: 'ค่าใช้จ่ายซ่อมบำรุงผันแปรจริง (VC) ต้นทางรายการบัญชี SAP ECC / TMMA และค่าใช้จ่ายคงที่ (FOH) แผนเทียบจริง',
      owner: 'Controller ฝ่ายบัญชีต้นทุน (รอยืนยัน)',
      steward: 'ทีม Cost Control (รอยืนยัน)'
    },
    {
      id: 'reliability',
      th: 'ความเชื่อถือได้ & ความปลอดภัย (EPR / IAR)',
      short: 'Reliability',
      color: '#db2777',
      scope: 'bi_pm',
      desc: 'รายงานปัญหาอุปกรณ์ การหยุดโรงงาน/หน่วยย่อย (EPR) และเหตุผิดปกติด้าน Safety / Environment (IAR)',
      owner: 'หัวหน้าฝ่าย Reliability (รอยืนยัน)',
      steward: 'ทีม Reliability (รอยืนยัน)'
    },
    {
      id: 'other_bipm',
      th: 'ตาราง bi_pm อื่นๆ (ดึงเพิ่มจาก DB)',
      short: 'Other bi_pm',
      color: '#64748b',
      scope: 'bi_pm',
      desc: 'ตาราง/view ใน schema ที่ขึ้นต้นด้วย bi_pm / bi.pm ที่ดึงพบใหม่จาก RMTLAKEDB และรอจัดหมวดเพิ่มเติม',
      owner: 'Data Custodian / Steward (รอจัดสรร)',
      steward: 'ทีม Fabric / Data Governance'
    },
    {
      id: 'kpi',
      th: 'KPI รายเดือน (dbo.KPI*)',
      short: 'KPI (dbo)',
      color: '#7c3aed',
      scope: 'dbo_kpi',
      desc: 'ตารางและ view ใน schema dbo ที่ขึ้นต้นด้วย KPI / MS_KPI สำหรับรายงานตัวเลข KPI ระดับบริษัทและ BU',
      owner: 'ฝ่าย Performance Management (รอยืนยัน)',
      steward: 'ผู้จัดทำไฟล์ KPI (รอยืนยัน)'
    }
  ],

  /* Auto-grouping rules applied when harvesting new bi_pm* / bi.pm* tables from RMTLAKEDB */
  autoGroupRules: [
    {domain: 'master_asset', sub: 'Master / Asset', re: '(ms_|cat_|dim|master|company|costctr|cost_ctr|planner|costtype|eqmaster|flmaster|equipment|funcloc|matspec|material)'},
    {domain: 'cost_budget', sub: 'Cost / Budget', re: '(cost|foh|budget|spend|actual|plan|lineitem|gl_|fi_|co_|expense|accrual)'},
    {domain: 'work_order', sub: 'Order / Procurement', re: '(mo|order|workorder|wo_|backlog|notif|pr_|po_|procure|purch|vendor|gr_|inv|contract)'},
    {domain: 'reliability', sub: 'Reliability / Safety', re: '(epr|iar|rel|safety|incident|shutdown|uptime|downtime|abnormal|hazard|failure|rca)'}
  ],

  /* Patterns used by "search by example". w = score weight. */
  patterns: [
    {id: 'company', home: 'vMS_CAT_Company', re: '^\\d{4}$', label: 'Company Code (4 หลัก)', w: 16},
    {id: 'coname', home: 'vMS_CAT_Company', re: '^(ROC|MOC|TPE|TMMA|MMA|MTT|RTC|GSC|ICO|RIL|TPC|TPR|MRR|CPD)$', label: 'ชื่อย่อบริษัท', w: 16},
    {id: 'cc', home: 'vMS_CAT_CostCtr', re: '^\\d{8}$', label: 'Cost Center (8 หลัก = Company Code + 4)', w: 12},
    {id: 'order', home: 'vMOConclusion', re: '^0*40\\d{8}$', label: 'เลขใบสั่งงานซ่อม (MO / PM Order)', w: 18},
    {id: 'po', home: 'vPR_PO_Status', re: '^45\\d{8}(-\\d+)?$', label: 'เลขใบสั่งซื้อ PO', w: 18},
    {id: 'pr', home: 'vPR_PO_Status', re: '^10\\d{8}$', label: 'เลขใบขอซื้อ PR', w: 18},
    {id: 'ce', home: 'V_PM_COST_ACTUAL_ALL', re: '^0*5\\d{5}$', label: 'Cost Element / GL (เช่น 521001)', w: 16},
    {id: 'act', home: 'vMS_CAT_MT_CostType', re: '^Z(0[1-6]|2[1-8]|4\\d|5[0-2]|6[1-3]|71|8[12]|99|A[1-4])$', label: 'PM Activity Type (ประเภทงานซ่อม)', w: 18},
    {id: 'mostat', home: 'vMOConclusion', re: '^(INIT|PLND|INPR|WMAT|WMAN|RSCH|WAQC|WAPR|WTPR|PLAN|REDY|WPSD|WPCN|WTPO|RCLS|WACD|CLSD|TECO)$', label: 'สถานะใบสั่งงาน (User status)', w: 18},
    {id: 'pg', home: 'vMS_CAT_PlannerGrp', re: '^(ME[12RS]|EM[12]|IE[12]|IM[12]|AM[12]|PM[12]|SFT|OP1)$', label: 'Planner Group', w: 16},
    {id: 'eq', home: 'vEQMaster', re: '^0{6,}\\d{6,}$', label: 'เลข Equipment (มี 0 นำหน้ายาว)', w: 14},
    {id: 'fl', home: 'vFLMaster', re: '^\\d{4}-[A-Z0-9]+-[A-Z0-9-]+$', label: 'Functional Location', w: 14},
    {id: 'mat', home: 'vMatSpec', re: '^(W\\d{6,}|1\\d{8})$', label: 'Material Number (W = มีสัญญา)', w: 12},
    {id: 'abc', home: 'vEQMaster', re: '^[ABC+]$', label: 'ABC indicator (ความสำคัญเครื่องจักร)', w: 6},
    {id: 'epr', home: 'vMtEPRTrn', re: '^EPR', label: 'เลขเอกสาร EPR', w: 18},
    {id: 'iar', home: 'vMtIARTrn', re: '^IAR', label: 'เลขเอกสาร IAR', w: 18},
    {id: 'level', home: 'vMtIARTrn', re: '^Level\\s?[123]', label: 'ระดับความรุนแรง', w: 12},
    {id: 'date', re: '^(19|20)\\d{2}-?\\d{2}-?\\d{2}$', label: 'วันที่', w: 3},
    {id: 'section', home: 'vMS_CAT_PlannerGrp', re: '^(ME|MER|MES|EE|IE|ROI)$', label: 'Section / ส่วนงาน', w: 10}
  ],

  examples: ['0470', '4010023456', 'Z41', '521001', '04701042', 'PR Wait Release', 'ME1', 'ค่าอะไหล่', 'shutdown'],

  questions: [
    {q: 'ค่าซ่อมบำรุงจริงรายเดือน แยกบริษัท / BU', why: 'ตารางหลักของค่าใช้จ่ายผันแปร (VC) ทุกบริษัท เชื่อม Cost Center เพื่อแยก BU', t: ['V_PM_COST_ACTUAL_ALL', 'vMS_CAT_CostCtr']},
    {q: 'ใบสั่งงานซ่อม สถานะ และ backlog', why: 'หัวใบสั่งงาน พร้อมสถานะ วันที่ และค่าแรง/อะไหล่ แผนเทียบจริง', t: ['vMOConclusion', 'vMS_CAT_PlannerGrp']},
    {q: 'แยกงาน PM / CM / Breakdown', why: 'แปลง Activity Type (Z01…ZA4) เป็นหมวดงานซ่อม', t: ['vMS_CAT_MT_CostType', 'vMOConclusion']},
    {q: 'PR / PO ค้างอนุมัติ หรือรอรับของ', why: 'สถานะทุกขั้นตั้งแต่ PR ถึง GR และใบแจ้งหนี้', t: ['vPR_PO_Status']},
    {q: 'FOH แผนเทียบจริง', why: 'งบและค่าใช้จ่ายคงที่ ระดับ Cost Center รายเดือน', t: ['vRMT_FOH_Plan', 'vRMT_FOH_Actual']},
    {q: 'ปัญหาเครื่องจักรและ plant shutdown (EPR)', why: 'รายงานปัญหาอุปกรณ์ พร้อมสถานะโรงงานตอนเกิดเหตุ', t: ['vMtEPRTrn']},
    {q: 'เหตุผิดปกติด้าน Safety / Environment (IAR)', why: 'รายงานเหตุผิดปกติ ระดับความรุนแรง Level 1–3', t: ['vMtIARTrn']},
    {q: 'KPI รายเดือน: MT cost, Uptime, Safety', why: 'ตัวเลขสรุปรายเดือนระดับ BU ที่ใช้รายงานผู้บริหาร (schema dbo)', t: ['MS_KPI_MTCost', 'MS_KPI_Uptime', 'MS_KPI_Safety']}
  ],

  master: {
    table: 'bi_pm.vMS_CAT_Company',
    note: 'Company Code ซ้ำได้ใน master (โค้ดปัจจุบันใช้ DISTINCT / MIN เพื่อกันยอดเบิ้ล) · คอลัมน์ Maint. planning plant / Maint. plant มีใน master แต่ยังไม่มี query ใดอ่าน — ค่าใน catalog จะเติมเมื่อดึง metadata สด · TPC-SP ยังไม่มีใน master'
  },

  /* Plant tabs in Maintic MGT → company names in master → SAP codes + BU aliases for KPI/indirect filtering */
  companies: [
    {tab: 'ROC', names: ['ROC'], codes: ['0470'], buAliases: ['ROC', 'Olefins'], full: 'RAYONG OLEFINS CO., LTD.', ppl: '0470', pl: '0470'},
    {tab: 'MOC', names: ['MOC'], codes: ['7850'], buAliases: ['MOC', 'Olefins'], full: 'MAP TA PHUT OLEFINS', ppl: '7850', pl: '7850'},
    {tab: 'TPE', names: ['TPE'], codes: ['0100'], buAliases: ['TPE', 'Polymer', 'Poly'], full: 'THAI POLYETHYLENE', ppl: '0100', pl: '0100'},
    {tab: 'MMA', names: ['TMMA'], codes: ['1190'], buAliases: ['MMA', 'TMMA'], full: 'THAI MMA CO., LTD.', ppl: '1190', pl: '1190'},
    {tab: 'MRR', names: ['MTT', 'RTC'], codes: ['1050', '0790'], buAliases: ['MRR', 'MTT', 'RTC'], full: 'MTT (Map Ta Phut Tank) + RTC', rollup: true, ppl: '1050', pl: '1050'},
    {tab: 'CPD', names: ['GSC', 'ICO'], codes: ['6140', '2220'], buAliases: ['CPD', 'GSC', 'ICO'], full: 'GSC (Grand Siam) + ICO (SCG ICO)', rollup: true, ppl: '6140', pl: '6140'},
    {tab: 'RIL', names: ['RIL'], codes: ['1160'], buAliases: ['RIL'], full: 'RAYONG INDUSTRIAL LAND', ppl: '1160', pl: '1160'},
    {tab: 'TPC', names: ['TPC'], codes: ['5260'], buAliases: ['TPC', 'Vinyl'], full: 'THAI PLASTIC AND CHEMICALS', ppl: '5260', pl: '5260'},
    {tab: 'TPR', names: ['TPR'], codes: ['7790'], buAliases: ['TPR'], full: 'THAI PET RESIN', ppl: '7790', pl: '7790'}
  ],

  plantNotes: [
    '<b>Plant ในตาราง SAP</b> (<code>V_PM_COST_ACTUAL_ALL.Plant</code>, <code>vPR_PO_Status.Plant</code>) คือรหัส plant (WERKS) ใช้กรองระดับโรงงานภายในบริษัทเดียวกัน',
    '<b>Plant ใน EPR / IAR</b> (<code>vMtEPRTrn.Plant</code>, <code>vMtIARTrn.Plant</code>) เป็น<b>ข้อความชื่อบริษัท</b> เช่น “Rayong Olefins…” ไม่ใช่รหัส ระบบปัจจุบันใช้ <code>LIKE \'%Rayong Olefins%\'</code> ให้กรองด้วย <code>CompanyCode</code> / <code>RequesterCompanyCode</code> แทน',
    '<b>Plant_ ในตาราง KPI</b> (<code>dbo.MS_KPI_*</code>) คือ BU ระดับรายงาน เช่น Vinyl, Polymer, MMA, ROC, MOC, MRR, CPD (TPC = Vinyl, TPE = Polymer, TMMA = MMA)',
    '<b>PlantSection</b> (เช่น HD1–HD4, CCS, LD1, B01) คือหน่วยผลิตย่อย ใช้ใน EPR / IAR และ Equipment',
    'ค่าตัวอย่างในโหมด offline เป็นข้อมูลจำลองตามรูปแบบ SAP ครบทั้ง 9 กลุ่มบริษัท และจะเปลี่ยนเป็นข้อมูลจริงแยกตามบริษัททันทีเมื่อโหลด <code>harvest.json</code>'
  ],
  coRecommend: [
    'สร้าง view <code>bi_pm.vDim_Company</code> หนึ่งแถวต่อ Company Code (dedupe จาก master) พร้อม CompanyShortName, BU group (ROC/MOC/TPE/MMA/MRR/CPD) และ plant หลัก',
    'ใน Power BI ให้ทุก fact เชื่อมกับ dimension นี้ผ่านคอลัมน์ company ของตัวเอง แล้วตั้ง Row-level security ตาม Company Code เพื่อให้ผู้ใช้แต่ละบริษัทเห็นเฉพาะข้อมูลตัวเอง:'
  ],
  rlsDax: "-- Power BI role \"Company access\" on table vDim_Company\n-- UserCompany = ตาราง mapping อีเมลผู้ใช้ → Company Code ที่ได้รับอนุมัติ\nVAR me = USERPRINCIPALNAME()\nRETURN\n    vDim_Company[Company Code]\n        IN CALCULATETABLE ( VALUES ( UserCompany[Company Code] ), UserCompany[UPN] = me )",

  tables: [
    /* ───────── GROUP 1: MASTER & ASSET (bi_pm) ───────── */
    {id: 'vMS_CAT_Company', name: 'vMS_CAT_Company', schema: 'bi_pm', domain: 'master_asset', sub: 'Master', cert: 'certified', cls: 'internal',
      th: 'Master บริษัท: รหัส ↔ ชื่อ', en: 'Company master', tags: ['company', 'บริษัท', 'master', 'plant', 'BUKRS'],
      desc: 'ตารางแปลง Company Code (SAP BUKRS) เป็นชื่อย่อและชื่อเต็มของบริษัท ใช้เป็นมิติกลางของทุกตาราง',
      grain: '1 แถวต่อ Company Code (มีซ้ำได้ ต้อง DISTINCT)', co: 'Company Code', coMode: 'direct', pl: 'Maint. Plant', date: '', src: 'SAP T001 + ข้อมูลเสริม', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['Company Code อาจซ้ำ ให้ SELECT DISTINCT [Company Code],[Company Name] ก่อน join ไม่อย่างนั้นยอดจะเบิ้ล'],
      cols: [
        {n: 'Company Code', b: 'รหัสบริษัท', t: 'varchar(10)', sap: 'BUKRS', k: 'PK', p: 'company'},
        {n: 'Company Name', b: 'ชื่อย่อบริษัท', t: 'varchar(100)', sap: '', p: 'coname'},
        {n: 'Full Company Name', b: 'ชื่อเต็ม', t: 'varchar(255)', sap: 'BUTXT'},
        {n: 'Maint. Planning plant', b: 'Plant ที่วางแผนซ่อม', t: 'varchar(10)', sap: 'IWERK'},
        {n: 'Maint. Plant', b: 'Plant ที่ทำงานซ่อม', t: 'varchar(10)', sap: 'SWERK'}
      ],
      rows: [
        ['0470', 'ROC', 'RAYONG OLEFINS CO., LTD.', '0470', '0470'],
        ['7850', 'MOC', 'MAP TA PHUT OLEFINS', '7850', '7850'],
        ['0100', 'TPE', 'THAI POLYETHYLENE', '0100', '0100'],
        ['1190', 'TMMA', 'THAI MMA CO., LTD.', '1190', '1190'],
        ['1050', 'MTT', 'MAP TA PHUT TANK TERMINAL', '1050', '1050'],
        ['0790', 'RTC', 'RAYONG TERMINAL CO., LTD.', '0790', '0790'],
        ['6140', 'GSC', 'GRAND SIAM COMPOSITES', '6140', '6140'],
        ['2220', 'ICO', 'SCG ICO POLYMER', '2220', '2220'],
        ['1160', 'RIL', 'RAYONG INDUSTRIAL LAND', '1160', '1160'],
        ['5260', 'TPC', 'THAI PLASTIC AND CHEMICALS', '5260', '5260'],
        ['7790', 'TPR', 'THAI PET RESIN', '7790', '7790']
      ]},
    {id: 'vMS_CAT_CostCtr', name: 'vMS_CAT_CostCtr', schema: 'bi_pm', domain: 'master_asset', sub: 'Master', cert: 'curated', cls: 'internal',
      th: 'Master Cost Center → BU', en: 'Cost center to business unit', tags: ['cost center', 'BU', 'ศูนย์ต้นทุน', 'KOSTL'],
      desc: 'แปลง Cost Center เป็น BU (Olefins, Polymer, Vinyl, MRR, MMA…) ใช้จัดกลุ่มค่าใช้จ่ายทั้ง VC และ FOH',
      grain: '1 แถวต่อ Cost Center (มีซ้ำ BU ต่างกัน)', co: '', coMode: 'prefix', coCol: 'Cost Center', pl: '', date: '', src: 'SAP CSKS + mapping BU', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['Cost Center ซ้ำได้ ให้ใช้ MIN(BU) GROUP BY [Cost Center]', 'Cost Center ที่ไม่พบให้แสดงเป็น UNKNOWN', '4 หลักแรกของ Cost Center คือ Company Code สามารถใช้กรองตามบริษัทได้ (เช่น LIKE \'0470%\')', 'ระบบปัจจุบันบางรายงานใช้ dbo.MS_CAT_CostCtr แทน — ควรรวมเหลือตัวเดียว'],
      cols: [
        {n: 'Cost Center', b: 'ศูนย์ต้นทุน (4 หลักแรก = Company Code)', t: 'varchar', sap: 'KOSTL', k: 'PK', p: 'cc'},
        {n: 'BU', b: 'หน่วยธุรกิจ', t: 'varchar'}
      ],
      rows: [
        ['04701042', 'ROC'], ['04701043', 'ROC'],
        ['78501021', 'MOC'], ['78501822', 'MOC'],
        ['01000501', 'Polymer'], ['01000508', 'Polymer'],
        ['11909121', 'MMA'],
        ['10502110', 'MRR'], ['07903015', 'MRR'],
        ['61401201', 'CPD'], ['22201405', 'CPD'],
        ['11601010', 'RIL'],
        ['52604100', 'Vinyl'], ['52604120', 'Vinyl'],
        ['77901102', 'TPR']
      ]},
    {id: 'vMS_CAT_PlannerGrp', name: 'vMS_CAT_PlannerGrp', schema: 'bi_pm', domain: 'master_asset', sub: 'Master', cert: 'curated', cls: 'internal',
      th: 'Master Planner Group → Section', en: 'Planner group to section', tags: ['planner', 'section', 'ส่วนงาน', 'ME', 'EE', 'IE'],
      desc: 'แปลงกลุ่มผู้วางแผน (Planner Group) เป็นส่วนงาน ME / EE / IE / ROI ใช้แยกงานซ่อมตามสาขา',
      grain: '1 แถวต่อ Planner Group ต่อบริษัท', co: 'Company Code', coMode: 'direct', pl: '', date: '', src: 'SAP T024I', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['Planner Group ซ้ำข้ามบริษัท ต้อง join ด้วย Planner Group + Company Code (โค้ดปัจจุบัน join แค่ Planner Group)', 'Section “ME” หมายถึง ME, MER, MES'],
      cols: [
        {n: 'Planner Group', b: 'กลุ่มผู้วางแผน', t: 'varchar', sap: 'INGRP', k: 'PK', p: 'pg'},
        {n: 'Section', b: 'ส่วนงาน', t: 'varchar', p: 'section'},
        {n: 'Company Code', b: 'รหัสบริษัท', t: 'varchar', sap: 'BUKRS', k: 'PK', p: 'company'},
        {n: 'Company', b: 'ชื่อย่อบริษัท', t: 'varchar', p: 'coname'},
        {n: 'Planner Grp Description', b: 'คำอธิบาย', t: 'varchar'}
      ],
      rows: [
        ['ME1', 'ME', '0470', 'ROC', 'Mechanical 1'],
        ['MER', 'MER', '0470', 'ROC', 'Mechanical rotating'],
        ['EM1', 'EE', '7850', 'MOC', 'Electrical 1'],
        ['IE1', 'IE', '7850', 'MOC', 'Instrument 1'],
        ['IE1', 'IE', '0100', 'TPE', 'Instrument 1'],
        ['EM1', 'EE', '0100', 'TPE', 'Electrical 1'],
        ['AM1', 'ROI', '1190', 'TMMA', 'Autonomous maintenance'],
        ['ME2', 'ME', '1190', 'TMMA', 'Mechanical 2'],
        ['ME1', 'ME', '1050', 'MTT', 'Tank Mechanical 1'],
        ['IE1', 'IE', '0790', 'RTC', 'Terminal Instrument 1'],
        ['ME1', 'ME', '6140', 'GSC', 'Compounding Mechanical'],
        ['EM1', 'EE', '2220', 'ICO', 'ICO Electrical'],
        ['ME1', 'ME', '1160', 'RIL', 'Utility Mechanical'],
        ['ME1', 'ME', '5260', 'TPC', 'PVC Mechanical 1'],
        ['IE2', 'IE', '5260', 'TPC', 'PVC Instrument 2'],
        ['ME1', 'ME', '7790', 'TPR', 'PET Mechanical 1']
      ]},
    {id: 'vMS_CAT_MT_CostType', name: 'vMS_CAT_MT_CostType', schema: 'bi_pm', domain: 'master_asset', sub: 'Master', cert: 'curated', cls: 'internal',
      th: 'Master ประเภทงานซ่อม (Activity Type)', en: 'PM activity type to cost category', tags: ['activity type', 'PM', 'CM', 'breakdown', 'ประเภทงาน', 'งานซ่อม'],
      desc: 'แปลง PM Activity Type (Z01…ZA4) เป็นหมวดค่าซ่อม เช่น PM Routine, Breakdown, Cleaning และกลุ่ม PM / CM',
      grain: '1 แถวต่อ Activity Type', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP T353I + mapping', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['ชื่อคอลัมน์มีช่องว่าง 2 ช่อง: [MT Cost  Type]', 'ค่ามีช่องว่างท้าย เช่น \'4.Breakdown \' ให้ RTRIM ก่อนเทียบ'],
      cols: [
        {n: 'PM Activity Type', b: 'ประเภทงานซ่อม', t: 'varchar', sap: 'ILART', k: 'PK', p: 'act'},
        {n: 'MT Cost  Type', b: 'หมวดค่าซ่อม', t: 'varchar', d: 'มีช่องว่าง 2 ช่องในชื่อ'},
        {n: 'MT Cost  Type_2', b: 'หมวดย่อย (Time / Condition base)', t: 'varchar'},
        {n: 'Order Type Group', b: 'PM หรือ CM', t: 'varchar'}
      ],
      rows: [
        ['Z01', '1.PM  Routine', 'PM Time Base', 'PM'],
        ['Z02', '2.PM  Inspection', 'PM Time Base', 'PM'],
        ['Z03', '3.PM Condition Base', 'PM Condition Base', 'PM'],
        ['Z41', '4.Breakdown ', '', 'CM'],
        ['Z61', '7.Cleaning ', '', 'CM'],
        ['Z71', '8.Modification', '', 'CM']
      ]},
    {id: 'vEQMaster', name: 'vEQMaster', schema: 'bi_pm', domain: 'master_asset', sub: 'Asset', cert: 'curated', cls: 'internal',
      th: 'Master เครื่องจักร (Equipment)', en: 'Equipment master', tags: ['equipment', 'เครื่องจักร', 'อุปกรณ์', 'ABC', 'EQUNR'],
      desc: 'ข้อมูลเครื่องจักรรายตัว ประเภทวัตถุ (Object type) และระดับความสำคัญ ABC',
      grain: '1 แถวต่อ Equipment', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP EQUI / EQUZ', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['ABC ที่ใช้รายงาน = ABC ของ Equipment ถ้าว่างใช้ของ Functional Location ถ้าว่างอีกให้เป็น C', 'ไม่มีคอลัมน์บริษัทโดยตรง ให้กรองบริษัทผ่านใบสั่งงาน (vMOConclusion.ComCode)'],
      note: 'ER diagram ในแอปเดิมใช้ชื่อ EQUNR / ObjectType แต่ชื่อจริงคือ EQNo / ObjType',
      cols: [
        {n: 'EQNo', b: 'เลข Equipment', t: 'varchar(18)', sap: 'EQUNR', k: 'PK', p: 'eq'},
        {n: 'ObjType', b: 'ประเภทวัตถุ', t: 'varchar', sap: 'EQART'},
        {n: 'ABCInd', b: 'ระดับความสำคัญ A/B/C', t: 'char(1)', sap: 'ABCKZ', p: 'abc'}
      ],
      rows: [
        ['000000000010023456', 'PUMP_CENT', 'A'],
        ['000000000010031002', 'EXCHANGER', 'B'],
        ['000000000020004410', 'CTRLVALVE', 'B'],
        ['000000000030007788', 'MOTOR_AC', 'C'],
        ['000000000040000321', 'COMPRESSOR', 'A'],
        ['000000000050001122', 'TANK_STOR', 'A'],
        ['000000000060004890', 'EXTRUDER', 'A'],
        ['000000000070002211', 'REACTOR', 'A']
      ]},
    {id: 'vFLMaster', name: 'vFLMaster', schema: 'bi_pm', domain: 'master_asset', sub: 'Asset', cert: 'curated', cls: 'internal',
      th: 'Master ตำแหน่งติดตั้ง (Functional Location)', en: 'Functional location master', tags: ['functional location', 'ตำแหน่ง', 'FL', 'TPLNR'],
      desc: 'ตำแหน่งติดตั้งในโรงงาน ใช้ระบุพื้นที่และสืบทอดค่า ABC ให้เครื่องจักร',
      grain: '1 แถวต่อ Functional Location', co: '', coMode: 'prefix', coCol: 'FLNo', pl: '', date: '', src: 'SAP IFLOT', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['4 หลักแรกของ FLNo คือรหัส Plant/Company (เช่น 0470-HD1-P101) ใช้กรองแยกบริษัทได้ด้วย LIKE \'<CompanyCode>-%\''],
      note: 'ER diagram ในแอปเดิมใช้ชื่อ TPLNR แต่ชื่อจริงคือ FLNo',
      cols: [
        {n: 'FLNo', b: 'รหัส Functional Location', t: 'varchar(40)', sap: 'TPLNR', k: 'PK', p: 'fl'},
        {n: 'ABCInd', b: 'ระดับความสำคัญ', t: 'char(1)', sap: 'ABCKZ', p: 'abc'}
      ],
      rows: [
        ['0470-HD1-P101', 'A'], ['0470-HD2-SCAF', 'C'],
        ['7850-CCS-GD312', 'B'],
        ['0100-LD1-M205', 'B'],
        ['1190-B01-E201', 'A'],
        ['1050-TK1-P301', 'A'], ['0790-JET-V104', 'B'],
        ['6140-CP1-EX02', 'A'], ['2220-IC1-BL09', 'B'],
        ['1160-UT1-CW05', 'B'],
        ['5260-PVC-R102', 'A'],
        ['7790-PET-P410', 'B']
      ]},
    {id: 'vMatSpec', name: 'vMatSpec', schema: 'bi_pm', domain: 'master_asset', sub: 'Asset', cert: 'curated', cls: 'internal',
      th: 'Master วัสดุ / อะไหล่', en: 'Material master', tags: ['material', 'วัสดุ', 'อะไหล่', 'spare', 'UNSPSC', 'MATNR'],
      desc: 'ข้อมูลวัสดุและอะไหล่ พร้อมรหัส UNSPSC ใช้จัดหมวดการใช้จ่าย',
      grain: '1 แถวต่อ Material', co: '', coMode: 'shared', pl: '', date: '', src: 'SAP MARA', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['ExtMatGrp คือรหัส UNSPSC ให้เติม 0 ข้างหน้าจนครบ 8 หลักก่อน map'],
      cols: [
        {n: 'MatNo', b: 'เลขวัสดุ', t: 'varchar(18)', sap: 'MATNR', k: 'PK', p: 'mat'},
        {n: 'ExtMatGrp', b: 'รหัส UNSPSC', t: 'varchar', sap: 'EXTWG'}
      ],
      rows: [
        ['100234567', '40151700'],
        ['100877120', '31171500'],
        ['W2000145', '72101500'],
        ['100512990', '40141600'],
        ['W2000891', '73152100']
      ]},

    /* ───────── GROUP 2: WORK ORDER & PROCUREMENT (bi_pm) ───────── */
    {id: 'vMOConclusion', name: 'vMOConclusion', schema: 'bi_pm', domain: 'work_order', sub: 'Order (MO)', cert: 'certified', cls: 'internal',
      th: 'ใบสั่งงานซ่อม: สถานะ วันที่ และค่าใช้จ่ายแผน/จริง', en: 'Maintenance order header', tags: ['order', 'MO', 'work order', 'ใบสั่งงาน', 'backlog', 'สถานะ', 'AUFNR', 'ค่าแรง', 'ค่าอะไหล่'],
      desc: 'หัวใบสั่งงานซ่อม (Maintenance Order) ทุกบริษัท พร้อมสถานะ ประเภทงาน วันที่ตามแผน และยอดแผน/จริงแยกค่าแรงภายใน ค่าแรงภายนอก เครื่องมือ บริการ อะไหล่ และ non-stock',
      grain: '1 แถวต่อใบสั่งงาน (MONo)', co: 'ComCode', coMode: 'direct', pl: '', date: 'CreateDate', src: 'SAP AUFK / AFIH / JEST', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: [
        'Activity type: Z01–Z04, Z06 = PM · Z05 = CM2 · Z21–Z28 = MO · Z41–Z52 = CM (breakdown) · Z61–Z63 = Cleaning · Z71 = SM · Z81–Z82 = TA · Z99 = REF · ZA1–ZA4 = REP',
        'Breakdown ที่ไม่ได้วางแผน = ActType ช่วง CM และ MTPNo ว่าง',
        'Backlog: สถานะ INIT, PLND, INPR, WMAT, WMAN, RSCH, WAQC, WAPR, WTPR, PLAN, REDY (+ WPSD, WPCN, WTPO) · ปิดแล้ว: RCLS, WACD',
        'ไม่นับ Planner Group SFT, AM1, AM2, OP1 ใน backlog',
        'คอลัมน์ค่าอะไหล่จริงสะกดว่า SpartPartActualAmt (สะกดผิดในระบบต้นทาง)'
      ],
      cols: [
        {n: 'ComCode', b: 'รหัสบริษัท', t: 'varchar', sap: 'BUKRS', p: 'company'},
        {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar(12)', sap: 'AUFNR', k: 'PK', p: 'order'},
        {n: 'ActType', b: 'ประเภทงานซ่อม', t: 'varchar', sap: 'ILART', k: 'FK', p: 'act'},
        {n: 'MOUsrStatus', b: 'สถานะใบสั่งงาน', t: 'varchar', sap: 'JEST (user status)', p: 'mostat'},
        {n: 'MTPNo', b: 'เลขแผนซ่อม (ว่าง = ไม่ได้วางแผน)', t: 'varchar', sap: 'WARPL'},
        {n: 'CreateDate', b: 'วันที่สร้าง', t: 'date/text', sap: 'ERDAT', p: 'date'},
        {n: 'BasicSDate', b: 'วันเริ่มตามแผน', t: 'date/text', sap: 'GSTRP', p: 'date'},
        {n: 'BasicEDate', b: 'วันเสร็จตามแผน', t: 'date/text', sap: 'GLTRP', p: 'date'},
        {n: 'PlannerGrp', b: 'กลุ่มผู้วางแผน', t: 'varchar', sap: 'INGPR', k: 'FK', p: 'pg'},
        {n: 'EQNo', b: 'เลข Equipment', t: 'varchar', sap: 'EQUNR', k: 'FK', p: 'eq'},
        {n: 'FLNo', b: 'Functional Location', t: 'varchar', sap: 'TPLNR', k: 'FK', p: 'fl'},
        {n: 'SettlementRecv1', b: 'Cost Center ที่รับต้นทุน', t: 'varchar', sap: 'COBRB', k: 'FK', p: 'cc'},
        {n: 'IntLaborActualAmt', b: 'ค่าแรงภายใน (จริง)', t: 'decimal'},
        {n: 'ServiceActualAmt', b: 'ค่าบริการ (จริง)', t: 'decimal'},
        {n: 'SpartPartActualAmt', b: 'ค่าอะไหล่ (จริง)', t: 'decimal', d: 'มีคู่ *PlanAmt และ ExtLabor, Tool, NonStock ด้วย'}
      ],
      rows: [
        ['0470', '4010023456', 'Z41', 'INPR', '', '2026-10-28', '2026-11-01', '2026-11-05', 'ME1', '000000000010023456', '0470-HD1-P101', '04701042', '3200.00', '0.00', '18450.00'],
        ['0470', '4010023471', 'Z81', 'PLND', '', '2026-10-15', '2026-11-04', '2026-11-20', 'MER', '000000000010031002', '0470-HD2-SCAF', '04701043', '0.00', '96000.00', '0.00'],
        ['7850', '4020011890', 'Z01', 'RCLS', '300001245', '2026-10-20', '2026-11-06', '2026-11-07', 'IE1', '000000000020004410', '7850-CCS-GD312', '78501021', '850.00', '0.00', '12300.00'],
        ['0100', '4030005512', 'Z03', 'WMAT', '300002210', '2026-11-02', '2026-11-09', '2026-11-12', 'EM1', '000000000030007788', '0100-LD1-M205', '01000501', '1500.00', '0.00', '7420.50'],
        ['1190', '4040000877', 'Z61', 'REDY', '', '2026-11-05', '2026-11-12', '2026-11-14', 'ME2', '000000000040000321', '1190-B01-E201', '11909121', '0.00', '45200.00', '0.00'],
        ['1050', '4050004120', 'Z02', 'INPR', '300003105', '2026-11-03', '2026-11-10', '2026-11-12', 'ME1', '000000000050001122', '1050-TK1-P301', '10502110', '2400.00', '18500.00', '6200.00'],
        ['0790', '4050004899', 'Z41', 'WMAT', '', '2026-11-08', '2026-11-11', '2026-11-13', 'IE1', '000000000020004410', '0790-JET-V104', '07903015', '1100.00', '0.00', '9800.00'],
        ['6140', '4060007731', 'Z41', 'PLND', '', '2026-11-06', '2026-11-14', '2026-11-16', 'ME1', '000000000060004890', '6140-CP1-EX02', '61401201', '4100.00', '27500.00', '14300.00'],
        ['2220', '4060007902', 'Z01', 'RCLS', '300004012', '2026-10-25', '2026-11-02', '2026-11-04', 'EM1', '000000000030007788', '2220-IC1-BL09', '22201405', '950.00', '0.00', '4150.00'],
        ['1160', '4070001188', 'Z01', 'REDY', '300004500', '2026-11-09', '2026-11-15', '2026-11-16', 'ME1', '000000000010023456', '1160-UT1-CW05', '11601010', '1800.00', '12000.00', '3500.00'],
        ['5260', '4080009340', 'Z41', 'INPR', '', '2026-11-04', '2026-11-08', '2026-11-11', 'ME1', '000000000070002211', '5260-PVC-R102', '52604100', '5200.00', '64000.00', '21900.00'],
        ['7790', '4090002265', 'Z03', 'PLND', '300005118', '2026-11-07', '2026-11-13', '2026-11-15', 'ME1', '000000000010023456', '7790-PET-P410', '77901102', '1650.00', '0.00', '8900.00']
      ]},
    {id: 'vMOConclusion_With_ObjType', name: 'vMOConclusion_With_ObjType', schema: 'bi_pm', domain: 'work_order', sub: 'Order (MO)', cert: 'curated', cls: 'internal',
      th: 'ใบสั่งงาน + ประเภทวัตถุ + คำอธิบาย', en: 'Order with object type', tags: ['order', 'object type', 'work center', 'คำอธิบายงาน'],
      desc: 'ใบสั่งงานพร้อมคำอธิบายงาน ประเภทวัตถุ (OBJ) และ Main work center ใช้ร่วมกับตารางค่าใช้จ่ายเพื่อดูว่าเงินลงที่เครื่องจักรประเภทใด',
      grain: '1 แถวต่อใบสั่งงาน', co: '', coMode: 'prefix', coCol: 'SettlementRecv1', pl: '', date: '', src: 'SAP AUFK / AFIH / EQUI', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['ไม่มีคอลัมน์บริษัทโดยตรง: กรองบริษัทผ่าน Cost Center (SettlementRecv1) / FLNo หรือ join vMOConclusion.ComCode', 'ควรตรวจว่า MONo ไม่ซ้ำก่อน join (มีสคริปต์ตรวจซ้ำในระบบ)'],
      cols: [
        {n: 'MONo', b: 'เลขใบสั่งงาน', t: 'varchar', sap: 'AUFNR', k: 'PK', p: 'order'},
        {n: 'MODesc', b: 'คำอธิบายงาน', t: 'varchar', sap: 'KTEXT'},
        {n: 'ActType', b: 'ประเภทงานซ่อม', t: 'varchar', sap: 'ILART', k: 'FK', p: 'act'},
        {n: 'PlannerGrp', b: 'กลุ่มผู้วางแผน', t: 'varchar', sap: 'INGPR', p: 'pg'},
        {n: 'FLNo', b: 'Functional Location', t: 'varchar', sap: 'TPLNR', k: 'FK', p: 'fl'},
        {n: 'EQNo', b: 'เลข Equipment', t: 'varchar', sap: 'EQUNR', k: 'FK', p: 'eq'},
        {n: 'OBJ', b: 'ประเภทวัตถุ', t: 'varchar', sap: 'EQART'},
        {n: 'MainWorkCenter', b: 'Work center หลัก', t: 'varchar', sap: 'VAPLZ'},
        {n: 'SettlementRecv1', b: 'Cost Center ที่รับต้นทุน', t: 'varchar', p: 'cc'}
      ],
      rows: [
        ['4010023456', 'Repair seal pump P-101A', 'Z41', 'ME1', '0470-HD1-P101', '000000000010023456', 'PUMP_CENT', 'MECH-HD1', '04701042'],
        ['4020011890', 'Replace gauge GD312', 'Z01', 'IE1', '7850-CCS-GD312', '000000000020004410', 'CTRLVALVE', 'INST-CCS', '78501021'],
        ['4030005512', 'Motor bearing change M-205', 'Z03', 'EM1', '0100-LD1-M205', '000000000030007788', 'MOTOR_AC', 'ELEC-LD1', '01000501'],
        ['4040000877', 'Heat exchanger cleaning E-201', 'Z61', 'ME2', '1190-B01-E201', '000000000040000321', 'EXCHANGER', 'MECH-B01', '11909121'],
        ['4050004120', 'Tank transfer pump inspection', 'Z02', 'ME1', '1050-TK1-P301', '000000000050001122', 'TANK_STOR', 'MECH-TK1', '10502110'],
        ['4050004899', 'Jetty control valve overhaul', 'Z41', 'IE1', '0790-JET-V104', '000000000020004410', 'CTRLVALVE', 'INST-JET', '07903015'],
        ['4060007731', 'Extruder gearbox seal repair', 'Z41', 'ME1', '6140-CP1-EX02', '000000000060004890', 'EXTRUDER', 'MECH-CP1', '61401201'],
        ['4060007902', 'Blower PM service BL-09', 'Z01', 'EM1', '2220-IC1-BL09', '000000000030007788', 'MOTOR_AC', 'ELEC-IC1', '22201405'],
        ['4070001188', 'Cooling water pump PM', 'Z01', 'ME1', '1160-UT1-CW05', '000000000010023456', 'PUMP_CENT', 'MECH-UT1', '11601010'],
        ['4080009340', 'PVC Reactor agitator seal', 'Z41', 'ME1', '5260-PVC-R102', '000000000070002211', 'REACTOR', 'MECH-PVC', '52604100'],
        ['4090002265', 'PET melt pump vibration check', 'Z03', 'ME1', '7790-PET-P410', '000000000010023456', 'PUMP_CENT', 'MECH-PET', '77901102']
      ]},
    {id: 'vPR_PO_Status', name: 'vPR_PO_Status', schema: 'bi_pm', domain: 'work_order', sub: 'Procurement', cert: 'certified', cls: 'confidential',
      th: 'สถานะ PR → PO → GR → Invoice', en: 'PR/PO/GR status', tags: ['PR', 'PO', 'GR', 'จัดซื้อ', 'ขอซื้อ', 'สั่งซื้อ', 'vendor', 'ผู้ขาย', 'accrual', 'รอรับของ', 'อนุมัติ'],
      desc: 'ติดตามรายการขอซื้อ/สั่งซื้อทุกขั้น ตั้งแต่ PR รออนุมัติ ถึงรับของและใบแจ้งหนี้ ผูกกับใบสั่งงานและ Cost Center',
      grain: '1 แถวต่อรายการ PR / PO', co: 'CompanyCode', coMode: 'direct', pl: 'Plant', date: 'PRRequestDate', src: 'SAP EBAN / EKKO / EKPO / EKBE', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: [
        'PO_Item คือคีย์รวมรูปแบบ “<PO>-<item>” ใช้ join กับ V_PM_COST_ACTUAL_ALL: CONCAT(PO, \'-\', CAST(TRY_CAST(PO_Item AS INT) AS VARCHAR))',
        'PR ที่ยังเปิด: PRClosed เป็น 0, ว่าง หรือ NULL · DeliveryCompletedInd = X คือส่งของครบ',
        'GR ที่ยังไม่มีใบแจ้งหนี้ (accrual): QuantityInvoiced < GRQuantity',
        'MaterialGroup NM00 = Material direct'
      ],
      cols: [
        {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar', sap: 'BUKRS', k: 'FK', p: 'company'},
        {n: 'Plant', b: 'Plant', t: 'varchar', sap: 'WERKS'},
        {n: 'PRNumber', b: 'เลข PR', t: 'varchar', sap: 'BANFN', p: 'pr'},
        {n: 'PRItem', b: 'รายการ PR', t: 'varchar', sap: 'BNFPO'},
        {n: 'PONumber', b: 'เลข PO', t: 'varchar', sap: 'EBELN', p: 'po'},
        {n: 'POItem', b: 'รายการ PO', t: 'varchar', sap: 'EBELP'},
        {n: 'PO_Item', b: 'คีย์รวม PO-รายการ', t: 'varchar', k: 'PK', p: 'po'},
        {n: 'PRRequestDate', b: 'วันที่ขอซื้อ', t: 'date', sap: 'BADAT', p: 'date'},
        {n: 'PRItemText', b: 'รายละเอียดสินค้า', t: 'varchar', sap: 'TXZ01'},
        {n: 'VendorName', b: 'ผู้ขาย', t: 'varchar', sap: 'LFA1-NAME1'},
        {n: 'ALLSTATUS', b: 'สถานะรวม', t: 'varchar'},
        {n: 'pr_status', b: 'สถานะ PR', t: 'varchar'},
        {n: 'po_status', b: 'สถานะ PO', t: 'varchar'},
        {n: 'gr_status', b: 'สถานะรับของ', t: 'varchar'},
        {n: 'OrderNumber', b: 'เลขใบสั่งงาน', t: 'varchar', sap: 'AUFNR', k: 'FK', p: 'order'},
        {n: 'CostCenter', b: 'ศูนย์ต้นทุน', t: 'varchar', sap: 'KOSTL', k: 'FK', p: 'cc'},
        {n: 'GLaccountNumber', b: 'บัญชี GL / Cost Element', t: 'varchar', sap: 'SAKTO', p: 'ce'},
        {n: 'MaterialGroup', b: 'กลุ่มวัสดุ', t: 'varchar', sap: 'MATKL'},
        {n: 'GrossOrderValueOrderCurr', b: 'มูลค่า PO', t: 'decimal', sap: 'BRTWR', d: 'มีคอลัมน์อื่นอีก เช่น GRQuantity, QuantityInvoiced, InvoiceValueLC, PRClosed'}
      ],
      rows: [
        ['0470', '0470', '1001234567', '10', '4500123456', '10', '4500123456-10', '2026-10-12', 'Scaffolding service HD1', 'Vendor A (sample)', 'Wait GR', 'PR Final Approved', 'PO Approved', 'Wait GR', '4010023471', '04701043', '521101', 'SV01', '96000.00'],
        ['7850', '7850', '1001239001', '20', '4500124001', '20', '4500124001-20', '2026-10-25', 'Pressure gauge 0-16 bar', 'Vendor B (sample)', 'Completed', 'PR Final Approved', 'PO Approved', 'GR Completed', '4020011890', '78501021', '521999', 'NM00', '12300.00'],
        ['0100', '0100', '1001240555', '10', '', '', '', '2026-11-20', 'Bearing 6312 C3', '', 'PR Wait Release', 'PR Wait Release', '', '', '4030005512', '01000501', '521002', 'SP02', '7420.50'],
        ['1190', '1190', '1001241200', '10', '4500125570', '10', '4500125570-10', '2026-11-01', 'Heat exchanger cleaning', 'Vendor C (sample)', 'Wait GR: Partial', 'PR Final Approved', 'PO Approved', 'Wait GR: Partial', '4040000877', '11909121', '521101', 'SV01', '45200.00'],
        ['1050', '1050', '1001242310', '10', '4500126110', '10', '4500126110-10', '2026-11-02', 'Tank pump seal kit', 'Vendor D (sample)', 'Wait GR', 'PR Final Approved', 'PO Approved', 'Wait GR', '4050004120', '10502110', '521101', 'SV01', '18500.00'],
        ['0790', '0790', '1001242890', '10', '', '', '', '2026-11-08', 'Control valve trim set', '', 'PR Wait Release', 'PR Wait Release', '', '', '4050004899', '07903015', '521001', 'SP01', '9800.00'],
        ['6140', '6140', '1001243400', '10', '4500126800', '10', '4500126800-10', '2026-11-05', 'Extruder gearbox repair', 'Vendor E (sample)', 'Wait GR', 'PR Final Approved', 'PO Approved', 'Wait GR', '4060007731', '61401201', '521101', 'SV01', '27500.00'],
        ['2220', '2220', '1001243912', '10', '4500126950', '10', '4500126950-10', '2026-10-26', 'Blower belt & pulley', 'Vendor B (sample)', 'Completed', 'PR Final Approved', 'PO Approved', 'GR Completed', '4060007902', '22201405', '521001', 'SP01', '4150.00'],
        ['1160', '1160', '1001244105', '10', '4500127120', '10', '4500127120-10', '2026-11-09', 'Cooling pump alignment', 'Vendor A (sample)', 'Wait GR', 'PR Final Approved', 'PO Approved', 'Wait GR', '4070001188', '11601010', '521101', 'SV01', '12000.00'],
        ['5260', '5260', '1001244680', '10', '4500127540', '10', '4500127540-10', '2026-11-04', 'Reactor agitator mechanical seal', 'Vendor C (sample)', 'Wait GR: Partial', 'PR Final Approved', 'PO Approved', 'Wait GR: Partial', '4080009340', '52604100', '521101', 'SV01', '64000.00'],
        ['7790', '7790', '1001245011', '10', '4500127890', '10', '4500127890-10', '2026-11-07', 'PET pump bearing set', 'Vendor B (sample)', 'Completed', 'PR Final Approved', 'PO Approved', 'GR Completed', '4090002265', '77901102', '521002', 'SP02', '8900.00']
      ]},

    /* ───────── GROUP 3: COST & BUDGET (bi_pm) ───────── */
    {id: 'V_PM_COST_ACTUAL_ALL', name: 'V_PM_COST_ACTUAL_ALL', schema: 'bi_pm', domain: 'cost_budget', sub: 'Variable Cost (VC)', cert: 'certified', cls: 'confidential',
      th: 'ค่าใช้จ่ายซ่อมบำรุงจริง (VC) ทุกบริษัท', en: 'PM actual cost, all companies', tags: ['cost', 'actual', 'ค่าใช้จ่าย', 'ค่าซ่อม', 'ค่าอะไหล่', 'ค่าบริการ', 'VC', 'spending', 'stocked', 'service'],
      desc: 'ตารางหลักของค่าใช้จ่ายผันแปรงานซ่อม (Variable cost) รวมจาก SAP ECC และ TMMA เป็นรายการบัญชีต้นทุน ระบุใบสั่งงาน Cost Center Cost Element PO และวัสดุ',
      grain: '1 แถวต่อรายการบัญชีต้นทุน (line item)', co: 'Company_Code', coMode: 'direct', pl: 'Plant', date: 'Posting_Date', src: 'SAP COEP/COBK (ECC) ∪ TMMA → vPM_COST_ACTUAL_LINEITEM*', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      filters: ["Cost_Element NOT LIKE '00009%'"],
      rules: [
        'ตัดรายการ Cost_Element ขึ้นต้น 00009 ออกทุกครั้ง และกรอง Company_Code IS NOT NULL',
        'Posting_Date เป็นได้ทั้ง DATE และข้อความ YYYYMMDD ให้แปลงด้วย TRY_CONVERT ก่อนกรองช่วงวัน',
        'Stocked = Cost_Element 521001–521003 · Service = 521101 · 521999 = Material direct ไม่มีสัญญา · Material_Number ขึ้นต้น W = มีสัญญา',
        'ยอดเงินคือ Value_Object_Currency (THB) ให้ TRY_CAST เป็นตัวเลขก่อนรวม',
        'ไม่มี reversal flag ในตารางนี้'
      ],
      note: 'บางรายงานในระบบกรองด้วย Company_Short_Name (ROC) บางรายงานกรองด้วย Company_Code (0470) — แนะนำให้ใช้ Company_Code เป็นมาตรฐาน',
      cols: [
        {n: 'Posting_Date', b: 'วันที่ลงบัญชี', t: 'date / text', sap: 'BUDAT', p: 'date'},
        {n: 'Company_Code', b: 'รหัสบริษัท', t: 'varchar', sap: 'BUKRS', k: 'FK', p: 'company'},
        {n: 'Company_Short_Name', b: 'ชื่อย่อบริษัท', t: 'varchar', p: 'coname'},
        {n: 'Plant', b: 'Plant', t: 'varchar', sap: 'WERKS'},
        {n: 'Cost_Center', b: 'ศูนย์ต้นทุน', t: 'varchar', sap: 'KOSTL', k: 'FK', p: 'cc'},
        {n: 'Cost_Element', b: 'รหัสบัญชีต้นทุน', t: 'varchar', sap: 'KSTAR', p: 'ce'},
        {n: 'Cost_Element_Name', b: 'ชื่อบัญชีต้นทุน', t: 'varchar'},
        {n: 'Value_Object_Currency', b: 'จำนวนเงิน (บาท)', t: 'decimal', sap: 'WOGBTR'},
        {n: 'PM_Order', b: 'เลขใบสั่งงาน', t: 'varchar', sap: 'AUFNR', k: 'FK', p: 'order'},
        {n: 'Name', b: 'ข้อความรายการ', t: 'varchar', sap: 'SGTXT'},
        {n: 'PO', b: 'เลข PO', t: 'varchar', sap: 'EBELN', k: 'FK', p: 'po'},
        {n: 'PO_Item', b: 'รายการใน PO', t: 'varchar', sap: 'EBELP'},
        {n: 'Material_Number', b: 'เลขวัสดุ', t: 'varchar', sap: 'MATNR', k: 'FK', p: 'mat'},
        {n: 'Material_Description', b: 'ชื่อวัสดุ', t: 'varchar', sap: 'MAKTX'}
      ],
      rows: [
        ['2026-11-03', '0470', 'ROC', '0470', '04701042', '521001', 'Spare parts - stocked', '18450.00', '4010023456', 'Repair seal pump P-101A', '', '', '100234567', 'MECHANICAL SEAL 2IN'],
        ['2026-11-05', '0470', 'ROC', '0470', '04701043', '521101', 'Maintenance service', '96000.00', '4010023471', 'Scaffolding HD1 shutdown', '4500123456', '10', '', ''],
        ['20261107', '7850', 'MOC', '7850', '78501021', '521999', 'Material direct - no contract', '12300.00', '4020011890', 'Replace gauge GD312', '4500124001', '20', '', 'PRESSURE GAUGE 0-16 BAR'],
        ['2026-11-10', '0100', 'TPE', '0100', '01000501', '521002', 'Spare parts - stocked', '7420.50', '4030005512', 'Motor bearing change', '', '', '100877120', 'BEARING 6312 C3'],
        ['2026-11-12', '1190', 'TMMA', '1190', '11909121', '521101', 'Maintenance service', '45200.00', '4040000877', 'Heat exchanger cleaning E-201', '4500125570', '10', 'W2000145', 'CLEANING SERVICE CONTRACT'],
        ['2026-11-11', '1050', 'MTT', '1050', '10502110', '521101', 'Maintenance service', '18500.00', '4050004120', 'Tank pump seal replacement', '4500126110', '10', '', ''],
        ['2026-11-13', '0790', 'RTC', '0790', '07903015', '521001', 'Spare parts - stocked', '9800.00', '4050004899', 'Jetty valve trim replacement', '', '', '100512990', 'CONTROL VALVE TRIM'],
        ['2026-11-14', '6140', 'GSC', '6140', '61401201', '521101', 'Maintenance service', '27500.00', '4060007731', 'Extruder gearbox seal repair', '4500126800', '10', 'W2000891', 'GEARBOX OVERHAUL CONTRACT'],
        ['2026-11-04', '2220', 'ICO', '2220', '22201405', '521001', 'Spare parts - stocked', '4150.00', '4060007902', 'Blower belt replacement', '4500126950', '10', '100877120', 'V-BELT SPB 2500'],
        ['2026-11-15', '1160', 'RIL', '1160', '11601010', '521101', 'Maintenance service', '12000.00', '4070001188', 'Cooling water pump alignment', '4500127120', '10', '', ''],
        ['2026-11-09', '5260', 'TPC', '5260', '52604100', '521101', 'Maintenance service', '64000.00', '4080009340', 'PVC Reactor agitator seal', '4500127540', '10', 'W2000145', 'MECHANICAL SEAL SERVICE'],
        ['2026-11-13', '7790', 'TPR', '7790', '77901102', '521002', 'Spare parts - stocked', '8900.00', '4090002265', 'PET melt pump bearing set', '4500127890', '10', '100877120', 'BEARING 6312 C3']
      ]},
    {id: 'vPM_COST_ACTUAL_LINEITEM', name: 'vPM_COST_ACTUAL_LINEITEM', schema: 'bi_pm', domain: 'cost_budget', sub: 'Variable Cost (Raw)', cert: 'raw', cls: 'confidential', erdCols: true,
      th: 'รายการต้นทุนดิบจาก SAP ECC', en: 'ECC cost line items (source)', tags: ['line item', 'ECC', 'GJAHR', 'PERIO', 'source'],
      desc: 'รายการต้นทุนระดับเอกสารจาก SAP ECC เป็นต้นทางของ V_PM_COST_ACTUAL_ALL ใช้เมื่อต้องตรวจสอบย้อนกลับถึงเอกสารบัญชี',
      grain: '1 แถวต่อรายการเอกสารต้นทุน', co: 'BUKRS', coMode: 'direct', pl: '', date: 'GJAHR', src: 'SAP COEP / COBK', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      note: 'โค้ดปัจจุบันใช้เพียง GJAHR และ PERIO — รายชื่อคอลัมน์ครบดึงได้จากสคริปต์ Phase 2 (harvest_rmtlakedb.py) ใช้ V_PM_COST_ACTUAL_ALL แทนสำหรับงานทั่วไป',
      cols: [
        {n: 'BUKRS', b: 'รหัสบริษัท (SAP ECC)', t: 'varchar(4)', sap: 'BUKRS', p: 'company'},
        {n: 'GJAHR', b: 'ปีบัญชี', t: 'text', sap: 'GJAHR'},
        {n: 'PERIO', b: 'งวดบัญชี', t: 'text', sap: 'PERIO'}
      ],
      rows: [
        ['0470', '2026', '011'], ['7850', '2026', '011'], ['0100', '2026', '011'],
        ['1050', '2026', '011'], ['0790', '2026', '011'], ['6140', '2026', '011'],
        ['2220', '2026', '011'], ['1160', '2026', '011'], ['5260', '2026', '011'], ['7790', '2026', '011']
      ]},
    {id: 'vPM_COST_ACTUAL_LINEITEM_TMMA', name: 'vPM_COST_ACTUAL_LINEITEM_TMMA', schema: 'bi_pm', domain: 'cost_budget', sub: 'Variable Cost (Raw)', cert: 'raw', cls: 'confidential',
      th: 'รายการต้นทุนดิบของ TMMA', en: 'TMMA cost line items (source)', tags: ['TMMA', 'MMA', 'line item', 'source'],
      desc: 'รายการต้นทุนของ TMMA (Company Code 1190) ซึ่งมาจากระบบแยก ถูก UNION เข้า V_PM_COST_ACTUAL_ALL',
      grain: '1 แถวต่อรายการต้นทุน', co: '', coMode: 'fixed', fixedCo: ['1190'], pl: '', date: 'Posting_Date', src: 'ระบบบัญชี TMMA', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      note: 'ตารางนี้มีเฉพาะข้อมูลของ TMMA (1190) เท่านั้น · ER diagram เดิมระบุเป็น PostingDate แต่ชื่อจริงคือ Posting_Date',
      cols: [
        {n: 'Posting_Date', b: 'วันที่ลงบัญชี', t: 'date', sap: 'BUDAT', p: 'date'}
      ],
      rows: [['2026-11-12'], ['2026-11-15'], ['2026-11-18']]},
    {id: 'vRMT_FOH_Actual', name: 'vRMT_FOH_Actual', schema: 'bi_pm', domain: 'cost_budget', sub: 'FOH', cert: 'curated', cls: 'confidential',
      th: 'ค่าใช้จ่ายคงที่ (FOH) จริง', en: 'Fixed overhead actuals', tags: ['FOH', 'fixed cost', 'ค่าใช้จ่ายคงที่', 'actual', 'reversal'],
      desc: 'ค่าใช้จ่ายคงที่ (Fixed overhead) จริงระดับ Cost Center / Cost Element จาก FI-CO',
      grain: '1 แถวต่อรายการลงบัญชี', co: 'CompanyCode', coMode: 'direct', pl: '', date: 'PostingDate', src: 'SAP FI-CO', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      filters: ["(ReversalFlag IS NULL OR ReversalFlag <> N'X')"],
      rules: ['ตัดรายการกลับรายการออกทุกครั้ง: ReversalFlag IS NULL OR ReversalFlag <> \'X\'', 'ปัจจุบันบางรายงานไม่ได้ตัด reversal ทำให้ตัวเลขไม่ตรงกัน'],
      cols: [
        {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar', sap: 'BUKRS', k: 'FK', p: 'company'},
        {n: 'PostingDate', b: 'วันที่ลงบัญชี', t: 'date', sap: 'BUDAT', p: 'date'},
        {n: 'CostCenterNo', b: 'ศูนย์ต้นทุน', t: 'varchar', sap: 'KOSTL', k: 'FK', p: 'cc'},
        {n: 'CostElement', b: 'บัญชีต้นทุน', t: 'varchar', sap: 'KSTAR', p: 'ce'},
        {n: 'Amount', b: 'จำนวนเงิน', t: 'decimal'},
        {n: 'ReversalFlag', b: 'X = กลับรายการ', t: 'char(1)', sap: 'STFLG'}
      ],
      rows: [
        ['0470', '2026-11-30', '04701042', '531010', '220000.00', ''],
        ['0470', '2026-11-30', '04701042', '531010', '-15000.00', 'X'],
        ['7850', '2026-11-30', '78501822', '532200', '84000.00', ''],
        ['0100', '2026-11-30', '01000501', '531010', '61500.00', ''],
        ['1190', '2026-11-30', '11909121', '531010', '54000.00', ''],
        ['1050', '2026-11-30', '10502110', '532200', '39000.00', ''],
        ['0790', '2026-11-30', '07903015', '531010', '28500.00', ''],
        ['6140', '2026-11-30', '61401201', '531010', '47200.00', ''],
        ['2220', '2026-11-30', '22201405', '532200', '23100.00', ''],
        ['1160', '2026-11-30', '11601010', '531010', '31800.00', ''],
        ['5260', '2026-11-30', '52604100', '531010', '112000.00', ''],
        ['7790', '2026-11-30', '77901102', '532200', '42600.00', '']
      ]},
    {id: 'vRMT_FOH_Plan', name: 'vRMT_FOH_Plan', schema: 'bi_pm', domain: 'cost_budget', sub: 'FOH', cert: 'curated', cls: 'confidential',
      th: 'งบค่าใช้จ่ายคงที่ (FOH) รายเดือน', en: 'Fixed overhead plan', tags: ['FOH', 'plan', 'budget', 'งบประมาณ', 'แผน'],
      desc: 'งบประมาณ FOH รายงวด ระดับ Cost Center / Cost Element / Internal order',
      grain: '1 แถวต่อบริษัท × ปี × งวด × Cost Center × Cost Element', co: 'CompanyCode', coMode: 'direct', pl: '', date: 'Year', src: 'SAP CO planning', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
      rules: ['Year เป็นข้อความ 4 หลัก Period คือ 1–12', 'สกุลเงินตั้งต้น THB'],
      cols: [
        {n: 'CompanyCode', b: 'รหัสบริษัท', t: 'varchar', sap: 'BUKRS', k: 'FK', p: 'company'},
        {n: 'Year', b: 'ปี', t: 'varchar(4)', sap: 'GJAHR'},
        {n: 'Period', b: 'งวด (เดือน)', t: 'int', sap: 'PERIO'},
        {n: 'CostCenterNo', b: 'ศูนย์ต้นทุน', t: 'varchar', sap: 'KOSTL', k: 'FK', p: 'cc'},
        {n: 'CostElement', b: 'บัญชีต้นทุน', t: 'varchar', sap: 'KSTAR', p: 'ce'},
        {n: 'InternalOrderNo', b: 'Internal order', t: 'varchar', sap: 'AUFNR'},
        {n: 'Amount', b: 'จำนวนเงิน', t: 'decimal'},
        {n: 'Currency', b: 'สกุลเงิน', t: 'varchar', sap: 'WAERS'}
      ],
      rows: [
        ['0470', '2026', '11', '04701042', '531010', '', '210000.00', 'THB'],
        ['7850', '2026', '11', '78501822', '532200', '', '90000.00', 'THB'],
        ['0100', '2026', '11', '01000501', '531010', '', '60000.00', 'THB'],
        ['1190', '2026', '11', '11909121', '531010', '', '55000.00', 'THB'],
        ['1050', '2026', '11', '10502110', '532200', '', '40000.00', 'THB'],
        ['0790', '2026', '11', '07903015', '531010', '', '30000.00', 'THB'],
        ['6140', '2026', '11', '61401201', '531010', '', '50000.00', 'THB'],
        ['2220', '2026', '11', '22201405', '532200', '', '25000.00', 'THB'],
        ['1160', '2026', '11', '11601010', '531010', '', '35000.00', 'THB'],
        ['5260', '2026', '11', '52604100', '531010', '', '115000.00', 'THB'],
        ['7790', '2026', '11', '77901102', '532200', '', '45000.00', 'THB']
      ]},

    /* ───────── GROUP 4: RELIABILITY & SAFETY (bi_pm) ───────── */
    {id: 'vMtEPRTrn', name: 'vMtEPRTrn', schema: 'bi_pm', domain: 'reliability', sub: 'EPR', cert: 'curated', cls: 'internal',
      th: 'รายงานปัญหาเครื่องจักร (EPR)', en: 'Equipment problem reports', tags: ['EPR', 'BLEPR', 'ปัญหา', 'เครื่องจักรเสีย', 'shutdown', 'incident', 'reliability'],
      desc: 'รายงานปัญหาอุปกรณ์ หมวดปัญหา สถานะโรงงานขณะเกิดเหตุ (Shutdown ทั้งโรงงาน / หน่วยย่อย) และการเชื่อมกับ IAR',
      grain: '1 แถวต่อรายงาน EPR', co: 'CompanyCode', coMode: 'direct', pl: 'PlantSection', date: 'CreatedDate', src: 'ระบบ EPR (นอก SAP)', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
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
      rows: [
        ['EPR-2611-0042', '0470', 'Rayong Olefins Co., Ltd.', 'HD1', '2026-11-01', '2026-10-31', 'In Progress', 'PV-677 seal leak', 'Mechanical', 'Pump', 'Running', 'Shutdown', '0'],
        ['EPR-2611-0057', '7850', 'Map Ta Phut Olefins Co., Ltd.', 'CCS', '2026-11-06', '2026-11-06', 'Closed', 'GD312 gauge failure', 'Instrument', 'Control valve', 'Running', 'Running', '0'],
        ['EPR-2611-0061', '0100', 'Thai Polyethylene Co., Ltd.', 'LD1', '2026-11-09', '2026-11-08', 'In Progress', 'Motor M-205 trip', 'Electrical', 'Motor', 'Shutdown', 'Shutdown', '1'],
        ['EPR-2611-0068', '1190', 'Thai MMA Co., Ltd.', 'B01', '2026-11-10', '2026-11-10', 'Closed', 'E-201 fouling pressure drop', 'Mechanical', 'Exchanger', 'Running', 'Turndown', '0'],
        ['EPR-2611-0072', '1050', 'Map Ta Phut Tank Terminal', 'TK1', '2026-11-11', '2026-11-11', 'In Progress', 'Transfer pump P-301 vibration', 'Mechanical', 'Pump', 'Running', 'Running', '0'],
        ['EPR-2611-0075', '0790', 'Rayong Terminal Co., Ltd.', 'JET', '2026-11-12', '2026-11-12', 'Closed', 'Loading arm valve stuck', 'Instrument', 'Control valve', 'Running', 'Shutdown', '0'],
        ['EPR-2611-0079', '6140', 'Grand Siam Composites', 'CP1', '2026-11-13', '2026-11-12', 'In Progress', 'Extruder EX-02 oil leak', 'Mechanical', 'Extruder', 'Running', 'Shutdown', '1'],
        ['EPR-2611-0081', '2220', 'SCG ICO Polymer', 'IC1', '2026-11-14', '2026-11-14', 'Closed', 'Blower BL-09 high temp', 'Electrical', 'Blower', 'Running', 'Running', '0'],
        ['EPR-2611-0084', '1160', 'Rayong Industrial Land', 'UT1', '2026-11-15', '2026-11-15', 'Closed', 'Cooling water pump noise', 'Mechanical', 'Pump', 'Running', 'Running', '0'],
        ['EPR-2611-0088', '5260', 'Thai Plastic and Chemicals', 'PVC', '2026-11-16', '2026-11-15', 'In Progress', 'Reactor R-102 agitator seal', 'Mechanical', 'Reactor', 'Running', 'Shutdown', '1'],
        ['EPR-2611-0092', '7790', 'Thai PET Resin', 'PET', '2026-11-17', '2026-11-17', 'Closed', 'Melt pump P-410 bearing wear', 'Mechanical', 'Pump', 'Running', 'Turndown', '0']
      ]},
    {id: 'vMtIARTrn', name: 'vMtIARTrn', schema: 'bi_pm', domain: 'reliability', sub: 'IAR', cert: 'curated', cls: 'internal',
      th: 'รายงานเหตุผิดปกติ Safety / Environment (IAR)', en: 'Incident / abnormal reports', tags: ['IAR', 'safety', 'environment', 'ความปลอดภัย', 'สิ่งแวดล้อม', 'incident', 'Level'],
      desc: 'รายงานเหตุผิดปกติด้านความปลอดภัยและสิ่งแวดล้อม พร้อมระดับความรุนแรงและอุปกรณ์ที่เกี่ยวข้อง',
      grain: '1 แถวต่อรายงาน IAR', co: 'RequesterCompanyCode', coMode: 'direct', pl: 'Plant', date: 'SubmittedDate', src: 'ระบบ IAR (นอก SAP)', refresh: 'ตามรอบ pipeline Fabric (รอยืนยัน)',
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
      rows: [
        ['a1f0-0001', 'IAR-2611-0012', '0470', 'ROC', '2026-11-02', 'Abnormal', 'Approved', 'Steam leak near P-101A', 'Rayong Olefins Co., Ltd.', '000000000010023456', 'Level 3', ''],
        ['a1f0-0002', 'IAR-2611-0019', '0100', 'TPE', '2026-11-09', 'Incident', 'In Progress', 'Motor M-205 trip, smoke', 'Thai Polyethylene Co., Ltd.', '000000000030007788', 'Level 2', 'Level 3'],
        ['a1f0-0003', 'IAR-2611-0021', '7850', 'MOC', '2026-11-06', 'Abnormal', 'Approved', 'Instrument air pressure drop', 'Map Ta Phut Olefins Co., Ltd.', '000000000020004410', 'Level 3', ''],
        ['a1f0-0004', 'IAR-2611-0024', '1190', 'TMMA', '2026-11-11', 'Abnormal', 'Approved', 'Minor flange drip at E-201', 'Thai MMA Co., Ltd.', '000000000040000321', 'Level 3', 'Level 3'],
        ['a1f0-0005', 'IAR-2611-0027', '1050', 'MTT', '2026-11-12', 'Abnormal', 'Approved', 'Tank bund drain valve seepage', 'Map Ta Phut Tank Terminal', '000000000050001122', '', 'Level 3'],
        ['a1f0-0006', 'IAR-2611-0029', '0790', 'RTC', '2026-11-13', 'Abnormal', 'In Progress', 'Jetty hose coupling wear', 'Rayong Terminal Co., Ltd.', '000000000020004410', 'Level 3', ''],
        ['a1f0-0007', 'IAR-2611-0032', '6140', 'GSC', '2026-11-14', 'Incident', 'In Progress', 'Hot oil mist near EX-02', 'Grand Siam Composites', '000000000060004890', 'Level 2', 'Level 3'],
        ['a1f0-0008', 'IAR-2611-0035', '2220', 'ICO', '2026-11-15', 'Abnormal', 'Approved', 'Dust collector differential high', 'SCG ICO Polymer', '000000000030007788', '', 'Level 3'],
        ['a1f0-0009', 'IAR-2611-0037', '1160', 'RIL', '2026-11-16', 'Abnormal', 'Approved', 'CW pump guard loose bolt', 'Rayong Industrial Land', '000000000010023456', 'Level 3', ''],
        ['a1f0-0010', 'IAR-2611-0040', '5260', 'TPC', '2026-11-16', 'Incident', 'In Progress', 'VCM detector alarm at R-102', 'Thai Plastic and Chemicals', '000000000070002211', 'Level 2', 'Level 2'],
        ['a1f0-0011', 'IAR-2611-0043', '7790', 'TPR', '2026-11-18', 'Abnormal', 'Approved', 'Steam trap bypass leak', 'Thai PET Resin', '000000000010023456', 'Level 3', '']
      ]},

    /* ───────── GROUP 5: KPI (dbo — optional outside bi_pm) ───────── */
    {id: 'MS_KPI_MTCost', name: 'MS_KPI_MTCost', schema: 'dbo', domain: 'kpi', sub: 'KPI Cost', cert: 'curated', cls: 'confidential',
      th: 'KPI ค่าซ่อมบำรุง แผน vs จริง รายเดือน', en: 'Monthly maintenance cost KPI', tags: ['KPI', 'MT cost', 'plan', 'actual', 'รายเดือน', 'ผู้บริหาร'],
      desc: 'ตัวเลขสรุปค่าซ่อมบำรุงรายเดือนระดับ BU (แผนและจริง) ที่ใช้รายงานผู้บริหาร',
      grain: '1 แถวต่อ ปี × เดือน × BU × ประเภท (Plan/Actual)', co: '', coMode: 'bu', coCol: 'Plant_', pl: 'Plant_', date: 'Year', src: 'ไฟล์ KPI (Excel) โหลดเข้า Fabric', refresh: 'รายเดือน (รอยืนยัน)',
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
    {id: 'MS_KPI_Uptime', name: 'MS_KPI_Uptime', schema: 'dbo', domain: 'kpi', sub: 'KPI Uptime', cert: 'curated', cls: 'internal',
      th: 'KPI Uptime loss จากงานซ่อม', en: 'Uptime loss KPI', tags: ['uptime', 'downtime', 'shutdown', 'turndown', 'KPI', 'ชั่วโมงสูญเสีย'],
      desc: 'ชั่วโมงและเปอร์เซ็นต์ uptime ที่เสียจากเหตุงานซ่อม แยกตามประเภทการหยุด',
      grain: '1 แถวต่อเหตุการณ์หยุด', co: '', coMode: 'bu', coCol: 'Plant_', pl: 'Plant_', date: '', src: 'ไฟล์ KPI (Excel) โหลดเข้า Fabric', refresh: 'รายเดือน (รอยืนยัน)',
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
      ]},
    {id: 'MS_KPI_Safety', name: 'MS_KPI_Safety', schema: 'dbo', domain: 'kpi', sub: 'KPI Safety', cert: 'curated', cls: 'internal',
      th: 'KPI Safety รายเดือน', en: 'Monthly safety KPI', tags: ['safety', 'KPI', 'contractor', 'ผู้รับเหมา', 'ความปลอดภัย'],
      desc: 'จำนวนเหตุด้านความปลอดภัยรายเดือน แยกระดับความรุนแรงและผู้รับเหมา',
      grain: '1 แถวต่อ BU × ปี × เดือน × ระดับ × ประเภทเหตุ', co: '', coMode: 'bu', coCol: 'BU', pl: 'BU', date: 'Year', src: 'ไฟล์ KPI (Excel) โหลดเข้า Fabric', refresh: 'รายเดือน (รอยืนยัน)',
      rules: ['ชื่อคอลัมน์ [Contractor Copany] สะกดผิดในต้นทาง'],
      cols: [
        {n: 'BU', b: 'BU', t: 'varchar'}, {n: 'Year', b: 'ปี', t: 'int'}, {n: 'Month', b: 'เดือน', t: 'int'},
        {n: 'Severity', b: 'ระดับ', t: 'varchar', p: 'level'},
        {n: 'Incident Type', b: 'ประเภทเหตุ', t: 'varchar'},
        {n: 'Contractor Copany', b: 'บริษัทผู้รับเหมา', t: 'varchar'},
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
      ]}
  ],

  /* Relationships actually used in Maintic MGT SQL. co = joins on company code (drawn dashed). lin = lineage, not a join. */
  fks: [
    {from: 'V_PM_COST_ACTUAL_ALL', fc: 'Company_Code', to: 'vMS_CAT_Company', tc: 'Company Code', co: true, note: 'ใช้ DISTINCT master ก่อน join'},
    {from: 'V_PM_COST_ACTUAL_ALL', fc: 'Cost_Center', to: 'vMS_CAT_CostCtr', tc: 'Cost Center', note: 'MIN(BU) เพื่อกันซ้ำ'},
    {from: 'V_PM_COST_ACTUAL_ALL', fc: 'PM_Order', to: 'vMOConclusion', tc: 'MONo', note: 'ค่าใช้จ่ายของใบสั่งงาน'},
    {from: 'V_PM_COST_ACTUAL_ALL', fc: 'PM_Order', to: 'vMOConclusion_With_ObjType', tc: 'MONo', note: 'ดูประเภทวัตถุของงาน'},
    {from: 'V_PM_COST_ACTUAL_ALL', fc: 'PO', to: 'vPR_PO_Status', tc: 'PO_Item', note: "CONCAT(PO,'-',CAST(TRY_CAST(PO_Item AS INT) AS VARCHAR)) = PO_Item"},
    {from: 'V_PM_COST_ACTUAL_ALL', fc: 'Material_Number', to: 'vMatSpec', tc: 'MatNo', note: 'หมวด UNSPSC'},
    {from: 'vPM_COST_ACTUAL_LINEITEM', fc: 'BUKRS', to: 'V_PM_COST_ACTUAL_ALL', tc: 'Company_Code', lin: true, note: 'lineage: UNION เป็น V_PM_COST_ACTUAL_ALL'},
    {from: 'vPM_COST_ACTUAL_LINEITEM_TMMA', fc: 'Posting_Date', to: 'V_PM_COST_ACTUAL_ALL', tc: 'Posting_Date', lin: true, note: 'lineage: UNION เป็น V_PM_COST_ACTUAL_ALL'},
    {from: 'vMOConclusion', fc: 'ComCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
    {from: 'vMOConclusion', fc: 'ActType', to: 'vMS_CAT_MT_CostType', tc: 'PM Activity Type', note: 'หมวดงาน PM / CM'},
    {from: 'vMOConclusion', fc: 'PlannerGrp', to: 'vMS_CAT_PlannerGrp', tc: 'Planner Group', note: 'ควร join Company Code ด้วย'},
    {from: 'vMOConclusion', fc: 'EQNo', to: 'vEQMaster', tc: 'EQNo'},
    {from: 'vMOConclusion', fc: 'FLNo', to: 'vFLMaster', tc: 'FLNo'},
    {from: 'vMOConclusion', fc: 'SettlementRecv1', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
    {from: 'vMOConclusion_With_ObjType', fc: 'MONo', to: 'vMOConclusion', tc: 'MONo', note: '1:1'},
    {from: 'vMOConclusion_With_ObjType', fc: 'EQNo', to: 'vEQMaster', tc: 'EQNo'},
    {from: 'vMOConclusion_With_ObjType', fc: 'FLNo', to: 'vFLMaster', tc: 'FLNo', note: 'ABC สำรองจาก FL'},
    {from: 'vMOConclusion_With_ObjType', fc: 'ActType', to: 'vMS_CAT_MT_CostType', tc: 'PM Activity Type'},
    {from: 'vMS_CAT_PlannerGrp', fc: 'Company Code', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
    {from: 'vPR_PO_Status', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
    {from: 'vPR_PO_Status', fc: 'OrderNumber', to: 'vMOConclusion', tc: 'MONo', note: 'PR/PO ของใบสั่งงาน'},
    {from: 'vPR_PO_Status', fc: 'CostCenter', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
    {from: 'vRMT_FOH_Actual', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
    {from: 'vRMT_FOH_Actual', fc: 'CostCenterNo', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
    {from: 'vRMT_FOH_Plan', fc: 'CompanyCode', to: 'vMS_CAT_Company', tc: 'Company Code', co: true},
    {from: 'vRMT_FOH_Plan', fc: 'CostCenterNo', to: 'vMS_CAT_CostCtr', tc: 'Cost Center'},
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
    excel: [
      'เปิด Excel → แท็บ <b>Data</b> → <b>Get Data</b> → <b>From Database</b> → <b>From SQL Server Database</b>',
      'ใส่ <b>Server</b> = SQL endpoint และ <b>Database</b> = <code>RMTLAKEDB</code>',
      'เลือก <b>Microsoft account</b> → Sign in ด้วยบัญชีบริษัท → <b>Connect</b>',
      'ในหน้าต่าง Navigator เปิดโฟลเดอร์ <code>bi_pm</code> แล้วเลือก {T}',
      'กด <b>Transform Data</b> แล้วกรองคอลัมน์ {CO} ให้เหลือบริษัทของคุณ <b>ก่อนโหลด</b> (ห้ามโหลดทุกบริษัท)',
      'กด <b>Close &amp; Load</b> เป็น Table หรือ PivotTable · อัปเดตครั้งต่อไปด้วย Data → Refresh All'
    ],
    pbi: [
      '<b>Get data</b> → <b>SQL Server</b> (หรือ <b>OneLake catalog</b> → เลือก Lakehouse RMTLAKEDB ถ้าได้รับสิทธิ์)',
      'ใส่ Server และ Database · เลือก <b>Import</b> สำหรับข้อมูลที่กรองแล้ว หรือ <b>DirectQuery</b> สำหรับ fact ขนาดใหญ่',
      'Sign in ด้วย <b>Microsoft account</b>',
      'เลือกตาราง → <b>Transform data</b> → กรอง Company Code และแปลงชนิดข้อมูล (เช่น Posting_Date เป็น Date)',
      'Model view: เชื่อมทุก fact กับ <code>vMS_CAT_Company</code> ผ่านคอลัมน์บริษัทของตาราง (ดูหน้า Company &amp; plant)',
      'Publish ไปยัง workspace ของทีม ตั้ง scheduled refresh และ Row-level security ตามบริษัท'
    ],
    ssms: [
      'Server name = SQL endpoint · Authentication = <b>Microsoft Entra MFA</b>',
      'Options → Connect to database = <code>RMTLAKEDB</code>',
      'สิทธิ์เป็นแบบอ่านอย่างเดียว ใช้ <code>SELECT TOP</code> และกรอง Company Code เสมอเพื่อลดภาระ Fabric capacity',
      'ใช้ <code>INFORMATION_SCHEMA.COLUMNS</code> ตรวจรายชื่อคอลัมน์ล่าสุดก่อนเขียน query ถาวร'
    ],
    python: "import pyodbc, pandas as pd\n\nconn = pyodbc.connect(\n    \"Driver={ODBC Driver 18 for SQL Server};\"\n    \"Server=<sql-endpoint>,1433;Database=RMTLAKEDB;\"\n    \"Encrypt=yes;Authentication=ActiveDirectoryInteractive;\"\n)\n\ndf = pd.read_sql(\n    \"\"\"SELECT Posting_Date, Cost_Center, Cost_Element, Value_Object_Currency, PM_Order\n       FROM bi_pm.V_PM_COST_ACTUAL_ALL\n       WHERE Company_Code = ? AND Cost_Element NOT LIKE '00009%'\"\"\",\n    conn, params=['0470'])",
    tiers: [
      {k: 'ใช้ก่อน', t: 'Power BI semantic model ที่ Certified', d: 'มี measure และ RLS ตามบริษัทพร้อม เหมาะกับผู้ใช้ทั่วไป (Analyze in Excel ได้)'},
      {k: 'ถ้าต้องการรายละเอียด', t: 'View ใน bi_pm ที่ Certified / Curated', d: 'ดึงตรงจาก SQL endpoint ต้องกรองบริษัทเอง'},
      {k: 'เฉพาะ analyst', t: 'ตาราง Raw / stg', d: 'โครงสร้างอาจเปลี่ยน ไม่มีคำอธิบายครบ ใช้เพื่อตรวจสอบย้อนกลับเท่านั้น'}
    ]
  },

  gov: {
    intro: 'ยึดกรอบ DAMA-DMBOK 2 ซึ่งเป็นมาตรฐาน data governance ที่ใช้แพร่หลาย เลือกเฉพาะส่วนที่ catalog ต้องรองรับ และออกแบบให้ย้ายขึ้น Microsoft Purview ได้ภายหลัง (Purview คือเครื่องมือ catalog ที่มากับ Fabric)',
    pillars: [
      {t: 'Metadata management', d: 'ทุกตารางมีคำอธิบายธุรกิจ คอลัมน์ คีย์ และที่มา', here: 'ไฟล์ data.js + harvest.json คือ metadata repository'},
      {t: 'Data ownership & stewardship', d: 'ทุก domain มี owner อนุมัติสิทธิ์ และ steward ดูแลความถูกต้อง', here: 'owner / steward ต่อกลุ่มงาน (ร่าง)'},
      {t: 'Data security & classification', d: 'แบ่งชั้นความลับ และจำกัดสิทธิ์ตามบริษัท', here: 'badge Internal / Confidential และข้อเสนอ RLS'},
      {t: 'Reference & master data', d: 'มี master กลางตัวเดียวต่อเรื่อง และไม่ซ้ำ', here: 'Company / Cost Center / Planner Group / Activity type'},
      {t: 'Data quality', d: 'กำหนดกฎที่ตรวจได้ และติดตามผล', here: 'กฎ DQ ด้านล่าง ซึ่งพบจากโค้ดจริง'},
      {t: 'Data architecture & lineage', d: 'รู้ว่าข้อมูลมาจากไหน ผ่านอะไร', here: 'ER diagram, SAP source และ lineage ของ cost views'}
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
      {k: 'Internal', d: 'พนักงานที่ได้รับสิทธิ์ดูได้ เช่น master, ใบสั่งงาน, EPR'},
      {k: 'Confidential', d: 'ข้อมูลเงินและผู้ขาย (ค่าใช้จ่าย, FOH, PR/PO) ต้องได้รับอนุมัติจาก owner และจำกัดตามบริษัท'},
      {k: 'Restricted', d: 'ข้อมูลส่วนบุคคล (เช่น ชื่อผู้ขอซื้อ) เปิดเฉพาะผู้มีหน้าที่ ปิดบังใน semantic model ตาม PDPA'}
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
      {dim: 'Uniqueness', rule: 'Company Code ใน master ต้องไม่ซ้ำ (ปัจจุบันซ้ำ ต้องใช้ DISTINCT กันยอดเบิ้ล)', t: 'vMS_CAT_Company', s: 'พบปัญหา'},
      {dim: 'Uniqueness', rule: 'Cost Center หนึ่งตัวต้องมี BU เดียว (ปัจจุบันซ้ำ ใช้ MIN(BU))', t: 'vMS_CAT_CostCtr', s: 'พบปัญหา'},
      {dim: 'Uniqueness', rule: 'Planner Group ต้อง join คู่กับ Company Code', t: 'vMS_CAT_PlannerGrp', s: 'พบปัญหา'},
      {dim: 'Validity', rule: 'Company Code ใน fact ทุกตัวต้องมีใน master', t: 'ทุก fact', s: 'ต้องสร้างกฎ'},
      {dim: 'Completeness', rule: 'Company_Code ต้องไม่เป็น NULL', t: 'V_PM_COST_ACTUAL_ALL', s: 'กรองอยู่แล้วใน query'},
      {dim: 'Consistency', rule: 'Posting_Date ต้องเป็น DATE ชนิดเดียว (ปัจจุบันปน YYYYMMDD)', t: 'V_PM_COST_ACTUAL_ALL', s: 'พบปัญหา'},
      {dim: 'Consistency', rule: 'ทุกรายงาน FOH ต้องตัด ReversalFlag = X (บางรายงานยังไม่ตัด)', t: 'vRMT_FOH_Actual', s: 'พบปัญหา'},
      {dim: 'Consistency', rule: 'นิยามใบสั่งงานปิดแล้วต้องเหมือนกัน (RCLS/WACD เทียบ CLSD/TECO)', t: 'vMOConclusion', s: 'พบปัญหา'},
      {dim: 'Consistency', rule: 'กรองบริษัทด้วย Company_Code เท่านั้น (บางรายงานใช้ Company_Short_Name)', t: 'V_PM_COST_ACTUAL_ALL', s: 'พบปัญหา'},
      {dim: 'Validity', rule: 'Plant ใน EPR / IAR ต้องเป็นรหัส ไม่ใช่ข้อความชื่อบริษัท', t: 'vMtEPRTrn, vMtIARTrn', s: 'พบปัญหา'},
      {dim: 'Accuracy (metadata)', rule: 'ER diagram ในแอปต้องตรงกับชื่อคอลัมน์จริง (เช่น EQNo ไม่ใช่ EQUNR, PRNumber ไม่ใช่ PR_NUMBER)', t: 'erSchema.ts', s: 'แก้ใน catalog นี้แล้ว'},
      {dim: 'Timeliness', rule: 'MAX(Posting_Date) ห่างจากวันนี้ไม่เกิน 1 วันทำการ', t: 'V_PM_COST_ACTUAL_ALL', s: 'ต้องสร้างกฎ'}
    ],
    naming: [
      {k: 'Company code', std: 'CompanyCode ทุกตาราง', now: 'Company_Code, ComCode, [Company Code], RequesterCompanyCode'},
      {k: 'Plant', std: 'PlantCode = รหัส SAP WERKS · PlantName แยก', now: 'Plant (ข้อความใน EPR), Plant_ (BU ใน KPI)'},
      {k: 'ช่องว่าง / อักขระพิเศษ', std: 'PascalCase ไม่มีช่องว่างหรือวงเล็บ', now: '[MT Cost  Type], [Uptime Loss by RMT__%_], [S/D Type]'},
      {k: 'การสะกด', std: 'ตรวจคำก่อน publish', now: 'SpartPartActualAmt, [Contractor Copany]'},
      {k: 'วันที่', std: 'ชนิด DATE ชื่อลงท้าย Date', now: 'Posting_Date เป็นข้อความ YYYYMMDD บางแถว, GJAHR เป็นข้อความ'},
      {k: 'ชื่อ view', std: 'v + Domain + Entity เช่น vPM_OrderHeader', now: 'V_ / v ปนกัน, vMOConclusion'}
    ],
    roadmap: [
      {p: 'Phase 1 · เสร็จแล้ว', t: 'Catalog จากโค้ด + จัดกลุ่ม bi_pm*', d: 'จัดกลุ่มใหม่ตามสายงาน (Master & Asset, MO & PR/PO, VC & FOH, Reliability) พร้อมตัวอย่างข้อมูลกรองตามบริษัทครบ 9 กลุ่ม'},
      {p: 'Phase 2 · พร้อมใช้งาน', t: 'Harvest metadata สดจาก RMTLAKEDB', d: 'รัน scripts/harvest_rmtlakedb.py ดึง schema ที่ขึ้นต้นด้วย bi_pm / bi.pm และตัวอย่างจริงแยกตามบริษัท พร้อม mask ข้อมูลอ่อนไหว'},
      {p: 'Phase 3', t: 'Microsoft Purview', d: 'scan Fabric, business glossary, lineage อัตโนมัติ และ endorsement (Certified) ใน Fabric'},
      {p: 'Phase 4', t: 'Semantic model + RLS', d: 'Certified model ต่อ domain พร้อม RLS ตามบริษัท และ workflow ขอสิทธิ์'}
    ]
  }
};
