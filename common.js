/**
 * common.js - 网站全局通用功能模块
 * -------------------------------------------------------------------
 * 【功能说明】
 * 1. 自动化 UI 注入：脚本运行后会自动在 <body> 底部插入“主题切换”和“回到顶部”按钮，
 * 无需在每个 HTML 页面手动编写对应的按钮 HTML 代码。
 * * 2. 全局主题管理 (initTheme)：
 * - 自动识别并应用用户的系统深色模式偏好。
 * - 支持手动切换深/浅色模式，并通过 localStorage 实现跨页面、跨界面的主题记忆。
 * - 通过操作 <html> 标签的 [data-theme] 属性来联动 CSS 变量。
 * * 3. 智能回到顶部 (initBackToTop)：
 * - 实时监听滚动条位置，当页面下滑超过 300px 时自动显示按钮，反之隐藏。
 * - 集成平滑滚动 (Smooth Scroll) 交互效果。
 * * 【使用说明】
 * - 依赖项：页面需引入 FontAwesome 图标库以显示月亮/太阳/箭头图标。
 * - 样式依赖：具体的按钮位置、大小、毛玻璃效果需在 global.css 中定义。
 * -------------------------------------------------------------------
 */

/* common.js - 通用逻辑 */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initBackToTop();
});

// --- 1. 初始化主题切换 ---
function initTheme() {
    // 创建按钮 HTML
    const btn = document.createElement('button');
    btn.id = 'global-theme-toggle';
    btn.ariaLabel = '切换主题';
    btn.innerHTML = '<i class="fas fa-moon"></i>';
    document.body.appendChild(btn);

    const htmlElement = document.documentElement;
    const icon = btn.querySelector('i');

    // 读取存储或系统偏好
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
        updateIcon(savedTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        htmlElement.setAttribute('data-theme', 'dark');
        updateIcon('dark');
    }

    // 点击事件
    btn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateIcon(newTheme);
    });

    function updateIcon(theme) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

// --- 2. 初始化回到顶部 ---
function initBackToTop() {
    // 创建按钮 HTML
    const topBtn = document.createElement('div');
    topBtn.id = 'back-to-top';
    topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(topBtn);

    // 滚动监听
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            topBtn.classList.add('show');
        } else {
            topBtn.classList.remove('show');
        }
    });

    // 点击回到顶部
    topBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}
