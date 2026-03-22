/* =====================================================
   共通JS - ナビゲーション・アニメーション・お知らせ読み込み
   ===================================================== */

/* ── ヘッダー スクロール制御 ──────────────────────── */
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // 初期状態を適用
}

/* ── ハンバーガーメニュー ─────────────────────────── */
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen);
    // 開いているときはスクロール禁止
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // メニュー内リンクをクリックしたら閉じる
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      menuToggle.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ── アクティブナビリンク ─────────────────────────── */
const currentPath = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.site-nav a, .mobile-menu a').forEach(a => {
  const href = a.getAttribute('href');
  if (href === currentPath || (currentPath === '' && href === 'index.html')) {
    a.classList.add('active');
  }
});

/* ── スクロール フェードイン ──────────────────────── */
const fadeEls = document.querySelectorAll('.fade-up');
if (fadeEls.length) {
  const obs = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    }),
    { threshold: 0.12 }
  );
  fadeEls.forEach(el => obs.observe(el));
}

/* ── お知らせ動的読み込み ─────────────────────────── */
async function loadNews(targetSelector, limit = 999) {
  const container = document.querySelector(targetSelector);
  if (!container) return;

  try {
    // パスの深さに応じてJSONのURLを調整
    const prefix = location.pathname.includes('/') && !location.pathname.endsWith('/') ? '' : '';
    const res = await fetch('data/news.json');
    if (!res.ok) throw new Error('fetch error');
    const items = await res.json();

    const html = items.slice(0, limit).map(item => `
      <div class="news-item fade-up">
        <div class="news-meta">
          <time datetime="${item.date}">${formatDate(item.date)}</time>
          <span class="news-tag tag-${item.type}">${item.typeLabel}</span>
        </div>
        <span class="news-title">${item.title}</span>
      </div>
    `).join('');

    container.innerHTML = html;

    // 新たに追加した要素にもフェードインを適用
    container.querySelectorAll('.fade-up').forEach(el => {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.1 });
      obs.observe(el);
    });

  } catch (e) {
    // JSONが読めない場合は何も表示しない（エラー非表示）
    container.innerHTML = '<p style="font-size:.85rem;color:var(--color-text-light);">お知らせの読み込みに失敗しました。</p>';
  }
}

/* 日付フォーマット：YYYY-MM-DD → YYYY.MM.DD */
function formatDate(str) {
  return str.replace(/-/g, '.');
}

/* ── コンタクトフォーム送信処理 ─────────────────── */
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = contactForm.querySelector('[type="submit"]');
    btn.disabled = true;
    btn.textContent = '送信中...';

    // ★ 実際の送信先（Formspree等）に差し替えてください
    // 例: const res = await fetch('https://formspree.io/f/XXXXXX', { method:'POST', body: new FormData(contactForm) });
    // 以下はデモ用の疑似送信（2秒待って成功扱い）
    await new Promise(r => setTimeout(r, 2000));

    contactForm.style.display = 'none';
    const success = document.querySelector('.form-success');
    if (success) success.style.display = 'block';
  });
}
