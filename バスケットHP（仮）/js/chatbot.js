/* =====================================================
   チャットボット - よくある質問への自動応答
   ★ FAQの内容はこのファイルの「FAQ_DB」を編集してください
   ===================================================== */

/* ── FAQ データベース ─────────────────────────────── */
// キーワード（配列）に反応して、答えを返す
const FAQ_DB = [
  {
    keywords: ['サービス', '内容', '何', 'できる', 'どんな'],
    answer: 'バスケットボールアカデミーでは、主に以下のサービスをご提供しています。<br>・オンラインバスケ塾（個別・グループ）<br>・教材・動画コンテンツ販売<br>・コーチングDVD・テキスト販売<br>詳しくは <a href="service.html">サービスページ</a> をご覧ください。'
  },
  {
    keywords: ['料金', '費用', '値段', 'いくら', 'プラン'],
    answer: '料金プランは複数ご用意しています。月額プランは ¥3,980〜 からご利用いただけます。<br>詳細は <a href="price.html">料金ページ</a> でご確認ください。'
  },
  {
    keywords: ['体験', '無料', 'お試し', 'トライアル'],
    answer: 'はい、初回無料体験レッスンを実施しています！オンラインでお気軽にお申し込みいただけます。<br>まずは <a href="contact.html">お問い合わせフォーム</a> からご連絡ください。'
  },
  {
    keywords: ['申し込み', '登録', '入会', '始め', 'スタート'],
    answer: 'お申し込みは <a href="contact.html">お問い合わせフォーム</a> から承っています。担当者が2営業日以内にご連絡いたします。'
  },
  {
    keywords: ['オンライン', 'リモート', 'zoom', 'ビデオ'],
    answer: 'はい、すべてのレッスンはオンライン（Zoom）で実施します。全国どこからでもご参加いただけます。お手持ちのスマートフォンやパソコンでOKです。'
  },
  {
    keywords: ['教材', 'テキスト', 'dvd', '動画', 'コンテンツ'],
    answer: '各種バスケットボール教材をご用意しています。<br>・コーチング動画（初心者〜中・上級者向け）<br>・戦術解説テキスト<br>・ドリル練習動画<br>詳しくは <a href="service.html">サービスページ</a> をご覧ください。'
  },
  {
    keywords: ['対象', '年齢', '子ども', '大人', '何歳', 'レベル'],
    answer: '小学生から大人の方まで、幅広いレベルに対応しています。初心者の方もお気軽にどうぞ！レベルに合ったコースをご提案します。'
  },
  {
    keywords: ['キャンセル', '解約', '退会', '辞め'],
    answer: 'いつでもキャンセル・退会可能です。月末までにご連絡いただければ、翌月分は請求されません。詳細は <a href="contact.html">お問い合わせ</a> ください。'
  },
  {
    keywords: ['支払い', '決済', 'クレジット', '振込'],
    answer: 'クレジットカード（VISA・Mastercard・JCB等）および銀行振込に対応しています。'
  },
  {
    keywords: ['場所', 'どこ', 'アクセス', '住所'],
    answer: 'オンライン専門のサービスですので、全国どこからでもご参加いただけます。事務局は東京都内にございます。詳しくは <a href="about.html">会社概要</a> をご覧ください。'
  },
  {
    keywords: ['問い合わせ', '連絡', 'メール', '電話'],
    answer: 'お問い合わせは <a href="contact.html">お問い合わせフォーム</a> から、または下記メールアドレスへどうぞ。<br>📧 info@[ドメイン名].jp<br>2営業日以内にご返信します。'
  },
  {
    keywords: ['こんにちは', 'はじめまして', 'hello', 'hi', 'よろしく'],
    answer: 'こんにちは！バスケットボールアカデミーへようこそ🏀<br>ご質問があればお気軽にどうぞ。料金、サービス内容、申し込み方法などお答えします！'
  }
];

/* フォールバック（キーワード未一致時） */
const FALLBACK = 'ご質問ありがとうございます。詳細なご回答は担当者が行います。<br>お手数ですが <a href="contact.html">お問い合わせフォーム</a> よりご連絡ください。2営業日以内にご返信いたします。';

/* クイック質問ボタン */
const QUICK_QUESTIONS = [
  'サービス内容を教えて',
  '料金プランは？',
  '無料体験できる？',
  '申し込み方法は？',
  '対象年齢を教えて',
];

/* ── DOM要素 ──────────────────────────────────────── */
const launcher  = document.querySelector('.chatbot-launcher');
const window_   = document.querySelector('.chatbot-window');
const closeBtn  = document.querySelector('.chatbot-close');
const msgList   = document.querySelector('.chatbot-messages');
const inputEl   = document.querySelector('.chatbot-input');
const sendBtn   = document.querySelector('.chatbot-send');
const quickArea = document.querySelector('.chatbot-quick');

if (!launcher || !window_ || !msgList) {
  // チャットボット要素が存在しない場合は何もしない
} else {
  /* ── 開閉 ─────────────────────────────────────── */
  let isOpen = false;
  let welcomed = false;

  launcher.addEventListener('click', () => toggleChat());
  closeBtn?.addEventListener('click', () => toggleChat(false));

  function toggleChat(force) {
    isOpen = force !== undefined ? force : !isOpen;
    window_.classList.toggle('open', isOpen);

    // バッジを消す
    const badge = launcher.querySelector('.badge');
    if (badge && isOpen) badge.remove();

    // 初回オープン時にウェルカムメッセージ
    if (isOpen && !welcomed) {
      welcomed = true;
      setTimeout(() => addBotMsg('こんにちは！バスケットボールアカデミーのサポートです🏀<br>お気軽にご質問ください！'), 400);
    }
  }

  /* ── クイックボタン生成 ───────────────────────── */
  if (quickArea) {
    QUICK_QUESTIONS.forEach(q => {
      const btn = document.createElement('button');
      btn.className = 'quick-btn';
      btn.textContent = q;
      btn.addEventListener('click', () => sendMessage(q));
      quickArea.appendChild(btn);
    });
  }

  /* ── 送信 ─────────────────────────────────────── */
  sendBtn?.addEventListener('click', () => {
    const text = inputEl.value.trim();
    if (text) { sendMessage(text); inputEl.value = ''; }
  });
  inputEl?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const text = inputEl.value.trim();
      if (text) { sendMessage(text); inputEl.value = ''; }
    }
  });

  function sendMessage(text) {
    addUserMsg(text);
    // タイピングインジケーター表示
    const typing = addTyping();
    setTimeout(() => {
      typing.remove();
      addBotMsg(getAnswer(text));
    }, 900 + Math.random() * 500);
  }

  /* ── キーワード検索 ───────────────────────────── */
  function getAnswer(text) {
    const lower = text.toLowerCase();
    for (const faq of FAQ_DB) {
      if (faq.keywords.some(k => lower.includes(k))) {
        return faq.answer;
      }
    }
    return FALLBACK;
  }

  /* ── メッセージ追加 ───────────────────────────── */
  function addBotMsg(html) {
    const el = document.createElement('div');
    el.className = 'chat-msg bot';
    el.innerHTML = `<div class="chat-bubble">${html}</div>`;
    msgList.appendChild(el);
    scrollToBottom();
    return el;
  }

  function addUserMsg(text) {
    const el = document.createElement('div');
    el.className = 'chat-msg user';
    el.innerHTML = `<div class="chat-bubble">${escapeHtml(text)}</div>`;
    msgList.appendChild(el);
    scrollToBottom();
    return el;
  }

  function addTyping() {
    const el = document.createElement('div');
    el.className = 'chat-typing';
    el.innerHTML = '<span></span><span></span><span></span>';
    msgList.appendChild(el);
    scrollToBottom();
    return el;
  }

  function scrollToBottom() {
    msgList.scrollTop = msgList.scrollHeight;
  }

  function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
}
