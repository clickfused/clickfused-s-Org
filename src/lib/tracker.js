(function() {
  // Use the script's own origin as the API URL
  const scriptTag = document.currentScript;
  const API_URL = scriptTag ? new URL(scriptTag.src).origin : window.location.origin;

  function getUid() {
    let uid = localStorage.getItem('cf_uid');
    if (!uid) {
      const urlParams = new URLSearchParams(window.location.search);
      uid = urlParams.get('uid');
      if (!uid) {
        uid = 'u_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
      }
      localStorage.setItem('cf_uid', uid);
    }
    return uid;
  }

  function getSessionId() {
    let sid = sessionStorage.getItem('cf_sid');
    if (!sid) {
      sid = 's_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
      sessionStorage.setItem('cf_sid', sid);
    }
    return sid;
  }

  function detectSource() {
    const referrer = document.referrer;
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.has('gclid') || urlParams.has('fbclid') || (urlParams.has('utm_medium') && urlParams.get('utm_medium').includes('cpc'))) {
      return 'Paid Ads';
    }

    if (referrer.includes('chat.openai.com') || referrer.includes('chatgpt.com')) return 'ChatGPT';
    if (referrer.includes('gemini.google.com')) return 'Google Gemini';
    if (referrer.includes('perplexity.ai')) return 'Perplexity';
    if (referrer.includes('claude.ai')) return 'Claude';

    if (referrer.includes('facebook.com') || referrer.includes('t.co') || referrer.includes('instagram.com') || referrer.includes('linkedin.com')) {
      return 'Social';
    }

    if (referrer.includes('google.com') || referrer.includes('bing.com') || referrer.includes('duckduckgo.com')) {
      return 'SEO';
    }

    if (!referrer) return 'Direct';

    return 'Referral';
  }

  function extractKeyword() {
    const referrer = document.referrer;
    if (!referrer) return '';
    try {
      const url = new URL(referrer);
      return url.searchParams.get('q') || url.searchParams.get('query') || '';
    } catch (e) {
      return '';
    }
  }

  function track(type, metadata = {}) {
    const data = {
      type,
      uid: getUid(),
      sessionId: getSessionId(),
      domain: window.location.hostname,
      pageUrl: window.location.href,
      referrer: document.referrer,
      source: detectSource(),
      keyword: extractKeyword(),
      timestamp: new Date().toISOString(),
      device: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
      ...metadata
    };

    fetch(`${API_URL}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      mode: 'cors'
    }).catch(err => {});
  }

  // Auto-track page view
  if (document.readyState === 'complete') {
    track('page_view');
  } else {
    window.addEventListener('load', () => track('page_view'));
  }

  // Track clicks
  document.addEventListener('click', function(e) {
    const target = e.target.closest('a, button, [data-track="true"]');
    if (target) {
      track('click', {
        element: target.tagName,
        text: target.innerText.trim().substring(0, 100),
        id: target.id,
        href: target.href || ''
      });
    }
  }, true);
})();
