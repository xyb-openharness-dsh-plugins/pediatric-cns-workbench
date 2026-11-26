# 小童脑宝 PedCnsPal · 儿童中枢神经系统肿瘤专业医学架构简报（PEDCNS-DOMAIN-SPEC）

> **工作台定位**：NCCN #61 儿童中枢神经系统肿瘤（Pediatric Central Nervous System Cancers，`pediatric-cns-workbench`，**小童脑宝 PedCnsPal**）
> **诚实声明**：**0 患儿/家长访谈 · 0 临床审核**。本工作台所含 WHO CNS5 分子整合分型、RAPNO 影像口径、质子/光子 CSI 放化疗随访指标、内分泌/听力/视力远期毒性追踪及临床试验快照仅用于患儿家庭复诊资料整理与医患沟通准备；**所有临床试验登记状态均标注「未核实」，不代表入组资格或疗效预测，请以官方登记页及主诊神经肿瘤专科医生评估为准**。

---

## 1. 硬性工程与命名空间契约（供 `@pedcns-builder` 与 `@pedcns-auditor` 对齐）

- `API_PREFIX = 'pediatric-cns'`
- `PLUGIN_ID = 'pediatric-cns-main'`
- `DB_FILE = 'pediatric_cns_workbench.sqlite'`
- 前端全局命名空间：`window.PEDCNS_APP`
- 临床试验粗筛全局导出：`globalThis.TRIAL_MATCH`（同时兼容 `TRIAL_MATCH.score(facts, prefs)` 与 `TRIAL_MATCH.score(TRIAL_MATCH.items(facts, prefs))`）
- 路由入口：`dsh/index.js` 注册 `'/pediatric-cns'`，`src/client.js` 中 `UI_ENTRY = '/pediatric-cns/'`
- 门禁首两项：`package.json` 的 `check` 首两项必为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`

---

## 2. 儿童中枢神经系统肿瘤核心疾病谱（WHO CNS5 2021 + NCCN Pediatric CNS）

儿童中枢神经系统肿瘤是儿童最常见的实体肿瘤，其解剖分布（后颅窝/幕下及中线鞍区占比高）、驱动基因谱（WNT/SHH/MYC、H3K27M/H3G34、BRAF V600E/KIAA1549-BRAF、ZFTA/YAP1、PFA/PFB）及发育期器官远期毒性（全脑全脊髓放疗 CSI 所致生长激素缺乏、甲状腺功能减退、顺铂高频感音神经性耳聋、后颅窝综合征/小脑性缄默症 CMS、神经认知发育迟缓）与成人胶质瘤截然不同。

### 2.1 髓母细胞瘤（Medulloblastoma, WHO 4 级）

| 分子分型（WHO CNS5） | 核心分子标志物 | 临床流行病学与播散特征 | 危险度分层（Chang M0–M3 + 残余灶） | 代表性治疗策略与 5 年生存预后 |
|---|---|---|---|---|
| **WNT 激活型**（WNT-activated） | `CTNNB1` 外显子 3 突变、6 号染色体单体（Monosomy 6）、核 β-catenin 弥漫阳性 | 好发于 6–16 岁儿童，起源于脑干背侧/第四脑室底，极少发生初诊软脑膜播散（M0 为主） | ≤16 岁、M0、术后残余 ≤1.5 cm² 且无大细胞/间变组织学归为**低危/标危（LR/SR）** | 手术全切/近全切 + 质子/光子 CSI 23.4 Gy（临床试验探索降阶梯至 15–18 Gy）+ 瘤床推量至 54.0 Gy + 减量顺铂/长春新碱/环磷酰胺维持化疗；5 年 OS **>95%** |
| **SHH 激活型，TP53 野生型**（SHH-activated, *TP53*-wildtype） | `PTCH1`、`SUFU`（婴幼儿常见胚系突变，需排查 Gorlin 综合征）、`SMO` 突变；*TP53* 野生型 | 双峰分布（<3 岁婴幼儿与青少年），常位于小脑半球（促纤维增生/结节型 DNMB 或广泛结节型 MBEN） | <3 岁免放疗组；≥3 岁 M0 且残余 ≤1.5 cm² 归为**标危（SR）** | **<3 岁婴幼儿**：避免 CSI 放疗，采用高强度化疗（含大剂量甲氨蝶呤 HD-MTX 或自体造血干细胞移植支持下大剂量化疗）；**≥3 岁**：CSI 23.4 Gy + 瘤床 54 Gy + 联合化疗；5 年 OS 约 **75%–85%** |
| **SHH 激活型，TP53 突变型**（SHH-activated, *TP53*-mutant） | `TP53` 体细胞或胚系突变（必须遗传咨询排查 Li-Fraumeni 综合征）、常伴 `MYCN`/`GLI2` 扩增及大细胞/间变型（LCA） | 好发于 5–17 岁儿童，侵袭性强，易早期复发与转移 | 一律归为**高危/极高危（HR/VHR）** | 高危 CSI 36.0 Gy + 瘤床推量至 54.0–55.8 Gy + 强化周期化疗（排查胚系 *TP53* 后需严控二次肿瘤风险）；5 年 OS 约 **40%–50%** |
| **Non-WNT/Non-SHH · Group 3** | `MYC`（c-MYC）扩增、染色体 17q 等臂（i17q）、`GFI1/GFI1B` 激活；甲基化谱归属 Group 3 | 好发于婴幼儿与低龄男童，中线第四脑室占位，**初诊软脑膜播散（Chang M1–M3）率高达 40%–45%** | 伴 `MYC` 扩增、M1–M3 播散、术后残余 >1.5 cm² 或 LCA 组织学一律归为**高危（HR）** | 高危 CSI 36.0 Gy（对脊髓/颅内播散灶局部推量）+ 瘤床 54.0–55.8 Gy + 顺铂/长春新碱/环磷酰胺/卡铂强化方案；5 年 OS 约 **45%–60%** |
| **Non-WNT/Non-SHH · Group 4** | 染色体 `i17q`（约 80%）、`PRDM6` 过表达、`KDM6A` 突变、`MYCN` 扩增（预后异质于 SHH 型） | 占髓母细胞瘤 **35%–40%（最常见亚型）**，好发于学龄期男童（男女比约 3:1） | M0 + 残余 ≤1.5 cm²（尤其伴 11 号染色体丢失/17 号获得）归**标危（SR）**；M1–M3 或残余 >1.5 cm² 归**高危（HR）** | 标危 CSI 23.4 Gy + 瘤床 54.0 Gy + 8 周期维持化疗（Packer / COG ACNS0331）；高危 CSI 36.0 Gy + 强化化疗；标危 5 年 OS **80%–90%** |

> **Chang 分期与术后评估硬性要求**：
> 1. **术后早早期增强 MRI**：必须在术后 **24–72 小时内**完成头颅增强 MRI，定量区分全切（GTR，无可见残余）、近全切（NTR，残余 ≤1.5 cm²）与次全切（STR，残余 >1.5 cm²）；
> 2. **全脊髓增强 MRI + 脑脊液细胞学**：全脊髓增强 MRI 最好在术前或术后 10–14 天进行；腰穿脑脊液（CSF）脱落细胞学检查在**术后第 14 天以后**进行（避免手术出血/机械脱落造成假阳性）：M0（无转移）、M1（仅 CSF 肿瘤细胞阳性）、M2（颅内蛛网膜下腔/脑室播散结节）、M3（脊髓蛛网膜下腔播散结节）、M4（中枢外转移）。

---

### 2.2 儿童高级别胶质瘤（Pediatric-type Diffuse High-Grade Gliomas, pHGG）

| 疾病亚型（WHO CNS5） | 核心分子特征 | 好发部位与临床特点 | 标准与前沿治疗路径 |
|---|---|---|---|
| **弥漫性中线胶质瘤，H3 K27 改变型**（Diffuse midline glioma, H3 K27-altered, WHO 4 级） | `H3F3A`（H3.3）或 `HIST1H3B/C`（H3.1）p.K28M（习惯称 **H3K27M**）突变，或 `EZHIP` 过表达、EGFR 突变，均伴细胞核 **H3K27me3 表达缺失**；常伴 `TP53`、`ACVR1`（H3.1 型常见）、`PDGFRA` 改变 | 脑桥（传统称 DIPG，表现为颅神经麻痹、长束征与共济失调三联征）、丘脑、脊髓等中线结构；脑桥典型病例有时无法全切，需立体定向活检确认分子分型 | 局部适形/质子放疗 **54.0 Gy / 30 次**为一线基石；放疗后或复发期重点关注 **ONC201（多拉韦林 Dordaviprone，ClpP 激动剂/DRD2 拮抗剂，ACTION III 期研究）**、抗 GD2 CAR-T 细胞脑室/静脉输注等临床试验 |
| **弥漫性半球胶质瘤，H3 G34 突变型**（Diffuse hemispheric glioma, H3 G34-mutant, WHO 4 级） | `H3F3A` p.G35R/V（习惯称 **H3G34R/V**）突变，OLIG2 免疫组化常阴性，高比例伴 `TP53` 与 `ATRX` 失活突变，且常伴 **MGMT 启动子甲基化** | 好发于大龄儿童与青少年（10–25 岁）大脑半球皮层-皮层下 | 最大安全范围手术切除 + 局部放疗（54–60 Gy）+ 同步及辅助替莫唑胺（TMZ，尤其 MGMT 甲基化阳性者）或洛莫司汀联合方案 |
| **儿童型弥漫性高级别胶质瘤，H3 野生型且 IDH 野生型**（pHGG, H3-wildtype and IDH-wildtype, WHO 4 级） | 甲基化分型分为 pHGG RTK1（常伴 `PDGFRA` 扩增，可见于放疗后继发或 CMMRD/Lynch 胚系错配修复缺陷）、pHGG RTK2（`EGFR` 扩增/`TERT` 突变）、pHGG MYCN（`MYCN`/`ID2` 扩增） | 大脑半球或幕下；若伴超高肿瘤突变负荷（TMB-H / CMMRD / Lynch），对常规烷化剂耐药 | 手术切除 + 局部放疗；若检出 **CMMRD / dMMR / TMB-H**，NCCN 推荐 PD-1 免疫检查点抑制剂（纳武利尤单抗/帕博利珠单抗） |
| **婴儿型半球胶质瘤**（Infant-type hemispheric glioma） | 受体酪氨酸激酶（RTK）融合驱动：**`NTRK1/2/3`、`ALK`、`ROS1`、`MET` 融合基因阳性** | 好发于 <1 岁婴儿大脑半球巨大肿块，虽组织学呈高级别表现，但携带靶向融合者预后显著优于大龄 pHGG | 手术减瘤 + 免放疗诱导化疗或高选择性 RTK 靶向药（**拉罗替尼 Larotrectinib / 恩曲替尼 Entrectinib 治 NTRK 融合；阿来替尼/洛拉替尼治 ALK/ROS1 融合**） |

---

### 2.3 儿童低级别胶质瘤（Pediatric-type Low-Grade Gliomas, pLGG, WHO 1–2 级）

儿童低级别胶质瘤占儿童脑肿瘤约 30%，绝大多数由 **MAPK/ERK 信号通路单一驱动改变**引起，慢性病程长，治疗核心是在控制肿瘤的同时**最大限度保护视力、内分泌、神经认知与生长发育，推迟或避免放疗**。

| 分子/组织学亚型 | 关键基因改变 | 好发部位与核心随访痛点 | 治疗范式（手术 vs 化疗 vs 靶向） |
|---|---|---|---|
| **KIAA1549-BRAF 融合型低级别胶质瘤**（典型代表：毛细胞星形细胞瘤 Pilocytic Astrocytoma, WHO 1 级） | `KIAA1549::BRAF` 串联重复融合（最常见：外显子 16-9、15-9、16-11），激活 MAPK 通路 | 小脑半球（囊性伴壁结节，全切可治愈）、视路/下丘脑（OPG）、脑干背侧外生型 | 小脑病灶首选**显微手术全切（GTR 后无需放化疗）**；不可全切的视路/下丘脑病灶若视力下降或影像进展，一线采用 **卡铂+长春新碱（CV 方案）**、或 **MEK 抑制剂（司美替尼 Selumetinib / 曲美替尼 Trametinib）** 或 **泛 RAF 抑制剂（Tovorafenib DAY101）**（严禁使用第一代仅针对单体的 BRAF 抑制剂如维莫非尼，以防反常激活） |
| **BRAF V600E 突变型低级别胶质瘤**（毛细胞星形细胞瘤、多形性黄色星形细胞瘤 PXA、神经节胶质瘤 Ganglioglioma） | `BRAF` c.1799T>A（p.V600E）点突变；**必须同步检测 `CDKN2A/B` 是否伴纯合缺失**（共缺失者生物学行为更具侵袭性，有向高级别转化风险） | 颞叶（常以难治性局灶性癫痫起病）、丘脑、下丘脑/视交叉、脑干 | 对传统卡铂+长春新碱化疗缓解率偏低；NCCN 推荐不可全切或需系统治疗的 BRAF V600E pLGG 首选 **达拉非尼（Dabrafenib）+ 曲美替尼（Trametinib）口服双靶向联合**（基于 CDRB436G2201 随机对照研究，ORR 47% vs 化疗 11%，中位 PFS 20.1 vs 7.4 个月） |
| **NF1 相关视路胶质瘤**（NF1-associated Optic Pathway Glioma） | `NF1` 胚系失活突变（1 型神经纤维瘤病），RAS/MAPK 负调控缺失 | 视神经、视交叉、视束及放射；许多病灶呈惰性甚至自发停滞 | **以视力/视野功能（LogMAR 视敏度、OCT 视网膜神经纤维层厚度 RNFL）为治疗启动金标准**，而非单纯 MRI 轻度变化；需治疗时优选卡铂+长春新碱或 **司美替尼（Selumetinib）**，严禁对 NF1 患儿轻易实施放疗（极高二次恶性肿瘤与烟雾病血管病变风险） |
| **其他弥漫性儿童低级别胶质瘤** | `FGFR1` 酪氨酸激酶结构域重复/突变、`MYB` 或 `MYBL1` 重排、血管中心性胶质瘤（`MYB::QKI` 融合） | 大脑半球皮层（常伴长期药物难治性癫痫） | 癫痫外科功能保护下全切可同时治愈肿瘤并停止发作；残留进展者根据靶点评估 FGFR 抑制剂或方案化疗 |

---

### 2.4 室管膜瘤（Ependymoma, WHO 2–3 级）

WHO CNS5 按**解剖部位 + 分子特征**重新定义了室管膜瘤，组织学 2 级与 3 级对预后的指导意义已让位于分子亚型与手术切除程度（GTR vs STR）：

1. **后颅窝 A 型室管膜瘤（Posterior Fossa Group A, PFA）**：
   - **分子标志**：免疫组化 **H3K27me3 细胞核表达缺失**，常伴 `EZHIP` 过表达或染色体 1q 获得（**1q gain 是独立不良预后因子**）。
   - **临床特征**：好发于婴幼儿与低龄儿童（中位年龄 ~3 岁），多长向第四脑室外侧孔（Luschka 孔）包绕后组颅神经与脑干血管，手术全切难度高，极易局部复发及脑脊液播散。
   - **治疗原则**：尽最大可能安全全切（必要时二次探查手术 Second-look surgery 争取 GTR）+ 术后局部质子/调强放疗 **54.0–59.4 Gy**（≥1 岁患儿即可实施精确局部放疗）+ 放疗后维持化疗（ACNS0831 方案）。
2. **后颅窝 B 型室管膜瘤（Posterior Fossa Group B, PFB）**：
   - **分子标志**：免疫组化 **H3K27me3 表达保留**，多表现为染色体多倍体不稳定性。
   - **临床特征**：好发于大龄儿童、青少年与青年，多位于第四脑室中线偏尾侧，手术全切率高，5 年 PFS/OS 显著优于 PFA。
3. **幕上室管膜瘤，ZFTA 融合阳性型（Supratentorial ependymoma, *ZFTA* fusion-positive）**：
   - **分子标志**：`ZFTA::RELA`（原 `C11orf95-RELA`）融合，激活 NF-κB 通路（L1CAM 与 p65 强阳性）；若伴 `CDKN2A/B` 纯合缺失则预后较差。
   - **治疗原则**：手术全切（GTR）+ 局部放疗 54.0–59.4 Gy。
4. **幕上室管膜瘤，YAP1 融合阳性型（Supratentorial ependymoma, *YAP1* fusion-positive）**：
   - **分子标志**：`YAP1::MAMLD1` 等融合，好发于婴幼儿及女童，预后显著好于 ZFTA 融合型，全切后部分婴幼儿可严密随访推迟放疗。

---

### 2.5 颅咽管瘤与颅内生殖细胞肿瘤（Craniopharyngioma & CNS Germ Cell Tumors）

1. **造釉细胞型颅咽管瘤（Adamantinomatous Craniopharyngioma, ACP, WHO 1 级）**：
   - **分子标志**：>90% 携带 `CTNNB1` 外显子 3 突变（核 β-catenin 簇状阳性），儿童鞍区/鞍上钙化囊实性病变（区别于成人乳头型颅咽管瘤 PCP 的 `BRAF V600E` 突变）。
   - **现代治疗理念转变（下丘脑保护优先）**：若肿瘤侵及下丘脑后部（Puget 2 级），强行全切会导致灾难性的**下丘脑综合征（重度下丘脑性肥胖、顽固性中枢性尿崩症、全垂体功能低下、体温失调与认知情绪障碍）**。现行国际共识推荐：**下丘脑保护性次全切除/囊液引流 + 局部质子/精确光子放疗（50.4–54.0 Gy）**，并终身管理皮质醇、甲状腺素、去氨加压素（弥凝）与重组人生长激素（rhGH）替代。
2. **颅内生殖细胞肿瘤（CNS Germ Cell Tumors, CNS GCTs）**：
   - **分型与标志物**：好发于松果体区、鞍上区（常以中枢性尿崩症+生长停滞+视力视野缺损起病）或基底节区；分为**纯生殖细胞瘤（Germinoma）**（血清及脑脊液 AFP 正常，β-hCG 正常或仅轻度升高 ≤50–100 IU/L）与**非生殖细胞瘤性生殖细胞肿瘤（NGGCT）**（卵黄囊瘤 AFP 显著升高、绒毛膜癌 β-hCG 显著升高、胚胎癌、未成熟畸胎瘤及混合型）。
   - **治疗策略**：
     - **纯生殖细胞瘤**：禁止激进手术全切（活检或典型双灶+标志物确诊即可）；采用 **2–4 周期卡铂/依托泊苷（±异环磷酰胺）新辅助化疗 + 全脑室放疗（WVI 18–24 Gy）+ 瘤床推量至 30–36 Gy**，5 年生存率 **>90%**。
     - **NGGCT**：6 周期铂类基础联合化疗（卡铂/顺铂+依托泊苷+异环磷酰胺）+ 评估残留病灶二次手术（警惕生长性畸胎瘤综合征 GTS）+ 放疗（CSI 或全脑室+局部推量 50.4–54 Gy）。

---

## 3. 九大随访指标分组架构（含 5 点趋势示例数据与离散散点示例）

为全面覆盖儿童中枢神经系统肿瘤从术后放化疗到青春期生长发育的全周期随访，本架构定义 **9 大医学随访指标分组（共 18 项明细指标）**。

> **工程映射说明（供 `@pedcns-builder` 实现 `METRIC_GROUPS` 与 `METRIC_DEFS`）**：
> - Builder 可在 `prototypes/v0.1/demo-data.js`、`public/app.js` 与 `lib/db.mjs` 中直接采用下方 **9 大分组（或将其核心代表项聚合展示于看板 3D 翻转卡与 5 点一图秀）**。
> - 为保证一图秀右侧末端标签零重叠并覆盖连续曲线（`chartMode: 'curve'`）与离散散点（`chartMode: 'dots'`），下方为每组的核心指标均提供了完整的 **5 点纵向趋势示例数据**，其中**分组 3（`CSF_CYTO_STAGE` 脑脊液细胞学与播散分级）**与**分组 8（`SIOP_OTOTOX_GRADE` 顺铂高频听力 SIOP 分级）**、**分组 9（`CMS_SPEECH_GRADE` 小脑性缄默与言语共济失调分级）**明确采用离散散点模式（`chartMode: 'dots'`，只画圆点不连折线）。

### 3.1 九大随访指标分组总览表

| 分组序号 | 分组 Key (`category`) | 分组中文名称 (`catTitle`) | 核心指标键 (`key`) | 指标中文名 (`title`) | 英文缩写 | 单位 | 参考范围 / 临床判读阈值 | 图表模式 (`chartMode`) |
|---:|---|---|---|---|---|---|---|---|
| **组 1** | `neuro_imaging` | 神经影像与肿瘤负荷（RAPNO） | `RAPNO_TUMOR_AREA`<br>`RAPNO_MAX_DIAM`<br>`TUMOR_ENH_VOL` | MRI 靶病灶双径乘积面积<br>MRI 靶病灶最大径（RAPNO）<br>三维对比增强肿瘤体积 | RAPNO Area<br>RAPNO Dmax<br>T1+C Vol | `mm²`<br>`mm`<br>`cm³` | 术后 GTR 目标 `0 mm²`；pLGG 靶向期较基线缩小 `≥50%` 为主要缓解（PR），增大 `≥25%` 需警惕进展 | `curve` |
| **组 2** | `hydrocephalus_icp` | 脑积水与脑室指数监测 | `EVANS_INDEX` | 脑室 Evans 指数（额角最大宽/颅内最大内径） | Evans Index | `比值` | 正常 `<0.25`；`0.25–0.29` 轻度脑室扩大；`≥0.30` 符合脑积水诊断标准（需结合头围/视乳头水肿与 ETV/VPS 分流评估） | `curve` |
| **组 3** | `leptomeningeal_csf` | 软脑膜播散与脑脊液细胞学 | `CSF_CYTO_STAGE` | 脑脊液细胞学与 Chang 播散分级 | CSF / Chang M | `级` (0–3) | `0` M0 阴性（CSF 无肿瘤细胞且脊髓 MRI 无结节）· `1` M1 仅 CSF 细胞学阳性 · `2` M2 颅内蛛网膜下腔播散 · `3` M3 脊髓蛛网膜下腔播散 | **`dots`（离散散点）** |
| **组 4** | `molecular_biomarker` | 分子病理与液体活检标志物 | `BRAF_V600E_VAF`<br>`H3K27M_CTDNA_VAF` | CSF/组织 BRAF V600E 变异等位基因频率<br>CSF ctDNA H3K27M 变异丰度（辅项：MGMT、KIAA1549-BRAF） | BRAF VAF<br>H3K27M VAF | `%`<br>`%` | 靶向治疗有效时 CSF ctDNA VAF 持续下降或转阴（`<0.1%`）；反弹升高常早于 MRI 进展 1–2 个月 | `curve` |
| **组 5** | `hematology_chemo` | 血液学与放化疗骨髓耐受 | `ANC`<br>`PLT`<br>`HB` | 中性粒细胞绝对值<br>血小板计数<br>血红蛋白浓度 | ANC<br>PLT<br>Hb | `×10⁹/L`<br>`×10⁹/L`<br>`g/L` | ANC 参考 `1.50–6.50 ×10⁹/L`（开启新化疗周期通常要求 `ANC ≥1.0`、`PLT ≥100 ×10⁹/L`、`Hb ≥80 g/L`；`ANC <0.5` 伴发热需急诊抗感染） | `curve` |
| **组 6** | `endocrine_thyroid_adrenal` | 垂体-甲状腺与肾上腺轴 | `TSH`<br>`FT4`<br>`AM_CORTISOL` | 促甲状腺激素<br>游离甲状腺素<br>晨起 8:00 血清皮质醇 | TSH<br>FT4<br>Cortisol | `mIU/L`<br>`pmol/L`<br>`nmol/L` | 儿童 TSH `0.70–4.50 mIU/L`（CSI 照射颈部导致原发性甲减时 TSH 升高，颅底/下丘脑照射导致中枢性甲减时 TSH 正常或偏低而 FT4 `<11.5 pmol/L`）；晨皮质醇 `140–550 nmol/L` | `curve` |
| **组 7** | `growth_axis` | 生长激素轴与体格生长 | `HEIGHT_SDS`<br>`IGF1_LEVEL` | 身高年龄标准差积分（Z 值）<br>胰岛素样生长因子-1 | Height SDS<br>IGF-1 | `SD`<br>`ng/mL` | 身高 SDS 正常 `-2.0 ~ +2.0 SD`；CSI 放疗后若年生长速率 `<4 cm/年` 或 `HEIGHT_SDS` 持续下滑跌破 `-1.5 SD` 且 IGF-1 `<100 ng/mL`，在肿瘤稳定满 1–2 年后由内分泌与肿瘤科会诊评估 rhGH | `curve` |
| **组 8** | `ototoxicity_vision` | 听力耳毒性与视路视觉功能 | `SIOP_OTOTOX_GRADE`<br>`VISUAL_LOGMAR` | 顺铂高频听力 SIOP Boston 耳毒性分级<br>最佳矫正视力 LogMAR 评分（辅项：视野缺损） | SIOP Grade<br>LogMAR VA | `级` (0–4)<br>`LogMAR` | **SIOP 耳毒性（离散）**：`0` 正常（≤20 dB）· `1` >4000Hz 高频 >20 dB · `2` ≥2000Hz >20 dB（需考虑顺铂减量或换卡铂）· `3` ≥1000Hz >40 dB（需助听器干预）· `4` <1000Hz >40 dB；**LogMAR**：`0.0` 为正常 1.0 视力，数值越小视力越好，升高 `≥0.2 LogMAR` 提示视力下降 | **`dots`（SIOP 离散散点）**<br>`curve`（LogMAR 连续） |
| **组 9** | `neuro_cognition_qol` | 神经认知与康复体能评分 | `LANSKY_KPS_SCORE`<br>`PEDSQL_CORE`<br>`CMS_SPEECH_GRADE` | Lansky 儿童游戏体能 / Karnofsky 评分<br>PedsQL 儿童生存质量核心量表总分<br>后颅窝综合征/言语共济失调分级 | Lansky/KPS<br>PedsQL<br>CMS Grade | `分` (0–100)<br>`分` (0–100)<br>`级` (0–3) | Lansky（<16 岁）/ KPS（≥16 岁）`80–100 分` 为可正常活动/上学；PedsQL `≥75 分` 为良好；CMS 言语共济失调 `0` 无障碍 · `1` 轻度吟诗样言语或步态不稳 · `2` 中度构音障碍需言语康复 · `3` 术后小脑性缄默 | `curve`（Lansky/PedsQL）<br>**`dots`（CMS 离散散点）** |

---

### 3.2 九大分组核心指标临床意义与 5 点纵向趋势 / 离散散点完整示例数据

以下提供每组代表性核心指标的医学释义与 **5 个标准随访时间点（`2026-03` 术后基线 → `2026-05` 放疗/诱导期 → `2026-07` 维持/靶向 3 月 → `2026-09` 维持/靶向 6 月 → `2026-11` 最新复查）** 的真实临床质感数据，供 Builder 直接写入 SQLite 种子与 `prototypes/v0.1/demo-data.js`。

#### 分组 1：神经影像与肿瘤负荷（`neuro_imaging`）
- **核心指标**：`RAPNO_TUMOR_AREA`（MRI 靶病灶最大垂直双径乘积面积，`mm²`，`chartMode: 'curve'`）与辅项 `RAPNO_MAX_DIAM`（最大径 `mm`）、`TUMOR_ENH_VOL`（三维增强体积 `cm³`）。
- **临床意义**：儿童神经肿瘤疗效评估工作组（RAPNO）针对髓母细胞瘤、pLGG、pHGG、DIPG 和室管膜瘤分别制定了标准序列规范（包含 T2/FLAIR、3D T1+C 及 DWI 弥散序列）。术后 24–72 小时内基线 MRI 用于界定残余面积是否 `≤1.5 cm²`（`150 mm²`）；靶向或放化疗随访期通过同机 3.0T MRI 纵向追踪双径乘积面积，避免把术后渗出或假性进展误判为复发。
- **5 点趋势示例数据**：
  - **档案 A（林小宇 · 7 岁 · WNT 髓母细胞瘤 M0 标危）**：
    - `2026-03-15`（术前诊断 MRI）：`840 mm²`（第四脑室实性占位约 30×28 mm，增强体积 `12.6 cm³`）
    - `2026-03-18`（术后 48h 基线 MRI）：`0 mm²`（显微镜下全切 GTR，无残余强化灶，面积 `<150 mm²` 达标危要求）
    - `2026-05-20`（质子 CSI 放疗结束评估）：`0 mm²`（术腔边缘光滑，DWI 无弥散受限）
    - `2026-08-18`（维持化疗第 3 周期后）：`0 mm²`（持续完全缓解 CR）
    - `2026-11-16`（维持化疗第 6 周期后）：`0 mm²`（RAPNO 评估持续 CR，无局部复发或脑膜强化）
  - **档案 B（陈诺 · 9 岁 · 视路-下丘脑毛细胞星形细胞瘤 BRAF V600E 突变型）**：
    - `2026-03-10`（下丘脑保护性部分切除术后基线）：`620 mm²`（鞍上-视交叉残余病灶 31×20 mm，增强体积 `6.8 cm³`）
    - `2026-05-12`（达拉非尼+曲美替尼双靶向 2 个月）：`450 mm²`（缩小至 25×18 mm，囊壁强化减弱）
    - `2026-07-15`（双靶向 4 个月）：`340 mm²`（缩小至 20×17 mm，较基线缩小 45%）
    - `2026-09-18`（双靶向 6 个月）：`280 mm²`（缩小至 20×14 mm，较基线缩小 54.8%，达 RAPNO 部分缓解 PR）
    - `2026-11-18`（双靶向 8 个月）：`255 mm²`（缩小至 18.2×14 mm，视交叉压迫明显解除）

#### 分组 2：脑积水与脑室指数监测（`hydrocephalus_icp`）
- **核心指标**：`EVANS_INDEX`（脑室 Evans 指数，`比值`，保留 2 位小数，`chartMode: 'curve'`）。
- **临床意义**：儿童后颅窝肿瘤（髓母细胞瘤、PFA 室管膜瘤、小脑毛细胞星形细胞瘤）及鞍上/松果体肿瘤常阻塞第四脑室出口或中脑导水管导致梗阻性脑积水。Evans 指数（双侧侧脑室额角最大宽度 ÷ 同一层面颅骨最大内径）`≥0.30` 提示脑积水；肿瘤切除或第三脑室底造瘘术（ETV）/ 脑室腹腔分流术（VPS）后需纵向追踪 Evans 指数回落，警惕术后迟发性脑积水或分流管梗阻。
- **5 点趋势示例数据**：
  - **档案 A（林小宇 · 后颅窝肿瘤合并术前梗阻性脑积水）**：
    - `2026-03-15`（术前伴晨起喷射性呕吐）：`0.35`（中度梗阻性脑积水，伴脑室旁间质水肿）
    - `2026-03-18`（后颅窝肿瘤全切+导水管打通术后 48h）：`0.29`（脑室张力明显下降，免除永久性 VPS 分流）
    - `2026-05-20`（质子放疗结束）：`0.26`（侧脑室形态回缩，无间质水肿）
    - `2026-08-18`（维持化疗中期）：`0.25`（稳定于正常上限内）
    - `2026-11-16`（维持化疗第 6 周期）：`0.24`（脑室系统通畅，无头痛呕吐或视乳头水肿）
  - **档案 B（陈诺 · 鞍上视路胶质瘤侵犯第三脑室前部）**：
    - `2026-03-10`（术后基线）：`0.28`（轻度脑室扩大，室间孔通畅）
    - `2026-05-12`（双靶向 2 个月）：`0.27`
    - `2026-07-15`（双靶向 4 个月）：`0.26`
    - `2026-09-18`（双靶向 6 个月）：`0.25`
    - `2026-11-18`（双靶向 8 个月）：`0.25`（全病程无梗阻性脑积水）

#### 分组 3：软脑膜播散与脑脊液细胞学（`leptomeningeal_csf`）—— **离散散点 `chartMode: 'dots'`**
- **核心指标**：`CSF_CYTO_STAGE`（脑脊液细胞学与软脑膜播散 Chang 分级，`级`，0–3 级，**`chartMode: 'dots'`** 仅绘离散节点不连线）。
- **临床意义**：髓母细胞瘤、室管膜瘤、生殖细胞肿瘤及部分 pHGG 具有沿脑脊液循环发生软脑膜播散（Leptomeningeal Dissemination, LMD）的高风险。术后第 14–21 天腰穿 CSF 细胞学与全脊髓增强 MRI 是决定 CSI 放疗剂量（23.4 Gy 标危 vs 36.0 Gy 高危）的法定依据；由于分期属于有序分类等级（0=M0 阴性，1=M1 细胞学阳性，2=M2 颅内播散，3=M3 脊髓播散），在一图秀与趋势图中**必须以离散散点（`chartMode: 'dots'`）渲染**。
- **5 点离散散点示例数据**：
  - **档案 A（林小宇 · WNT 髓母细胞瘤 M0 标危）**：
    - `2026-03-30`（术后第 14 天分期腰穿 + 全脊髓 MRI）：`0 级`（M0：CSF 离心涂片未见肿瘤细胞，全脊髓 MRI 无结节）
    - `2026-05-20`（质子 CSI 结束评估）：`0 级`（M0 持续阴性）
    - `2026-07-10`（维持化疗第 2 周期复查）：`0 级`（M0 持续阴性）
    - `2026-09-15`（维持化疗第 4 周期脊髓 MRI）：`0 级`（M0 持续阴性）
    - `2026-11-16`（维持化疗第 6 周期评估）：`0 级`（M0 持续阴性）
  - **档案 B（陈诺 · 视路低级别胶质瘤 BRAF V600E）**：
    - `2026-03-10`、`2026-05-12`、`2026-07-15`、`2026-09-18`、`2026-11-18`：5 个时间点均为 `0 级`（无软脑膜播散征象）

#### 分组 4：分子病理与基因标志物（`molecular_biomarker`）
- **核心指标**：`BRAF_V600E_VAF`（CSF / 血浆 ctDNA 或组织 `BRAF V600E` 变异等位基因频率，`%`，`chartMode: 'curve'`），并在分子病理专表中完整结构化存储 **H3K27M（`H3F3A`/`HIST1H3B`）、MGMT 启动子甲基化、KIAA1549-BRAF 融合、WNT/SHH/Group3/Group4 甲基化分型、CDKN2A/B 纯合缺失、H3K27me3 免疫组化与 TP53 胚系状态**。
- **临床意义**：WHO CNS5 已将分子标志物作为儿童脑肿瘤分型与靶向治疗的决定性支柱。在靶向治疗（如达拉非尼+曲美替尼治疗 BRAF V600E，或 ONC201 治疗 H3K27M DMG）随访中，脑脊液循环肿瘤 DNA（CSF ctDNA ddPCR/NGS）的变异等位基因频率（VAF %）可作为高灵敏度的分子微小残留病（MRD）动力学指标。
- **5 点趋势示例数据**：
  - **档案 A（林小宇 · WNT 髓母细胞瘤，`CTNNB1` p.S33C 突变 VAF 38.2%，`BRAF V600E` 野生型 0%）**：
    - `2026-03-30`、`2026-05-20`、`2026-07-10`、`2026-09-15`、`2026-11-16`：`BRAF_V600E_VAF` 均为 `0.0 %`（病理专表记录 `CTNNB1` 外显子 3 突变阳性、6 号染色体单体、TP53 野生型、MYC 无扩增）
  - **档案 B（陈诺 · BRAF V600E 视路-下丘脑低级别胶质瘤，组织 NGS VAF 28.4%，CSF ctDNA ddPCR 动态监测）**：
    - `2026-03-10`（术后靶向启动前 CSF ctDNA 基线）：`4.80 %`
    - `2026-05-12`（达拉非尼+曲美替尼 2 个月）：`1.95 %`
    - `2026-07-15`（双靶向 4 个月）：`0.62 %`
    - `2026-09-18`（双靶向 6 个月）：`0.18 %`
    - `2026-11-18`（双靶向 8 个月）：`0.05 %`（分子负荷接近检测下限，与 MRI 肿瘤缩小同步印证）

#### 分组 5：血液学与化疗骨髓耐受（`hematology_chemo`）
- **核心指标**：`ANC`（中性粒细胞绝对值，`×10⁹/L`，`chartMode: 'curve'`）、`PLT`（血小板计数，`×10⁹/L`，`chartMode: 'curve'`）、`HB`（血红蛋白，`g/L`，`chartMode: 'curve'`）。
- **临床意义**：全脑全脊髓放疗（CSI）照射了大量椎骨骨髓造血红髓，叠加顺铂+环磷酰胺/洛莫司汀+长春新碱维持化疗，极易出现 III–IV 度骨髓抑制；达拉非尼+曲美替尼双靶向治疗期间亦常见轻度中性粒细胞减少与非感染性发热。每个周期给药前及化疗后第 10–14 天低谷期必须严密核对 ANC（`<0.5 ×10⁹/L` 伴 `≥38.0℃` 为粒缺伴发热急症）与 PLT（`<50 ×10⁹/L` 出血风险升高，`<20–30 ×10⁹/L` 需输注血小板）。
- **5 点趋势示例数据**：
  - **档案 A（林小宇 · 质子 CSI + 顺铂/长春新碱/环磷酰胺维持化疗）**：
    - `2026-03-25`（放疗前基线）：`ANC 3.85 ×10⁹/L` · `PLT 265 ×10⁹/L` · `HB 126 g/L`
    - `2026-05-15`（质子 CSI 第 6 周末）：`ANC 1.92 ×10⁹/L` · `PLT 148 ×10⁹/L` · `HB 115 g/L`（质子治疗具有优异的椎体前方骨髓保护效应，未中断放疗）
    - `2026-07-22`（维持化疗第 2 周期第 12 天骨髓低谷）：`ANC 0.85 ×10⁹/L` · `PLT 78 ×10⁹/L` · `HB 102 g/L`（予 G-CSF 短程支持，推迟第 3 周期 5 天）
    - `2026-09-20`（维持化疗第 4 周期前复查）：`ANC 2.15 ×10⁹/L` · `PLT 162 ×10⁹/L` · `HB 112 g/L`
    - `2026-11-16`（维持化疗第 6 周期前复查）：`ANC 2.40 ×10⁹/L` · `PLT 175 ×10⁹/L` · `HB 118 g/L`
  - **档案 B（陈诺 · 达拉非尼+曲美替尼口服双靶向）**：
    - `2026-03-10`（靶向前基线）：`ANC 3.40 ×10⁹/L` · `PLT 240 ×10⁹/L` · `HB 124 g/L`
    - `2026-05-12`（双靶向 2 个月）：`ANC 2.10 ×10⁹/L` · `PLT 215 ×10⁹/L` · `HB 120 g/L`
    - `2026-07-15`（双靶向 4 个月）：`ANC 1.68 ×10⁹/L` · `PLT 208 ×10⁹/L` · `HB 119 g/L`
    - `2026-09-18`（双靶向 6 个月）：`ANC 2.25 ×10⁹/L` · `PLT 222 ×10⁹/L` · `HB 122 g/L`
    - `2026-11-18`（双靶向 8 个月）：`ANC 2.52 ×10⁹/L` · `PLT 230 ×10⁹/L` · `HB 125 g/L`

#### 分组 6：垂体-甲状腺与肾上腺内分泌轴（`endocrine_thyroid_adrenal`）
- **核心指标**：`TSH`（促甲状腺激素，`mIU/L`，`chartMode: 'curve'`）、`FT4`（游离甲状腺素，`pmol/L`，`chartMode: 'curve'`）、`AM_CORTISOL`（晨起 8:00 血清皮质醇，`nmol/L`，`chartMode: 'curve'`）。
- **临床意义**：
  1. **CSI 放疗后甲状腺损伤**：全脑全脊髓放疗（CSI）照射野同时涵盖下丘脑-垂体与颈部甲状腺（质子放疗可大幅降低甲状腺散射剂量，但仍需每 3–6 个月监测）。若 `TSH >4.5 mIU/L` 且 `FT4` 正常或降低为原发性/亚临床甲减；若下丘脑-鞍区肿瘤（如视路胶质瘤、颅咽管瘤、生殖细胞瘤）术后出现 `FT4 <11.5 pmol/L` 而 `TSH` 正常或偏低，则为**中枢性甲减**（若仅查 TSH 极易漏诊！）。
  2. **中枢性肾上腺皮质功能减退**：鞍上手术或放疗后必须监测晨起 8:00 皮质醇（`AM_CORTISOL`）；**临床铁律：在启动左甲状腺素（优甲乐）或生长激素替代前，必须先确认皮质醇储备正常或已先行补充氢化可的松，否则会诱发致命性肾上腺危象！**
- **5 点趋势示例数据**：
  - **档案 A（林小宇 · 质子 CSI 23.4 Gy 随访）**：
    - `2026-03-25`（放疗前基线）：`TSH 2.10 mIU/L` · `FT4 16.2 pmol/L` · `AM_CORTISOL 310 nmol/L`
    - `2026-05-20`（质子 CSI 结束）：`TSH 2.45 mIU/L` · `FT4 15.8 pmol/L` · `AM_CORTISOL 295 nmol/L`
    - `2026-07-22`（放疗后 2 个月）：`TSH 3.20 mIU/L` · `FT4 14.9 pmol/L` · `AM_CORTISOL 280 nmol/L`
    - `2026-09-20`（放疗后 4 个月）：`TSH 4.85 mIU/L` · `FT4 13.5 pmol/L` · `AM_CORTISOL 290 nmol/L`（轻度亚临床 TSH 升高，内分泌科会诊嘱 8 周后复查）
    - `2026-11-16`（放疗后 6 个月）：`TSH 4.10 mIU/L` · `FT4 14.2 pmol/L` · `AM_CORTISOL 305 nmol/L`（回落至正常区间上限内，继续监测）
  - **档案 B（陈诺 · 视路-下丘脑低级别胶质瘤，伴术后轻度中枢性甲减与左甲状腺素替代）**：
    - `2026-03-10`（术后基线）：`TSH 1.45 mIU/L` · `FT4 10.2 pmol/L` · `AM_CORTISOL 265 nmol/L`（晨皮质醇正常，FT4 偏低提示中枢性甲减，内分泌科启动左甲状腺素钠 25 μg qd）
    - `2026-05-12`（优甲乐替代 2 个月）：`TSH 0.95 mIU/L` · `FT4 13.8 pmol/L` · `AM_CORTISOL 278 nmol/L`
    - `2026-07-15`（优甲乐替代 4 个月）：`TSH 0.88 mIU/L` · `FT4 14.6 pmol/L` · `AM_CORTISOL 285 nmol/L`
    - `2026-09-18`（优甲乐替代 6 个月）：`TSH 0.92 mIU/L` · `FT4 15.1 pmol/L` · `AM_CORTISOL 270 nmol/L`
    - `2026-11-18`（优甲乐替代 8 个月）：`TSH 0.90 mIU/L` · `FT4 15.4 pmol/L` · `AM_CORTISOL 290 nmol/L`（游离 T4 维持在理想中上水平）

#### 分组 7：生长激素轴与体格生长发育（`growth_axis`）
- **核心指标**：`HEIGHT_SDS`（同年龄同性别身高标准差积分 Z-score，`SD`，`chartMode: 'curve'`）、`IGF1_LEVEL`（血清胰岛素样生长因子-1，`ng/mL`，`chartMode: 'curve'`）。
- **临床意义**：儿童脑肿瘤幸存者最常见的远期后遗症是**生长激素缺乏症（GHD，下丘脑-垂体受照 >18 Gy 发生率 >60%）**与**脊柱放疗所致坐高增长受限**。每 3 个月精确测量立高、坐高并计算 `HEIGHT_SDS` 与 `IGF1_LEVEL`，是及时识别生长减速并在肿瘤无进展满 1–2 年后安全评估生长激素干预的核心依据。
- **5 点趋势示例数据**：
  - **档案 A（林小宇 · 7 岁男童 · 质子 CSI 随访）**：
    - `2026-03-25`：`HEIGHT_SDS -0.20 SD`（123.5 cm）· `IGF1_LEVEL 148 ng/mL`
    - `2026-05-20`：`HEIGHT_SDS -0.25 SD`（124.0 cm）· `IGF1_LEVEL 136 ng/mL`
    - `2026-07-22`：`HEIGHT_SDS -0.35 SD`（124.4 cm）· `IGF1_LEVEL 125 ng/mL`
    - `2026-09-20`：`HEIGHT_SDS -0.45 SD`（124.8 cm）· `IGF1_LEVEL 118 ng/mL`
    - `2026-11-16`：`HEIGHT_SDS -0.52 SD`（125.3 cm）· `IGF1_LEVEL 114 ng/mL`（化疗期生长速度轻度放缓，已建儿童内分泌联合随访档）
  - **档案 B（陈诺 · 9 岁女童 · 下丘脑-视路胶质瘤双靶向随访）**：
    - `2026-03-10`：`HEIGHT_SDS -1.15 SD`（128.0 cm）· `IGF1_LEVEL 96 ng/mL`
    - `2026-05-12`：`HEIGHT_SDS -1.12 SD`（128.8 cm）· `IGF1_LEVEL 108 ng/mL`（中枢性甲减纠正且肿瘤压迫减轻后生长改善）
    - `2026-07-15`：`HEIGHT_SDS -1.05 SD`（129.8 cm）· `IGF1_LEVEL 118 ng/mL`
    - `2026-09-18`：`HEIGHT_SDS -0.98 SD`（130.9 cm）· `IGF1_LEVEL 126 ng/mL`
    - `2026-11-18`：`HEIGHT_SDS -0.92 SD`（131.8 cm）· `IGF1_LEVEL 132 ng/mL`

#### 分组 8：顺铂听力毒性与视路视觉功能（`ototoxicity_vision`）—— **含离散散点 `chartMode: 'dots'`**
- **核心指标**：
  1. `SIOP_OTOTOX_GRADE`（顺铂高频纯音测听/耳声发射 SIOP Boston 耳毒性分级，`级`，0–4 级，**`chartMode: 'dots'` 离散散点**）；
  2. `VISUAL_LOGMAR`（最佳矫正视力 LogMAR 值，`LogMAR`，`chartMode: 'curve'`，辅项：视野象限缺损描述与 OCT RNFL 厚度）。
- **临床意义**：
  - **顺铂不可逆高频感音神经性耳聋**：髓母细胞瘤与生殖细胞肿瘤化疗含顺铂（Cisplatin 75 mg/m²/周期），叠加耳蜗放疗剂量（质子放疗可将耳蜗剂量控制在 <25–30 Gy）。**每个顺铂周期给药前必须复查高频听力图（4000–8000 Hz）并按 SIOP / Chang 标准定级**；一旦达到 **SIOP 2 级（≥2000 Hz 阈值 >20 dB）**，指南要求按方案对顺铂减量 25%–50% 或替换为卡铂（Carboplatin），防止跌入影响儿童语言发育与课堂听讲的 3 级耳聋（需助听器）。也可结合硫代硫酸钠（Sodium Thiosulfate, STS，适用于非转移性实体瘤顺铂后 6 小时给药护耳）讨论。
  - **视路胶质瘤与颅咽管瘤视力保卫战**：采用国际标准 LogMAR 视力表（`0.0` = 小数视力 1.0；`0.2` ≈ 0.63；`0.3` ≈ 0.5；`0.5` ≈ 0.32）纵向追踪，LogMAR 下降 ≥0.2 代表视力实质性显著提升。
- **5 点离散散点 / 趋势示例数据**：
  - **档案 A（林小宇 · 顺铂维持化疗期 `SIOP_OTOTOX_GRADE` 离散散点 `chartMode: 'dots'` & `VISUAL_LOGMAR`）**：
    - `2026-03-25`（放化疗前听力基线）：`SIOP_OTOTOX_GRADE = 0 级`（双耳 500–8000 Hz 阈值均 ≤15 dB）· `VISUAL_LOGMAR = 0.00`
    - `2026-05-20`（质子 CSI 结束，双侧耳蜗平均剂量仅 18.5 Gy）：`SIOP_OTOTOX_GRADE = 0 级` · `VISUAL_LOGMAR = 0.00`
    - `2026-07-22`（顺铂累计 150 mg/m² 后）：`SIOP_OTOTOX_GRADE = 0 级` · `VISUAL_LOGMAR = 0.00`
    - `2026-09-20`（顺铂累计 300 mg/m² 后）：`SIOP_OTOTOX_GRADE = 1 级`（左耳 6000–8000 Hz 轻度下降至 25 dB，言语频段 500–4000 Hz 完全正常，主诊医生嘱第 5 周期加密监测）· `VISUAL_LOGMAR = 0.00`
    - `2026-11-16`（第 5 周期顺铂调整剂量后，第 6 周期前复查）：`SIOP_OTOTOX_GRADE = 1 级`（稳定在 1 级，2000–4000 Hz 言语频段完好 ≤15 dB，未进展至 2 级）· `VISUAL_LOGMAR = 0.00`
  - **档案 B（陈诺 · 视路胶质瘤双靶向期 `VISUAL_LOGMAR` 视力恢复曲线 & `SIOP_OTOTOX_GRADE`）**：
    - `2026-03-10`（靶向启动前基线，患侧右眼最佳矫正视力）：`VISUAL_LOGMAR = 0.50`（相当于小数视力 0.32，伴颞侧视野轻度缺损）· `SIOP_OTOTOX_GRADE = 0 级`
    - `2026-05-12`（双靶向 2 个月）：`VISUAL_LOGMAR = 0.40`（小数视力 0.40）· `SIOP_OTOTOX_GRADE = 0 级`
    - `2026-07-15`（双靶向 4 个月）：`VISUAL_LOGMAR = 0.30`（小数视力 0.50，达到 RAPNO 视力临床改善阈值 ≥0.2 LogMAR）· `SIOP_OTOTOX_GRADE = 0 级`
    - `2026-09-18`（双靶向 6 个月）：`VISUAL_LOGMAR = 0.22`（小数视力 0.60，颞侧视野缺损明显缩小）· `SIOP_OTOTOX_GRADE = 0 级`
    - `2026-11-18`（双靶向 8 个月）：`VISUAL_LOGMAR = 0.18`（小数视力 0.66，黑板字迹清晰可读，OCT 示 RNFL 厚度稳定在 82 μm）· `SIOP_OTOTOX_GRADE = 0 级`

#### 分组 9：神经认知与康复体能评分（`neuro_cognition_qol`）
- **核心指标**：`LANSKY_KPS_SCORE`（Lansky 儿童游戏体能评分 `<16 岁` / Karnofsky 评分 `≥16 岁`，`分`，0–100 分，`chartMode: 'curve'`）、`PEDSQL_CORE`（PedsQL 4.0 儿童生存质量核心量表总分，`分`，0–100 分，`chartMode: 'curve'`），以及辅项 `CMS_SPEECH_GRADE`（后颅窝综合征/言语共济失调分级，0–3 级，`chartMode: 'dots'`）。
- **临床意义**：儿童体能状态评估标准采用 **Lansky Play-Performance Scale（1–16 岁，以主动玩耍与校园活动参与度分级）**，90–100 分为完全正常玩耍上学，70–80 分为轻度受限但可自主活动；结合 **PedsQL 4.0（生理、情感、社交、学校功能四维 0–100 分）** 与后颅窝术后言语/步态共济失调康复记录，帮助家庭为患儿申请返校课堂适应支持（IEP，如前排座位、延长考试时间、免体育剧烈对抗）。
- **5 点趋势示例数据**：
  - **档案 A（林小宇 · 7 岁 · 后颅窝术后一过性轻度步态不稳与言语缓慢，经康复训练完全恢复）**：
    - `2026-03-25`（术后 10 天基线）：`LANSKY_KPS_SCORE = 70 分` · `PEDSQL_CORE = 66 分` · `CMS_SPEECH_GRADE = 1 级`（轻度步态宽基与语速偏慢）
    - `2026-05-20`（质子 CSI 结束）：`LANSKY_KPS_SCORE = 80 分` · `PEDSQL_CORE = 74 分` · `CMS_SPEECH_GRADE = 1 级`
    - `2026-07-22`（维持化疗第 2 周期）：`LANSKY_KPS_SCORE = 80 分` · `PEDSQL_CORE = 78 分` · `CMS_SPEECH_GRADE = 0 级`（语言流利，单脚站立平衡恢复）
    - `2026-09-20`（维持化疗第 4 周期）：`LANSKY_KPS_SCORE = 90 分` · `PEDSQL_CORE = 84 分` · `CMS_SPEECH_GRADE = 0 级`
    - `2026-11-16`（维持化疗第 6 周期）：`LANSKY_KPS_SCORE = 90 分` · `PEDSQL_CORE = 88 分` · `CMS_SPEECH_GRADE = 0 级`（已每日半天返校上课）
  - **档案 B（陈诺 · 9 岁 · 视路胶质瘤双靶向治疗期）**：
    - `2026-03-10`：`LANSKY_KPS_SCORE = 80 分` · `PEDSQL_CORE = 72 分` · `CMS_SPEECH_GRADE = 0 级`
    - `2026-05-12`：`LANSKY_KPS_SCORE = 90 分` · `PEDSQL_CORE = 80 分` · `CMS_SPEECH_GRADE = 0 级`
    - `2026-07-15`：`LANSKY_KPS_SCORE = 90 分` · `PEDSQL_CORE = 85 分` · `CMS_SPEECH_GRADE = 0 级`
    - `2026-09-18`：`LANSKY_KPS_SCORE = 100 分` · `PEDSQL_CORE = 90 分` · `CMS_SPEECH_GRADE = 0 级`
    - `2026-11-18`：`LANSKY_KPS_SCORE = 100 分` · `PEDSQL_CORE = 92 分` · `CMS_SPEECH_GRADE = 0 级`（正常全天上学，安排教室第一排居中座位）

---

## 4. 真实儿童 CNS 肿瘤代表性治疗方案库

供 `treatment_courses` 表、治疗泳道与新增治疗 `<dialog>` 弹窗预设下拉及演示数据使用：

| 方案类别 (`courseKind`) | 代表性方案名称 | 适用人群与临床分型 | 核心给药剂量 / 放射靶区参数 | 关键毒性监测与随访重点 |
|---|---|---|---|---|
| `surgery_resection` | **神经导航与电生理监测下显微切除术（GTR / NTR / STR）** | 髓母细胞瘤、室管膜瘤、小脑毛细胞星形细胞瘤、大脑半球胶质瘤；下丘脑受累病变采用保护性次全切/活检 | 术后 **24–72 小时内**必做 3.0T 头颅增强 MRI 定量残余灶（`≤1.5 cm²` vs `>1.5 cm²`）；后颅窝手术注意保护第四脑室底面神经丘及小脑齿状核-红核-丘脑束 | 监测脑积水 Evans 指数、脑脊液漏、后颅窝综合征/小脑性缄默症（CMS，发生率 15%–25%）、鞍区术后中枢性尿崩症（24h 尿量与血钠） |
| `proton_photon_csi` | **质子笔形束扫描（PBS Proton）或光子调强全脑全脊髓放疗（CSI）+ 瘤床推量** | **≥3 岁**髓母细胞瘤、播散性室管膜瘤、高危 NGGCT（纯生殖细胞瘤采用全脑室放疗 WVI 18–24 Gy + 瘤床 30–36 Gy） | **标危髓母（M0 且残余 ≤1.5 cm²）**：CSI **23.4 Gy**（13 次 × 1.8 Gy，WNT 低危临床试验探索 15–18 Gy）+ 后颅窝/瘤床推量至 **54.0 Gy**；<br>**高危髓母（M1–M3 或残余 >1.5 cm² 或 MYC/TP53 突变）**：CSI **36.0 Gy**（20 次 × 1.8 Gy）+ 瘤床推量至 **54.0–55.8 Gy**（脊髓播散灶推量至 45–50.4 Gy）；<br>放疗期间常同步每周长春新碱 `1.5 mg/m²`（最大 2.0 mg） | 质子治疗可显著降低耳蜗、垂体-下丘脑、甲状腺、心脏、肺及椎体前方胸腹腔器官散射剂量；生长期儿童椎体须**全椎体均匀照射**以防止脊柱侧弯；长期随访 TSH/FT4、IGF-1/身高 SDS 及听力 |
| `chemo_cisplatin_vcr_cyclo` | **长春新碱 + 顺铂 + 环磷酰胺 / 洛莫司汀（Packer / COG ACNS0331 维持化疗）** | 髓母细胞瘤放疗结束后 4–6 周启动的维持化疗（共 6–8 周期） | **A 周期（或标准周期）**：顺铂（Cisplatin）`75 mg/m²` d1（充分水化+甘露醇+补镁）+ 洛莫司汀（CCNU）`75 mg/m²` 口服 d1（或环磷酰胺 `1000 mg/m²` d2–3 + 美司钠护膀胱）+ 长春新碱（VCR）`1.5 mg/m²`（最大 2 mg）d1, d8, d15 | **每周期顺铂前必查高频纯音测听/耳声发射（SIOP ≥2 级需减量或换卡铂）**、血清肌酐与血镁；VCR 监测周围神经毒性（足下垂、腱反射减弱、麻痹性肠梗阻）；洛莫司汀/环磷酰胺监测延迟性血小板与粒细胞低谷 |
| `targeted_braf_mek` | **BRAF + MEK 双靶向联合：达拉非尼（Dabrafenib）+ 曲美替尼（Trametinib）**（或泛 RAF 抑制剂 Tovorafenib / MEK 抑制剂司美替尼） | 携带 **`BRAF V600E` 点突变**的儿童低级别胶质瘤（pLGG）一线系统治疗或高级别胶质瘤复发治疗；（注：`KIAA1549-BRAF` 融合或 NF1 相关性 pLGG 严禁用单药一代 BRAF 抑制剂，应选 **司美替尼 Selumetinib** 或 **Tovorafenib**） | 按体重/体表面积每日口服：达拉非尼（每日 2 次，间隔 12 小时，空腹）+ 曲美替尼（每日 1 次）；提供儿童口服混悬液/分散片剂型 | 重点监测**非感染性发热综合征**（体温 ≥38.0℃ 时按规程暂停达拉非尼直至退热 24h 后恢复）、痤疮样皮疹/甲沟炎（外用保湿与抗生素软膏）、左室射血分数（LVEF）、眼科视网膜评估及肝酶 ALT/AST |
| `onc201_dmg_protocol` | **ONC201（多拉韦林 Dordaviprone）单药或联合放疗方案（ACTION 研究）** | **H3 K27M 突变弥漫性中线胶质瘤（DMG / DIPG / 丘脑胶质瘤）** 局部放疗（54 Gy/30f）完成后的维持治疗或复发治疗 | 按儿童体重阶梯给药（通常每周一次或每周两次口服胶囊，成人等效剂量 625 mg QW），穿透血脑屏障激动线粒体蛋白酶 ClpP 并拮抗多巴胺受体 DRD2，逆转 H3K27me3 表观遗传失调 | 耐受性总体良好；随访头颅增强 MRI（按 RAPNO-DMG 标准结合地塞米松剂量鉴别放疗后假性进展）、Lansky 体能评分、吞咽与颅神经功能 |
| `infant_chemo_hd_mtx` | **婴幼儿免放疗强化化疗（Head Start / Baby POG / 卡铂+长春新碱 CV 方案）** | **<3 岁婴幼儿**髓母细胞瘤、室管膜瘤（推迟或免除 CSI 放疗以保护发育中大脑）及不可切除 pLGG 一线化疗 | 诱导期含顺铂+长春新碱+环磷酰胺+依托泊苷+大剂量甲氨蝶呤（HD-MTX `4–5 g/m²` 伴亚叶酸钙解救，SHH 型婴幼儿髓母核心），后续或序贯自体造血干细胞支持下大剂量化疗（塞替派+卡铂） | HD-MTX 血药浓度监测（24h/48h/72h 直至 `<0.1–0.2 μmol/L`）、充分水化碱化尿液、口腔黏膜炎防护；卡铂多周期后注意卡铂过敏反应与血小板下降 |

---

## 5. 精准临床试验快照与粗筛入排匹配规则（4–6 项真实代表性试验 + 硬性排除规则）

### 5.1 六项代表性临床试验快照（供 `TRIAL_SAMPLES` 与 `research/trials-snapshot.json` 对齐）

| 序号 | NCT 编号 | 中文标题与英文原题 | 适应症 (`conditions`) | 干预方案 (`interventions`) | 分期与类型 | 中国中心 | 核心入排关注点 |
|---:|---|---|---|---|---|---|---|
| **1** | `NCT05580562` | **ONC201（多拉韦林 Dordaviprone）用于放疗后 H3 K27M 突变弥漫性胶质瘤的 III 期国际多中心随机对照研究（ACTION）**<br>*ONC201 in H3 K27M-mutant Diffuse Glioma Following Radiotherapy (the ACTION Study)* | `H3 K27M`、`Diffuse Midline Glioma`、`Pediatric High-Grade Glioma` | `Dordaviprone (ONC201)` vs `Placebo`（每周口服） | `PHASE3` · `INTERVENTIONAL` | 含中国香港及亚太/欧美中心 (`hasChinaSite: true`) | **入组**：IHC 或 NGS 确诊 H3 K27M 突变弥漫性胶质瘤、已完成标准一线放疗（54–60 Gy）、Karnofsky/Lansky ≥60 分、激素剂量稳定或递减；**排除**：原发脊髓胶质瘤或软脑膜广泛播散 |
| **2** | `NCT05566795` | **泛 RAF 抑制剂 Tovorafenib（DAY101）对比标准一线化疗用于携带 RAF 改变（KIAA1549-BRAF 融合或 BRAF V600E）儿童低级别胶质瘤的 III 期研究（LOGGIC / FIREFLY-2）**<br>*DAY101 vs. Standard of Care Chemotherapy in Pediatric Patients With Low-Grade Glioma Requiring First-Line Systemic Therapy (LOGGIC/FIREFLY-2)* | `Pediatric Low-Grade Glioma`、`KIAA1549-BRAF Fusion`、`BRAF V600E` | `Tovorafenib (DAY101)` 口服每周一次 vs 标准卡铂+长春新碱 / 长春碱化疗 | `PHASE3` · `INTERVENTIONAL` | 国际多中心 (`hasChinaSite: false`) | **入组**：<25 岁儿童及青少年、经分子病理确认携带激活型 RAF 改变（`KIAA1549-BRAF` 融合或 `BRAF V600E`）、需首次系统治疗（如视力下降或影像学进展）、Lansky/KPS ≥50 分；**排除**：已知合并 `NF1` 胚系突变或 `FGFR`/`IDH` 驱动突变 |
| **3** | `NCT02684058` | **达拉非尼联合曲美替尼用于 BRAF V600 突变儿童低级别与高级别胶质瘤的 II 期研究（CDRB436G2201）**<br>*Phase II Study of Dabrafenib Plus Trametinib in Children and Adolescent Patients With BRAF V600 Mutation Positive Low Grade Glioma or Relapsed/Refractory High Grade Glioma* | `Pediatric Brain Tumor`、`BRAF V600E Low-Grade Glioma`、`Pediatric High-Grade Glioma` | `Dabrafenib + Trametinib` vs `Carboplatin + Vincristine` | `PHASE2` · `INTERVENTIONAL` | 含亚太及国际多中心 (`hasChinaSite: true`) | **入组**：1 岁至 <18 岁、中心实验室或 CLIA/CAP 认证 NGS/PCR 确诊 `BRAF V600E` 突变、具备 RAPNO 可测量病灶、LVEF 正常且无视网膜静脉阻塞史 |
| **4** | `NCT02724579` | **根据分子分型与危险度分层降低 WNT 型髓母细胞瘤全脑全脊髓放疗（CSI）与化疗强度的儿童临床研究（ACNS1422 / SJMB12 队列）**<br>*Reduced Craniospinal Radiation Therapy and Chemotherapy in Treating Younger Patients With Newly Diagnosed WNT-Driven Medulloblastoma* | `Medulloblastoma`、`WNT-Activated Medulloblastoma`、`Pediatric Embryonal CNS Tumor` | 降阶梯 `CSI 18.0 Gy + 瘤床 54.0 Gy` + 减量顺铂/长春新碱/环磷酰胺维持化疗 | `PHASE2` · `INTERVENTIONAL` | 国际儿童肿瘤协作组 (`hasChinaSite: false`) | **入组**：3–21 岁初诊 WNT 激活型髓母细胞瘤（核 β-catenin 阳性 + `CTNNB1` 突变及/或 6 号染色体单体）、术后 72h MRI 残余 `≤1.5 cm²`、Chang M0 无播散、经典型组织学（排除大细胞/间变型 LCA 及 *TP53* 突变） |
| **5** | `NCT04099797` | **靶向 GD2 的 CAR-T 细胞（C7R-GD2.CART）治疗 H3K27M 弥漫性中线胶质瘤（DIPG/DMG）及其他儿童高级别胚胎性脑肿瘤的 I 期临床研究**<br>*C7R-GD2.CART Cells for Patients With Relapsed or Refractory Neuroblastoma and Other GD2 Positive Cancers (GAIL-N / Pediatric CNS Cohort)* | `Diffuse Intrinsic Pontine Glioma`、`Diffuse Midline Glioma, H3 K27-Altered`、`Medulloblastoma` | `GD2-specific CAR-T cells` 静脉/脑室给药 | `PHASE1` · `INTERVENTIONAL` | 国际中心 (`hasChinaSite: false`) | **入组**：1–21 岁 GD2 阳性儿童中枢神经系统肿瘤（含 H3K27M DMG/DIPG、复发髓母细胞瘤）、Lansky/KPS ≥60 分、无不可控颅内高压或脑疝风险、地塞米松日剂量受限 |
| **6** | `NCT06640582` | **肿瘤浸润淋巴细胞（TIL）或靶向细胞免疫治疗复发/难治脑肿瘤与高级别胶质瘤的中国 I/II 期临床研究**<br>*Cellular Immunotherapy and Precision Follow-up Study for Recurrent or Refractory Brain Tumors and Gliomas in China* | `Brain Tumor`、`Pediatric Glioma`、`Medulloblastoma`、`Ependymoma` | `Autologous TIL / Targeted Immunotherapy` | `PHASE1`/`PHASE2` · `INTERVENTIONAL` | **中国中心** (`hasChinaSite: true`) | **入组**：中国中心招募、组织病理及 WHO CNS5 分子分型明确、标准手术及放化疗后复发或难治、血常规（ANC ≥1.0、PLT ≥75）及肝肾功能达标、`healthyVolunteers: false` |

---

### 5.2 临床试验粗筛纯函数规范（`public/trial-match.js` & `prototypes/v0.1/trial-match.js`）

`@pedcns-builder` 实现 `trial-match.js` 时，必须挂载到 `globalThis.TRIAL_MATCH`（并同时兼容 `globalThis.PedCnsTrialMatch`），满足以下 **6 条硬性契约**（直接对齐 `test/trial-match.test.mjs`）：

1. **疾病相关性正则（硬性条件 `hard: true`）**：
   ```js
   var RELEVANT = /medulloblastoma|glioma|astrocytoma|ependymoma|craniopharyngioma|germ\s+cell|germinoma|dipg|diffuse\s+midline|h3\s*k27m|h3\s*g34|braf|kiaa1549|wnt|shh|pilocytic|pediatric\s+(?:brain|cns)|brain\s+(?:tumor|tumour|neoplasm|cancer)|central\s+nervous\s+system|\bcns\b|髓母细胞瘤|胶质瘤|星形细胞瘤|室管膜瘤|颅咽管瘤|生殖细胞瘤|中线胶质瘤|脑干胶质瘤|儿童脑肿瘤|中枢神经/i
   ```
   若 `!facts.isPedCnsSpecific && !facts.isCnsSpecific && !RELEVANT.test(haystack)`，该硬性条目判 `state: '✕', hard: true`。
2. **受试人群红线（健康志愿者 / 预防性疫苗硬性排除 `hard: true`）**：
   - 当 `facts.healthyVolunteers === true`，或标题/适应症命中 `/healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者|儿童)/i`，或命中预防性疫苗研究（`/vaccin|疫苗/i` 且含 `/immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i` 且不含 `/therapeutic|treatment of|glioma|medulloblastoma|brain\s+tumor|治疗性/i`）时：
   - 推入硬性失败项 `{ state: '✕', hard: true, label: '受试人群为儿童中枢神经系统肿瘤患者（非健康人群 / 预防性疫苗试验）', ... }`；
   - **`score()` 必须直接返回 `{ pct: 0, tier: '硬性条件不满足', ... }`**！
3. **研究类型（`prefs.type`）与地区偏好（`prefs.region === 'china'`）**：
   - 对照 `INTERVENTIONAL` / `OBSERVATIONAL` 与 `facts.hasChinaSite`。
4. **儿童 CNS 分子亚型精准偏好（`prefs.subtype`）**：
   - `'pedcns_mb_wnt_shh'`：匹配髓母细胞瘤（`medulloblastoma|wnt|shh|group\s*3|group\s*4|csi|embryonal|髓母`）；
   - `'pedcns_plgg_braf'`：匹配儿童低级别胶质瘤与 BRAF/MAPK 靶向（`low[-\s]?grade|pilocytic|braf|kiaa1549|dabrafenib|trametinib|tovorafenib|selumetinib|optic\s+pathway|低级别|毛细胞|视路`）；
   - `'pedcns_dmg_h3k27m'`：匹配 H3K27M 弥漫中线胶质瘤 / 高级别胶质瘤（`h3\s*k27m|h3\s*g34|diffuse\s+midline|dipg|onc201|dordaviprone|gd2|car[-\s]?t|high[-\s]?grade|glioblastoma|中线胶质瘤|脑干|高级别`）；
   - `'pedcns_ependymoma_gct'`：匹配室管膜瘤 / 颅咽管瘤 / 生殖细胞肿瘤（`ependymoma|pfa|pfb|zfta|yap1|craniopharyngioma|germ\s+cell|germinoma|nggct|室管膜瘤|颅咽管瘤|生殖细胞`）。
5. **待确认项（`state: '?'`）与分母规则**：
   - 实时招募与入排资格始终推入 `state: '?'`（不计入已对照分母 `checked`）；
   - 已对照项 `checked < 2` 且无硬性失败时，`pct: null, tier: '需补充信息'`。
6. **`score` 函数双调用签名兼容**：
   - 无论调用方传入 `TRIAL_MATCH.score(facts, prefs)`（如 `west-syndrome-workbench/test/trial-match.test.mjs`），还是传入 `TRIAL_MATCH.score(TRIAL_MATCH.items(facts, prefs))`（如 `cns-cancer-workbench/test/trial-match.test.mjs`），都能自动识别参数是否为 `Array` 并返回包含 `{ items, pct, tier, ok, matched, m, checked, unknown, reason, note }` 的统一结果对象！

---

## 6. 双演示患儿档案（供 SQLite 种子与 `prototypes/v0.1/demo-data.js` 落地）

1. **档案 A：`profile-a` · 林小宇（7 岁男童 · 模拟档案 A）**
   - **诊断与分子分型**：第四脑室髓母细胞瘤，WNT 激活型（WHO 4 级，`CTNNB1` p.S33C 突变 VAF 38.2%，6 号染色体单体，核 β-catenin 阳性，`TP53` 野生型，`MYC`/`MYCN` 无扩增）。
   - **危险度分层**：**标危（Standard-Risk, SR）**——术后 48h 增强 MRI 确认全切（GTR，残余 `0 mm² ≤ 150 mm²`），术后第 14 天腰穿 CSF 细胞学阴性 + 全脊髓增强 MRI 阴性（**Chang M0 期**）。
   - **治疗与随访主线**：后颅窝显微全切术（术前梗阻性脑积水 Evans 指数从 `0.35` 回落至 `0.24` 免分流）→ 质子笔形束全脑全脊髓放疗（PBS Proton CSI `23.4 Gy / 13f` + 瘤床推量至 `54.0 Gy / 30f`，双侧耳蜗平均剂量仅 `18.5 Gy`）→ 顺铂+长春新碱+环磷酰胺维持化疗（当前第 6 周期）。随访重点：顺铂高频听力 SIOP 分级（第 4 周期出现 `1 级` 6000–8000Hz 轻度高频下降后及时调整顺铂剂量，言语频段完好）、血常规骨髓低谷（ANC/PLT）、甲状腺功能（TSH/FT4）与身高 SDS / IGF-1 生长追踪。
2. **档案 B：`profile-b` · 陈诺（9 岁女童 · 模拟档案 B）**
   - **诊断与分子分型**：鞍上-视路-下丘脑毛细胞星形细胞瘤 / 儿童低级别胶质瘤（WHO 1 级，组织 NGS 与 CSF ctDNA 确认 **`BRAF` V600E 突变阳性**，无 `CDKN2A/B` 纯合缺失，`IDH1/2` 与 `H3F3A` 野生型）。
   - **危险度与器官保护策略**：因肿瘤骑跨视交叉并紧贴下丘脑底部，为避免失明及重度下丘脑综合征，实施**神经导航下丘脑保护性部分切除+视神经减压术**，术后不放疗，一线启动 **达拉非尼（Dabrafenib）+ 曲美替尼（Trametinib）口服双靶向治疗**。
   - **治疗与随访主线**：双靶向治疗 8 个月，RAPNO 靶病灶面积从术后基线 `620 mm²` 持续缩小至 `255 mm²`（缩小 `58.9%`，达 **RAPNO 部分缓解 PR**）；CSF ctDNA `BRAF V600E` VAF 从 `4.80%` 降至 `0.05%`；右眼最佳矫正视力 `VISUAL_LOGMAR` 从 `0.50`（小数 0.32）显著提升至 `0.18`（小数 0.66）；合并的术后轻度中枢性甲减（基线 FT4 `10.2 pmol/L`）在确认晨起皮质醇（`265 nmol/L`）正常后予左甲状腺素钠 `25 μg qd` 替代，FT4 稳定于 `15.4 pmol/L`，身高 SDS 从 `-1.15 SD` 追赶至 `-0.92 SD`，Lansky 评分 `100 分` 正常全天上学。
