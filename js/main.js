/**
 * main.js —— 全站交互行为脚本
 * ------------------------------------------------------------------
 * 依赖：js/data.js（提供 Store 数据仓库与 Utils 工具）
 * 组织方式：按页面类型（body[data-page]）分发初始化逻辑，
 *          各页面共用同一份脚本，避免内嵌脚本，体现「行为与结构分离」。
 */
(function () {
  'use strict';

  /* ============================ 通用：渲染文章卡片 ============================ */
  function cardHTML(a) {
    const tags = (a.tags || [])
      .map(function (t) { return '<span class="tag">' + Utils.escape(t) + '</span>'; })
      .join('');
    const initial = Utils.escape((a.author || '博').charAt(0));
    return (
      '<article class="card">' +
        '<a class="card-cover" href="article-detail.html?id=' + encodeURIComponent(a.id) + '">' +
          '<img src="' + Utils.escape(a.cover) + '" alt="' + Utils.escape(a.title) + '" loading="lazy">' +
          '<span class="card-cat">' + Utils.escape(a.category || '未分类') + '</span>' +
        '</a>' +
        '<div class="card-body">' +
          '<h3 class="card-title"><a href="article-detail.html?id=' + encodeURIComponent(a.id) + '">' +
            Utils.escape(a.title) + '</a></h3>' +
          '<p class="card-summary">' + Utils.escape(a.summary) + '</p>' +
          '<div class="tags">' + tags + '</div>' +
          '<div class="card-meta">' +
            '<span class="author"><span class="avatar">' + initial + '</span>' + Utils.escape(a.author || '博主') + '</span>' +
            '<span>' + Utils.escape(a.date || '') + '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderEmpty(el, text) {
    el.innerHTML = '<div class="empty"><div class="em-icon">📭</div><p>' + text + '</p></div>';
  }

  /* ============================ 通用：导航高亮 / 移动菜单 / 回到顶部 ============================ */
  function initCommon() {
    // 移动端菜单
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', function () { links.classList.toggle('open'); });
    }

    // 回到顶部按钮
    const btn = document.createElement('button');
    btn.className = 'to-top';
    btn.setAttribute('aria-label', '回到顶部');
    btn.innerHTML = '↑';
    document.body.appendChild(btn);
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    window.addEventListener('scroll', function () {
      btn.classList.toggle('show', window.scrollY > 380);
    });

    // 页尾年份
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ============================ 主页 ============================ */
  function initHome() {
    const box = document.getElementById('latest-articles');
    if (box) {
      const list = Store.getArticles().slice(0, 3);
      box.innerHTML = list.length ? list.map(cardHTML).join('') : '';
      if (!list.length) renderEmpty(box, '还没有文章，去后台发布第一篇吧～');
    }
    // 首页统计数字
    const arts = Store.getArticles();
    setText('stat-articles', arts.length);
    setText('stat-categories', Object.keys(Store.getCategories()).length);
    setText('stat-messages', Store.getMessages().length);
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  /* ============================ 文章列表页 ============================ */
  function initArticleList() {
    const grid = document.getElementById('article-grid');
    const search = document.getElementById('search-input');
    const chipsWrap = document.getElementById('category-chips');
    if (!grid) return;

    let keyword = '';
    let category = 'all';

    // 生成分类筛选按钮
    const cats = Store.getCategories();
    const chipsHTML =
      '<button class="chip active" data-cat="all">全部</button>' +
      Object.keys(cats).map(function (c) {
        return '<button class="chip" data-cat="' + Utils.escape(c) + '">' +
          Utils.escape(c) + ' (' + cats[c] + ')</button>';
      }).join('');
    if (chipsWrap) chipsWrap.innerHTML = chipsHTML;

    function apply() {
      const list = Store.getArticles().filter(function (a) {
        const matchCat = category === 'all' || a.category === category;
        const hay = (a.title + a.summary + (a.tags || []).join('')).toLowerCase();
        const matchKw = !keyword || hay.indexOf(keyword.toLowerCase()) !== -1;
        return matchCat && matchKw;
      });
      grid.innerHTML = list.length ? list.map(cardHTML).join('') : '';
      if (!list.length) renderEmpty(grid, '没有找到匹配的文章，换个关键词试试～');
      const countEl = document.getElementById('result-count');
      if (countEl) countEl.textContent = list.length;
    }

    if (search) {
      search.addEventListener('input', function () { keyword = this.value.trim(); apply(); });
    }
    if (chipsWrap) {
      chipsWrap.addEventListener('click', function (e) {
        const btn = e.target.closest('.chip');
        if (!btn) return;
        chipsWrap.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
        btn.classList.add('active');
        category = btn.getAttribute('data-cat');
        apply();
      });
    }
    apply();
  }

  /* ============================ 文章详情页 ============================ */
  function initArticleDetail() {
    const wrap = document.getElementById('detail-root');
    if (!wrap) return;
    const id = Utils.getQuery('id');
    let article = id ? Store.getArticleById(id) : null;
    if (!article) article = Store.getArticles()[0];

    if (!article) {
      renderEmpty(wrap, '文章不存在或已被删除。');
      return;
    }

    document.title = article.title + ' - 我的博客';
    setText('detail-title', article.title);
    setText('detail-author', article.author || '博主');
    setText('detail-date', article.date);
    setText('detail-category', article.category || '未分类');
    setText('detail-readtime', Utils.readTime(article.content));

    const coverEl = document.getElementById('detail-cover');
    if (coverEl) coverEl.innerHTML = '<img src="' + Utils.escape(article.cover) + '" alt="' + Utils.escape(article.title) + '">';

    const contentEl = document.getElementById('detail-content');
    if (contentEl) contentEl.innerHTML = article.content || '<p>暂无正文内容。</p>';

    const tagsEl = document.getElementById('detail-tags');
    if (tagsEl && article.tags) {
      tagsEl.innerHTML = article.tags.map(function (t) {
        return '<span class="tag">' + Utils.escape(t) + '</span>';
      }).join('');
    }

    // 相关文章（同分类后 4 篇）
    const related = document.getElementById('related-list');
    if (related) {
      const list = Store.getArticles().filter(function (a) { return a.id !== article.id; }).slice(0, 4);
      related.innerHTML = list.length
        ? list.map(function (a) {
            return '<li><a href="article-detail.html?id=' + encodeURIComponent(a.id) + '">' +
              Utils.escape(a.title) + '</a><div class="d">' + Utils.escape(a.date) + '</div></li>';
          }).join('')
        : '<li class="d">暂无其他文章</li>';
    }
  }

  /* ============================ 登录页 ============================ */
  function initLogin() {
    const form = document.getElementById('login-form');
    if (!form) return;
    const alertBox = document.getElementById('login-alert');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const user = document.getElementById('username').value.trim();
      const pass = document.getElementById('password').value;
      if (!user || !pass) {
        showAlert(alertBox, 'error', '请输入用户名和密码。');
        return;
      }
      if (Store.login(user, pass)) {
        showAlert(alertBox, 'success', '登录成功，正在进入后台…');
        setTimeout(function () { window.location.href = 'admin.html'; }, 700);
      } else {
        showAlert(alertBox, 'error', '账号或密码错误（演示账号：admin / 123456）。');
      }
    });
  }

  function showAlert(el, type, msg) {
    if (!el) return;
    el.className = 'alert show alert-' + type;
    el.textContent = msg;
  }

  /* ============================ 后台管理页 ============================ */
  function initAdmin() {
    const panel = document.getElementById('admin-root');
    if (!panel) return;
    if (!Store.isLoggedIn()) {
      window.location.href = 'login.html';
      return;
    }
    const me = Store.getCurrentUser();
    setText('admin-user', me ? me.user : 'admin');

    renderAdminTable();
    renderStats();

    // 事件委托：删除文章 / 删除留言
    document.addEventListener('click', function (e) {
      const del = e.target.closest('[data-del-article]');
      if (del) {
        const id = del.getAttribute('data-del-article');
        if (window.confirm('确定要删除这篇文章吗？此操作不可恢复。')) {
          Store.removeArticle(id);
          renderAdminTable();
          renderStats();
        }
      }
      const dm = e.target.closest('[data-del-message]');
      if (dm) {
        if (window.confirm('确定删除该留言吗？')) {
          Store.removeMessage(dm.getAttribute('data-del-message'));
          renderMessagesTable();
          renderStats();
        }
      }
      const logout = e.target.closest('[data-logout]');
      if (logout) {
        Store.logout();
        window.location.href = 'login.html';
      }
    });
  }

  function renderStats() {
    const arts = Store.getArticles();
    setText('admin-count-articles', arts.length);
    setText('admin-count-categories', Object.keys(Store.getCategories()).length);
    setText('admin-count-messages', Store.getMessages().length);
  }

  function renderAdminTable() {
    const tbody = document.getElementById('admin-article-body');
    if (!tbody) return;
    const list = Store.getArticles();
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="5"><div class="empty"><p>暂无文章，点击右上角「写文章」发布吧。</p></div></td></tr>';
      return;
    }
    tbody.innerHTML = list.map(function (a) {
      return (
        '<tr>' +
          '<td><a class="row-title" href="article-detail.html?id=' + encodeURIComponent(a.id) + '">' +
            Utils.escape(a.title) + '</a><div class="muted">' + Utils.escape(a.summary || '').slice(0, 40) + '…</div></td>' +
          '<td><span class="pill pill-cat">' + Utils.escape(a.category || '未分类') + '</span></td>' +
          '<td class="muted">' + Utils.escape(a.author || '博主') + '</td>' +
          '<td class="muted">' + Utils.escape(a.date || '') + '</td>' +
          '<td><div class="cell-actions">' +
            '<a class="btn btn-ghost btn-sm" href="article-detail.html?id=' + encodeURIComponent(a.id) + '">查看</a>' +
            '<button class="btn btn-danger btn-sm" data-del-article="' + Utils.escape(a.id) + '">删除</button>' +
          '</div></td>' +
        '</tr>'
      );
    }).join('');
    renderMessagesTable();
  }

  function renderMessagesTable() {
    const tbody = document.getElementById('admin-message-body');
    if (!tbody) return;
    const list = Store.getMessages();
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="4"><div class="empty"><p>暂无留言。</p></div></td></tr>';
      return;
    }
    tbody.innerHTML = list.map(function (m) {
      return (
        '<tr>' +
          '<td class="row-title">' + Utils.escape(m.name) + '</td>' +
          '<td class="muted">' + Utils.escape(m.text).slice(0, 40) + '</td>' +
          '<td class="muted">' + Utils.escape(m.date) + '</td>' +
          '<td><button class="btn btn-danger btn-sm" data-del-message="' + Utils.escape(m.id) + '">删除</button></td>' +
        '</tr>'
      );
    }).join('');
  }

  /* ============================ 上传文章页 ============================ */
  function initPublish() {
    const form = document.getElementById('publish-form');
    if (!form) return;
    if (!Store.isLoggedIn()) {
      window.location.href = 'login.html';
      return;
    }
    const alertBox = document.getElementById('publish-alert');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const title = document.getElementById('p-title').value.trim();
      const category = document.getElementById('p-category').value.trim() || '未分类';
      const cover = document.getElementById('p-cover').value.trim();
      const summary = document.getElementById('p-summary').value.trim();
      const content = document.getElementById('p-content').value.trim();
      const tags = document.getElementById('p-tags').value.split(/[,，\s]+/).filter(Boolean);

      if (!title || !content) {
        showAlert(alertBox, 'error', '标题和正文为必填项。');
        return;
      }

      Store.addArticle({
        title: title,
        category: category,
        author: (Store.getCurrentUser() && Store.getCurrentUser().user) || '博主',
        date: Utils.formatDate(),
        cover: cover || 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=minimal%20blog%20placeholder%20cover%20with%20typography%2C%20indigo%20gradient&image_size=landscape_16_9',
        summary: summary || content.replace(/<[^>]+>/g, '').slice(0, 80),
        tags: tags,
        content: content
      });

      showAlert(alertBox, 'success', '发布成功！3 秒后跳转到管理页…');
      form.reset();
      setTimeout(function () { window.location.href = 'admin.html'; }, 1500);
    });
  }

  /* ============================ 留言板（自选页面） ============================ */
  function initGuestbook() {
    const listEl = document.getElementById('msg-list');
    const form = document.getElementById('msg-form');
    if (listEl) renderMessages();
    if (form) {
      const alertBox = document.getElementById('msg-alert');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const name = document.getElementById('m-name').value.trim();
        const text = document.getElementById('m-text').value.trim();
        const site = document.getElementById('m-site').value.trim();
        if (!name || !text) {
          showAlert(alertBox, 'error', '昵称和留言内容不能为空。');
          return;
        }
        Store.addMessage({ name: name, text: text, site: site, date: Utils.formatDate() });
        form.reset();
        showAlert(alertBox, 'success', '留言成功，感谢你的参与！');
        renderMessages();
      });
    }
  }

  function renderMessages() {
    const listEl = document.getElementById('msg-list');
    if (!listEl) return;
    const list = Store.getMessages();
    setText('msg-count', list.length);
    if (!list.length) {
      renderEmpty(listEl, '还没有留言，来做第一个留言的人吧！');
      return;
    }
    listEl.innerHTML = list.map(function (m) {
      const site = m.site
        ? '<div class="site"><a href="' + Utils.escape(m.site) + '" target="_blank" rel="noopener">' + Utils.escape(m.site) + '</a></div>'
        : '';
      return (
        '<div class="msg-item">' +
          '<div class="top">' +
            '<span class="avatar">' + Utils.escape(m.name.charAt(0)) + '</span>' +
            '<div><div class="nick">' + Utils.escape(m.name) + '</div>' +
            '<div class="time">' + Utils.escape(m.date) + '</div></div>' +
          '</div>' +
          '<div class="text">' + Utils.escape(m.text) + '</div>' +
          site +
        '</div>'
      );
    }).join('');
  }

  /* ============================ 按页面分发初始化 ============================ */
  document.addEventListener('DOMContentLoaded', function () {
    initCommon();
    const page = document.body.getAttribute('data-page') || '';
    const map = {
      home: initHome,
      article: initArticleList,
      detail: initArticleDetail,
      login: initLogin,
      admin: initAdmin,
      publish: initPublish,
      guestbook: initGuestbook
    };
    if (map[page]) map[page]();
  });
})();
