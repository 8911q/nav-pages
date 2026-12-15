// ---------------------------
// --- 配置常量与工具函数 ---
// ---------------------------

// KV 键名
const LINKS_KEY = "navigation_links";
const THEME_KEY = "current_theme";
const DEFAULT_ORDER_VALUE = 9999;

// 默认主题配置 
const THEMES = {
    'default': { 
        name: 'Default (蓝色)', 
        css: `
            --bg-color: #f7f9fc;
            --text-color: #333;
            --link-color: #5b5b99;
            --hover-color: #6d6dbe;
            --card-bg: #fff;
            --card-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            --copy-btn-bg: #e0e0f8;
            --copy-btn-text: var(--link-color);
            --search-border: #ccc;
            --tab-bg: #eee;
            --tab-active-bg: var(--link-color);
            --tab-active-text: #fff;
            --setting-bg: #fff;
            --setting-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        `
    },
    'dark': {
        name: 'Dark (深色)', 
        css: `
            --bg-color: #1a1a2e;
            --text-color: #e0e0e0;
            --link-color: #64ffda;
            --hover-color: #82ffeb;
            --card-bg: #2b2b4d;
            --card-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            --copy-btn-bg: #3c3c6f;
            --copy-btn-text: var(--link-color);
            --search-border: #444;
            --tab-bg: #3c3c6f;
            --tab-active-bg: var(--link-color);
            --tab-active-text: #000;
            --setting-bg: #2b2b4d;
            --setting-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
        `
    },
    'minimal': {
        name: 'Minimal (灰色)', 
        css: `
            --bg-color: #e9ecef;
            --text-color: #495057;
            --link-color: #FF9800;
            --hover-color: #FFA726;
            --card-bg: #f8f9fa;
            --card-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            --copy-btn-bg: #ffecb3;
            --copy-btn-text: #FF9800;
            --search-border: #bbb;
            --tab-bg: #ddd;
            --tab-active-bg: var(--link-color);
            --tab-active-text: #fff;
            --setting-bg: #f8f9fa;
            --setting-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        `
    }
};

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function authenticate(request, env) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Basic ')) return false;

    const encoded = authHeader.split(' ')[1];
    let decoded;
    try {
        decoded = atob(encoded);
    } catch (e) {
        return false;
    }
    const parts = decoded.split(':');
    const username = parts[0];
    const password = parts.length > 1 ? parts[1] : '';

    return username === env.ADMIN_USERNAME && password === env.ADMIN_PASSWORD;
}

function getHostname(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.hostname.replace(/^www\./, '');
    } catch (e) {
        return url;
    }
}

function generateRandomGradient() {
    const colorPairs = [
        ['#834d9b', '#d04ed6'],
        ['#00c6ff', '#0072ff'],
        ['#f953c6', '#b91d73'],
        ['#00f260', '#0575e6'],
    ];
    const pair = colorPairs[Math.floor(Math.random() * colorPairs.length)];
    const angle = Math.floor(Math.random() * 360); 
    return `linear-gradient(${angle}deg, ${pair[0]} 0%, ${pair[1]} 100%)`;
}

async function renderHomePage(env) {
    const [linksJson, themeName] = await Promise.all([
        env.NAV_DATA.get(LINKS_KEY),
        env.NAV_DATA.get(THEME_KEY)
    ]);
    
    const links = linksJson ? JSON.parse(linksJson) : [];
    links.sort((a, b) => (a.order || DEFAULT_ORDER_VALUE) - (b.order || DEFAULT_ORDER_VALUE));

    const currentThemeName = themeName || 'default';
    const currentTheme = THEMES[currentThemeName];
    
    const themeOptionsHtml = Object.keys(THEMES).map(key => 
        `<option value="${key}" ${key === currentThemeName ? 'selected' : ''}>${THEMES[key].name}</option>`
    ).join('');

    const categories = ['全部', ...new Set(links.map(link => link.category).filter(c => c && c.trim() !== ''))];
    
    const categoryTabsHtml = categories.map((cat, index) => {
        const isActive = index === 0 ? 'active' : '';
        return `<button class="tab-button ${isActive}" data-category="${cat}" onclick="filterByCategory('${cat}', this)">${cat}</button>`;
    }).join('');

    const linksHtml = links.map(link => {
        const firstLetter = link.name ? link.name.trim().charAt(0) : '';
        const gradient = generateRandomGradient();
        
        let iconContent = '';
        let iconStyle = '';

        if (link.icon && link.icon.startsWith('http')) {
            iconStyle = `background-image: url('${link.icon}'); background-size: cover; background-position: center;`;
        } else {
            iconStyle = `background: ${gradient};`;
            iconContent = `<span class="icon-text">${firstLetter}</span>`;
        }
        
        return `
            <div class="nav-item-card" data-url="${link.url}" data-category="${link.category || ''}">
                <a href="${link.url}" target="_blank" rel="noopener noreferrer" class="card-content-link">
                    <div class="card-header-combined">
                        <div class="card-icon" style="${iconStyle}">
                            ${iconContent}
                        </div>
                        <div class="card-titles">
                            <div class="card-name">${link.name}</div>
                            <div class="card-subtitle">${getHostname(link.url)}</div>
                        </div>
                    </div>
                    <div class="card-description">
                        ${link.desc || '暂无描述'}
                    </div>
                </a>
                <div class="card-footer">
                    <span class="card-full-url">${link.url}</span>
                    <button class="copy-button" onclick="copyLink(this)">
                        复制
                    </button>
                </div>
            </div>
        `;
    }).join('');

    const htmlTemplate = `
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>HvsKer 的导航站点 | ${currentTheme.name}</title>
            <style>
                :root {
                    ${currentTheme.css}
                }
                body {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    margin: 0;
                    padding: 0;
                    background-color: var(--bg-color);
                    color: var(--text-color);
                    display: flex;
                    justify-content: center;
                    min-height: 100vh;
                }
                .container {
                    width: 100%;
                    max-width: 1200px;
                    padding: 20px;
                    position: relative; 
                }
                .header-container {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    position: relative;
                    margin-bottom: 30px;
                }
                header h1 {
                    text-align: center;
                    width: 100%;
                    margin: 0;
                }
                .top-right-controls {
                    position: absolute;
                    top: 0;
                    right: 0;
                    padding-right: 20px;
                    z-index: 10;
                    display: flex; 
                    align-items: center;
                    gap: 15px; 
                }
                .admin-link {
                    font-size: 0.9em;
                    color: var(--link-color);
                    text-decoration: none;
                    white-space: nowrap; 
                }
                .admin-link:hover {
                    text-decoration: underline;
                }
                .theme-control-group {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }
                .theme-control-group label {
                    font-size: 0.9em;
                    color: var(--text-color);
                    white-space: nowrap;
                }
                .theme-control-group select {
                    padding: 5px 10px;
                    border-radius: 4px;
                    border: 1px solid #ddd;
                    background-color: var(--card-bg); 
                    color: var(--text-color);
                    font-size: 0.9em;
                }
                .search-container { margin-bottom: 30px; text-align: center; }
                .search-input { width: 100%; max-width: 800px; padding: 15px 20px; border: 1px solid var(--search-border); border-radius: 8px; font-size: 1.1em; box-sizing: border-box; }
                .tabs-container { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 30px; justify-content: flex-start; }
                .tab-button {
                    padding: 8px 15px; border: 1px solid var(--search-border); border-radius: 8px;
                    background-color: var(--tab-bg); color: var(--text-color); cursor: pointer;
                    transition: background-color 0.2s, color 0.2s; font-size: 0.9em;
                }
                .tab-button.active {
                    background-color: var(--tab-active-bg);
                    color: var(--tab-active-text);
                    border-color: var(--tab-active-bg);
                }
                .nav-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 25px;
                }
                .nav-item-card {
                    display: flex;
                    flex-direction: column;
                    background-color: var(--card-bg);
                    border-radius: 12px;
                    box-shadow: var(--card-shadow);
                    transition: transform 0.3s, box-shadow 0.3s;
                    position: relative;
                    padding: 20px;
                }
                .nav-item-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
                }
                .nav-item-card.hidden { display: none !important; }
                .card-content-link {
                    text-decoration: none;
                    color: inherit;
                    flex-grow: 1;
                }
                .card-header-combined {
                    display: flex;
                    align-items: center;
                    margin-bottom: 15px;
                }
                .card-icon {
                    width: 40px;
                    height: 40px;
                    border-radius: 8px;
                    margin-right: 15px;
                    background-color: #f0f0f0;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-size: 1.5em;
                    font-weight: bold;
                    color: #fff;
                    flex-shrink: 0;
                }
                .icon-text {
                    line-height: 1;
                }
                .card-titles {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                }
                .card-name {
                    font-size: 1.1em;
                    font-weight: bold;
                    color: var(--text-color);
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
                .card-subtitle {
                    font-size: 0.85em;
                    color: var(--link-color);
                    opacity: 0.8;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
                .card-description {
                    font-size: 0.9em;
                    color: #777;
                    margin-bottom: 15px;
                    word-wrap: break-word; 
                    line-height: 1.4;
                }
                .card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-top: 1px solid var(--tab-bg);
                    padding-top: 15px;
                    margin-top: 10px;
                }
                .card-full-url {
                    font-size: 0.8em;
                    color: #999;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                    max-width: 70%;
                }
                .copy-button {
                    padding: 6px 12px;
                    border: none;
                    border-radius: 6px;
                    background-color: var(--copy-btn-bg);
                    color: var(--copy-btn-text);
                    font-size: 0.85em;
                    cursor: pointer;
                    transition: opacity 0.2s;
                }
                .copy-button:hover { opacity: 0.9; }
                .copy-button.copied { background-color: #4CAF50; color: white; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header-container">
                    <header>
                        <h1>HvsKer 的导航站点</h1>
                    </header>
                    
                    <div class="top-right-controls" id="top-right-controls">
                        <div class="theme-control-group">
                            <label for="theme-select-home">主题:</label>
                            <select id="theme-select-home" onchange="switchTheme(this.value)">
                                ${themeOptionsHtml}
                            </select>
                        </div>
                        <a href="/admin" class="admin-link">管理后台 🚀</a>
                        <div id="theme-status-home" style="font-size: 0.85em; color: var(--link-color);"></div>
                    </div>
                </div>
                
                <div class="search-container">
                    <input type="text" id="search-input" class="search-input" placeholder="按任意键直接开始搜索">
                </div>

                <div class="tabs-container">
                    ${categoryTabsHtml}
                </div>

                <main class="nav-grid" id="nav-grid">
                    ${linksHtml}
                </main>

                <footer>
                    <p>版权所有 © 2025 - * HvsKer</p>
                </footer>
            </div>
            
            <script>
                const navItems = document.querySelectorAll('.nav-item-card');
                const tabs = document.querySelectorAll('.tab-button');
                const searchInput = document.getElementById('search-input');
                const themeStatusHome = document.getElementById('theme-status-home');
                
                themeStatusHome.textContent = ''; 

                async function switchTheme(themeKey) {
                    themeStatusHome.textContent = '正在切换...';
                    themeStatusHome.style.color = '#FF9800'; 
                    try {
                        const response = await fetch('/api/theme', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ theme: themeKey })
                        });

                        if (response.ok) {
                            themeStatusHome.textContent = '切换成功！页面即将刷新。';
                            themeStatusHome.style.color = '#4CAF50'; 
                            setTimeout(() => window.location.reload(), 1000); 
                        } else {
                            const errorText = await response.text();
                            themeStatusHome.textContent = '切换失败: ' + errorText;
                            themeStatusHome.style.color = '#dc3545'; 
                        }
                    } catch (e) {
                        themeStatusHome.textContent = '网络错误: ' + e.message;
                        themeStatusHome.style.color = '#dc3545'; 
                    }
                }
                
                function filterByCategory(category, activeTab) {
                    tabs.forEach(tab => tab.classList.remove('active'));
                    if (activeTab) {
                        activeTab.classList.add('active');
                    }

                    navItems.forEach(item => {
                        const itemCategory = item.dataset.category || '';
                        if (category === '全部' || itemCategory === category) {
                            item.classList.remove('hidden');
                        } else {
                            item.classList.add('hidden');
                        }
                    });
                    
                    searchInput.value = '';
                    filterLinks(); 
                }
                
                function filterLinks() {
                    const searchTerm = searchInput.value.toLowerCase().trim();
                    const activeCategory = document.querySelector('.tab-button.active').dataset.category;

                    navItems.forEach(item => {
                        const name = item.querySelector('.card-name').textContent.toLowerCase();
                        const desc = item.querySelector('.card-description').textContent.toLowerCase();
                        const itemCategory = item.dataset.category || '';
                        
                        const matchesCategory = activeCategory === '全部' || itemCategory === activeCategory;
                        const matchesSearch = name.includes(searchTerm) || desc.includes(searchTerm);

                        if (matchesCategory && (searchTerm === '' || matchesSearch)) {
                            item.classList.remove('hidden');
                        } else {
                            item.classList.add('hidden');
                        }
                    });
                }
                
                function copyLink(button) {
                    const url = button.closest('.nav-item-card').dataset.url;
                    navigator.clipboard.writeText(url).then(() => {
                        button.textContent = '已复制!';
                        button.classList.add('copied');
                        setTimeout(() => {
                            button.textContent = '复制';
                            button.classList.remove('copied');
                        }, 1500);
                    }).catch(err => {
                        console.error('复制失败:', err);
                        button.textContent = '复制失败';
                    });
                }
                
                searchInput.addEventListener('keyup', filterLinks);
                
                document.addEventListener('DOMContentLoaded', () => {
                    window.copyLink = copyLink; 
                    window.filterByCategory = filterByCategory;
                    window.switchTheme = switchTheme;
                    filterByCategory('全部', document.querySelector('.tab-button[data-category="全部"]'));
                });
            </script>
        </body>
        </html>
    `;
    
    return new Response(htmlTemplate, { 
        headers: { 
            "content-type": "text/html;charset=UTF-8", 
            "Cache-Control": "public, max-age=3600"
        } 
    });
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function handleAdminPage(request, env) {
    if (!authenticate(request, env)) {
        return new Response('Unauthorized.', { 
            status: 401,
            headers: { 'WWW-Authenticate': 'Basic realm="Admin Panel"' }
        });
    }

    const [linksJson, themeName] = await Promise.all([
        env.NAV_DATA.get(LINKS_KEY),
        env.NAV_DATA.get(THEME_KEY)
    ]);
    const links = linksJson ? JSON.parse(linksJson) : [];
    links.sort((a, b) => (a.order || DEFAULT_ORDER_VALUE) - (b.order || DEFAULT_ORDER_VALUE));

    const currentTheme = themeName || 'default';
    const themeOptions = Object.keys(THEMES).map(key => 
        `<option value="${key}" ${key === currentTheme ? 'selected' : ''}>${THEMES[key].name}</option>`
    ).join('');

    const adminHtml = `
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>导航站管理后台</title>
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; max-width: 1000px; margin: 0 auto; padding: 20px; background-color: #f7f9fc; color: #333; }
                h1 { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 15px; margin-bottom: 30px; }
                .header-actions { float: right; margin-top: -50px; }
                .section { background-color: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); margin-bottom: 20px; }
                input[type="text"], input[type="number"], select, textarea { 
                    width: calc(100% - 22px); padding: 10px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; 
                }
                button { padding: 10px 15px; background-color: #1e88e5; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 10px; }
                button.secondary { background-color: #6c757d; }
                button.danger { background-color: #dc3545; }
                button:hover { opacity: 0.9; }
                .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 20px; }
                .link-list { border-collapse: collapse; width: 100%; margin-top: 20px; table-layout: fixed; }
                .link-list th, .link-list td { border: 1px solid #eee; padding: 10px; text-align: left; overflow: hidden; white-space: nowrap; }
                .link-list td input[type="text"], .link-list td input[type="number"] { 
                    width: 100%; border: none; padding: 0; margin: 0; box-shadow: none; box-sizing: border-box; white-space: normal; 
                }
                .link-list th { background-color: #f0f0f0; }
                .link-list tr:nth-child(even) { background-color: #f9f9f9; }
                .link-list td button { padding: 5px 10px; margin-right: 5px; font-size: 0.8em; }
                .status-message { margin-top: 10px; padding: 10px; border-radius: 4px; }
                .status-success { background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
                .status-error { background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
                .link-icon { width: 24px; height: 24px; vertical-align: middle; margin-right: 5px; }
                .bulk-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
                .modal { display: none; position: fixed; z-index: 1000; left: 0; top: 0; width: 100%; height: 100%; overflow: auto; background-color: rgba(0,0,0,0.4); padding-top: 50px; }
                .modal-content { background-color: #fefefe; margin: 5% auto; padding: 30px; border-radius: 12px; width: 90%; max-width: 500px; box-shadow: 0 5px 15px rgba(0,0,0,0.3); }
                .modal-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; padding-bottom: 15px; margin-bottom: 20px; }
                .modal-header h2 { margin: 0; font-size: 1.5em; }
                .close-button { color: #aaa; font-size: 28px; font-weight: bold; cursor: pointer; border: none; background: none; }
                .close-button:hover, .close-button:focus { color: #333; text-decoration: none; }
                .modal-body label { display: block; margin-top: 15px; margin-bottom: 5px; font-weight: bold; font-size: 0.9em; }
                .modal-body input[type="text"], .modal-body input[type="number"] { width: 100%; padding: 12px; margin: 0; border: 1px solid #ccc; border-radius: 6px; box-sizing: border-box; }
                .modal-footer { margin-top: 30px; text-align: right; }
            </style>
        </head>
        <body>
            <h1>后台管理</h1>
            <div class="header-actions">
                <button class="secondary" onclick="exportLinks()">导出</button>
                <button class="secondary" onclick="document.getElementById('import-file').click()">导入</button>
                <input type="file" id="import-file" style="display: none;" accept="application/json" onchange="importLinks(event)">
            </div>

            <div class="section">
                <h2>添加新站点</h2>
                <div class="form-grid">
                    <input type="text" id="add-name" placeholder="名称" required>
                    <input type="text" id="add-url" placeholder="网址" required>
                    <input type="text" id="add-icon" placeholder="图标 (URL, 可选)">
                    <input type="text" id="add-desc" placeholder="描述 (可选)">
                    <input type="text" id="add-category" placeholder="分类">
                    <input type="number" id="add-order" placeholder="排序 (默认: 9999)">
                </div>
                <button onclick="addLink()">添加</button>
                <div id="add-status" class="status-message"></div>
            </div>

            <div class="section">
                <h2>现有站点列表</h2>
                <div class="bulk-actions">
                    <input type="text" id="search-input" onkeyup="filterLinks()" placeholder="搜索站点 (名称, URL, 分类)" style="width: auto; flex-grow: 1; margin-right: 10px;">
                    <button class="danger" onclick="bulkDeleteLinks()">批量删除选中项</button>
                </div>

                <table class="link-list" id="link-table">
                    <thead>
                        <tr>
                            <th style="width: 30px;"><input type="checkbox" id="select-all" onclick="toggleAllCheckboxes()"></th>
                            <th style="width: 15%;">名称</th>
                            <th style="width: 25%;">网址</th>
                            <th style="width: 8%;">图标</th>
                            <th style="width: 25%;">描述</th>
                            <th style="width: 8%;">分类</th>
                            <th style="width: 50px;">排序</th>
                            <th style="width: 70px;">操作</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
                <div id="list-status" class="status-message"></div>
                <button onclick="saveAllLinks()" style="margin-top: 20px;">保存所有修改</button>
            </div>

            <div class="section">
                <h2>主题管理</h2>
                <p>当前主题: <span id="current-theme-display">${THEMES[currentTheme].name}</span></p>
                <select id="theme-select" onchange="updateTheme(this.value)">
                    ${themeOptions}
                </select>
                <div id="theme-status" class="status-message"></div>
            </div>
            
            <p style="text-align: center; margin-top: 30px;"><a href="/">返回主页</a></p>

            <div id="edit-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>编辑站点</h2>
                        <button class="close-button" onclick="closeEditModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <input type="hidden" id="edit-id"> 
                        <label for="edit-name">名称:</label>
                        <input type="text" id="edit-name">
                        <label for="edit-url">网址:</label>
                        <input type="text" id="edit-url">
                        <label for="edit-icon">图标(可选):</label>
                        <input type="text" id="edit-icon">
                        <label for="edit-desc">描述(可选):</label>
                        <input type="text" id="edit-desc">
                        <label for="edit-category">分类:</label>
                        <input type="text" id="edit-category">
                        <label for="edit-order">排序:</label>
                        <input type="number" id="edit-order" placeholder="默认: 9999">
                    </div>
                    <div class="modal-footer">
                        <button class="danger" onclick="deleteLink(document.getElementById('edit-id').value); closeEditModal();" style="float: left;">删除站点</button>
                        <button onclick="saveEditedLink()">保存</button>
                        <div id="edit-status" class="status-message" style="margin-top: 10px;"></div>
                    </div>
                </div>
            </div>

            <script>
                let allLinks = ${JSON.stringify(links)};
                const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
                const DEFAULT_ORDER_VALUE = 9999;
                
                function generateUUID() {
                    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                        return v.toString(16);
                    });
                }
                
                function renderLinks(linksToRender) {
                    const tbody = document.getElementById('link-table').getElementsByTagName('tbody')[0];
                    tbody.innerHTML = '';
                    document.getElementById('select-all').checked = false;

                    if (linksToRender.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">暂无站点数据。</td></tr>';
                        return;
                    }

                    linksToRender.forEach(link => {
                        if (!link.id || !UUID_REGEX.test(link.id)) {
                           link.id = generateUUID();
                        }
                        
                        const displayOrder = (link.order === DEFAULT_ORDER_VALUE || !link.order) ? '默认' : link.order;

                        const row = tbody.insertRow();
                        row.dataset.id = link.id;

                        row.innerHTML = \`
                            <td><input type="checkbox" class="link-checkbox" data-id="\${link.id}"></td>
                            <td>\${link.name || ''}</td>
                            <td>\${link.url || ''}</td>
                            <td>\${link.icon ? '<img src="' + link.icon + '" class="link-icon" />' : ''}</td>
                            <td>\${link.desc || ''}</td>
                            <td>\${link.category || ''}</td>
                            <td>\${displayOrder}</td>
                            <td>
                                <button class="secondary" onclick="openEditModal('\${link.id}')">编辑</button>
                            </td>
                        \`;
                    });
                }

                function filterLinks() {
                    const searchTerm = document.getElementById('search-input').value.toLowerCase();
                    const filtered = allLinks.filter(link => 
                        (link.name && link.name.toLowerCase().includes(searchTerm)) ||
                        (link.url && link.url.toLowerCase().includes(searchTerm)) ||
                        (link.category && link.category.toLowerCase().includes(searchTerm)) ||
                        (link.desc && link.desc.toLowerCase().includes(searchTerm))
                    );
                    renderLinks(filtered);
                }

                async function addLink() {
                    const name = document.getElementById('add-name').value;
                    const url = document.getElementById('add-url').value;
                    const icon = document.getElementById('add-icon').value;
                    const desc = document.getElementById('add-desc').value;
                    const category = document.getElementById('add-category').value;
                    const orderInput = document.getElementById('add-order').value.trim();
                    const order = orderInput === '' ? DEFAULT_ORDER_VALUE : (parseInt(orderInput) || DEFAULT_ORDER_VALUE);
                    
                    const addStatus = document.getElementById('add-status');
                    addStatus.className = '';

                    if (!name || !url) {
                        addStatus.textContent = '名称和网址是必填项。';
                        addStatus.className = 'status-error';
                        return;
                    }

                    const newLink = { 
                        id: generateUUID(),
                        name, url, icon, desc, category, order 
                    };
                    
                    allLinks.push(newLink);
                    allLinks.sort((a, b) => (a.order || DEFAULT_ORDER_VALUE) - (b.order || DEFAULT_ORDER_VALUE));
                    renderLinks(allLinks);

                    document.getElementById('add-name').value = '';
                    document.getElementById('add-url').value = '';
                    document.getElementById('add-icon').value = '';
                    document.getElementById('add-desc').value = '';
                    document.getElementById('add-category').value = '';
                    document.getElementById('add-order').value = ''; 
                    
                    addStatus.textContent = '链接已添加，请点击“保存所有修改”以持久化。';
                    addStatus.className = 'status-success';
                }

                function openEditModal(id) {
                    const link = allLinks.find(l => l.id === id);
                    if (!link) {
                        alert('未找到该链接数据！');
                        return;
                    }

                    const displayOrder = (link.order === DEFAULT_ORDER_VALUE || !link.order) ? '' : link.order;
                    
                    document.getElementById('edit-id').value = link.id;
                    document.getElementById('edit-name').value = link.name || '';
                    document.getElementById('edit-url').value = link.url || '';
                    document.getElementById('edit-icon').value = link.icon || '';
                    document.getElementById('edit-desc').value = link.desc || '';
                    document.getElementById('edit-category').value = link.category || '';
                    document.getElementById('edit-order').value = displayOrder; 
                    
                    document.getElementById('edit-status').textContent = '';
                    document.getElementById('edit-status').className = 'status-message';
                    document.getElementById('edit-modal').style.display = 'block';
                }

                function closeEditModal() {
                    document.getElementById('edit-modal').style.display = 'none';
                }

                function saveEditedLink() {
                    const id = document.getElementById('edit-id').value;
                    const name = document.getElementById('edit-name').value;
                    const url = document.getElementById('edit-url').value;
                    const icon = document.getElementById('edit-icon').value;
                    const desc = document.getElementById('edit-desc').value;
                    const category = document.getElementById('edit-category').value;
                    
                    const orderInput = document.getElementById('edit-order').value.trim();
                    const order = orderInput === '' ? DEFAULT_ORDER_VALUE : (parseInt(orderInput) || DEFAULT_ORDER_VALUE);
                    
                    const editStatus = document.getElementById('edit-status');
                    
                    if (!name || !url) {
                        editStatus.textContent = '名称和网址是必填项。';
                        editStatus.className = 'status-error';
                        return;
                    }
                    
                    const linkIndex = allLinks.findIndex(l => l.id === id);
                    if (linkIndex > -1) {
                        allLinks[linkIndex] = { id, name, url, icon, desc, category, order };
                        allLinks.sort((a, b) => (a.order || DEFAULT_ORDER_VALUE) - (b.order || DEFAULT_ORDER_VALUE));
                        
                        saveAllLinks(true).then(() => {
                            editStatus.textContent = '保存成功！';
                            editStatus.className = 'status-success';
                            filterLinks(); 
                            setTimeout(closeEditModal, 500);
                        }).catch(e => {
                            editStatus.textContent = '保存失败: ' + e.message;
                            editStatus.className = 'status-error';
                        });

                    } else {
                        editStatus.textContent = '数据错误，未找到要编辑的链接。';
                        editStatus.className = 'status-error';
                    }
                }

                function toggleAllCheckboxes() {
                    const selectAll = document.getElementById('select-all');
                    const checkboxes = document.querySelectorAll('#link-table .link-checkbox');
                    
                    checkboxes.forEach(checkbox => {
                        if (checkbox.closest('tr').style.display !== 'none') {
                           checkbox.checked = selectAll.checked;
                        }
                    });
                }

                function bulkDeleteLinks() {
                    const checkboxes = document.querySelectorAll('#link-table .link-checkbox:checked');
                    const listStatus = document.getElementById('list-status');
                    listStatus.className = '';

                    if (checkboxes.length === 0) {
                        listStatus.textContent = '请先选择至少一个要删除的站点。';
                        listStatus.className = 'status-error';
                        return;
                    }
                    
                    if (!confirm(\`确定要删除选中的 \${checkboxes.length} 个链接吗？\`)) return;

                    const selectedIds = Array.from(checkboxes).map(cb => cb.dataset.id);
                    allLinks = allLinks.filter(link => !selectedIds.includes(link.id));

                    renderLinks(allLinks);

                    listStatus.textContent = \`成功删除了 \${checkboxes.length} 个链接。请点击“保存所有修改”以持久化。\`;
                    listStatus.className = 'status-success';
                }

                function deleteLink(id) {
                    if (!confirm('确定要删除这个链接吗？')) return;

                    allLinks = allLinks.filter(link => link.id !== id);
                    
                    saveAllLinks(true).then(() => {
                        document.getElementById('list-status').textContent = '链接已删除并保存。';
                        document.getElementById('list-status').className = 'status-success';
                        renderLinks(allLinks); 
                    }).catch(e => {
                        document.getElementById('list-status').textContent = '删除失败: ' + e.message;
                        document.getElementById('list-status').className = 'status-error';
                    });
                }
                
                async function saveAllLinks(isSilent = false) {
                    const listStatus = document.getElementById('list-status');
                    if (!isSilent) {
                        listStatus.className = '';
                        listStatus.textContent = '正在保存所有链接...';
                    }

                    try {
                        const response = await fetch('/api/links', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(allLinks)
                        });

                        if (response.ok) {
                            if (!isSilent) {
                                listStatus.textContent = '所有链接已成功保存！';
                                listStatus.className = 'status-success';
                                allLinks = allLinks.slice().sort((a, b) => (a.order || DEFAULT_ORDER_VALUE) - (b.order || DEFAULT_ORDER_VALUE));
                                renderLinks(allLinks);
                            }
                            return Promise.resolve();
                        } else {
                            const errorText = await response.text();
                            if (!isSilent) {
                                listStatus.textContent = '保存失败: ' + errorText;
                                listStatus.className = 'status-error';
                            }
                            return Promise.reject(new Error(errorText));
                        }
                    } catch (e) {
                        if (!isSilent) {
                            listStatus.textContent = '网络错误: ' + e.message;
                            listStatus.className = 'status-error';
                        }
                        return Promise.reject(e);
                    }
                }

                async function updateTheme(themeKey) {
                    const themeStatus = document.getElementById('theme-status');
                    themeStatus.className = '';
                    themeStatus.textContent = '正在切换主题...';

                    try {
                        const response = await fetch('/api/theme', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ theme: themeKey })
                        });

                        if (response.ok) {
                            themeStatus.textContent = '主题切换成功！刷新页面可查看效果。';
                            themeStatus.className = 'status-success';
                            document.getElementById('current-theme-display').textContent = document.getElementById('theme-select').options[document.getElementById('theme-select').selectedIndex].text;
                        } else {
                            const errorText = await response.text();
                            themeStatus.textContent = '切换失败: ' + errorText;
                            themeStatus.className = 'status-error';
                        }
                    } catch (e) {
                        themeStatus.textContent = '网络错误: ' + e.message;
                        themeStatus.className = 'status-error';
                    }
                }

                function exportLinks() {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(allLinks, null, 2));
                    const downloadAnchorNode = document.createElement('a');
                    downloadAnchorNode.setAttribute("href", dataStr);
                    downloadAnchorNode.setAttribute("download", "navigation_links.json");
                    document.body.appendChild(downloadAnchorNode);
                    downloadAnchorNode.click();
                    downloadAnchorNode.remove();
                }

                function importLinks(event) {
                    const file = event.target.files[0];
                    if (!file) return;

                    const reader = new FileReader();
                    reader.onload = function(e) {
                        try {
                            const importedData = JSON.parse(e.target.result);
                            if (Array.isArray(importedData)) {
                                allLinks = importedData.map(link => ({ ...link, id: link.id && UUID_REGEX.test(link.id) ? link.id : generateUUID() }));
                                allLinks.sort((a, b) => (a.order || DEFAULT_ORDER_VALUE) - (b.order || DEFAULT_ORDER_VALUE));
                                renderLinks(allLinks);
                                document.getElementById('list-status').textContent = '导入成功，请点击“保存所有修改”以持久化。';
                                document.getElementById('list-status').className = 'status-success';
                                document.getElementById('import-file').value = '';
                            } else {
                                throw new Error('文件内容不是有效的 JSON 数组。');
                            }
                        } catch (error) {
                            document.getElementById('list-status').textContent = '导入失败: ' + error.message;
                            document.getElementById('list-status').className = 'status-error';
                        }
                    };
                    reader.readAsText(file);
                }

                document.addEventListener('DOMContentLoaded', () => {
                    renderLinks(allLinks);
                    window.addLink = addLink;
                    window.deleteLink = deleteLink;
                    window.saveAllLinks = saveAllLinks;
                    window.updateTheme = updateTheme;
                    window.exportLinks = exportLinks;
                    window.importLinks = importLinks;
                    window.filterLinks = filterLinks;
                    window.toggleAllCheckboxes = toggleAllCheckboxes;
                    window.bulkDeleteLinks = bulkDeleteLinks; 
                    window.openEditModal = openEditModal;
                    window.closeEditModal = closeEditModal;
                    window.saveEditedLink = saveEditedLink;
                    
                    const modal = document.getElementById('edit-modal');
                    modal.onclick = function(event) {
                        if (event.target == modal) {
                            closeEditModal();
                        }
                    }
                });
            </script>
        </body>
        </html>
    `;

    return new Response(adminHtml, { headers: { "content-type": "text/html;charset=UTF-8" } });
}

async function handleApiRequest(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace('/api/', '');

    if (!authenticate(request, env)) {
        return new Response('Unauthorized.', { 
            status: 401,
            headers: { 'WWW-Authenticate': 'Basic realm="Admin Panel"' }
        });
    }
    
    if (path === 'links' && request.method === 'POST') {
        try {
            const newLinks = await request.json();
            if (!Array.isArray(newLinks)) throw new Error("Invalid format, expected array of links.");
            
            const linksWithIds = newLinks.map(link => ({ 
                ...link, 
                id: link.id && link.id.length > 10 ? link.id : generateUUID(),
                order: link.order === undefined ? DEFAULT_ORDER_VALUE : (parseInt(link.order) || DEFAULT_ORDER_VALUE)
            }));
            
            await env.NAV_DATA.put(LINKS_KEY, JSON.stringify(linksWithIds));
            return new Response('All links updated successfully', { status: 200 });
        } catch (e) {
            return new Response(`Bad Request: ${e.message}`, { status: 400 });
        }
    }
    
    if (path === 'theme' && request.method === 'POST') {
        try {
            const { theme } = await request.json();
            if (!THEMES[theme]) throw new Error("Invalid theme name");
            await env.NAV_DATA.put(THEME_KEY, theme);
            return new Response('Theme updated successfully', { status: 200 });
        } catch (e) {
            return new Response(`Bad Request: ${e.message}`, { status: 400 });
        }
    }

    return new Response('API Not Found', { status: 404 });
}

export async function onRequest(context) {
    const { request, env } = context;
    const url = new URL(request.url);

    if (url.pathname === '/admin') {
        return handleAdminPage(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
        return handleApiRequest(request, env);
    }

    if (url.pathname === '/') {
        return renderHomePage(env);
    }

    return new Response('Not Found', { status: 404 });
}
