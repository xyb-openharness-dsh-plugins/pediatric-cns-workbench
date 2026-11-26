/* 36 号 · 疾病概要（儿童中枢神经系统肿瘤 Pediatric CNS Cancers · 小童脑宝 PedCnsPal · NCCN #61）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '儿童中枢神经系统肿瘤（Pediatric Central Nervous System Cancers · ICD-10: C71 / C72）',
  brand: '小童脑宝 PedCnsPal',
  updated: '2026-11-26',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供患儿家长背景认知与多学科复诊沟通准备，不构成诊断、分子分型推算或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '儿童中枢神经系统（CNS）肿瘤是儿童最常见的实体肿瘤，好发于后颅窝（小脑/第四脑室）及鞍上中线结构。核心疾病谱包括髓母细胞瘤（WNT / SHH / Group 3 / Group 4）、儿童低级别胶质瘤（pLGG，如 KIAA1549-BRAF 融合与 BRAF V600E 突变）、儿童高级别胶质瘤（H3K27M 弥漫中线胶质瘤 DMG/DIPG、H3G34）、室管膜瘤（PFA / PFB / ZFTA / YAP1）、造釉细胞型颅咽管瘤及颅内生殖细胞肿瘤。',
      points: [
        'WHO CNS5（2021）儿童分子整合分型：现代儿童神经病理将镜下形态与分子标志物（CTNNB1、TP53、MYC、BRAF V600E、KIAA1549-BRAF、H3K27M、H3K27me3、CDKN2A/B、ZFTA/YAP1）整合记录；本工作台仅原话照录病理报告，绝不自动推算亚型或危险度。',
        '术后 24–72 小时增强 MRI 与 Chang M 分期：术后早早期 MRI 用于定量残余肿瘤面积（髓母标危要求 ≤1.5 cm² 即 150 mm²）；术后第 14 天后腰穿 CSF 细胞学与全脊髓增强 MRI 界定 Chang M0–M3 播散状态。',
        '发育期器官全周期护航：在控制肿瘤的同时，贯穿追踪脑室 Evans 指数、顺铂高频听力 SIOP 分级、视路 LogMAR 视力、垂体-甲状腺/皮质醇轴、身高 SDS / IGF-1 生长发育及后颅窝综合征（CMS）返校康复。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Pediatric Central Nervous System Cancers (NCCN #61)',
          version: '公开指南条目',
          original: false,
          secondaryUrl: 'https://www.nccn.org/guidelines/category_1',
          note: '官方目录入口（需注册访问原件）'
        },
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Childhood Brain and Spinal Cord Tumors Treatment Overview (PDQ)',
          version: '2025–2026',
          original: false,
          secondaryUrl: 'https://www.cancer.gov/types/brain/patient/child-brain-treatment-pdq',
          note: 'NCI 儿童中枢神经系统肿瘤权威患者科普入口'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有影像、分子病理解读与治疗决策均归儿童神经外科/儿童肿瘤科/放疗科/内分泌科 MDT 主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCCN', 'Pediatric Central Nervous System Cancers Guidelines (#61)', '公开条目', { url: 'https://www.nccn.org/guidelines/category_1', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 临床版需在官网注册登录后阅读，本台未随包分发原件' }, '对齐髓母细胞瘤、pLGG/pHGG、室管膜瘤分子分型、质子 CSI 与靶向路径'],
          ['RAPNO 工作组', 'Response Assessment in Pediatric Neuro-Oncology 共识', '2020–2025 国际共识', { nolink: true, text: '公开文献口径已核', note: '对齐儿童髓母细胞瘤、pLGG、DIPG/DMG 与室管膜瘤二维乘积面积与视力/临床评估口径' }, '明确 9 大随访指标分组与 MRI/CSF 记录字段，仅照录医生原话'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '骨髓抑制（ANC/PLT/Hb）、顺铂耳毒性（联合 SIOP 分级）、甲状腺与肾上腺不良反应对照'],
          ['ClinicalTrials.gov', '儿童 CNS 临床试验离线快照（6 项代表性研究）', '2026-11-26', { url: 'https://clinicaltrials.gov/search?cond=Pediatric+Brain+Tumor', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Pediatric Central Nervous System Cancers Guidelines (#61)',
          version: '官方入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/category_1',
          note: 'NCCN 官网目录入口（需注册）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.cancer.gov/types/brain/patient/child-brain-treatment-pdq',
        rationale: '严格按照 NCCN #61 与 NCI 儿童 PDQ 公开分类，依次呈现显微手术切除、质子/光子 CSI 放疗、顺铂基础维持化疗、BRAF/MEK 精准靶向及长期内分泌/听力/康复护航，不作个体排序推荐。'
      },
      intro: '儿童中枢神经系统肿瘤高度依赖多学科（MDT）个体化管理：依据年龄（<3 岁婴幼儿尽量免除 CSI 放疗）、解剖位置、手术切除程度与 WHO CNS5 分子分型制定精准路径。',
      points: [
        '最大安全范围切除与下丘脑保护：后颅窝髓母细胞瘤与室管膜瘤力争 GTR（残余 ≤1.5 cm²）；鞍上/下丘脑视路胶质瘤与颅咽管瘤强调下丘脑与视交叉功能保护。',
        '质子笔形束 CSI 与顺铂护耳化疗：≥3 岁标危髓母常用质子 CSI 23.4 Gy + 瘤床 54.0 Gy（降低耳蜗与垂体散射剂量）接序顺铂/长春新碱/环磷酰胺维持化疗；每周期顺铂前必查高频纯音测听（SIOP 分级）。',
        'pLGG 精准双靶向与前沿方案：BRAF V600E 突变不可全切 pLGG 一线可评估达拉非尼 + 曲美替尼双靶向口服以推迟或免除放疗并改善视力；H3K27M 弥漫中线胶质瘤关注局部放疗 54 Gy 及 ONC201 / GD2 CAR-T 等临床研究。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体方案、激素替代与化疗调量需要问你的医生。'
      ],
      sources: [
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Childhood Brain and Spinal Cord Tumors Treatment (PDQ)',
          version: '2025–2026',
          original: false,
          url: 'https://www.cancer.gov/types/brain/patient/child-brain-treatment-pdq',
          secondaryUrl: 'https://www.cancer.gov/types/brain/patient/child-brain-treatment-pdq',
          note: '儿童脑肿瘤手术、质子放疗、化疗与靶向治疗循证科普'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与长期随访照护',
      intro: '国际儿童肿瘤协作组（COG / SIOP / PNOC）正推进 WNT 型髓母降阶梯 CSI、泛 RAF 抑制剂（Tovorafenib）一线治疗 pLGG、ONC201 与抗 GD2 CAR-T 治疗 H3K27M DMG 等前沿研究，同时高度重视长期生存质量。',
      points: [
        '垂体-甲状腺与皮质醇铁律：CSI 或鞍区术后每 3–6 个月查 TSH、FT4 与晨起 8:00 皮质醇；启动左甲状腺素钠（优甲乐）或生长激素前必须先确认皮质醇储备正常，防止诱发肾上腺危象。',
        '身高 SDS 与 IGF-1 追踪：每 3 个月固定晨间测量立高与坐高，在肿瘤稳定满 1–2 年后由儿童内分泌科与肿瘤科联合评估生长激素干预时机。',
        '返校课堂适应（IEP）与私密隔离：后颅窝综合征经规范言语与平衡康复多可改善，返校可沟通前排座位与考试延时；家长与患儿的情绪随记默认开启三出口私密隔离。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Pediatric Brain Tumor Clinical Trials Registry',
          version: '2026-11-26 快照',
          original: false,
          url: 'https://clinicaltrials.gov/search?cond=Pediatric+Brain+Tumor',
          secondaryUrl: 'https://clinicaltrials.gov/search?cond=Pediatric+Brain+Tumor',
          note: '登记状态一律未核实，请以官方登记页与主诊医生核实为准'
        }
      ]
    }
  ]
}
