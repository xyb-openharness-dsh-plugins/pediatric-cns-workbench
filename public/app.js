/* 小童脑宝 PedCnsPal · 儿童中枢神经系统肿瘤工作台前端核心（NCCN #61）
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 ≤ 2）；
 *  2. 9 大随访指标分组 + 3D 翻转卡 + 5 刻度一图秀（右侧非重叠末端标签 + 3 泳道 + 离散散点 chartMode:'dots' 不连线）；
 *  3. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  4. 临床试验走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'warm-cream', 'night-calm']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '总览与状态卡', subs: [{ key: 'overview', label: '全景总览' }, { key: 'alerts', label: '随访提醒与待问' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（CSF/SIOP/CMS）' }] },
    { key: 'treatment', label: '治疗与病理', sub: 'WHO CNS5 / MRI / 放化疗靶向', subs: [{ key: 'regimen_plan', label: '治疗历程与泳道' }, { key: 'pathology', label: 'WHO CNS5 分子病理' }, { key: 'mri_rapno', label: 'RAPNO MRI 与 CSF' }] },
    { key: 'care', label: '长期专护', sub: '内分泌/听力视力/骨髓/返校', subs: [{ key: 'endocrine_growth', label: '垂体甲状腺与生长' }, { key: 'ototox_vision', label: '顺铂听力与视力' }, { key: 'chemo_safety', label: '骨髓与靶向发热' }, { key: 'neuro_rehab', label: '体能康复与返校' }] },
    { key: 'trials', label: '临床试验', sub: '儿童CNS精准粗筛', subs: [{ key: 'match', label: '试验粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '病历/用药/医院/解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '在用药物' }, { key: 'hospitals', label: '就诊医院' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '问题清单与私密隔离区', subs: [{ key: 'prep', label: '复诊问题清单' }, { key: 'feelings', label: '私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'endocrine_growth',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['RAPNO_TUMOR_AREA', 'EVANS_INDEX', 'SIOP_OTOTOX_GRADE', 'ANC'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'interventional', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-26', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.endocrineGrowthLogs, prof.ototoxVisionLogs, prof.chemoSafetyLogs, prof.neuroRehabLogs, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-26'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      surgery_resection: '#1e5a8a',
      proton_photon_csi: '#6b4c9a',
      chemo_cisplatin_vcr_cyclo: '#c05621',
      targeted_braf_mek: '#2f855a',
      onc201_dmg_protocol: '#b7791f',
      infant_chemo_hd_mtx: '#2b7a78'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      surgery_resection: '神经外科显微切除术',
      proton_photon_csi: '质子/光子 CSI 放疗',
      chemo_cisplatin_vcr_cyclo: '顺铂/长春新碱/环磷酰胺维持化疗',
      targeted_braf_mek: 'BRAF + MEK 双靶向（达拉非尼+曲美替尼）',
      onc201_dmg_protocol: 'ONC201 弥漫中线胶质瘤方案',
      infant_chemo_hd_mtx: '婴幼儿免放疗强化化疗',
      other: '其他治疗/康复事件'
    }
    return map[kind] || kind || '治疗事件'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'pedcns:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var lines = [
      '【小童脑宝 PedCnsPal · 儿童神经肿瘤复诊客观摘要（已排除全部私密记录）】',
      '患儿：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '标签：' + (prof.tag || '—'),
      'WHO CNS5 分子分型原话：' + ((prof.pathology && prof.pathology.whoIntegratedText) || '未登记'),
      '切除与分期原话：' + ((prof.pathology && prof.pathology.resectionExtentText) || '未登记') + '；' + ((prof.pathology && prof.pathology.changMStageText) || ''),
      '最新核心随访指标：'
    ]
    var keys = ['RAPNO_TUMOR_AREA', 'EVANS_INDEX', 'CSF_CYTO_STAGE', 'BRAF_V600E_VAF', 'ANC', 'PLT', 'TSH', 'FT4', 'AM_CORTISOL', 'HEIGHT_SDS', 'SIOP_OTOTOX_GRADE', 'VISUAL_LOGMAR', 'LANSKY_KPS_SCORE']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('待问医生问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的 MDT 复诊沟通用语（不要做诊断或处方建议）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'RAPNO_TUMOR_AREA') return v === 0 ? '<span class="tag ok">0 mm² · GTR/CR</span>' : '<span class="tag">' + fmtNum(v, 0) + ' mm² 随访</span>'
    if (def.key === 'EVANS_INDEX') return v >= 0.30 ? '<span class="tag warn">≥0.30 脑积水阈值</span>' : '<span class="tag ok">&lt;0.30 正常/稳定</span>'
    if (def.key === 'CSF_CYTO_STAGE') return v === 0 ? '<span class="tag ok">M0 · 阴性</span>' : '<span class="tag warn">M' + v + ' · 播散关注</span>'
    if (def.key === 'BRAF_V600E_VAF') return v <= 0.1 ? '<span class="tag ok">≤0.10% 低负荷/阴性</span>' : '<span class="tag">' + fmtNum(v, 2) + '% 追踪</span>'
    if (def.key === 'ANC') return v < 1.0 ? '<span class="tag warn">&lt;1.0 骨髓抑制</span>' : '<span class="tag ok">≥1.0 达标</span>'
    if (def.key === 'PLT') return v < 100 ? '<span class="tag warn">&lt;100 偏低</span>' : '<span class="tag ok">≥100 达标</span>'
    if (def.key === 'TSH') return v > 4.5 ? '<span class="tag warn">&gt;4.50 偏高</span>' : '<span class="tag ok">0.70–4.50 参考</span>'
    if (def.key === 'FT4') return v < 11.5 ? '<span class="tag warn">&lt;11.5 警惕中枢甲减</span>' : '<span class="tag ok">11.5–22.0 正常</span>'
    if (def.key === 'AM_CORTISOL') return v < 140 ? '<span class="tag warn">&lt;140 偏低关注</span>' : '<span class="tag ok">储备正常</span>'
    if (def.key === 'HEIGHT_SDS') return v < -2.0 ? '<span class="tag warn">&lt;-2.0 SD 关注</span>' : '<span class="tag ok">正常区间</span>'
    if (def.key === 'SIOP_OTOTOX_GRADE') return v >= 2 ? '<span class="tag warn">≥2 级 · 评估调量</span>' : (v === 1 ? '<span class="tag warn">1 级 · 高频预警</span>' : '<span class="tag ok">0 级 · 正常</span>')
    if (def.key === 'VISUAL_LOGMAR') return v <= 0.2 ? '<span class="tag ok">≤0.20 良好</span>' : '<span class="tag">' + fmtNum(v, 2) + ' 追踪</span>'
    if (def.key === 'LANSKY_KPS_SCORE') return v >= 80 ? '<span class="tag ok">≥80 正常上学</span>' : '<span class="tag warn">&lt;80 康复关注</span>'
    if (def.key === 'CMS_SPEECH_GRADE') return v === 0 ? '<span class="tag ok">0 级 · 无障碍</span>' : '<span class="tag warn">' + v + ' 级 · 言语康复</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-26'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var pt = prof.pathology || {}

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      var siop = labsFor(prof, 'SIOP_OTOTOX_GRADE', 'all').pop()
      var ft4 = labsFor(prof, 'FT4', 'all').pop()
      var cort = labsFor(prof, 'AM_CORTISOL', 'all').pop()
      var hSds = labsFor(prof, 'HEIGHT_SDS', 'all').pop()
      return '<section class="card">' +
        '<div class="card-head"><div><h2>儿童神经肿瘤多学科随访提醒</h2><p>仅汇总非私密客观记录，解读与方案调整归儿童神经外科/肿瘤科/放疗科/内分泌科 MDT</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>WHO CNS5 分子分型与分期</span><strong>' + esc(pt.subtypeLabel || pt.molecularSubtypeText || '待补充') + '</strong><small>' + esc(pt.changMStageText || '病历原话照录 · 系统不推算') + '</small></div>' +
          '<div class="stat-box"><span>垂体-甲状腺与皮质醇铁律</span><strong>FT4 ' + (ft4 ? fmtNum(ft4.value, 1) + ' pmol/L' : '—') + '</strong><small>晨皮质醇：' + (cort ? fmtNum(cort.value, 0) + ' nmol/L' : '—') + ' · 身高 SDS：' + (hSds ? fmtNum(hSds.value, 2) + ' SD' : '—') + '</small></div>' +
          '<div class="stat-box"><span>顺铂听力与视觉保护</span><strong>SIOP ' + (siop ? fmtNum(siop.value, 0) + ' 级' : '—') + '</strong><small>每周期顺铂前查高频纯音测听；视路病灶查 LogMAR 与 OCT</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问 MDT 门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>来源：' + esc(q.sourceRef || '家长记录') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['RAPNO_TUMOR_AREA', 'EVANS_INDEX', 'ANC', 'LANSKY_KPS_SCORE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">NCCN #61 儿童中枢神经系统肿瘤 · WHO CNS5 与 RAPNO 随访工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>医生行动计划（病历原话照录）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与参考窗）</h2><p>共覆盖 9 大儿童脑肿瘤随访指标分组；进入「指标」页可查看全部 17 项指标</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/影像值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>快捷入口</h2><p>记录治疗事件、查看多指标一图秀或整理 MDT 复诊草稿</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度趋势曲线 + 治疗泳道 + CSF/SIOP/CMS 离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录治疗事件</strong><span>手术切除、质子 CSI、顺铂化疗、BRAF/MEK 双靶向与 ONC201</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入长期专护</strong><span>垂体甲状腺/皮质醇铁律、身高 SDS、顺铂听力与返校 IEP</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成 MDT 复诊草稿</strong><span>脱敏摘要一键填入 AI 面板，私密记录严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可按指标分组核对检验/影像机构与方法学</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>阶段</th><th>方法/机构</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看参考范围与近 4 次历史测量</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-26']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 840, H = 336
    var padL = 46, padR = 168, padT = 74, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 3) * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? (def.key === 'SIOP_OTOTOX_GRADE' ? 4 : 3) : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标病情一图秀</h2><p>5 刻度时间轴 + 顶部 3 泳道治疗历程；CSF 播散分级、SIOP 听力分级与 CMS 言语分级严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示治疗泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="儿童中枢神经系统肿瘤多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），右侧末端标签已防重叠排布；离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var pt = prof.pathology || {}
    if (sub === 'pathology') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>WHO CNS5 儿童神经病理与分子整合分型（病历原话照录）</h2><p>系统绝不自动推算分子亚型或危险度分组，所有结论严格来自医院病理与 NGS 报告原话</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>肿瘤部位</span><strong>' + esc(pt.tumorLocation || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>WHO CNS5 整合分型原话</span><strong>' + esc(pt.whoIntegratedText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>核心分子亚型原话</span><strong>' + esc(pt.molecularSubtypeText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>Chang M 分期与播散原话</span><strong>' + esc(pt.changMStageText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>术后 24–72h 切除程度原话</span><strong>' + esc(pt.resectionExtentText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>报告机构与日期</span><strong>' + esc((pt.pathologyOrg || '—') + ' · ' + (pt.specimenDate || '—')) + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">组织学描述原话</h3><p class="para">' + esc(pt.histologyText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">分子检测面板原话（CTNNB1 / BRAF / H3K27M / CDKN2A/B / TP53）</h3><p class="para">' + esc(pt.molecularPanelText || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'mri_rapno') {
      var list = prof.mriRapnoAssessments || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>RAPNO 脑/脊髓增强 MRI 与脑积水/CSF 评估</h2><p>纵向核对双径乘积面积、Evans 脑室指数与脑脊液播散分级</p></div></div>' +
        '<ul class="list">' + (list.map(function (m) {
          return '<li><div><strong>' + esc(m.assessedOn) + ' · RAPNO 面积 ' + fmtNum(m.rapnoAreaMm2, 0) + ' mm² · Evans ' + fmtNum(m.evansIndex, 2) + ' · CSF M' + esc(m.csfCytoStage != null ? m.csfCytoStage : 0) + '</strong>' +
            '<p class="item-body">' + esc(m.rapnoNoteVerbatim || '') + '</p>' +
            '<small>' + esc(m.scanOrg || '') + (m.tumorEnhVolCm3 != null ? ' · 三维增强体积 ' + m.tumorEnhVolCm3 + ' cm³' : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 RAPNO 影像评估记录</li>') + '</ul>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>儿童 CNS 肿瘤全周期治疗历程（同步展示于一图秀泳道）</h2><p>覆盖神经外科切除、质子/光子 CSI、顺铂维持化疗、BRAF/MEK 双靶向与婴幼儿免放疗化疗</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新治疗事件</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '记录中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.cumulativeNote ? ' · ' + esc(t.cumulativeNote) : '') + (t.org ? ' · ' + esc(t.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无治疗记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新治疗事件</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'ototox_vision') {
      var ovs = filterPublicRecords(prof.ototoxVisionLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>顺铂高频听力（SIOP 分级）与视路视觉功能专护</h2><p>顺铂每周期前必查 4000–8000Hz 纯音测听（SIOP ≥2 级核对减量/换卡铂）；视路病灶追踪 LogMAR 与 OCT RNFL</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-ototox">＋ 登记听力/视力</button></div>' +
        '<ul class="list">' + (ovs.map(function (o) {
          return '<li><div><strong>' + esc(o.loggedOn) + ' · SIOP ' + esc(o.siopGrade != null ? o.siopGrade + ' 级' : '—') + ' · LogMAR ' + fmtNum(o.visualLogmar, 2) + '</strong>' +
            '<p class="item-body">听力：' + esc(o.audiometryNote || '—') + '；视力/视野：' + esc(o.visualFieldNote || '—') + (o.octRnflUm ? '（OCT RNFL ' + o.octRnflUm + ' μm）' : '') + '</p>' +
            '<small>方案调整/备注：' + esc(o.cisplatinAdjustNote || '—') + (o.org ? ' · ' + esc(o.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无听力/视力专护记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'chemo_safety') {
      var css = filterPublicRecords(prof.chemoSafetyLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>放化疗骨髓抑制与靶向非感染性发热防护</h2><p>ANC &lt;0.5 伴体温 ≥38.0℃ 立即急诊抗感染；达拉非尼+曲美替尼期发热 ≥38.0℃ 按规程暂缓并联系主诊医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-chemo-safety">＋ 登记安全日志</button></div>' +
        '<ul class="list">' + (css.map(function (c) {
          return '<li><div><strong>' + esc(c.assessedOn) + ' · ' + esc(c.regimenDrugText || '放化疗/靶向') + '</strong> ' + (c.feverInfectionFlag ? '<span class="tag warn">⚠ 发热/感染事件</span>' : '<span class="tag ok">无发热</span>') +
            '<p class="item-body">ANC ' + fmtNum(c.ancVal, 2) + ' · PLT ' + fmtNum(c.pltVal, 0) + ' · Hb ' + fmtNum(c.hbVal, 0) + ' g/L</p>' +
            '<small>处理原话：' + esc(c.doseHoldNote || '按期继续') + (c.org ? ' · ' + esc(c.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无安全日志</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'neuro_rehab') {
      var nrs = filterPublicRecords(prof.neuroRehabLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>Lansky/KPS 体能、后颅窝综合征（CMS）与返校 IEP 支持</h2><p>追踪言语/步态康复进展与校园适应措施（前排座位、延长考试时间、免头部剧烈对抗）</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-neuro-rehab">＋ 登记康复/返校</button></div>' +
        '<ul class="list">' + (nrs.map(function (n) {
          return '<li><div><strong>' + esc(n.loggedOn) + ' · Lansky/KPS ' + esc(n.lanskyKpsVal != null ? n.lanskyKpsVal : '—') + ' 分 · PedsQL ' + esc(n.pedsqlVal != null ? n.pedsqlVal : '—') + ' 分 · CMS ' + esc(n.cmsSpeechGrade != null ? n.cmsSpeechGrade : 0) + ' 级</strong>' +
            '<p class="item-body">康复进展：' + esc(n.rehabBalanceNote || '—') + '；返校支持：' + esc(n.schoolIepNote || '—') + '</p>' +
            '<small>家长照护备注：' + esc(n.caregiverNote || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无康复与返校记录</li>') + '</ul>' +
      '</section>'
    }

    var egs = filterPublicRecords(prof.endocrineGrowthLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>垂体-甲状腺、肾上腺皮质醇铁律与身高追赶专护</h2><p>临床铁律：补充左甲状腺素钠（优甲乐）或生长激素前，必先确认晨起 8:00 皮质醇储备正常，严防肾上腺危象</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-endocrine">＋ 登记内分泌/身高</button></div>' +
      '<ul class="list">' + (egs.map(function (e) {
        return '<li><div><strong>' + esc(e.loggedOn) + ' · TSH ' + fmtNum(e.tshVal, 2) + ' · FT4 ' + fmtNum(e.ft4Val, 1) + ' · 晨皮质醇 ' + fmtNum(e.amCortisolVal, 0) + ' nmol/L</strong> ' + (e.cortisolCheckedFlag ? '<span class="tag ok">已核对皮质醇</span>' : '<span class="tag warn">待核对皮质醇</span>') +
          '<p class="item-body">身高 ' + fmtNum(e.heightCm, 1) + ' cm（SDS ' + fmtNum(e.heightSds, 2) + ' SD）· IGF-1 ' + fmtNum(e.igf1Val, 0) + ' ng/mL</p>' +
          '<small>替代/随访医嘱：' + esc(e.hormoneReplaceNote || '—') + (e.org ? ' · ' + esc(e.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无内分泌与生长随访记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床试验（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供复诊与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏试验</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.PedCnsTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || []).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>儿童 CNS 肿瘤临床试验粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照客观快照字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="分子亚型偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部儿童 CNS 亚型</option>' +
          '<option value="pedcns_mb_wnt_shh"' + (state.trialPrefs.subtype === 'pedcns_mb_wnt_shh' ? ' selected' : '') + '>髓母细胞瘤（WNT/SHH/G3/G4）</option>' +
          '<option value="pedcns_plgg_braf"' + (state.trialPrefs.subtype === 'pedcns_plgg_braf' ? ' selected' : '') + '>儿童低级别胶质瘤（BRAF/KIAA1549）</option>' +
          '<option value="pedcns_dmg_h3k27m"' + (state.trialPrefs.subtype === 'pedcns_dmg_h3k27m' ? ' selected' : '') + '>H3K27M 弥漫中线胶质瘤 / pHGG</option>' +
          '<option value="pedcns_ependymoma_gct"' + (state.trialPrefs.subtype === 'pedcns_ependymoma_gct' ? ' selected' : '') + '>室管膜瘤 / 颅咽管瘤 / 生殖细胞瘤</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / ONC201 / BRAF / WNT…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的试验快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>当前在用药物与处方医嘱原话</h2><p>原话照录，工作台不改剂量、不推荐处方</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 登记在用药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>启用于 ' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在用药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与 MDT 联络备忘</h2><p>记录主诊儿童神经外科、放疗科与内分泌随访中心</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机报告文本解析（候选核对入库）</h2><p>粘贴化验单或 MRI/听力摘要文本，在本机抽取儿童 CNS 指标候选（in_use=0），核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-26\nANC: 2.65 ×10⁹/L\nPLT: 188 ×10⁹/L\nFT4: 15.2 pmol/L\nSIOP听力分级: 1 级"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查报告摘要（' + reps.length + ' 份）</h2><p>原始报告关键原话摘录，可与指标趋势互证</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>私密感受与照护情绪区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>MDT 复诊问题清单（' + prep.length + ' 条）</h2><p>勾选并一键整理脱敏草稿，带去儿童神经外科/肿瘤科/内分泌科门诊</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.PEDCNS_LIVE_API) {
      fetch((window.PEDCNS_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-26'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建患儿档案',
        '<label class="fld"><span>患儿称呼/姓名 *</span><input name="name" required placeholder="如：朵朵"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="0" max="25" placeholder="如：6"></label>' +
        '<label class="fld"><span>简要分型标签</span><input name="tag" placeholder="如：SHH 髓母细胞瘤 / BRAF V600E pLGG"></label>' +
        '<label class="fld"><span>随访起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'pedcns-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建儿童 CNS 肿瘤随访档案', headline: v.name.trim() + ' 的本机随访档案，可陆续录入病理、MRI 与 9 组指标。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点', dashKeys: ['RAPNO_TUMOR_AREA', 'EVANS_INDEX', 'ANC', 'LANSKY_KPS_SCORE'],
            pathology: {}, mriRapnoAssessments: [], treatments: [], labs: [], endocrineGrowthLogs: [], ototoxVisionLogs: [], chemoSafetyLogs: [], neuroRehabLogs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.PEDCNS_LIVE_API) {
            fetch((window.PEDCNS_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新患儿档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建患儿档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记随访指标测量值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>测量日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>治疗阶段</span><input name="carePhase" placeholder="如：维持第 6 周期 / 双靶向 8 月"></label>' +
        '<label class="fld"><span>检查机构/备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '随访期', method: '手工登记', org: '家长自录', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录新治疗事件（同步显示于一图秀泳道）',
        '<label class="fld"><span>治疗类别 *</span><select name="courseKind">' +
          '<option value="surgery_resection">神经外科显微切除术（GTR/NTR/STR）</option>' +
          '<option value="proton_photon_csi">质子 / 光子全脑全脊髓放疗（CSI）</option>' +
          '<option value="chemo_cisplatin_vcr_cyclo">顺铂 / 长春新碱 / 环磷酰胺维持化疗</option>' +
          '<option value="targeted_braf_mek">BRAF + MEK 双靶向（达拉非尼+曲美替尼）</option>' +
          '<option value="onc201_dmg_protocol">ONC201 弥漫中线胶质瘤方案</option>' +
          '<option value="infant_chemo_hd_mtx">婴幼儿免放疗强化化疗</option>' +
          '<option value="other">其他治疗/康复事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：质子 CSI 23.4Gy / 第 7 周期化疗"></label>' +
        '<label class="fld"><span>完整方案原话</span><textarea name="regimenText" rows="2" placeholder="医嘱方案、剂量或放疗靶区原话"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（进行中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>累积剂量/器官保护备注</span><input name="cumulativeNote" placeholder="如：耳蜗剂量 18.5Gy / 顺铂调量"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, cumulativeNote: v.cumulativeNote || '', statusText: v.endDate ? '已完成' : '进行中', org: '自录' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-endocrine') {
      openDialog('登记垂体-甲状腺与生长发育随访',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>TSH (mIU/L)</span><input name="tshVal" type="number" step="0.01"></label>' +
        '<label class="fld"><span>FT4 (pmol/L)</span><input name="ft4Val" type="number" step="0.1"></label>' +
        '<label class="fld"><span>晨 8:00 皮质醇 (nmol/L)</span><input name="amCortisolVal" type="number" step="1"></label>' +
        '<label class="fld"><span>身高 (cm)</span><input name="heightCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>身高 SDS (SD)</span><input name="heightSds" type="number" step="0.01"></label>' +
        '<label class="fld"><span>IGF-1 (ng/mL)</span><input name="igf1Val" type="number" step="1"></label>' +
        '<label class="fld"><span>激素替代与随访医嘱</span><input name="hormoneReplaceNote" placeholder="先核对皮质醇再调优甲乐/rhGH"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, tshVal: v.tshVal ? Number(v.tshVal) : null, ft4Val: v.ft4Val ? Number(v.ft4Val) : null, amCortisolVal: v.amCortisolVal ? Number(v.amCortisolVal) : null, heightCm: v.heightCm ? Number(v.heightCm) : null, heightSds: v.heightSds ? Number(v.heightSds) : null, igf1Val: v.igf1Val ? Number(v.igf1Val) : null, cortisolCheckedFlag: true, hormoneReplaceNote: v.hormoneReplaceNote || '', org: '家长自录' }
          persistRecord('endocrine', rec, function (p) { p.endocrineGrowthLogs = [rec].concat(p.endocrineGrowthLogs || []) })
        })
      return
    }

    if (act === 'add-ototox') {
      openDialog('登记顺铂听力（SIOP）与视路视力',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>SIOP 听力分级（0–4）</span><input name="siopGrade" type="number" min="0" max="4"></label>' +
        '<label class="fld"><span>高频测听描述</span><input name="audiometryNote" placeholder="如：4000-8000Hz 阈值"></label>' +
        '<label class="fld"><span>最佳矫正视力 LogMAR</span><input name="visualLogmar" type="number" step="0.01"></label>' +
        '<label class="fld"><span>视野/OCT 备注</span><input name="visualFieldNote"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, siopGrade: v.siopGrade !== '' ? Number(v.siopGrade) : null, audiometryNote: v.audiometryNote || '', visualLogmar: v.visualLogmar !== '' ? Number(v.visualLogmar) : null, visualFieldNote: v.visualFieldNote || '', org: '家长自录' }
          persistRecord('ototox', rec, function (p) { p.ototoxVisionLogs = [rec].concat(p.ototoxVisionLogs || []) })
        })
      return
    }

    if (act === 'add-chemo-safety') {
      openDialog('登记骨髓耐受与发热安全日志',
        '<label class="fld"><span>日期 *</span><input name="assessedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>当前方案</span><input name="regimenDrugText" required placeholder="如：维持第 6 周期 / 双靶向"></label>' +
        '<label class="fld"><span>ANC (×10⁹/L)</span><input name="ancVal" type="number" step="0.01"></label>' +
        '<label class="fld"><span>PLT (×10⁹/L)</span><input name="pltVal" type="number" step="1"></label>' +
        '<label class="fld"><span>Hb (g/L)</span><input name="hbVal" type="number" step="1"></label>' +
        '<label class="fld"><span>处理与调量原话</span><input name="doseHoldNote"></label>',
        function (v) {
          var rec = { assessedOn: v.assessedOn || today, regimenDrugText: v.regimenDrugText, ancVal: v.ancVal ? Number(v.ancVal) : null, pltVal: v.pltVal ? Number(v.pltVal) : null, hbVal: v.hbVal ? Number(v.hbVal) : null, feverInfectionFlag: false, doseHoldNote: v.doseHoldNote || '', org: '家长自录' }
          persistRecord('chemo_safety', rec, function (p) { p.chemoSafetyLogs = [rec].concat(p.chemoSafetyLogs || []) })
        })
      return
    }

    if (act === 'add-neuro-rehab') {
      openDialog('登记 Lansky/PedsQL 与返校支持',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>Lansky/KPS 评分（0–100）</span><input name="lanskyKpsVal" type="number" min="0" max="100"></label>' +
        '<label class="fld"><span>PedsQL 总分（0–100）</span><input name="pedsqlVal" type="number" min="0" max="100"></label>' +
        '<label class="fld"><span>CMS 言语分级（0–3）</span><input name="cmsSpeechGrade" type="number" min="0" max="3"></label>' +
        '<label class="fld"><span>康复与返校 IEP 备注</span><input name="schoolIepNote"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, lanskyKpsVal: v.lanskyKpsVal ? Number(v.lanskyKpsVal) : null, pedsqlVal: v.pedsqlVal ? Number(v.pedsqlVal) : null, cmsSpeechGrade: v.cmsSpeechGrade !== '' ? Number(v.cmsSpeechGrade) : 0, schoolIepNote: v.schoolIepNote || '', rehabBalanceNote: '' }
          persistRecord('neuro_rehab', rec, function (p) { p.neuroRehabLogs = [rec].concat(p.neuroRehabLogs || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增 MDT 复诊待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联来源</span><input name="sourceRef" placeholder="如：SIOP 听力 / 身高 SDS / MRI 复查"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：MRI 复查前的心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '私密随记', body: v.body.trim(), author: '家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('登记在用药物',
        '<label class="fld"><span>药物名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>医嘱用法原话</span><input name="schedule" placeholder="如：25μg 晨起空腹"></label>' +
        '<label class="fld"><span>备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-26_头颅MRI原件.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：儿童神经肿瘤科"></label>' +
        '<label class="fld"><span>门诊/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.PEDCNS_LIVE_API) {
            fetch((window.PEDCNS_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出儿童 CNS 核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['RAPNO_TUMOR_AREA', 'EVANS_INDEX', 'SIOP_OTOTOX_GRADE', 'ANC']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.documentElement.classList.toggle('large-font', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.PEDCNS_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.PEDCNS_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.PEDCNS_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.PEDCNS_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[pedcnspal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.PEDCNS_APP) {
      window.PEDCNS_APP.state.trialRecords = t.records
      if (t.total) window.PEDCNS_APP.state.trialSnapshotTotal = t.total
      if (window.PEDCNS_APP.state.page === 'trials') window.PEDCNS_APP.render()
    }
  }).catch(function () {})
})()
