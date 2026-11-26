/* 小童脑宝 PedCnsPal · 儿童中枢神经系统肿瘤演示数据（NCCN #61 · 虚构合成示例）
 * 0 患儿/家长访谈 · 0 临床审核；与 lib/db.mjs SQLite 种子完全同源。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-26'

  var METRIC_GROUPS = [
    { key: 'neuro_imaging', title: '1. 神经影像与肿瘤负荷（RAPNO）' },
    { key: 'hydrocephalus_icp', title: '2. 脑积水与脑室指数监测' },
    { key: 'leptomeningeal_csf', title: '3. 软脑膜播散与脑脊液细胞学' },
    { key: 'molecular_biomarker', title: '4. 分子病理与液体活检标志物' },
    { key: 'hematology_chemo', title: '5. 血液学与放化疗骨髓耐受' },
    { key: 'endocrine_thyroid_adrenal', title: '6. 垂体-甲状腺与肾上腺轴' },
    { key: 'growth_axis', title: '7. 生长激素轴与体格生长' },
    { key: 'ototoxicity_vision', title: '8. 听力耳毒性与视路视觉功能' },
    { key: 'neuro_cognition_qol', title: '9. 神经认知与康复体能评分' }
  ]

  var METRIC_DEFS = [
    { key: 'RAPNO_TUMOR_AREA', title: 'MRI 靶病灶双径乘积面积（RAPNO）', shortTitle: 'RAPNO 病灶面积', category: 'neuro_imaging', unit: 'mm²', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#1e5a8a', ctcaeTerm: null, refText: '术后 48h 髓母标危要求残余 ≤150 mm²（1.5 cm²）；pLGG 靶向期较基线缩小 ≥50% 达 PR', note: '同机 3.0T 增强 MRI 测量' },
    { key: 'EVANS_INDEX', title: '脑室 Evans 指数', shortTitle: 'Evans 指数', category: 'hydrocephalus_icp', unit: '比值', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#2b7a78', ctcaeTerm: null, refText: '正常 <0.25；0.25–0.29 轻度脑室扩大；≥0.30 符合脑积水标准', note: '侧脑室额角最大宽 ÷ 同层面颅内最大内径' },
    { key: 'CSF_CYTO_STAGE', title: '脑脊液细胞学与 Chang 播散分级', shortTitle: 'CSF/Chang M 分级', category: 'leptomeningeal_csf', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#6b4c9a', ctcaeTerm: null, refText: '0=M0 阴性 · 1=M1 仅 CSF 阳性 · 2=M2 颅内播散 · 3=M3 脊髓播散（离散节点不连线）', note: '术后第 14 天后腰穿 + 全脊髓 MRI 评估' },
    { key: 'BRAF_V600E_VAF', title: 'CSF ctDNA BRAF V600E 变异丰度', shortTitle: 'BRAF V600E VAF', category: 'molecular_biomarker', unit: '%', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#c05621', ctcaeTerm: null, refText: '靶向有效时 CSF ctDNA VAF 持续下降或转阴（<0.10%）', note: '脑脊液 ddPCR / NGS 液体活检动态监测' },
    { key: 'ANC', title: '中性粒细胞绝对值（ANC）', shortTitle: '中性粒 ANC', category: 'hematology_chemo', unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#2b6cb0', ctcaeTerm: '中性粒细胞计数降低', refText: '儿童参考 1.50–6.50 ×10⁹/L；新化疗周期常要求 ≥1.0，<0.5 伴发热需急诊', note: '放化疗骨髓低谷监测核心' },
    { key: 'PLT', title: '血小板计数（PLT）', shortTitle: '血小板 PLT', category: 'hematology_chemo', unit: '×10⁹/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#3182ce', ctcaeTerm: '血小板计数降低', refText: '参考 150–400 ×10⁹/L；新化疗周期常要求 ≥100，<50 警惕出血', note: '顺铂/环磷酰胺/洛莫司汀延迟性骨髓抑制监测' },
    { key: 'HB', title: '血红蛋白浓度（Hb）', shortTitle: '血红蛋白 Hb', category: 'hematology_chemo', unit: 'g/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#805ad5', ctcaeTerm: '贫血', refText: '儿童参考 115–150 g/L；化疗期一般维持 ≥80 g/L', note: '放化疗骨髓储备参考' },
    { key: 'TSH', title: '促甲状腺激素（TSH）', shortTitle: 'TSH', category: 'endocrine_thyroid_adrenal', unit: 'mIU/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#2f855a', ctcaeTerm: '甲状腺功能减退', refText: '儿童参考 0.70–4.50 mIU/L；CSI 颈部受照致原发甲减升高，中枢性甲减可正常/偏低', note: '须与 FT4 同步判读，勿单看 TSH' },
    { key: 'FT4', title: '游离甲状腺素（FT4）', shortTitle: '游离 T4 (FT4)', category: 'endocrine_thyroid_adrenal', unit: 'pmol/L', decimals: 1, chartMode: 'curve', changeMode: 'pct', color: '#38a169', ctcaeTerm: '甲状腺功能减退', refText: '儿童参考 11.5–22.0 pmol/L；<11.5 伴 TSH 正常提示中枢性甲减', note: '补充优甲乐前必先核对晨起皮质醇' },
    { key: 'AM_CORTISOL', title: '晨起 8:00 血清皮质醇', shortTitle: '晨起皮质醇', category: 'endocrine_thyroid_adrenal', unit: 'nmol/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#d69e2e', ctcaeTerm: '肾上腺功能不全', refText: '晨 8:00 参考 140–550 nmol/L；启动优甲乐或生长激素前必先确认皮质醇储备正常', note: '预防中枢性肾上腺危象铁律' },
    { key: 'HEIGHT_SDS', title: '身高年龄标准差积分（Height SDS）', shortTitle: '身高 SDS', category: 'growth_axis', unit: 'SD', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#319795', ctcaeTerm: '生长发育迟缓', refText: '正常 -2.00 ~ +2.00 SD；CSI 后持续下滑或年生长 <4 cm 需内分泌联合评估', note: '每 3 个月固定晨间测量立高与坐高' },
    { key: 'IGF1_LEVEL', title: '胰岛素样生长因子-1（IGF-1）', shortTitle: 'IGF-1', category: 'growth_axis', unit: 'ng/mL', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#00a3c4', ctcaeTerm: null, refText: '学龄期参考 100–320 ng/mL；持续 <100 且生长减速提示评估 GHD', note: '肿瘤稳定满 1–2 年后与内分泌科评估 rhGH' },
    { key: 'SIOP_OTOTOX_GRADE', title: '顺铂高频听力 SIOP Boston 分级', shortTitle: 'SIOP 听力分级', category: 'ototoxicity_vision', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#dd6b20', ctcaeTerm: '听力受损', refText: '0=正常 · 1=>4kHz >20dB · 2=≥2kHz >20dB(顺铂减量/换卡铂) · 3=≥1kHz >40dB · 4=<1kHz >40dB（离散散点）', note: '每周期顺铂前必查高频纯音测听' },
    { key: 'VISUAL_LOGMAR', title: '最佳矫正视力（LogMAR）', shortTitle: 'LogMAR 视力', category: 'ototoxicity_vision', unit: 'LogMAR', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#b7791f', ctcaeTerm: '视力下降', refText: '0.00 = 正常 1.0 视力，数值越小越好；下降 ≥0.20 提示显著改善，升高 ≥0.20 警惕进展', note: '视路胶质瘤/鞍区肿瘤核心功能指标' },
    { key: 'LANSKY_KPS_SCORE', title: 'Lansky 儿童游戏体能 / KPS 评分', shortTitle: 'Lansky/KPS', category: 'neuro_cognition_qol', unit: '分', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2c7a7b', ctcaeTerm: null, refText: '80–100 分可正常玩耍/上学；<16 岁采用 Lansky，≥16 岁采用 KPS', note: '儿童日常活动与返校体能评估' },
    { key: 'PEDSQL_CORE', title: 'PedsQL 4.0 儿童生存质量总分', shortTitle: 'PedsQL 总分', category: 'neuro_cognition_qol', unit: '分', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#4c51bf', ctcaeTerm: null, refText: '0–100 分，≥75 分为生存质量良好（含生理/情感/社交/学校四维）', note: '家长与患儿共同评估校园适应' },
    { key: 'CMS_SPEECH_GRADE', title: '后颅窝综合征 / 言语共济失调分级', shortTitle: 'CMS 言语分级', category: 'neuro_cognition_qol', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#9b2c2c', ctcaeTerm: '构音障碍', refText: '0=无障碍 · 1=轻度言语缓慢/步态不稳 · 2=中度构音障碍需康复 · 3=术后小脑性缄默（离散散点）', note: '后颅窝术后言语与平衡康复追踪' }
  ]

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT05580562',
      nctId: 'NCT05580562',
      title: 'ONC201（多拉韦林）用于放疗后 H3 K27M 突变弥漫性胶质瘤的 III 期研究（ACTION）',
      fullTitle: 'ONC201 in H3 K27M-mutant Diffuse Glioma Following Radiotherapy (the ACTION Study)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE3'],
      conditions: ['H3 K27M-Mutant Diffuse Midline Glioma', 'Diffuse Intrinsic Pontine Glioma', 'Pediatric High-Grade Glioma'],
      interventions: ['Dordaviprone (ONC201)', 'Placebo'],
      countries: ['China (Hong Kong)', 'United States', 'Germany', 'Australia'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPedCnsSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05580562',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT05566795',
      nctId: 'NCT05566795',
      title: '泛 RAF 抑制剂 Tovorafenib（DAY101）对比标准一线化疗用于 RAF 改变儿童低级别胶质瘤 III 期研究（FIREFLY-2）',
      fullTitle: 'DAY101 vs. Standard of Care Chemotherapy in Pediatric Patients With Low-Grade Glioma Requiring First-Line Systemic Therapy (LOGGIC/FIREFLY-2)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Pediatric Low-Grade Glioma', 'KIAA1549-BRAF Fusion', 'BRAF V600E'],
      interventions: ['Tovorafenib (DAY101)', 'Carboplatin + Vincristine'],
      countries: ['United States', 'Germany', 'United Kingdom', 'Canada'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedCnsSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05566795',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT02684058',
      nctId: 'NCT02684058',
      title: '达拉非尼联合曲美替尼用于 BRAF V600 突变儿童低级别与高级别胶质瘤的 II 期研究（CDRB436G2201）',
      fullTitle: 'Phase II Study of Dabrafenib Plus Trametinib in Children and Adolescent Patients With BRAF V600 Mutation Positive Low Grade Glioma or Relapsed/Refractory High Grade Glioma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Pediatric Brain Tumor', 'BRAF V600E Low-Grade Glioma', 'Pediatric High-Grade Glioma'],
      interventions: ['Dabrafenib', 'Trametinib', 'Carboplatin + Vincristine'],
      countries: ['China', 'United States', 'Japan', 'France'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPedCnsSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02684058',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT02724579',
      nctId: 'NCT02724579',
      title: 'WNT 激活型儿童髓母细胞瘤降阶梯全脑全脊髓放疗（CSI）与减量维持化疗研究（ACNS1422）',
      fullTitle: 'Reduced Craniospinal Radiation Therapy and Chemotherapy in Treating Younger Patients With Newly Diagnosed WNT-Driven Medulloblastoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Medulloblastoma', 'WNT-Activated Medulloblastoma', 'Pediatric Embryonal CNS Tumor'],
      interventions: ['Reduced-Dose CSI (18.0 Gy)', 'Cisplatin', 'Vincristine', 'Cyclophosphamide'],
      countries: ['United States', 'Canada', 'Australia'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedCnsSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02724579',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT04099797',
      nctId: 'NCT04099797',
      title: '靶向 GD2 的 CAR-T 细胞（C7R-GD2.CART）治疗 H3K27M 弥漫中线胶质瘤及儿童脑肿瘤 I 期研究',
      fullTitle: 'C7R-GD2.CART Cells for Patients With Relapsed or Refractory Neuroblastoma and Other GD2 Positive Cancers (Pediatric CNS Cohort)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1'],
      conditions: ['Diffuse Intrinsic Pontine Glioma', 'Diffuse Midline Glioma, H3 K27-Altered', 'Medulloblastoma'],
      interventions: ['C7R-GD2.CART Cells'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedCnsSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04099797',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT06640582',
      nctId: 'NCT06640582',
      title: '肿瘤浸润淋巴细胞（TIL）或靶向细胞免疫治疗复发/难治脑肿瘤的中国 I/II 期临床研究',
      fullTitle: 'Cellular Immunotherapy and Precision Follow-up Study for Recurrent or Refractory Brain Tumors and Gliomas in China',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Brain Tumor', 'Pediatric Glioma', 'Medulloblastoma', 'Ependymoma'],
      interventions: ['Autologous TIL / Targeted Immunotherapy'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPedCnsSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT06640582',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      name: '林小宇（模拟档案 A）',
      ageYears: 7,
      isDemo: true,
      tag: '7岁男童 · WNT 髓母细胞瘤 M0 标危 · 质子 CSI + 顺铂维持化疗第6周期',
      headline: '第四脑室 WNT 激活型髓母细胞瘤（CTNNB1 突变 / 6号染色体单体，Chang M0 标危），后颅窝全切（GTR，残余 0 mm²）后完成质子 CSI 23.4Gy/瘤床 54Gy，现行维持化疗第 6 周期；第 4 周期顺铂后出现 SIOP 1 级高频听力下降已调量，言语频段完好，已每日半天返校。',
      anchorDate: '2026-03-16',
      anchorLabel: '后颅窝肿瘤显微全切术（GTR）随访起点',
      actionPlan: '【主诊医嘱原话】1）维持化疗每周期顺铂给药前必查高频纯音测听（4000–8000Hz），若进展至 SIOP ≥2 级及时减量或替换卡铂；2）化疗后第 10–14 天查血常规，ANC <0.5 伴体温 ≥38.0℃ 立即急诊；3）每 3 个月复查 TSH/FT4/晨皮质醇与立高/坐高。',
      dashKeys: ['RAPNO_TUMOR_AREA', 'EVANS_INDEX', 'SIOP_OTOTOX_GRADE', 'ANC'],
      defaultTrialSubtype: 'pedcns_mb_wnt_shh',
      pathology: {
        specimenDate: '2026-03-23',
        tumorLocation: '后颅窝第四脑室中线偏背侧',
        histologyText: '经典型髓母细胞瘤（Classic Medulloblastoma），小圆蓝细胞致密排列，可见 Homer Wright 菊形团，无大细胞/间变型（LCA）特征。',
        whoIntegratedText: '髓母细胞瘤，WNT 激活型（Medulloblastoma, WNT-activated, WHO 4 级）',
        molecularSubtypeText: 'WNT 激活型（CTNNB1 p.S33C 突变 + Monosomy 6）',
        changMStageText: 'Chang M0 期（术后第 14 天腰穿 CSF 细胞学阴性；全脊髓 3.0T 增强 MRI 未见播散结节）— 病历记为标危（SR）',
        resectionExtentText: '术后 48h 3.0T 增强 MRI 确认显微镜下全切（GTR，残余面积 0 mm² ≤150 mm²）',
        molecularPanelText: 'CTNNB1 外显子 3 p.S33C 突变（VAF 38.2%）；核 β-catenin 弥漫强阳性；FISH 示 6 号染色体单体；TP53 野生型；MYC / MYCN 无扩增。',
        pathologyOrg: '示例儿童医学中心神经病理科',
        reportRef: 'PATH-2026-0323-MB',
        subtypeLabel: 'WNT 激活型髓母细胞瘤（M0 标危）'
      },
      mriRapnoAssessments: [
        { assessedOn: '2026-03-15', timepointLabel: 'preop', rapnoAreaMm2: 840, rapnoMaxDiamMm: 30, tumorEnhVolCm3: 12.6, evansIndex: 0.35, csfCytoStage: 0, rapnoNoteVerbatim: '第四脑室实性占位约 30×28 mm，伴中度梗阻性脑积水（Evans 指数 0.35）及脑室旁间质水肿。', scanOrg: '示例儿童医学中心影像科' },
        { assessedOn: '2026-03-18', timepointLabel: 'postop_48h', rapnoAreaMm2: 0, rapnoMaxDiamMm: 0, tumorEnhVolCm3: 0, evansIndex: 0.29, csfCytoStage: 0, rapnoNoteVerbatim: '术后 48h 增强 MRI 示肿瘤全切（GTR），无残余强化灶，脑室张力回落（Evans 0.29）。', scanOrg: '示例儿童医学中心影像科' },
        { assessedOn: '2026-05-20', timepointLabel: 'post_csi', rapnoAreaMm2: 0, rapnoMaxDiamMm: 0, tumorEnhVolCm3: 0, evansIndex: 0.26, csfCytoStage: 0, rapnoNoteVerbatim: '质子 CSI 结束评估：术腔光滑，DWI 无弥散受限，全脊髓未见异常强化。', scanOrg: '示例质子重离子中心' },
        { assessedOn: '2026-08-18', timepointLabel: 'maint_c3', rapnoAreaMm2: 0, rapnoMaxDiamMm: 0, tumorEnhVolCm3: 0, evansIndex: 0.25, csfCytoStage: 0, rapnoNoteVerbatim: '维持化疗第 3 周期后：持续完全缓解（RAPNO CR），脑室形态稳定。', scanOrg: '示例儿童医学中心影像科' },
        { assessedOn: '2026-11-16', timepointLabel: 'maint_c6', rapnoAreaMm2: 0, rapnoMaxDiamMm: 0, tumorEnhVolCm3: 0, evansIndex: 0.24, csfCytoStage: 0, rapnoNoteVerbatim: '维持化疗第 6 周期复查：头颅及全脊髓持续 CR，Evans 0.24，无脑膜播散。', scanOrg: '示例儿童医学中心影像科' }
      ],
      treatments: [
        { courseKind: 'surgery_resection', title: '后颅窝显微全切 GTR', regimenText: '神经导航与电生理监测下第四脑室肿瘤全切术 + 导水管打通（免 VPS 分流）', startDate: '2026-03-16', endDate: '2026-03-16', sessionCount: null, cycleCount: null, cumulativeNote: '术后 48h 残余 0 mm²', statusText: '已完成', org: '示例儿童医学中心神经外科' },
        { courseKind: 'proton_photon_csi', title: '质子 CSI 23.4Gy+瘤床54Gy', regimenText: '笔形束扫描质子全脑全脊髓放疗 23.4 Gy/13f + 后颅窝瘤床推量至 54.0 Gy/30f，同步每周长春新碱', startDate: '2026-04-06', endDate: '2026-05-18', sessionCount: 30, cycleCount: null, cumulativeNote: '双侧耳蜗平均剂量 18.5 Gy，椎体均匀受照保护骨髓', statusText: '已完成', org: '示例质子治疗中心' },
        { courseKind: 'chemo_cisplatin_vcr_cyclo', title: '顺铂+长春新碱+环磷酰胺维持', regimenText: 'Packer / COG 维持方案（6–8 周期）：顺铂 75mg/m² d1 + 环磷酰胺 1000mg/m² d2–3 + 长春新碱 1.5mg/m² d1,8,15', startDate: '2026-06-15', endDate: null, sessionCount: null, cycleCount: 6, cumulativeNote: '顺铂累计 300mg/m² 后出现 SIOP 1 级，第 5 周期按医嘱调量护耳', statusText: '进行中（第 6 周期）', org: '示例儿童医学中心肿瘤科' }
      ],
      labs: [
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-03-15', carePhase: '术前诊断', value: 840, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童医学中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-03-18', carePhase: '术后48h基线', value: 0, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童医学中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-05-20', carePhase: '质子CSI结束', value: 0, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例质子中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-08-18', carePhase: '维持第3周期', value: 0, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童医学中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-11-16', carePhase: '维持第6周期', value: 0, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童医学中心' },

        { metricKey: 'EVANS_INDEX', date: '2026-03-15', carePhase: '术前诊断', value: 0.35, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童医学中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-03-18', carePhase: '术后48h基线', value: 0.29, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童医学中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-05-20', carePhase: '质子CSI结束', value: 0.26, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例质子中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-08-18', carePhase: '维持第3周期', value: 0.25, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童医学中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-11-16', carePhase: '维持第6周期', value: 0.24, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童医学中心' },

        { metricKey: 'CSF_CYTO_STAGE', date: '2026-03-30', carePhase: '术后14天分期', value: 0, unit: '级', method: '腰穿CSF+全脊髓MRI', org: '示例儿童医学中心', note: 'M0 阴性' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-05-20', carePhase: '质子CSI结束', value: 0, unit: '级', method: '全脊髓MRI', org: '示例质子中心', note: 'M0 持续阴性' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-07-10', carePhase: '维持第2周期', value: 0, unit: '级', method: '全脊髓MRI', org: '示例儿童医学中心', note: 'M0 持续阴性' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-09-15', carePhase: '维持第4周期', value: 0, unit: '级', method: '全脊髓MRI', org: '示例儿童医学中心', note: 'M0 持续阴性' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-11-16', carePhase: '维持第6周期', value: 0, unit: '级', method: '全脊髓MRI', org: '示例儿童医学中心', note: 'M0 持续阴性' },

        { metricKey: 'BRAF_V600E_VAF', date: '2026-03-30', carePhase: '分子基线', value: 0.0, unit: '%', method: '组织NGS', org: '示例儿童医学中心', note: 'BRAF 野生型；CTNNB1 突变阳性' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-05-20', carePhase: '质子CSI结束', value: 0.0, unit: '%', method: '随访记录', org: '示例儿童医学中心' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-07-10', carePhase: '维持第2周期', value: 0.0, unit: '%', method: '随访记录', org: '示例儿童医学中心' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-09-15', carePhase: '维持第4周期', value: 0.0, unit: '%', method: '随访记录', org: '示例儿童医学中心' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-11-16', carePhase: '维持第6周期', value: 0.0, unit: '%', method: '随访记录', org: '示例儿童医学中心' },

        { metricKey: 'ANC', date: '2026-03-25', carePhase: '放疗前基线', value: 3.85, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'ANC', date: '2026-05-15', carePhase: '质子CSI第6周', value: 1.92, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例质子中心' },
        { metricKey: 'ANC', date: '2026-07-22', carePhase: '维持C2低谷', value: 0.85, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童医学中心', note: 'G-CSF 短程支持' },
        { metricKey: 'ANC', date: '2026-09-20', carePhase: '维持C4前', value: 2.15, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'ANC', date: '2026-11-16', carePhase: '维持C6前', value: 2.40, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童医学中心' },

        { metricKey: 'PLT', date: '2026-03-25', carePhase: '放疗前基线', value: 265, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'PLT', date: '2026-05-15', carePhase: '质子CSI第6周', value: 148, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例质子中心' },
        { metricKey: 'PLT', date: '2026-07-22', carePhase: '维持C2低谷', value: 78, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'PLT', date: '2026-09-20', carePhase: '维持C4前', value: 162, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'PLT', date: '2026-11-16', carePhase: '维持C6前', value: 175, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童医学中心' },

        { metricKey: 'HB', date: '2026-03-25', carePhase: '放疗前基线', value: 126, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'HB', date: '2026-05-15', carePhase: '质子CSI第6周', value: 115, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例质子中心' },
        { metricKey: 'HB', date: '2026-07-22', carePhase: '维持C2低谷', value: 102, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'HB', date: '2026-09-20', carePhase: '维持C4前', value: 112, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童医学中心' },
        { metricKey: 'HB', date: '2026-11-16', carePhase: '维持C6前', value: 118, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童医学中心' },

        { metricKey: 'TSH', date: '2026-03-25', carePhase: '放疗前基线', value: 2.10, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童医学中心' },
        { metricKey: 'TSH', date: '2026-05-20', carePhase: '质子CSI结束', value: 2.45, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童医学中心' },
        { metricKey: 'TSH', date: '2026-07-22', carePhase: '放疗后2月', value: 3.20, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童医学中心' },
        { metricKey: 'TSH', date: '2026-09-20', carePhase: '放疗后4月', value: 4.85, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童医学中心', note: '轻度亚临床升高，嘱8周复查' },
        { metricKey: 'TSH', date: '2026-11-16', carePhase: '放疗后6月', value: 4.10, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童医学中心' },

        { metricKey: 'FT4', date: '2026-03-25', carePhase: '放疗前基线', value: 16.2, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童医学中心' },
        { metricKey: 'FT4', date: '2026-05-20', carePhase: '质子CSI结束', value: 15.8, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童医学中心' },
        { metricKey: 'FT4', date: '2026-07-22', carePhase: '放疗后2月', value: 14.9, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童医学中心' },
        { metricKey: 'FT4', date: '2026-09-20', carePhase: '放疗后4月', value: 13.5, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童医学中心' },
        { metricKey: 'FT4', date: '2026-11-16', carePhase: '放疗后6月', value: 14.2, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童医学中心' },

        { metricKey: 'AM_CORTISOL', date: '2026-03-25', carePhase: '放疗前基线', value: 310, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童医学中心' },
        { metricKey: 'AM_CORTISOL', date: '2026-05-20', carePhase: '质子CSI结束', value: 295, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童医学中心' },
        { metricKey: 'AM_CORTISOL', date: '2026-07-22', carePhase: '放疗后2月', value: 280, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童医学中心' },
        { metricKey: 'AM_CORTISOL', date: '2026-09-20', carePhase: '放疗后4月', value: 290, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童医学中心' },
        { metricKey: 'AM_CORTISOL', date: '2026-11-16', carePhase: '放疗后6月', value: 305, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童医学中心' },

        { metricKey: 'HEIGHT_SDS', date: '2026-03-25', carePhase: '放疗前基线', value: -0.20, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童医学中心', note: '立高 123.5 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-05-20', carePhase: '质子CSI结束', value: -0.25, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童医学中心', note: '立高 124.0 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-07-22', carePhase: '维持第2周期', value: -0.35, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童医学中心', note: '立高 124.4 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-09-20', carePhase: '维持第4周期', value: -0.45, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童医学中心', note: '立高 124.8 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-16', carePhase: '维持第6周期', value: -0.52, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童医学中心', note: '立高 125.3 cm' },

        { metricKey: 'IGF1_LEVEL', date: '2026-03-25', carePhase: '放疗前基线', value: 148, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童医学中心' },
        { metricKey: 'IGF1_LEVEL', date: '2026-05-20', carePhase: '质子CSI结束', value: 136, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童医学中心' },
        { metricKey: 'IGF1_LEVEL', date: '2026-07-22', carePhase: '维持第2周期', value: 125, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童医学中心' },
        { metricKey: 'IGF1_LEVEL', date: '2026-09-20', carePhase: '维持第4周期', value: 118, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童医学中心' },
        { metricKey: 'IGF1_LEVEL', date: '2026-11-16', carePhase: '维持第6周期', value: 114, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童医学中心' },

        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-03-25', carePhase: '放化疗前基线', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科', note: '双耳 500–8000Hz ≤15dB' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-05-20', carePhase: '质子CSI结束', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科', note: '耳蜗平均剂量 18.5Gy' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-07-22', carePhase: '顺铂150mg/m²', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-09-20', carePhase: '顺铂300mg/m²', value: 1, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科', note: '左耳 6–8kHz 25dB，言语频段完好' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-11-16', carePhase: '顺铂调量后C6前', value: 1, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科', note: '稳定 1 级，未进展至 2 级' },

        { metricKey: 'VISUAL_LOGMAR', date: '2026-03-25', carePhase: '基线', value: 0.00, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例儿童眼科' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-05-20', carePhase: '质子CSI结束', value: 0.00, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例儿童眼科' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-07-22', carePhase: '维持第2周期', value: 0.00, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例儿童眼科' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-09-20', carePhase: '维持第4周期', value: 0.00, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例儿童眼科' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-11-16', carePhase: '维持第6周期', value: 0.00, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例儿童眼科' },

        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-03-25', carePhase: '术后10天', value: 70, unit: '分', method: 'Lansky量表', org: '示例康复科' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-05-20', carePhase: '质子CSI结束', value: 80, unit: '分', method: 'Lansky量表', org: '示例康复科' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-07-22', carePhase: '维持第2周期', value: 80, unit: '分', method: 'Lansky量表', org: '示例康复科' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-09-20', carePhase: '维持第4周期', value: 90, unit: '分', method: 'Lansky量表', org: '示例康复科' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-11-16', carePhase: '维持第6周期', value: 90, unit: '分', method: 'Lansky量表', org: '示例康复科' },

        { metricKey: 'PEDSQL_CORE', date: '2026-03-25', carePhase: '术后10天', value: 66, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-05-20', carePhase: '质子CSI结束', value: 74, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-07-22', carePhase: '维持第2周期', value: 78, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-09-20', carePhase: '维持第4周期', value: 84, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-11-16', carePhase: '维持第6周期', value: 88, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },

        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-03-25', carePhase: '术后10天', value: 1, unit: '级', method: '后颅窝CMS评估', org: '示例康复科', note: '轻度步态宽基与语速偏慢' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-05-20', carePhase: '质子CSI结束', value: 1, unit: '级', method: '后颅窝CMS评估', org: '示例康复科' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-07-22', carePhase: '维持第2周期', value: 0, unit: '级', method: '后颅窝CMS评估', org: '示例康复科', note: '言语流利，单脚平衡恢复' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-09-20', carePhase: '维持第4周期', value: 0, unit: '级', method: '后颅窝CMS评估', org: '示例康复科' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-11-16', carePhase: '维持第6周期', value: 0, unit: '级', method: '后颅窝CMS评估', org: '示例康复科' }
      ],
      endocrineGrowthLogs: [
        { loggedOn: '2026-09-20', tshVal: 4.85, ft4Val: 13.5, amCortisolVal: 290, heightCm: 124.8, heightSds: -0.45, igf1Val: 118, cortisolCheckedFlag: true, hormoneReplaceNote: '亚临床 TSH 轻度升高，暂不加药，嘱 8 周后复查甲功三项', org: '示例儿童内分泌科' },
        { loggedOn: '2026-11-16', tshVal: 4.10, ft4Val: 14.2, amCortisolVal: 305, heightCm: 125.3, heightSds: -0.52, igf1Val: 114, cortisolCheckedFlag: true, hormoneReplaceNote: 'TSH 回落正常上限内，晨皮质醇良好；继续每 3 个月监测立高/坐高与 IGF-1', org: '示例儿童内分泌科' }
      ],
      ototoxVisionLogs: [
        { loggedOn: '2026-09-20', siopGrade: 1, audiometryNote: '左耳 6000–8000 Hz 25 dB（SIOP 1 级），500–4000 Hz 言语频段 ≤15 dB', visualLogmar: 0.00, visualFieldNote: '双眼视野完整', octRnflUm: 98, cisplatinAdjustNote: '主诊医生嘱第 5 周期起顺铂按方案减量 25% 并加密测听', org: '示例儿童耳鼻喉科' },
        { loggedOn: '2026-11-16', siopGrade: 1, audiometryNote: '复查稳定在 SIOP 1 级，2000–4000 Hz 完好，课堂听讲无影响', visualLogmar: 0.00, visualFieldNote: '正常', octRnflUm: 98, cisplatinAdjustNote: '继续减量护耳策略完成剩余维持化疗', org: '示例儿童耳鼻喉科' }
      ],
      chemoSafetyLogs: [
        { assessedOn: '2026-07-22', regimenDrugText: '维持第 2 周期（顺铂+环磷酰胺+VCR）第 12 天', ancVal: 0.85, pltVal: 78, hbVal: 102, feverInfectionFlag: false, doseHoldNote: '予 G-CSF 短程升白支持，第 3 周期顺延 5 天后血象达标启动', org: '示例儿童肿瘤科' },
        { assessedOn: '2026-11-16', regimenDrugText: '维持第 6 周期给药前复查', ancVal: 2.40, pltVal: 175, hbVal: 118, feverInfectionFlag: false, doseHoldNote: 'ANC ≥1.0 且 PLT ≥100，按期入组第 6 周期化疗', org: '示例儿童肿瘤科' }
      ],
      neuroRehabLogs: [
        { loggedOn: '2026-07-22', lanskyKpsVal: 80, pedsqlVal: 78, cmsSpeechGrade: 0, rehabBalanceNote: '言语清晰流利，单脚站立平衡恢复，已停专业言语治疗转居家巩固', schoolIepNote: '拟秋季新学期申请每日半天返校适应', caregiverNote: '规律作息，避免过度劳累' },
        { loggedOn: '2026-11-16', lanskyKpsVal: 90, pedsqlVal: 88, cmsSpeechGrade: 0, rehabBalanceNote: '步态与精细书写正常', schoolIepNote: '已每日半天返校，班主任安排前排居中座位（防高频听力干扰），体育课免剧烈碰撞', caregiverNote: '每周五记录作业疲劳度' }
      ],
      meds: [
        { name: '复方磺胺甲噁唑（SMZ-TMP）', schedule: '每周六、日口服（预防卡氏肺孢子虫肺炎）', since: '2026-04-06', note: '维持化疗结束满 3–6 个月由医生评估停药' },
        { name: '昂丹司琼口腔崩解片', schedule: '化疗日及次日按医嘱止吐', since: '2026-06-15', note: '按需使用' }
      ],
      visitPrep: [
        { kind: 'question', content: '第 6 周期完成后，第 7–8 周期是否按 SIOP 1 级继续顺铂减量或评估换用卡铂？', sourceRef: 'SIOP 听力分级 1 级', selectedForExport: true, addedOn: '2026-11-18', answeredOn: null },
        { kind: 'question', content: '身高 SDS 从 -0.20 缓降至 -0.52，化疗结束后满 1 年何时复查骨龄与生长激素激发试验？', sourceRef: '身高 SDS / IGF-1', selectedForExport: true, addedOn: '2026-11-20', answeredOn: null },
        { kind: 'checklist', content: '携带质子放疗耳蜗剂量 DVH 图与近 2 次纯音测听曲线原件复诊', sourceRef: '耳毒性随访', selectedForExport: true, addedOn: '2026-11-22', answeredOn: null }
      ],
      feelings: [
        { kind: 'scan_anxiety', notedOn: '2026-11-15', topic: '复查 MRI 前夜的紧张', body: '每次等头颅和全脊髓 MRI 报告的两天都睡不着，好在今天拿到报告依然是 CR，悬着的心放下来了。', author: '小宇妈妈', private: true },
        { kind: 'school_stress', notedOn: '2026-11-21', topic: '担心同学问起戴帽子的事', body: '小宇今天开心地说前排同桌帮他记了黑板笔记，慢慢适应半天返校的节奏了。', author: '小宇妈妈', private: true }
      ],
      reports: [
        { reportKey: 'RPT-A1', title: 'WHO CNS5 神经病理与 WNT 分子分型报告', kind: '神经病理与WHO分子分型', reportedOn: '2026-03-23', sourceState: '原件已登记', keyFinding: '髓母细胞瘤 WNT 激活型（CTNNB1 p.S33C 突变，Monosomy 6，TP53 野生型，MYC 无扩增）。' },
        { reportKey: 'RPT-A2', title: '维持第 6 周期头颅+全脊髓 3.0T 增强 MRI', kind: '头颅全脊髓MRI与RAPNO', reportedOn: '2026-11-16', sourceState: '原件已登记', keyFinding: 'RAPNO 持续完全缓解（0 mm²），Evans 指数 0.24，Chang M0 无播散。' },
        { reportKey: 'RPT-A3', title: '第 6 周期前高频纯音测听（SIOP 1 级）', kind: '听力与内分泌随访', reportedOn: '2026-11-16', sourceState: '原件已登记', keyFinding: '左耳 6–8kHz 25dB，稳定于 SIOP 1 级，言语频段 500–4000Hz ≤15dB。' }
      ],
      docs: [
        { name: '2026-03-23_WNT髓母细胞瘤分子病理原件.pdf', docType: '神经病理与分子分型', docDate: '2026-03-23', state: '已核对' },
        { name: '2026-05-18_质子CSI放疗总结与耳蜗DVH.pdf', docType: '质子放疗小结', docDate: '2026-05-18', state: '已核对' },
        { name: '2026-11-16_第6周期MRI与纯音测听.pdf', docType: '影像与听力随访', docDate: '2026-11-16', state: '已登记' }
      ],
      hospitals: [
        { name: '示例国家儿童医学中心', dept: '儿童神经外科 / 儿童神经肿瘤 MDT', contact: '每周三上午神经肿瘤联合门诊' },
        { name: '示例质子治疗中心', dept: '儿童放射治疗科', contact: '放疗后每 6 个月随访' }
      ],
      savedTrials: [
        { nctId: 'NCT02724579', recordId: 'CTGOV:NCT02724579', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）' }
      ]
    },
    {
      id: 'profile-b',
      name: '陈诺（模拟档案 B）',
      ageYears: 9,
      isDemo: true,
      tag: '9岁女童 · 视路-下丘脑 BRAF V600E pLGG · 达拉非尼+曲美替尼双靶向第8个月',
      headline: '鞍上-视路-下丘脑毛细胞星形细胞瘤（BRAF V600E 突变，无 CDKN2A/B 缺失），下丘脑保护性部分切除后口服达拉非尼+曲美替尼双靶向 8 个月（免放疗），病灶缩小 58.9% 达 RAPNO PR，右眼 LogMAR 视力从 0.50 显著提升至 0.18，中枢性甲减经优甲乐替代稳定。',
      anchorDate: '2026-03-08',
      anchorLabel: '下丘脑保护性手术与 BRAF/MEK 双靶向起点',
      actionPlan: '【主诊医嘱原话】1）达拉非尼早晚空腹间隔 12h + 曲美替尼每日一次，若体温 ≥38.0℃ 出现靶向非感染性发热，立即暂停达拉非尼直至退热 24h 后联系医生恢复；2）每 3 个月查 LogMAR 视力/视野/OCT 与心超 LVEF；3）坚持晨起空腹服左甲状腺素钠 25μg，勿漏服。',
      dashKeys: ['RAPNO_TUMOR_AREA', 'BRAF_V600E_VAF', 'VISUAL_LOGMAR', 'FT4'],
      defaultTrialSubtype: 'pedcns_plgg_braf',
      pathology: {
        specimenDate: '2026-03-14',
        tumorLocation: '鞍上-视交叉-下丘脑前部',
        histologyText: '毛细胞星形细胞瘤（Pilocytic Astrocytoma, WHO 1 级），典型双相生长结构，可见 Rosenthal 纤维与嗜酸性颗粒小体。',
        whoIntegratedText: '毛细胞星形细胞瘤，BRAF V600E 突变型（Pediatric-type Low-Grade Glioma, WHO 1 级）',
        molecularSubtypeText: 'BRAF c.1799T>A (p.V600E) 点突变阳性（无 CDKN2A/B 缺失）',
        changMStageText: '局灶鞍上病灶，无软脑膜播散（Chang M0）',
        resectionExtentText: '神经导航下丘脑保护性部分切除 + 视神经减压术（术后残余 620 mm²，免放疗转靶向）',
        molecularPanelText: '组织 NGS 检出 BRAF p.V600E（VAF 28.4%）；FISH 示 CDKN2A/B 无纯合缺失；KIAA1549-BRAF 融合阴性；H3F3A 野生型；NF1 胚系阴性。',
        pathologyOrg: '示例儿童脑肿瘤中心分子病理科',
        reportRef: 'PATH-2026-0314-PLGG',
        subtypeLabel: 'BRAF V600E 儿童低级别胶质瘤（pLGG）'
      },
      mriRapnoAssessments: [
        { assessedOn: '2026-03-10', timepointLabel: 'postop_baseline', rapnoAreaMm2: 620, rapnoMaxDiamMm: 31, tumorEnhVolCm3: 6.8, evansIndex: 0.28, csfCytoStage: 0, rapnoNoteVerbatim: '鞍上-视交叉残余病灶 31×20 mm（620 mm²），第三脑室前部轻度受压，室间孔通畅。', scanOrg: '示例儿童脑肿瘤中心' },
        { assessedOn: '2026-05-12', timepointLabel: 'target_2m', rapnoAreaMm2: 450, rapnoMaxDiamMm: 25, tumorEnhVolCm3: 4.5, evansIndex: 0.27, csfCytoStage: 0, rapnoNoteVerbatim: '双靶向 2 个月：病灶缩小至 25×18 mm（450 mm²），囊壁强化减弱。', scanOrg: '示例儿童脑肿瘤中心' },
        { assessedOn: '2026-07-15', timepointLabel: 'target_4m', rapnoAreaMm2: 340, rapnoMaxDiamMm: 20, tumorEnhVolCm3: 3.1, evansIndex: 0.26, csfCytoStage: 0, rapnoNoteVerbatim: '双靶向 4 个月：病灶 20×17 mm（340 mm²），较基线缩小 45.2%。', scanOrg: '示例儿童脑肿瘤中心' },
        { assessedOn: '2026-09-18', timepointLabel: 'target_6m', rapnoAreaMm2: 280, rapnoMaxDiamMm: 20, tumorEnhVolCm3: 2.3, evansIndex: 0.25, csfCytoStage: 0, rapnoNoteVerbatim: '双靶向 6 个月：病灶 20×14 mm（280 mm²），较基线缩小 54.8%，达 RAPNO 部分缓解（PR）。', scanOrg: '示例儿童脑肿瘤中心' },
        { assessedOn: '2026-11-18', timepointLabel: 'target_8m', rapnoAreaMm2: 255, rapnoMaxDiamMm: 18.2, tumorEnhVolCm3: 1.9, evansIndex: 0.25, csfCytoStage: 0, rapnoNoteVerbatim: '双靶向 8 个月：病灶 18.2×14 mm（255 mm²），较基线缩小 58.9%，视交叉压迫明显解除。', scanOrg: '示例儿童脑肿瘤中心' }
      ],
      treatments: [
        { courseKind: 'surgery_resection', title: '下丘脑保护性部分切除', regimenText: '经额下-翼点神经导航下视神经减压及下丘脑保护性减瘤术（避免下丘脑综合征与尿崩症）', startDate: '2026-03-08', endDate: '2026-03-08', sessionCount: null, cycleCount: null, cumulativeNote: '保护下丘脑后部及垂体柄完整', statusText: '已完成', org: '示例儿童脑肿瘤中心' },
        { courseKind: 'targeted_braf_mek', title: '达拉非尼+曲美替尼双靶向', regimenText: '达拉非尼口服分散片 BID（空腹）+ 曲美替尼口服液 QD（按体表面积精准给药）', startDate: '2026-03-20', endDate: null, sessionCount: null, cycleCount: 8, cumulativeNote: '已持续 8 个月达 RAPNO PR，LVEF 66% 正常，无严重发热停药', statusText: '进行中（第 8 个月）', org: '示例儿童脑肿瘤中心' }
      ],
      labs: [
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-03-10', carePhase: '术后基线', value: 620, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-05-12', carePhase: '双靶向2月', value: 450, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-07-15', carePhase: '双靶向4月', value: 340, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-09-18', carePhase: '双靶向6月', value: 280, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'RAPNO_TUMOR_AREA', date: '2026-11-18', carePhase: '双靶向8月', value: 255, unit: 'mm²', method: '3.0T增强MRI-RAPNO', org: '示例儿童脑肿瘤中心' },

        { metricKey: 'EVANS_INDEX', date: '2026-03-10', carePhase: '术后基线', value: 0.28, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-05-12', carePhase: '双靶向2月', value: 0.27, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-07-15', carePhase: '双靶向4月', value: 0.26, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-09-18', carePhase: '双靶向6月', value: 0.25, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'EVANS_INDEX', date: '2026-11-18', carePhase: '双靶向8月', value: 0.25, unit: '比值', refHigh: 0.30, method: '3.0T头颅MRI', org: '示例儿童脑肿瘤中心' },

        { metricKey: 'CSF_CYTO_STAGE', date: '2026-03-10', carePhase: '术后基线', value: 0, unit: '级', method: '全脑脊髓MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-05-12', carePhase: '双靶向2月', value: 0, unit: '级', method: '头颅MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-07-15', carePhase: '双靶向4月', value: 0, unit: '级', method: '头颅MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-09-18', carePhase: '双靶向6月', value: 0, unit: '级', method: '头颅MRI', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CSF_CYTO_STAGE', date: '2026-11-18', carePhase: '双靶向8月', value: 0, unit: '级', method: '头颅MRI', org: '示例儿童脑肿瘤中心' },

        { metricKey: 'BRAF_V600E_VAF', date: '2026-03-10', carePhase: '靶向前基线', value: 4.80, unit: '%', method: 'CSF ctDNA ddPCR', org: '示例分子病理科' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-05-12', carePhase: '双靶向2月', value: 1.95, unit: '%', method: 'CSF ctDNA ddPCR', org: '示例分子病理科' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-07-15', carePhase: '双靶向4月', value: 0.62, unit: '%', method: 'CSF ctDNA ddPCR', org: '示例分子病理科' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-09-18', carePhase: '双靶向6月', value: 0.18, unit: '%', method: 'CSF ctDNA ddPCR', org: '示例分子病理科' },
        { metricKey: 'BRAF_V600E_VAF', date: '2026-11-18', carePhase: '双靶向8月', value: 0.05, unit: '%', method: 'CSF ctDNA ddPCR', org: '示例分子病理科', note: '接近检测下限' },

        { metricKey: 'ANC', date: '2026-03-10', carePhase: '靶向前基线', value: 3.40, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'ANC', date: '2026-05-12', carePhase: '双靶向2月', value: 2.10, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'ANC', date: '2026-07-15', carePhase: '双靶向4月', value: 1.68, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'ANC', date: '2026-09-18', carePhase: '双靶向6月', value: 2.25, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'ANC', date: '2026-11-18', carePhase: '双靶向8月', value: 2.52, unit: '×10⁹/L', refLow: 1.5, refHigh: 6.5, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },

        { metricKey: 'PLT', date: '2026-03-10', carePhase: '靶向前基线', value: 240, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'PLT', date: '2026-05-12', carePhase: '双靶向2月', value: 215, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'PLT', date: '2026-07-15', carePhase: '双靶向4月', value: 208, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'PLT', date: '2026-09-18', carePhase: '双靶向6月', value: 222, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'PLT', date: '2026-11-18', carePhase: '双靶向8月', value: 230, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },

        { metricKey: 'HB', date: '2026-03-10', carePhase: '靶向前基线', value: 124, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'HB', date: '2026-05-12', carePhase: '双靶向2月', value: 120, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'HB', date: '2026-07-15', carePhase: '双靶向4月', value: 119, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'HB', date: '2026-09-18', carePhase: '双靶向6月', value: 122, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'HB', date: '2026-11-18', carePhase: '双靶向8月', value: 125, unit: 'g/L', refLow: 115, refHigh: 150, method: '血细胞分析仪', org: '示例儿童脑肿瘤中心' },

        { metricKey: 'TSH', date: '2026-03-10', carePhase: '术后基线', value: 1.45, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童内分泌科' },
        { metricKey: 'TSH', date: '2026-05-12', carePhase: '优甲乐2月', value: 0.95, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童内分泌科' },
        { metricKey: 'TSH', date: '2026-07-15', carePhase: '优甲乐4月', value: 0.88, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童内分泌科' },
        { metricKey: 'TSH', date: '2026-09-18', carePhase: '优甲乐6月', value: 0.92, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童内分泌科' },
        { metricKey: 'TSH', date: '2026-11-18', carePhase: '优甲乐8月', value: 0.90, unit: 'mIU/L', refLow: 0.7, refHigh: 4.5, method: '电化学发光', org: '示例儿童内分泌科' },

        { metricKey: 'FT4', date: '2026-03-10', carePhase: '术后基线', value: 10.2, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童内分泌科', note: '中枢性甲减，核对皮质醇正常后启动优甲乐' },
        { metricKey: 'FT4', date: '2026-05-12', carePhase: '优甲乐2月', value: 13.8, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童内分泌科' },
        { metricKey: 'FT4', date: '2026-07-15', carePhase: '优甲乐4月', value: 14.6, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童内分泌科' },
        { metricKey: 'FT4', date: '2026-09-18', carePhase: '优甲乐6月', value: 15.1, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童内分泌科' },
        { metricKey: 'FT4', date: '2026-11-18', carePhase: '优甲乐8月', value: 15.4, unit: 'pmol/L', refLow: 11.5, refHigh: 22.0, method: '电化学发光', org: '示例儿童内分泌科' },

        { metricKey: 'AM_CORTISOL', date: '2026-03-10', carePhase: '术后基线', value: 265, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童内分泌科' },
        { metricKey: 'AM_CORTISOL', date: '2026-05-12', carePhase: '双靶向2月', value: 278, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童内分泌科' },
        { metricKey: 'AM_CORTISOL', date: '2026-07-15', carePhase: '双靶向4月', value: 285, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童内分泌科' },
        { metricKey: 'AM_CORTISOL', date: '2026-09-18', carePhase: '双靶向6月', value: 270, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童内分泌科' },
        { metricKey: 'AM_CORTISOL', date: '2026-11-18', carePhase: '双靶向8月', value: 290, unit: 'nmol/L', refLow: 140, refHigh: 550, method: '晨8:00采血', org: '示例儿童内分泌科' },

        { metricKey: 'HEIGHT_SDS', date: '2026-03-10', carePhase: '术后基线', value: -1.15, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童内分泌科', note: '立高 128.0 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-05-12', carePhase: '双靶向2月', value: -1.12, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童内分泌科', note: '立高 128.8 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-07-15', carePhase: '双靶向4月', value: -1.05, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童内分泌科', note: '立高 129.8 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-09-18', carePhase: '双靶向6月', value: -0.98, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童内分泌科', note: '立高 130.9 cm' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-18', carePhase: '双靶向8月', value: -0.92, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌身高评估', org: '示例儿童内分泌科', note: '立高 131.8 cm' },

        { metricKey: 'IGF1_LEVEL', date: '2026-03-10', carePhase: '术后基线', value: 96, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童内分泌科' },
        { metricKey: 'IGF1_LEVEL', date: '2026-05-12', carePhase: '双靶向2月', value: 108, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童内分泌科' },
        { metricKey: 'IGF1_LEVEL', date: '2026-07-15', carePhase: '双靶向4月', value: 118, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童内分泌科' },
        { metricKey: 'IGF1_LEVEL', date: '2026-09-18', carePhase: '双靶向6月', value: 126, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童内分泌科' },
        { metricKey: 'IGF1_LEVEL', date: '2026-11-18', carePhase: '双靶向8月', value: 132, unit: 'ng/mL', refLow: 100, refHigh: 320, method: '化学发光法', org: '示例儿童内分泌科' },

        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-03-10', carePhase: '基线', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-05-12', carePhase: '双靶向2月', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-07-15', carePhase: '双靶向4月', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-09-18', carePhase: '双靶向6月', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科' },
        { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-11-18', carePhase: '双靶向8月', value: 0, unit: '级', method: '纯音测听SIOP', org: '示例儿童耳鼻喉科' },

        { metricKey: 'VISUAL_LOGMAR', date: '2026-03-10', carePhase: '靶向前基线', value: 0.50, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例神经眼科', note: '右眼小数视力 0.32' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-05-12', carePhase: '双靶向2月', value: 0.40, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例神经眼科', note: '右眼小数视力 0.40' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-07-15', carePhase: '双靶向4月', value: 0.30, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例神经眼科', note: '右眼小数视力 0.50，达改善阈值' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-09-18', carePhase: '双靶向6月', value: 0.22, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例神经眼科', note: '右眼小数视力 0.60' },
        { metricKey: 'VISUAL_LOGMAR', date: '2026-11-18', carePhase: '双靶向8月', value: 0.18, unit: 'LogMAR', method: 'LogMAR视力表', org: '示例神经眼科', note: '右眼小数视力 0.66，OCT RNFL 82μm' },

        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-03-10', carePhase: '术后基线', value: 80, unit: '分', method: 'Lansky量表', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-05-12', carePhase: '双靶向2月', value: 90, unit: '分', method: 'Lansky量表', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-07-15', carePhase: '双靶向4月', value: 90, unit: '分', method: 'Lansky量表', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-09-18', carePhase: '双靶向6月', value: 100, unit: '分', method: 'Lansky量表', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'LANSKY_KPS_SCORE', date: '2026-11-18', carePhase: '双靶向8月', value: 100, unit: '分', method: 'Lansky量表', org: '示例儿童脑肿瘤中心' },

        { metricKey: 'PEDSQL_CORE', date: '2026-03-10', carePhase: '术后基线', value: 72, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-05-12', carePhase: '双靶向2月', value: 80, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-07-15', carePhase: '双靶向4月', value: 85, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-09-18', carePhase: '双靶向6月', value: 90, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },
        { metricKey: 'PEDSQL_CORE', date: '2026-11-18', carePhase: '双靶向8月', value: 92, unit: '分', method: 'PedsQL 4.0', org: '家长/患儿自评' },

        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-03-10', carePhase: '术后基线', value: 0, unit: '级', method: '神经科评估', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-05-12', carePhase: '双靶向2月', value: 0, unit: '级', method: '神经科评估', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-07-15', carePhase: '双靶向4月', value: 0, unit: '级', method: '神经科评估', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-09-18', carePhase: '双靶向6月', value: 0, unit: '级', method: '神经科评估', org: '示例儿童脑肿瘤中心' },
        { metricKey: 'CMS_SPEECH_GRADE', date: '2026-11-18', carePhase: '双靶向8月', value: 0, unit: '级', method: '神经科评估', org: '示例儿童脑肿瘤中心' }
      ],
      endocrineGrowthLogs: [
        { loggedOn: '2026-03-10', tshVal: 1.45, ft4Val: 10.2, amCortisolVal: 265, heightCm: 128.0, heightSds: -1.15, igf1Val: 96, cortisolCheckedFlag: true, hormoneReplaceNote: '确认晨起皮质醇 265 nmol/L 正常后，启动左甲状腺素钠 25μg 晨起空腹口服纠正中枢性甲减', org: '示例儿童内分泌科' },
        { loggedOn: '2026-11-18', tshVal: 0.90, ft4Val: 15.4, amCortisolVal: 290, heightCm: 131.8, heightSds: -0.92, igf1Val: 132, cortisolCheckedFlag: true, hormoneReplaceNote: 'FT4 稳定在理想中上水平，8 个月长高 3.8 cm，身高 SDS 稳步追赶', org: '示例儿童内分泌科' }
      ],
      ototoxVisionLogs: [
        { loggedOn: '2026-03-10', siopGrade: 0, audiometryNote: '未用铂类，听力基线正常', visualLogmar: 0.50, visualFieldNote: '右眼颞侧视野轻度缺损，看黑板后排吃力', octRnflUm: 78, cisplatinAdjustNote: '不适用（非铂类方案）', org: '示例神经眼科' },
        { loggedOn: '2026-11-18', siopGrade: 0, audiometryNote: '听力正常', visualLogmar: 0.18, visualFieldNote: '右眼小数视力提升至 0.66，视野缺损明显缩小，黑板字迹清晰', octRnflUm: 82, cisplatinAdjustNote: 'OCT RNFL 厚度稳定在 82μm', org: '示例神经眼科' }
      ],
      chemoSafetyLogs: [
        { assessedOn: '2026-07-15', regimenDrugText: '达拉非尼+曲美替尼第 4 个月', ancVal: 1.68, pltVal: 208, hbVal: 119, feverInfectionFlag: false, doseHoldNote: '轻度皮肤干燥予医用保湿乳缓解，无非感染性发热，按量继续', org: '示例儿童脑肿瘤中心' },
        { assessedOn: '2026-11-18', regimenDrugText: '达拉非尼+曲美替尼第 8 个月', ancVal: 2.52, pltVal: 230, hbVal: 125, feverInfectionFlag: false, doseHoldNote: '血常规、肝酶及心超 LVEF 66% 均正常', org: '示例儿童脑肿瘤中心' }
      ],
      neuroRehabLogs: [
        { loggedOn: '2026-11-18', lanskyKpsVal: 100, pedsqlVal: 92, cmsSpeechGrade: 0, rehabBalanceNote: '神经系统查体无肢体偏瘫及共济失调', schoolIepNote: '已正常全天上学，教室第一排居中座位保护视力，课间正常活动', caregiverNote: '设手机闹钟提醒早晚空腹按时服药' }
      ],
      meds: [
        { name: '达拉非尼（Dabrafenib）分散片', schedule: '每日 2 次（早 7:00 / 晚 19:00 空腹，间隔 12h）', since: '2026-03-20', note: '体温 ≥38.0℃ 按医嘱暂缓并联系主诊医生' },
        { name: '曲美替尼（Trametinib）口服液', schedule: '每日 1 次（晚 19:00 空腹同服）', since: '2026-03-20', note: '冷藏避光保存，每 3 个月查心超 LVEF' },
        { name: '左甲状腺素钠（优甲乐）', schedule: '25 μg 每日 1 次（晨起空腹，与早餐间隔 30–60 分钟）', since: '2026-03-12', note: '中枢性甲减替代，每 3 个月复查 FT4' }
      ],
      visitPrep: [
        { kind: 'question', content: '双靶向已满 8 个月且达到 RAPNO PR（缩小 58.9%），计划总疗程是 2 年还是维持至稳定平台期？', sourceRef: 'RAPNO 病灶面积 / BRAF VAF', selectedForExport: true, addedOn: '2026-11-20', answeredOn: null },
        { kind: 'question', content: '随着体重增长，左甲状腺素钠 25μg 与双靶向按体表面积剂量是否需要在第 9 个月微调？', sourceRef: 'FT4 15.4 / 身高 131.8cm', selectedForExport: true, addedOn: '2026-11-22', answeredOn: null }
      ],
      feelings: [
        { kind: 'feel', notedOn: '2026-11-18', topic: '看到视力表提升时的眼泪', body: '诺诺今天在眼科自己一口气读到 0.66 那一行，回家的路上一直问我是不是很快就能和同学一起画水彩了。', author: '陈诺爸爸', private: true }
      ],
      reports: [
        { reportKey: 'RPT-B1', title: '鞍上毛细胞星形细胞瘤 BRAF V600E 分子病理报告', kind: '神经病理与WHO分子分型', reportedOn: '2026-03-14', sourceState: '原件已登记', keyFinding: 'BRAF p.V600E 阳性（VAF 28.4%），CDKN2A/B 无纯合缺失，WHO 1 级。' },
        { reportKey: 'RPT-B2', title: '双靶向 8 个月 3.0T 增强 MRI 与神经眼科 OCT 报告', kind: '头颅全脊髓MRI与RAPNO', reportedOn: '2026-11-18', sourceState: '原件已登记', keyFinding: '病灶 255 mm²（缩小 58.9%，RAPNO PR），右眼 LogMAR 0.18，OCT RNFL 82μm。' }
      ],
      docs: [
        { name: '2026-03-14_BRAF_V600E分子病理原件.pdf', docType: '神经病理与分子分型', docDate: '2026-03-14', state: '已核对' },
        { name: '2026-11-18_双靶向8月MRI与眼科OCT.pdf', docType: '影像与视力随访', docDate: '2026-11-18', state: '已登记' }
      ],
      hospitals: [
        { name: '示例儿童脑肿瘤中心', dept: '神经肿瘤靶向门诊 / 神经眼科 / 儿童内分泌科', contact: '每 2–3 个月多学科联合复诊' }
      ],
      savedTrials: [
        { nctId: 'NCT02684058', recordId: 'CTGOV:NCT02684058', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）' },
        { nctId: 'NCT05566795', recordId: 'CTGOV:NCT05566795', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: 'RECRUITING（登记状态，未核实）' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
