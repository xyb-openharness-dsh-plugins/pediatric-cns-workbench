/* 儿童中枢神经系统肿瘤（Pediatric CNS Cancers · 小童脑宝 PedCnsPal · NCCN #61）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患儿家长/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 儿童 CNS 肿瘤数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分期推算类、危险度推算类或入选资格类列名；
 *   B. WHO CNS5 儿童分子整合分型（WNT/SHH/Group3/4、BRAF V600E/KIAA1549-BRAF、H3K27M、ZFTA/PFA）与 RAPNO 影像结论仅原话照录，工作台绝不推算；
 *   C. 9 大分组核心指标（含 CSF_CYTO_STAGE / SIOP_OTOTOX_GRADE / CMS_SPEECH_GRADE 离散散点）仅存客观测量值与自带参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 WNT 髓母细胞瘤 M0 标危 · 质子 CSI+维持化疗 / 视路 BRAF V600E pLGG · 双靶向随访）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 手术切除或放化疗/靶向启治锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「后颅窝全切术与质子 CSI 随访起点」「下丘脑保护性手术与双靶向起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE/SIOP 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 术前诊断 / 术后48h基线 / 质子CSI放疗 / 维持化疗 / 双靶向治疗 / 长期随访
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 3.0T增强MRI-RAPNO / 纯音测听SIOP / LogMAR视力表 / 电化学发光 / ddPCR / 血细胞分析仪
  org           TEXT,            -- 检验/影像机构或「家长自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、儿童 CNS 肿瘤专属临床实体（7） ---------- */

/* 1. 儿童神经病理、WHO CNS5 分子整合分型与切除程度原话照录 */
CREATE TABLE IF NOT EXISTS pedcns_pathology (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date             TEXT,            -- 手术病理/分子检测报告日期
  tumor_location            TEXT NOT NULL,   -- 如 第四脑室/后颅窝 / 鞍上-视交叉-下丘脑
  histology_text            TEXT NOT NULL,   -- 神经病理组织学描述原话
  who_integrated_text       TEXT,            -- WHO CNS5 整合分型病历原话（工作台绝不推算）
  molecular_subtype_text    TEXT,            -- 分子亚型原话（如 WNT 激活型 CTNNB1 / BRAF V600E / H3K27M / PFA / ZFTA）
  chang_m_stage_text        TEXT,            -- Chang M 分期及全脊髓 MRI / CSF 细胞学原话（如 M0 标危）
  resection_extent_text     TEXT,            -- 术后 24-72h 增强 MRI 切除程度原话（GTR / NTR / STR）
  molecular_panel_text      TEXT,            -- 完整基因检测面板原话（CTNNB1 / TP53 / MYC / BRAF / CDKN2A/B / H3K27me3）
  pathology_org             TEXT,
  report_ref                TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. 脑部与全脊髓增强 MRI（RAPNO 口径）、Evans 指数与 CSF 评估记录 */
CREATE TABLE IF NOT EXISTS mri_rapno_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  timepoint_label       TEXT NOT NULL,   -- preop / postop_48h / post_csi / maint_c3 / maint_c6 / target_2m / target_6m / target_8m
  rapno_area_mm2        REAL,            -- RAPNO 靶病灶双径乘积面积（mm²）
  rapno_max_diam_mm     REAL,            -- 靶病灶最大径（mm）
  tumor_enh_vol_cm3     REAL,            -- 三维对比增强体积（cm³）
  evans_index           REAL,            -- 脑室 Evans 指数
  csf_cyto_stage        INTEGER,         -- 脑脊液细胞学与播散分级（0=M0, 1=M1, 2=M2, 3=M3）
  rapno_note_verbatim   TEXT,            -- 神经影像/儿童神经肿瘤科 RAPNO 病历原话照录
  scan_org              TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. 手术、质子/光子 CSI 放疗、顺铂维持化疗、BRAF/MEK 双靶向与婴幼儿化疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- surgery_resection / proton_photon_csi / chemo_cisplatin_vcr_cyclo / targeted_braf_mek / onc201_dmg_protocol / infant_chemo_hd_mtx / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 完整方案原话
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  session_count    INTEGER,           -- 放疗总分次数
  cycle_count      INTEGER,           -- 化疗或靶向周期/月数
  cumulative_note  TEXT,              -- 累积剂量或器官保护参数（如 耳蜗平均剂量 18.5Gy、顺铂累计 300mg/m²）
  status_text      TEXT,              -- 已完成 / 进行中 / 计划中 / 维持随访中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 垂体-甲状腺-肾上腺内分泌轴与生长发育随访日志 */
CREATE TABLE IF NOT EXISTS endocrine_growth_logs (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on             TEXT NOT NULL,
  tsh_val               REAL,            -- 促甲状腺激素（mIU/L）
  ft4_val               REAL,            -- 游离甲状腺素（pmol/L）
  am_cortisol_val       REAL,            -- 晨起 8:00 血清皮质醇（nmol/L）
  height_cm             REAL,            -- 实测身高（cm）
  height_sds            REAL,            -- 身高年龄标准差积分（SD）
  igf1_val              REAL,            -- 血清 IGF-1（ng/mL）
  cortisol_checked_flag INTEGER DEFAULT 1, -- 补优甲乐/rhGH 前是否已核对晨皮质醇（0 否 / 1 是）
  hormone_replace_note  TEXT,            -- 优甲乐/氢化可的松/弥凝/生长激素替代医嘱原话
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 5. 顺铂高频听力（SIOP 分级）与视路视觉功能（LogMAR/视野/OCT）随访日志 */
CREATE TABLE IF NOT EXISTS ototox_vision_logs (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on             TEXT NOT NULL,
  siop_grade            INTEGER,         -- SIOP Boston 耳毒性分级（0–4 离散节点）
  audiometry_note       TEXT,            -- 高频纯音测听/耳声发射结果原话（如 6000-8000Hz 25dB）
  visual_logmar         REAL,            -- 最佳矫正视力 LogMAR
  visual_field_note     TEXT,            -- 视野象限与黑板读写自评备注
  oct_rnfl_um           REAL,            -- OCT 视网膜神经纤维层厚度（μm）
  cisplatin_adjust_note TEXT,            -- 顺铂减量/换卡铂或硫代硫酸钠护耳医嘱原话
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 6. 放化疗与双靶向骨髓耐受及非感染性发热安全日志 */
CREATE TABLE IF NOT EXISTS chemo_safety_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on          TEXT NOT NULL,
  regimen_drug_text    TEXT,            -- 质子CSI / 顺铂+长春新碱+环磷酰胺 / 达拉非尼+曲美替尼
  anc_val              REAL,            -- 中性粒细胞 ANC（×10⁹/L）
  plt_val              REAL,            -- 血小板 PLT（×10⁹/L）
  hb_val               REAL,            -- 血红蛋白 Hb（g/L）
  fever_infection_flag INTEGER DEFAULT 0, -- 是否出现 ≥38.0℃ 发热、粒缺感染或靶向发热综合征（0 否 / 1 是）
  dose_hold_note       TEXT,            -- 医生关于 G-CSF 支持、暂停达拉非尼或推迟周期的原话
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 7. Lansky/KPS 体能、PedsQL、后颅窝综合征（CMS）与返校支持日志 */
CREATE TABLE IF NOT EXISTS neuro_rehab_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  lansky_kps_val       INTEGER,         -- Lansky (<16岁) / KPS (≥16岁) 评分（0–100）
  pedsql_val           INTEGER,         -- PedsQL 4.0 核心总分（0–100）
  cms_speech_grade     INTEGER,         -- 后颅窝综合征/言语共济失调分级（0–3 离散节点）
  rehab_balance_note   TEXT,            -- 步态平衡、言语吞咽康复训练进展
  school_iep_note      TEXT,            -- 返校课堂适应支持（前排座位/免剧烈对抗/延长考试时间）
  caregiver_note       TEXT,            -- 家长居家照护与心理陪伴要点
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / scan_anxiety / school_stress / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 复查 MRI 前焦虑 / 担心听力与身高 / 返校适应与同学沟通 / 家长照护压力
  body          TEXT NOT NULL,
  author        TEXT,            -- 家长 / 患儿自述
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 顺铂高频听力 SIOP 1 级 / 中枢性甲减 FT4 / 身高 SDS 随访）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 神经病理与WHO分子分型 / 头颅全脊髓MRI与RAPNO / 听力与内分泌随访 / 放化疗小结
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_pedcns_pathology_profile ON pedcns_pathology(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_mri_rapno_profile ON mri_rapno_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_endocrine_growth_profile ON endocrine_growth_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_ototox_vision_profile ON ototox_vision_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_chemo_safety_profile ON chemo_safety_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_neuro_rehab_profile ON neuro_rehab_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
