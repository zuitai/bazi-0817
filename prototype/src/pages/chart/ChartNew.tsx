// ============================================================
// 文件作用：创建命盘页（1:1 复刻旧项目 onboarding.html）
// 使用方：  路由 /chart/new
// 对外暴露：<ChartNew>
// 纪律：    onboarding-page / onboarding-main / flow-toolbar / onboarding-layout / page-heading / flow-mode / create-context / form-card / form-card h2 .step-no / field-row / field-shell / accuracy-options / topic-options / privacy-callout / onboarding-guide / preview-pillars / fact / element-bars 全部 1:1 复刻
// 扩展：    表单改为受控 + onSubmit 校验（无原生 action，SPA 内跳转）；D5 高级选项折叠区绑定 mocks/chartForm；动态日期上限；
//           校验错误内联到对应字段旁并自动聚焦首个出错字段（不再集中底部 form-status）；
//           选城市联动时区、真太阳时校正按城市/经度显示不同预设值（标注示意）；
//           「不确定时辰」勾选后预览时柱置灰显示 —；性别「不填」时预览隐藏起运两行；
//           侧栏为「示意预览」：四柱/五行是固定示意数据（README 明确原型不接 bazi-core），提交后才由引擎实算；
//           信息减负批次G2（2026-08-22）：>40 字帮助文字收纳（性别/时辰未知/手动经度内联只留短句，
//           详细收 FoldNote 或 title 悬浮；真太阳时说明卡改 FoldNote 默认折叠）；双 CTA 收敛为
//           表单尾唯一「生成命盘」primary + 「名人命盘参考」降文字链接（移动端固定底栏保留提交按钮）；
//           侧栏 facts 删除与表单逐字镜像的四行（出生日期/时间/出生地/真太阳时），只留表单给不出的增量结论；
//           页脚「已创建 N 份命盘」切 mocks/charts.ts 真源（chartCount，律六）
// ============================================================

import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { timezoneOptions, ziShiOptions, nianJieOptions, yueJieOptions } from '../../mocks/chartForm'
import { chartCount } from '../../mocks/charts'
import { Icon } from '../../components/ui/Icon'
import { LockIcon } from '../../components/ui/LockIcon'
import { FoldNote } from '../../components/ui/FoldNote'

// 城市 → 时区映射：选中城市后自动跟随（海外城市各归各的时区）
const CITY_TIMEZONE: Record<string, string> = {
  东京: 'Asia/Tokyo',
  洛杉矶: 'America/Los_Angeles',
  香港: 'Asia/Hong_Kong',
  台北: 'Asia/Taipei',
}

// 时区 → 中央经线（用于手动经度时估算真太阳时校正分钟数）
const TIMEZONE_CENTRAL_LONGITUDE: Record<string, number> = {
  'Asia/Shanghai': 120,
  'Asia/Hong_Kong': 120,
  'Asia/Taipei': 120,
  'Asia/Tokyo': 135,
  'Asia/Seoul': 135,
  'Europe/London': 0,
  'America/New_York': -75,
  'America/Los_Angeles': -120,
}

// 城市 → 真太阳时校正预设分钟数（按 (当地经度 − 时区中央经线) × 4 分钟估算）。
// 原型阶段为固定预设值，真实产品由引擎按精确经纬度与均时差计算
const CITY_SOLAR_MINUTES: Record<string, number> = {
  北京: -14, 天津: -11, 上海: 6, 杭州: 1, 苏州: 2, 南京: -5, 青岛: 2, 郑州: -26,
  武汉: -23, 长沙: -28, 广州: -27, 深圳: -24, 福州: -3, 厦门: -8, 成都: -64,
  重庆: -54, 西安: -44, 昆明: -69, 沈阳: 14, 哈尔滨: 26, 香港: -23, 台北: 6,
  东京: 19, 洛杉矶: 7,
}

// 关注主题选项（受控多选，至少选一项）
const TOPIC_OPTIONS = [
  { v: 'career', label: '事业与方向' },
  { v: 'rhythm', label: '节奏与压力' },
  { v: 'relation', label: '关系与协作' },
  { v: 'wealth', label: '资源与财务' },
  { v: 'health', label: '健康与精力' },
  { v: 'choice', label: '职业选择' },
]

export function ChartNew() {
  const navigate = useNavigate()
  // 受控表单值：姓名/日期/时间/城市/时区/经度 与 高级规则
  const [personName, setPersonName] = useState('林遥')
  const [birthDate, setBirthDate] = useState('1994-08-17')
  const [birthTime, setBirthTime] = useState('08:00')
  const [birthCity, setBirthCity] = useState('杭州')
  const [timezone, setTimezone] = useState('Asia/Shanghai')
  const [manualLongitude, setManualLongitude] = useState('')
  const [timeUnknown, setTimeUnknown] = useState(false)
  const [solarCorrection, setSolarCorrection] = useState(true)
  const [manualCity, setManualCity] = useState(false)
  // 性别受控：「不填」时预览隐藏起运两行（大运依赖性别顺逆排）
  const [gender, setGender] = useState<'female' | 'male' | 'none'>('female')
  // 关注主题受控：至少保留一项，清空最后一项时给出提示
  const [topics, setTopics] = useState<string[]>(['career', 'rhythm'])
  const [topicsError, setTopicsError] = useState('')
  // D5 高级规则：子时换日 / 年界线 / 月界线（默认夜子时 + 立春 + 节气）
  const [ziShiRule, setZiShiRule] = useState('yezishi')
  const [nianJieRule, setNianJieRule] = useState('lichun')
  const [yueJieRule, setYueJieRule] = useState('jieqi')
  // 内联校验错误：键为字段 id，值为提示文案
  const [errors, setErrors] = useState<Record<string, string>>({})

  // 出生日期上限：今天（动态，避免硬编码 2026-12-31）
  const today = new Date().toISOString().slice(0, 10)
  const MIN_DATE = '1900-01-01'

  // —— 真太阳时校正分钟数（示意） ——
  // 选了列表城市 → 用该城市预设；手动经度 → 按「(经度 − 所选时区中央经线) × 4 分钟」实时估算
  const solarMinutes = manualCity
    ? (() => {
        const lng = parseFloat(manualLongitude)
        if (Number.isNaN(lng)) return null
        const central = TIMEZONE_CENTRAL_LONGITUDE[timezone] ?? 120
        return Math.round((lng - central) * 4)
      })()
    : (CITY_SOLAR_MINUTES[birthCity] ?? -14)
  // 分钟数展示文案（正数带 +、无效值显示 —）：真太阳时 FoldNote 的折叠标题与正文共用
  const solarMinutesLabel = solarMinutes === null ? '—' : solarMinutes > 0 ? `+${solarMinutes}` : String(solarMinutes)

  // D5 所选规则的展示文案（满足"盘面标注所用规则"规范精神）
  const ziShiLabel = ziShiOptions.find((o) => o.value === ziShiRule)?.label ?? ziShiRule
  const nianJieLabel = nianJieOptions.find((o) => o.value === nianJieRule)?.label ?? nianJieRule
  const yueJieLabel = yueJieOptions.find((o) => o.value === yueJieRule)?.label ?? yueJieRule

  // 清空重填：受控字段回到默认初始值，同时清空错误
  const handleReset = () => {
    setPersonName('林遥')
    setBirthDate('1994-08-17')
    setBirthTime('08:00')
    setBirthCity('杭州')
    setTimezone('Asia/Shanghai')
    setManualLongitude('')
    setTimeUnknown(false)
    setSolarCorrection(true)
    setManualCity(false)
    setGender('female')
    setTopics(['career', 'rhythm'])
    setZiShiRule('yezishi')
    setNianJieRule('lichun')
    setYueJieRule('jieqi')
    setErrors({})
    setTopicsError('')
  }

  /** 设置单个字段的内联错误；传空串表示清除 */
  const setFieldError = (field: string, message: string) => {
    setErrors((prev) => {
      const next = { ...prev }
      if (message) next[field] = message
      else delete next[field]
      return next
    })
  }

  // 出生日期即时代校验：选未来日期立即在日期字段旁提示
  const handleDateChange = (v: string) => {
    setBirthDate(v)
    if (v && v >= MIN_DATE && v > today) {
      setFieldError('birth-date', `出生日期不能晚于今天（${today}）`)
    } else {
      setFieldError('birth-date', '')
    }
  }

  // 选派城市：联动时区（海外城市归各自时区）；切到手动经度时保持当前时区不变
  const changeCity = (v: string) => {
    setBirthCity(v)
    setManualCity(v === '__manual__')
    const linkedTz = CITY_TIMEZONE[v]
    if (!manualCity && linkedTz) setTimezone(linkedTz)
  }

  // 关注主题开关：至少保留一项；试图取消最后一项时提示且不执行
  const toggleTopic = (v: string) => {
    if (topics.includes(v)) {
      if (topics.length === 1) {
        setTopicsError('请至少选择一个关注主题')
        return
      }
      setTopics(topics.filter((t) => t !== v))
    } else {
      setTopics([...topics, v])
    }
    setTopicsError('')
  }

  // 提交校验：逐字段生成内联错误，聚焦第一个出错字段；全部通过后跳转演示命盘
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!personName.trim()) next['person-name'] = '请填写姓名或称呼'
    if (!birthDate) next['birth-date'] = '请选择出生日期'
    else if (birthDate < MIN_DATE) next['birth-date'] = '出生日期不能早于 1900-01-01'
    else if (birthDate > today) next['birth-date'] = '出生日期不能晚于今天'
    if (!timeUnknown && !birthTime) next['birth-time'] = '请选择出生时间，或勾选「不确定具体时辰」'
    if (!birthCity) next['birth-city'] = '请选择出生城市'
    if (manualCity && !manualLongitude.trim()) next['manual-longitude'] = '请填写出生地经度'
    if (!timezone) next['timezone'] = '请选择出生地时区'
    setErrors(next)
    const firstErrorField = Object.keys(next)[0]
    if (firstErrorField) {
      document.getElementById(firstErrorField)?.focus()
      return
    }
    // 成功：跳转到演示命盘
    navigate('/chart/demo')
  }

  return (
    <div className="onboarding-page">
      <main className="onboarding-main desktop-shell">
        <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
        <div className="onboarding-content">
          <div className="flow-toolbar">
            <Link to="/me"><Icon name="back" size={14} />返回我的空间</Link>
            <span className="flow-progress">新建命盘 · 一页填完</span>
            <Link to="/chart/demo">我的命盘</Link>
          </div>
          <div className="onboarding-layout">
            <section className="onboarding-flow">
              <div className="page-heading">
                <h1>创建命盘</h1>
                <p>填完出生信息约 1 分钟。提交后由排盘引擎在你的浏览器里实算四柱、五行与大运，生成后保存到你的账户，可在「我的命盘」随时切换查看。</p>
                <span className="flow-mode">本地计算 · 出生信息不上传服务器</span>
              </div>

              {/* 步骤区与表单卡的间距 ≥24px（质感轮 item9）：legacy 20px 用 Tailwind mb-6 覆盖为 24px（8 倍数） */}
              <div className="create-context mb-6">
                <div><strong>已按你的账户资料预填</strong><span>为家人、伴侣或客户创建时，把下面的信息改成对方的即可。</span></div>
                <button className="btn btn-small" id="reset-form" type="button" onClick={handleReset}>清空重填</button>
              </div>

              <form className="paper-card form-card" id="chart-form" noValidate onSubmit={handleSubmit}>
                <p className="required-note"><span className="required-mark" aria-hidden="true">*</span> 为必填信息</p>

                <h2><span className="step-no">1</span>这份命盘属于谁</h2>
                <p className="form-section-note">姓名与关系只用于在「我的命盘」里区分不同的人，不参与排盘计算。</p>
                <div className="field-row">
                  <div className="field-group">
                    <label className="field-label" htmlFor="person-name">姓名或称呼 <span className="required-mark" aria-hidden="true">*</span></label>
                    <div className="field-shell"><Icon name="user" /><input className="field-input" id="person-name" name="personName" type="text" maxLength={20} autoComplete="off" aria-describedby={`person-name-help${errors['person-name'] ? ' person-name-error' : ''}`} aria-invalid={errors['person-name'] ? true : undefined} value={personName} onChange={(e) => { setPersonName(e.target.value); setFieldError('person-name', '') }} required /><span /></div>
                    <p className="field-help" id="person-name-help">用于命盘列表与报告标题，例如「陈慧兰」。</p>
                    <p className="field-error" id="person-name-error">{errors['person-name']}</p>
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="relation">关系 <span className="required-mark" aria-hidden="true">*</span></label>
                    <div className="field-shell"><Icon name="heart" /><select className="field-select" id="relation" name="relation" aria-describedby="relation-help" required defaultValue="self">
                      <option value="self">我自己</option>
                      <option value="family">家人</option>
                      <option value="partner">伴侣</option>
                      <option value="client">客户</option>
                      <option value="friend">朋友</option>
                    </select><Icon name="chevron-down" size={16} /></div>
                    <p className="field-help" id="relation-help">关系标签会显示在命盘列表里，便于快速找人。</p>
                  </div>
                </div>

                <fieldset aria-describedby="gender-help">
                  <legend>性别 <span className="required-mark" aria-hidden="true">*</span></legend>
                  <div className="accuracy-options gender-options">
                    <label className="accuracy-option"><input className="accuracy-radio" type="radio" name="gender" value="female" checked={gender === 'female'} onChange={() => setGender('female')} /><span className="accuracy-content"><strong>女</strong></span></label>
                    <label className="accuracy-option"><input className="accuracy-radio" type="radio" name="gender" value="male" checked={gender === 'male'} onChange={() => setGender('male')} /><span className="accuracy-content"><strong>男</strong></span></label>
                    <label className="accuracy-option"><input className="accuracy-radio" type="radio" name="gender" value="none" checked={gender === 'none'} onChange={() => setGender('none')} /><span className="accuracy-content"><strong>不填</strong><small>不排大运</small></span></label>
                  </div>
                  {/* 信息减负批次G2（律三）：内联只留 ≤40 字短句（承载 fieldset 的 aria-describedby）；完整顺逆规则收进 FoldNote 默认折叠 */}
                  <p className="accuracy-help" id="gender-help">大运顺排／逆排由年干阴阳与性别共同决定；选「不填」则跳过大运。</p>
                  <FoldNote title="大运顺逆的完整规则">
                    <p>阳年男、阴年女顺排；阴年男、阳年女逆排——这是排盘规则的一部分。选「不填」则跳过大运，四柱与五行不受影响。</p>
                  </FoldNote>
                </fieldset>

                <div className="form-divider" />
                <h2><span className="step-no">2</span>出生时间</h2>
                <p className="form-section-note">日主（「我」）由出生日决定；时辰决定时柱，并影响起运岁数的精度。</p>
                <div className="field-row">
                  <div className="field-group">
                    <label className="field-label" htmlFor="birth-date">出生日期 <span className="required-mark" aria-hidden="true">*</span></label>
                    <div className="field-shell"><Icon name="calendar" /><input className="field-input" id="birth-date" name="birthDate" type="date" min={MIN_DATE} max={today} aria-describedby={`birth-date-help${errors['birth-date'] ? ' birth-date-error' : ''}`} aria-invalid={errors['birth-date'] ? true : undefined} value={birthDate} onChange={(e) => handleDateChange(e.target.value)} required /><span /></div>
                    <p className="field-help" id="birth-date-help">填公历日期；年柱以立春换年，由引擎自动处理。</p>
                    <p className="field-error" id="birth-date-error">{errors['birth-date']}</p>
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="birth-time">出生时间 <span className="required-mark" aria-hidden="true">*</span></label>
                    <div className="field-shell"><Icon name="clock" /><input className="field-input" id="birth-time" name="birthTime" type="time" aria-describedby={`birth-time-help${errors['birth-time'] ? ' birth-time-error' : ''}`} aria-invalid={errors['birth-time'] ? true : undefined} value={birthTime} onChange={(e) => { setBirthTime(e.target.value); setFieldError('birth-time', '') }} required disabled={timeUnknown} /><span /></div>
                    <p className="field-help" id="birth-time-help">用出生证明或医院记录上的钟表时间最准。</p>
                    <p className="field-error" id="birth-time-error">{errors['birth-time']}</p>
                    <p className={`inline-check${timeUnknown ? ' is-on' : ''}`}><input id="time-unknown" name="timeUnknown" type="checkbox" aria-describedby="time-unknown-help" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} /><label htmlFor="time-unknown">不确定具体时辰</label></p>
                    {/* 信息减负批次G2（律三）：勾选后的详细说明并入此条件反馈块（只在勾选时出现，不常驻正文流） */}
                    <p className="field-degrade" data-time-degrade hidden={!timeUnknown}>{timeUnknown ? '已按未知时辰生成：年月日三柱与五行结构照常，时柱留空，时柱十神与起运月数一并跳过。之后想补时辰，可在命盘详情里编辑。' : ''}</p>
                    <p className="field-help" id="time-unknown-help">勾选后跳过时柱及依赖它的推断，年月日三柱与五行照常生成。</p>
                  </div>
                </div>

                <fieldset id="accuracy-fieldset" aria-describedby="accuracy-help">
                  <legend>出生时间准确度</legend>
                  <div className="accuracy-options">
                    <label className="accuracy-option"><input className="accuracy-radio" type="radio" name="timeAccuracy" value="exact" defaultChecked /><span className="accuracy-content"><strong>准确</strong><small>在 10 分钟内</small></span></label>
                    <label className="accuracy-option"><input className="accuracy-radio" type="radio" name="timeAccuracy" value="approximate" /><span className="accuracy-content"><strong>大概</strong><small>约 10–60 分钟</small></span></label>
                    <label className="accuracy-option"><input className="accuracy-radio" type="radio" name="timeAccuracy" value="uncertain" /><span className="accuracy-content"><strong>不确定</strong><small>超过 60 分钟</small></span></label>
                  </div>
                  <p className="accuracy-help" id="accuracy-help">准确度写进报告的判断依据：时刻越接近节气或时辰交界，越需要标注这一点。</p>
                </fieldset>

                <div className="form-divider" />
                <h2><span className="step-no">3</span>出生城市与真太阳时</h2>
                <p className="form-section-note">城市决定经度，经度加均时差得到真太阳时——这让出生时刻贴近当地日照，靠近时辰交界时会直接改变时柱。</p>

                <div className="field-group">
                  <label className="field-label" htmlFor="birth-city">出生城市 <span className="required-mark" aria-hidden="true">*</span></label>
                  <div className="field-shell"><Icon name="pin" /><select className="field-select" id="birth-city" name="birthCity" aria-describedby={`birth-city-help${errors['birth-city'] ? ' birth-city-error' : ''}`} aria-invalid={errors['birth-city'] ? true : undefined} required value={birthCity} onChange={(e) => changeCity(e.target.value)}>
                    <optgroup label="中国内地">
                      <option value="北京">北京</option><option value="天津">天津</option><option value="上海">上海</option>
                      <option value="杭州">杭州</option><option value="苏州">苏州</option><option value="南京">南京</option>
                      <option value="青岛">青岛</option><option value="郑州">郑州</option><option value="武汉">武汉</option>
                      <option value="长沙">长沙</option><option value="广州">广州</option><option value="深圳">深圳</option>
                      <option value="福州">福州</option><option value="厦门">厦门</option><option value="成都">成都</option>
                      <option value="重庆">重庆</option><option value="西安">西安</option><option value="昆明">昆明</option>
                      <option value="沈阳">沈阳</option><option value="哈尔滨">哈尔滨</option>
                    </optgroup>
                    <optgroup label="中国港澳台">
                      <option value="香港">香港</option><option value="台北">台北</option>
                    </optgroup>
                    <optgroup label="海外">
                      <option value="东京">东京</option><option value="洛杉矶">洛杉矶</option>
                    </optgroup>
                    <optgroup label="其他"><option value="__manual__">列表里没有 · 手动输入经度</option></optgroup>
                  </select><Icon name="chevron-down" size={16} /></div>
                  <p className="field-help" id="birth-city-help" data-city-note>选中城市后，下方会显示按该城市经度算出的真太阳时校正分钟数。</p>
                  <p className="field-error" id="birth-city-error">{errors['birth-city']}</p>
                </div>

                {manualCity && (
                  <div className="field-group" id="manual-longitude-group">
                    <label className="field-label" htmlFor="manual-longitude">出生地经度 <span className="required-mark" aria-hidden="true">*</span></label>
                    <div className="field-shell"><Icon name="pin" /><input className="field-input" id="manual-longitude" name="manualLongitude" type="number" inputMode="decimal" step="0.01" min="-180" max="180" placeholder="120.15" aria-describedby={`manual-longitude-help${errors['manual-longitude'] ? ' manual-longitude-error' : ''}`} aria-invalid={errors['manual-longitude'] ? true : undefined} value={manualLongitude} onChange={(e) => { setManualLongitude(e.target.value); setFieldError('manual-longitude', '') }} /><span /></div>
                    {/* 信息减负批次G2（律三）：内联只留 ≤40 字短句；低频补充（读经度方法 / 留空口径 / 海外示例）收进 title 悬浮 */}
                    <p className="field-help" id="manual-longitude-help" title="地图应用里长按出生地即可读到经度；留空则按所选时区的中央经线计算（海外示例：洛杉矶 -118.24）。">东经填正数、西经填负数，保留两位小数（例：杭州 120.15）。</p>
                    <p className="field-error" id="manual-longitude-error">{errors['manual-longitude']}</p>
                  </div>
                )}

                <div className="field-group">
                  <label className="field-label" htmlFor="timezone">出生地时区 <span className="required-mark" aria-hidden="true">*</span></label>
                  <div className="field-shell"><Icon name="clock" /><select className="field-select" id="timezone" name="timezone" aria-describedby={`timezone-help${errors['timezone'] ? ' timezone-error' : ''}`} aria-invalid={errors['timezone'] ? true : undefined} required value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                    {timezoneOptions.map((z) => <option key={z.value} value={z.value}>{z.label}</option>)}
                  </select><Icon name="chevron-down" size={16} /></div>
                  <p className="field-help" id="timezone-help">选择城市时会自动跟随，跨境出生可以手动改。</p>
                  <p className="field-error" id="timezone-error">{errors['timezone']}</p>
                </div>

                <div className="switch-row">
                  <label className="switch-label" htmlFor="solar-correction">使用真太阳时校正</label>
                  <label className="switch-control">
                    <input className="switch-input" id="solar-correction" name="solarCorrection" type="checkbox" role="switch" checked={solarCorrection} onChange={(e) => setSolarCorrection(e.target.checked)} />
                    <span className="switch-track" aria-hidden="true" />
                  </label>
                </div>
                {/* 信息减负批次G2（律三）：原两行常驻说明卡改为默认折叠的 FoldNote；
                    折叠标题携带开关状态回执（校正分钟数随城市/经度变化，示意预设，不再全城写死 -14） */}
                <FoldNote title={solarCorrection ? `真太阳时校正 · 已开启，修正约 ${solarMinutesLabel} 分钟（示意）` : '真太阳时校正 · 未开启'}>
                  <p>{solarCorrection
                    ? `当前已开启，按经度与均时差修正约 ${solarMinutesLabel} 分钟（示意值），时柱以校正后的时刻为准。`
                    : '当前未开启，直接使用所选时区的钟表时间排时柱；开启后按经度与均时差换算当地真太阳时。'}</p>
                  <p>真太阳时把钟表时间换算为当地日照时刻，出生时刻靠近时辰交界时可能直接改变时柱。</p>
                </FoldNote>

                <details className="advanced-rules" aria-describedby="advanced-rules-note">
                  <summary>高级选项（排盘规则）</summary>
                  <p className="advanced-rules-hint" id="advanced-rules-note">默认：夜子时 + 立春 + 节气。</p>
                  <div className="advanced-rules-grid">
                    <div className="field-group">
                      <label className="field-label" htmlFor="zishi-rule">子时换日流派</label>
                      <div className="field-shell"><select className="field-select" id="zishi-rule" name="zishiRule" value={ziShiRule} onChange={(e) => setZiShiRule(e.target.value)}>
                        {ziShiOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select><Icon name="chevron-down" size={16} /></div>
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="nianjie-rule">年干支界线</label>
                      <div className="field-shell"><select className="field-select" id="nianjie-rule" name="nianJieRule" value={nianJieRule} onChange={(e) => setNianJieRule(e.target.value)}>
                        {nianJieOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select><Icon name="chevron-down" size={16} /></div>
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="yuejie-rule">月干支界线</label>
                      <div className="field-shell"><select className="field-select" id="yuejie-rule" name="yueJieRule" value={yueJieRule} onChange={(e) => setYueJieRule(e.target.value)}>
                        {yueJieOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select><Icon name="chevron-down" size={16} /></div>
                    </div>
                  </div>
                  <p className="advanced-rules-status" data-rule-status aria-live="polite">当前规则：{ziShiLabel} · {nianJieLabel} · {yueJieLabel}</p>
                </details>

                <div className="form-divider" />
                <h2><span className="step-no">4</span>关注主题（可多选）</h2>
                <p className="form-section-note">会影响报告章节的排序与展开优先级。</p>
                <fieldset aria-describedby={`topics-error`}>
                  <legend className="sr-only">关注主题</legend>
                  {/* 表单节奏 8 倍数归位（质感轮 item9）：选项间距 10px → 12px（--item-gap 档） */}
                  <div className="topic-options gap-3">
                    {TOPIC_OPTIONS.map((t) => (
                      <label className="topic-option" key={t.v}>
                        {/* 受控多选：至少保留一项（见 toggleTopic） */}
                        <input className="topic-input" type="checkbox" name="focus" value={t.v} checked={topics.includes(t.v)} onChange={() => toggleTopic(t.v)} />
                        <span className="topic-content">
                          <span className="topic-box" aria-hidden="true"><Icon name="check" size={12} /></span>
                          {t.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className="field-error" id="topics-error" aria-live="polite">{topicsError}</p>
                </fieldset>

                <div className="privacy-callout">
                  <div className="privacy-icon"><LockIcon size={18} /></div>
                  <div><strong>排盘在你的设备上完成</strong><p>出生日期、时间与经度只在浏览器本地参与计算，不上传服务器。生成的命盘会保存到你的账户，可在「我的命盘」查看、编辑或删除。</p></div>
                </div>
                {/* 信息减负批次G2（律二）：表单尾只保留唯一「生成命盘」primary；
                    「名人命盘参考」降为第三级文字链接（入口不减，形态降级；全页仅此一处） */}
                <div className="desktop-form-actions">
                  <Link className="form-text-link" to="/celebrity">名人命盘参考</Link>
                  <button className="btn btn-primary" type="submit">生成命盘<Icon name="arrow" size={15} /></button>
                </div>
                {/* 律六：已创建份数从 mocks/charts.ts 真源派生（chartCount=4），不再页面写死 */}
                <p className="form-footnote">已为你创建 <strong>{chartCount}</strong> 份命盘 · 年度会员不限份数</p>
              </form>
            </section>

            <aside className="onboarding-guide" aria-label="示意命盘预览">
              {/* 侧栏为「示意预览」：四柱/五行/起运是固定示意数据，
                  不再承诺"实时重算"（那与写死的展示值自相矛盾）；提交后才由引擎实算 */}
              <section className="paper-card guide-card live-preview" aria-live="polite">
                <h2>示意预览</h2>
                {/* 信息减负批次G2（律一）：不再逐字镜像表单输入，改为说明示意性质；facts 只保留表单给不出的增量结论 */}
                <p>四柱、五行与下方关键结论均为固定示意数据，点击「生成命盘」后由排盘引擎按你填写的信息实算。</p>
                <p className="preview-subhead"><span>四柱（示意）</span><span>提交后实算</span></p>
                <div className="preview-pillars" data-preview-pillars>
                  <div className="preview-pillar is-day"><span className="preview-pillar-label">日柱</span><span className="preview-pillar-pair"><span className="wood">乙</span><span className="water">亥</span></span><span className="preview-pillar-tag">日主</span></div>
                  <div className="preview-pillar"><span className="preview-pillar-label">年柱</span><span className="preview-pillar-pair"><span className="wood">甲</span><span className="earth">戌</span></span></div>
                  <div className="preview-pillar"><span className="preview-pillar-label">月柱</span><span className="preview-pillar-pair"><span className="water">壬</span><span className="metal">申</span></span></div>
                  {/* 不确定时辰：时柱置灰显示占位符（is-pending 虚线样式），不再显示写死的庚辰 */}
                  <div className={`preview-pillar${timeUnknown ? ' is-pending' : ''}`}>
                    <span className="preview-pillar-label">时柱</span>
                    <span className="preview-pillar-pair">{timeUnknown ? <><span>—</span><span>—</span></> : <><span className="metal">庚</span><span className="earth">辰</span></>}</span>
                  </div>
                </div>
                <dl className="preview-facts" data-preview-facts>
                  {/* 信息减负批次G2（律一）：出生日期/时间/出生地/真太阳时四行与表单一一镜像，已删除；
                      保留的均为表单本身给不出的增量结论（日主/月令/时辰/起运/首步大运） */}
                  <div className="is-key"><dt>日主</dt><dd>乙木（示意）</dd></div>
                  <div className="is-key"><dt>月令</dt><dd>申金（示意）</dd></div>
                  <div><dt>时辰</dt><dd>{timeUnknown ? '—' : '辰时 07:00–09:00'}</dd></div>
                  {/* 性别「不填」→ 不排大运，预览隐藏起运两行 */}
                  {gender !== 'none' && (
                    <>
                      <div><dt>起运</dt><dd>3 岁 1 个月 · 逆排（示意）</dd></div>
                      <div><dt>首步大运</dt><dd>癸未（3–12 岁）· 示意</dd></div>
                    </>
                  )}
                </dl>
                <div data-preview-elements-wrap>
                  <p className="preview-subhead"><span>五行分布（示意）</span><span data-preview-strength>日主木 · 结构偏弱</span></p>
                  <div className="element-bars" data-preview-elements>
                    {[
                      { e: '木', v: 21.9 }, { e: '火', v: 1.6 }, { e: '土', v: 21.9 },
                      { e: '金', v: 29.7 }, { e: '水', v: 25.0 },
                    ].map((r) => (
                      <div className="element-row" key={r.e}>
                        <span className={`element-name ${r.e === '木' ? 'wood' : r.e === '火' ? 'fire' : r.e === '土' ? 'earth' : r.e === '金' ? 'metal' : 'water'}`}>{r.e}</span>
                        <span className="element-track" aria-hidden="true"><span className="element-fill" style={{ width: `${r.v}%`, background: r.e === '木' ? 'var(--wood)' : r.e === '火' ? 'var(--fire)' : r.e === '土' ? 'var(--earth)' : r.e === '金' ? 'var(--metal)' : 'var(--water)' }} /></span>
                        <span className="element-value">{r.v}%</span>
                      </div>
                    ))}
                  </div>
                  <p className="preview-boundary">条形长度呈现结构层次，不是旺衰百分比。</p>
                </div>
                <p className="preview-warning" data-preview-warning>{timeUnknown ? '已按未知时辰处理：时柱与依赖时柱的推断将跳过。' : ''}</p>
              </section>

              <section className="paper-card guide-card">
                <h2>这份结果怎么来的</h2>
                <div className="guide-list">
                  <div className="guide-item"><span className="guide-no">1</span><div><strong>四柱与五行：按规则实算</strong><span>年柱以立春换年、月柱以十二节换月、日柱 23:00 换日、时柱用五鼠遁，可与任意排盘工具逐项核对。</span></div></div>
                  <div className="guide-item"><span className="guide-no">2</span><div><strong>大运：由年干阴阳与性别定顺逆</strong><span>起运岁数按出生到相邻节气的天数三日折一年推算，报告第 09 章会引用算出的大运干支。</span></div></div>
                  <div className="guide-item"><span className="guide-no">3</span><div><strong>报告：10 章按你选的主题排序</strong><span>生成后可直接阅读，勾选的关注主题决定章节顺序与默认展开的位置。</span></div></div>
                </div>
              </section>

              <section className="paper-card guide-trust">
                <Icon name="scale" size={22} />
                <div>
                  <strong>分析边界</strong>
                  <p>日主只表示分析从哪个天干开始，不等于固定性格；五行条形呈现结构层次，不能据此推导吉凶或具体事件。报告给的是判断依据与可执行做法。</p>
                </div>
              </section>
            </aside>
          </div>
        </div>
      </main>

      {/* 信息减负批次G2（律二）：移动端固定底栏（桌面隐藏）收敛为通栏唯一提交 primary；
          名人参考入口由表单尾文字链接承载，不再在底栏重复 */}
      <footer className="onboarding-actions">
        <button className="btn btn-primary" type="submit" form="chart-form">生成命盘<Icon name="arrow" size={15} /></button>
      </footer>
    </div>
  )
}
