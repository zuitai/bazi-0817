/** @type {import('tailwindcss').Config} */
// ============================================================
// 文件作用：Tailwind 配置 —— 把旧项目「知命 Clarity」tokens.css 9 节 130+ 变量整体迁移为 theme token
// 使用方：  Vite 构建时扫描 src/**/*.{ts,tsx} 类名
// 对外暴露：theme.extend（颜色/字号/间距/圆角/阴影/断点/字体/布局/语义令牌）
// 真源：    D:\命理项目重构\assets\tokens.css（与 docs/规范/UI与交互规范.md §1.1 严格对齐）
// ============================================================

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // ----- §1 色彩（38 个，对齐旧项目 tokens.css）-----
      colors: {
        // 纸面
        paper: '#f8f3e8',
        'paper-soft': '#fcf8ef',
        'paper-deep': '#f0e8d8',
        'paper-sunk': '#eee7da',
        // 墨色（正文三档，全部 ≥4.5:1 于 --paper）
        ink: {
          DEFAULT: '#29322f',      // 11.9:1  标题、强调
          strong: '#202925',       // 13.5:1  仅超大标题
          secondary: '#4f5653',    // 6.8:1   次级正文
          muted: '#5f6560',        // 5.5:1   辅助说明，最小 13px
        },
        // 品牌绿（核心品牌色）
        green: {
          DEFAULT: '#1f654b',      // 6.3:1   文字/图标/描边均可
          2: '#2d7759',
          deep: '#14523e',
          soft: '#e9efe8',         // 仅背景
          line: '#9eb5a5',         // 描边（在纸底上，3.0:1）
          'line-soft': '#b8c8ba',  // 描边（在浅绿底上）
        },
        // 赭金（注意用途限制：仅描边/背景，金色文字/图标用 gold-text）
        gold: {
          DEFAULT: '#b38a43',      // 2.9:1  ✗ 禁止作文字/图标色，仅描边与背景
          text: '#76571f',         // 6.0:1  ✓ 金色语义的文字与图标一律用它
          soft: '#f3ead7',         // 仅背景
          line: '#e0cda6',         // 仅描边
          'on-dark': '#e2c489',    // 深色底上的前景色（vs green-deep ≈ 7.3:1）
        },
        'paper-on-dark': '#f2ece0', // vs green-deep ≈ 10.8:1
        // 语义色
        red: {
          DEFAULT: '#98423a',      // 5.6:1
          soft: '#f8ede6',
          line: '#dfb9ac',
        },
        blue: '#3f545d',           // 7.4:1
        // 状态语义色（与旧项目一致：success=绿、warning=金文字色、danger=红、info=蓝）
        success: '#1f654b',
        warning: '#76571f',
        danger: '#98423a',
        info: '#3f545d',
        // 五行
        wood: '#26704f',
        fire: '#98423a',
        earth: '#8a6524',
        metal: '#7d6234',
        water: '#3f545d',
        // 线条与分隔
        line: {
          DEFAULT: '#dfcfb2',
          soft: '#ebdfc8',
          strong: '#cbb180',
        },
        // 表单控件中性边界
        'control-border': '#8a8f8b',
        'control-track': '#9aa09b',
      },
      // ----- §2 字体（3 档：display 楷体 / reading 阅读 / ui UI）-----
      fontFamily: {
        // 楷体栈（display、brand、大标题）—— STKaiti/KaiTi/FangSong + 思源宋/宋体兜底
        display: ['"STKaiti"', '"KaiTi"', '"FangSong"', '"Noto Serif SC"', '"Songti SC"', 'serif'],
        // 阅读栈（正文/标题中文）—— 思源宋 SC + 宋体/微软雅黑兜底
        reading: ['"Noto Serif SC"', '"Source Han Serif SC"', '"Songti SC"', '"Microsoft YaHei"', 'serif'],
        // UI 栈（控件/小字）—— 微软雅黑 + 思源黑体 + 系统兜底
        ui: ['"Microsoft YaHei"', '"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        // 兼容别名
        serif: ['"STKaiti"', '"KaiTi"', '"FangSong"', '"Noto Serif SC"', '"Songti SC"', 'serif'],
        sans: ['"Microsoft YaHei"', '"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        ja: ['"Noto Sans JP"', '"Hiragino Sans"', '"Yu Gothic"', 'sans-serif'],
        ko: ['"Noto Sans KR"', '"Apple SD Gothic Neo"', '"Malgun Gothic"', 'sans-serif'],
      },
      // ----- §3 字号（10 档正文 + 4 档展示型 + 4 档行高）-----
      fontSize: {
        // 正文档（10 档；中文不低于 13px）
        '3xs': ['12px', { lineHeight: '1.5' }],  // 角标、徽章 —— 仅 ≤6 字短标签
        '2xs': ['13px', { lineHeight: '1.6' }],  // 辅助说明、表格内文
        xs:    ['14px', { lineHeight: '1.6' }],  // 次级正文、控件文字
        sm:    ['15px', { lineHeight: '1.6' }],  // 卡片内文
        md:    ['16px', { lineHeight: '1.7' }],  // 正文基准
        lg:    ['18px', { lineHeight: '1.55' }], // 小标题
        xl:    ['22px', { lineHeight: '1.5' }],  // 卡片标题
        '2xl': ['28px', { lineHeight: '1.35' }], // 区块标题
        // 页标题 / 首页主标题（clamp 替代多断点写法）
        '3xl': ['clamp(28px,4vw,40px)', { lineHeight: '1.25' }],    // 页标题 h1
        '4xl': ['clamp(36px,5vw,60px)', { lineHeight: '1.28' }],    // 首页 / 定价主标题
        // 展示型尺寸（产品视觉签名的刻意的排版瞬间）
        'display-brand':  ['clamp(24px,2vw,34px)',  { lineHeight: '1' }], // 品牌「知命」
        'display-card':   ['clamp(26px,2.6vw,34px)', { lineHeight: '1' }], // 卡片主标题
        'display-pillar': ['clamp(31px,3.4vw,45px)', { lineHeight: '1' }], // 四柱天干地支
        'display-figure': ['clamp(46px,5vw,68px)',  { lineHeight: '1' }], // 价格与额度数字
        // 旧项目 8 档名（兼容老调用）
        display: ['32px', { lineHeight: '1.4' }],
        h1:      ['26px', { lineHeight: '1.45' }],
        h2:      ['22px', { lineHeight: '1.5' }],
        h3:      ['18px', { lineHeight: '1.55' }],
        h4:      ['16px', { lineHeight: '1.6' }],
        'body-lg': ['15px', { lineHeight: '1.6' }],
        body:    ['14px', { lineHeight: '1.6' }],
        caption: ['13px', { lineHeight: '1.6' }],
        micro:   ['12px', { lineHeight: '1.5' }],
      },
      // ----- §4 间距（11 档，4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 80）-----
      spacing: {
        '1':  '4px',
        '2':  '8px',
        '3':  '12px',
        '4':  '16px',
        '5':  '20px',
        '6':  '24px',
        '8':  '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
        '20': '80px',
      },
      // ----- §5 圆角（5 档）-----
      borderRadius: {
        sm:   '6px',
        md:   '8px',
        lg:   '12px',
        xl:   '16px',  // 大面积容器：hero 卡、书封、弹层
        full: '999px',
      },
      // ----- §6 阴影（8 档 + sheen-top）-----
      boxShadow: {
        raised: '0 4px 14px rgba(74,55,24,.06)',
        overlay: '0 12px 30px rgba(40,48,42,.13)',
        modal: '0 20px 48px rgba(34,42,38,.18)',
        // 卡片默认投影：一层贴地接触影 + 一层扩散影
        card: '0 1px 2px rgba(74,55,24,.05), 0 8px 20px rgba(74,55,24,.07)',
        // 卡片 hover / 当前项抬起
        lifted: '0 2px 4px rgba(74,55,24,.06), 0 14px 30px rgba(74,55,24,.10)',
        // 绿色主按钮的自带投影
        green: '0 8px 18px rgba(31,101,75,.16)',
        // 纸面高光：卡片顶边的一道白，让"纸"有厚度（与 card 组合使用）
        'sheen-card': 'inset 0 1px 0 rgba(255,255,255,.62), 0 1px 2px rgba(74,55,24,.05), 0 8px 20px rgba(74,55,24,.07)',
        'sheen-lifted': 'inset 0 1px 0 rgba(255,255,255,.62), 0 2px 4px rgba(74,55,24,.06), 0 14px 30px rgba(74,55,24,.10)',
        // 旧项目 2 档名（兼容老调用）
        elevated: '0 6px 18px rgba(43,39,35,0.12)',
      },
      // ----- §7 断点（仅四档：480 / 768 / 1024 / 1280）-----
      screens: {
        sm: '480px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
      },
      // ----- §9 语义令牌 —— 借 maxWidth 提供 shell / reading / form 等布局常量 -----
      maxWidth: {
        shell: '1440px',
        reading: '760px',  // 中文最佳行宽 ≈ 40 字
        form: '760px',
        'workspace-left': '240px',
        'workspace-right': '280px',
        'gutter-64': '64px',
        'gutter-28': '28px',
        'gutter-24': '24px',
      },
      // ----- 头部高度 / 底部高度等布局常量（minHeight）-----
      minHeight: {
        header: '76px',     // ≤1023px 由媒体查询改为 68px
        'header-md': '68px',
        'bottom-nav': '72px',
        notice: '38px',
        'avatar-sm': '34px',
        'avatar-md': '44px',
        tap: '44px',        // 触控最小尺寸
        btn: '50px',
        'btn-sm': '40px',
        'mobile-btn': '52px',
      },
      // ----- 行高语义值（与 §3 行高对齐）-----
      lineHeight: {
        tight: '1.35',
        snug: '1.55',
        normal: '1.7',
        loose: '1.9',
      },
      // ----- 当前项标记条厚度（导航下划线、底部导航、时间轴当前格）-----
      borderWidth: {
        marker: '3px',
      },
    },
  },
  plugins: [],
}
