/**
 * data.js —— 全站数据层
 * ------------------------------------------------------------------
 * 作用：
 *   1. 存放文章的「本地 JSON 数据源」（种子数据 DEFAULT_ARTICLES）；
 *   2. 封装文章 / 留言的增、删、改、查（CRUD）与本地持久化（localStorage）；
 *   3. 提供通用工具函数（转义、日期格式化、读取 URL 参数等）。
 * 说明：前台展示、后台管理均通过本文件读写同一份数据，保证数据一致。
 */

/* ============================ 1. 文章种子数据（本地 JSON） ============================ */
// 数据结构与 json 一致：可整体替换为 fetch('data/articles.json') 的返回结果。
const DEFAULT_ARTICLES = [
  {
    id: 'a1',
    title: '从零开始：HTML 语义化标签的正确用法',
    category: '前端基础',
    author: '小林同学',
    date: '2026-11-02',
    cover: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=clean%20minimal%20code%20editor%20screen%20with%20HTML%20tags%2C%20soft%20indigo%20lighting%2C%20modern%20flat%20illustration&image_size=landscape_16_9',
    summary: '语义化不是「换个标签」，而是让结构与含义一致。本文用一个真实页面案例，讲解 header、nav、main、article、section、footer 的取舍。',
    tags: ['HTML', '语义化', '结构'],
    content:
      '<p>写 HTML 时，很多人习惯用 <code>&lt;div&gt;</code> 解决一切。但语义化标签能让浏览器、搜索引擎和屏幕阅读器更好地理解我们的页面。</p>' +
      '<h3>为什么要语义化</h3>' +
      '<ul><li>结构清晰，便于维护；</li><li>有利于 SEO 与无障碍访问；</li><li>团队协作时沟通成本更低。</li></ul>' +
      '<h3>常见标签的取舍</h3>' +
      '<p>页面顶部用 <code>&lt;header&gt;</code>，导航用 <code>&lt;nav&gt;</code>，主体内容用 <code>&lt;main&gt;</code>，一篇独立内容用 <code>&lt;article&gt;</code>，主题分区用 <code>&lt;section&gt;</code>，页脚用 <code>&lt;footer&gt;</code>。</p>' +
      '<blockquote>结构、表现、行为相分离：结构交给 HTML，表现交给 CSS，行为交给 JavaScript。</blockquote>' +
      '<p>当标签的语义与内容匹配时，代码本身就成了一份文档。</p>'
  },
  {
    id: 'a2',
    title: 'CSS 变量 + Flex/Grid，搭出统一的博客视觉',
    category: 'CSS 布局',
    author: '小林同学',
    date: '2026-11-15',
    cover: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=abstract%20css%20grid%20and%20flexbox%20diagram%2C%20indigo%20and%20cyan%20gradient%2C%20minimal%20tech%20poster&image_size=landscape_16_9',
    summary: '用一个 :root 里的变量表统一全站配色与圆角，再用 Grid 布局卡片、Flex 布局导航，风格统一又易于调整。',
    tags: ['CSS', 'Grid', 'Flex', '变量'],
    content:
      '<p>统一的视觉来自统一的「设计变量」。把它们集中写在 <code>:root</code> 里，改一处即可全站生效。</p>' +
      '<pre><code>:root{\n  --primary:#4f46e5;\n  --radius:14px;\n  --shadow:0 4px 20px rgba(0,0,0,.06);\n}</code></pre>' +
      '<p>列表页用 Grid 自适应排列卡片，导航与页脚则用 Flex 轻松实现两端对齐。响应式只需配合媒体查询调整列数即可。</p>' +
      '<ul><li>Grid：二维布局，适合卡片瀑布流；</li><li>Flex：一维布局，适合导航、按钮组。</li></ul>'
  },
  {
    id: 'a3',
    title: 'JavaScript 交互实践：筛选、搜索与本地存储',
    category: 'JavaScript',
    author: '小林同学',
    date: '2026-11-28',
    cover: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=javascript%20code%20on%20laptop%20screen%20with%20interactive%20ui%20elements%2C%20dark%20theme%20with%20cyan%20accents&image_size=landscape_16_9',
    summary: '文章列表如何做到「即点即筛」？本文用事件监听 + 数组方法 + localStorage，实现搜索、分类筛选与数据持久化。',
    tags: ['JavaScript', 'DOM', 'localStorage'],
    content:
      '<p>前台的每一次点击，背后都是一次「读数据 → 改状态 → 重渲染」的循环。</p>' +
      '<h3>核心步骤</h3>' +
      '<ol><li>监听搜索框的 <code>input</code> 事件；</li><li>用 <code>filter</code> 过滤文章数组；</li><li>用 <code>map</code> 生成卡片 HTML 并插入页面。</li></ol>' +
      '<p>后台新增的文章写入 <code>localStorage</code>，刷新页面依然存在，从而实现「上传文章」的效果。</p>'
  },
  {
    id: 'a4',
    title: '响应式设计：从手机到桌面的三个断点',
    category: 'CSS 布局',
    author: '小林同学',
    date: '2026-12-05',
    cover: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=responsive%20web%20design%20mockup%20on%20phone%20tablet%20and%20desktop%2C%20clean%20studio%20background%2C%20indigo%20accent&image_size=landscape_16_9',
    summary: '移动优先不是口号。掌握 480px / 768px / 1024px 三个断点的调整思路，让博客在任何设备上都好看。',
    tags: ['响应式', '媒体查询', '移动优先'],
    content:
      '<p>媒体查询让我们可以针对不同视口宽度应用不同样式。</p>' +
      '<pre><code>@media (max-width:768px){\n  .grid{grid-template-columns:1fr;}\n}</code></pre>' +
      '<p>移动优先即先写小屏样式，再用 <code>min-width</code> 逐级增强。常见断点：手机 &lt; 480px、平板 480–768px、桌面 &gt; 1024px。</p>'
  },
  {
    id: 'a5',
    title: '我的学习路线：从前端小白到能独立做项目',
    category: '随笔',
    author: '小林同学',
    date: '2026-12-12',
    cover: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=roadmap%20notebook%20with%20hand%20drawn%20learning%20path%2C%20warm%20desk%20scene%2C%20soft%20light&image_size=landscape_16_9',
    summary: '记录我这半年学习 HTML / CSS / JavaScript 的过程，以及踩过的坑和一些小经验，希望能给同样起步的你一点参考。',
    tags: ['总结', '随笔', '学习方法'],
    content:
      '<p>半年前我连 <code>display:flex</code> 都写不利索，如今已经能独立完成一个完整的小博客。</p>' +
      '<h3>三个有效的方法</h3>' +
      '<ul><li>先做出来，再做好看；</li><li>遇到问题先查文档，再搜答案；</li><li>把学到的知识写成文章。</li></ul>' +
      '<p>做项目是最好的学习方式，因为你会被迫理解每一个细节。</p>'
  }
];

/* ============================ 2. 初始留言数据 ============================ */
const DEFAULT_MESSAGES = [
  {
    id: 'm1',
    name: '路过的访客',
    site: 'https://example.com',
    date: '2026-12-10',
    text: '博客的配色很舒服，文章排版也很清楚，学习了！'
  },
  {
    id: 'm2',
    name: '阿May',
    site: '',
    date: '2026-12-13',
    text: '请问文章列表的筛选是怎么做的呀？看起来很想试试。'
  }
];

/* ============================ 3. 存储键名 ============================ */
const STORAGE_KEYS = {
  articles: 'myblog_articles',
  messages: 'myblog_messages',
  session: 'myblog_admin_session'
};

/* ============================ 4. 通用工具函数 ============================ */
const Utils = {
  // HTML 转义，防止 XSS（用户输入直接渲染到页面时必须转义）
  escape(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },
  // 生成简易唯一 ID
  uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },
  // 格式化为 YYYY-MM-DD
  formatDate(date) {
    const d = date ? new Date(date) : new Date();
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  },
  // 读取 URL 查询参数
  getQuery(name) {
    const match = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
    return match ? decodeURIComponent(match[1].replace(/\+/g, ' ')) : '';
  },
  // 阅读时长估算（按每分钟 300 字）
  readTime(html) {
    const text = String(html || '').replace(/<[^>]+>/g, '');
    return Math.max(1, Math.round(text.length / 300)) + ' 分钟';
  }
};

/* ============================ 5. 数据仓库（CRUD） ============================ */
const Store = {
  /* ---------- 文章 ---------- */
  getArticles() {
    const raw = localStorage.getItem(STORAGE_KEYS.articles);
    if (!raw) {
      // 首次访问：写入种子数据
      localStorage.setItem(STORAGE_KEYS.articles, JSON.stringify(DEFAULT_ARTICLES));
      return DEFAULT_ARTICLES.slice();
    }
    try {
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  },
  saveArticles(list) {
    localStorage.setItem(STORAGE_KEYS.articles, JSON.stringify(list));
  },
  getArticleById(id) {
    return this.getArticles().find((a) => a.id === id) || null;
  },
  addArticle(article) {
    const list = this.getArticles();
    const item = Object.assign({ id: Utils.uid('a'), author: '小林同学' }, article);
    list.unshift(item);
    this.saveArticles(list);
    return item;
  },
  updateArticle(id, patch) {
    const list = this.getArticles();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return false;
    list[idx] = Object.assign({}, list[idx], patch);
    this.saveArticles(list);
    return true;
  },
  removeArticle(id) {
    const list = this.getArticles().filter((a) => a.id !== id);
    this.saveArticles(list);
  },
  // 统计分类及其数量
  getCategories() {
    const map = {};
    this.getArticles().forEach((a) => {
      const c = a.category || '未分类';
      map[c] = (map[c] || 0) + 1;
    });
    return map;
  },

  /* ---------- 留言 ---------- */
  getMessages() {
    const raw = localStorage.getItem(STORAGE_KEYS.messages);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(DEFAULT_MESSAGES));
      return DEFAULT_MESSAGES.slice();
    }
    try {
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  },
  addMessage(msg) {
    const list = this.getMessages();
    const item = Object.assign({ id: Utils.uid('m'), date: Utils.formatDate() }, msg);
    list.unshift(item);
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(list));
    return item;
  },
  removeMessage(id) {
    const list = this.getMessages().filter((m) => m.id !== id);
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(list));
  },

  /* ---------- 管理员会话 ---------- */
  // 演示账号：admin / 123456
  login(username, password) {
    if (username === 'admin' && password === '123456') {
      sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ user: username, time: Date.now() }));
      return true;
    }
    return false;
  },
  isLoggedIn() {
    return !!sessionStorage.getItem(STORAGE_KEYS.session);
  },
  getCurrentUser() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEYS.session) || 'null');
    } catch (e) {
      return null;
    }
  },
  logout() {
    sessionStorage.removeItem(STORAGE_KEYS.session);
  }
};
