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

  function detectSourceAndIntent() {
    const referrer = document.referrer;
    const urlParams = new URLSearchParams(window.location.search);
    const path = window.location.pathname.toLowerCase();
    const search = window.location.search.toLowerCase();
    
    let source = 'Direct';
    let intent = 'Browsing';

    if (urlParams.has('gclid') || urlParams.has('fbclid') || (urlParams.has('utm_medium') && urlParams.get('utm_medium').includes('cpc'))) {
      source = 'Paid Ads';
      intent = 'Commercial';
    } else if (referrer.includes('chat.openai.com') || referrer.includes('chatgpt.com') || search.includes('utm_source=chatgpt') || search.includes('ref=chatgpt')) {
      source = 'ChatGPT';
      intent = 'Information Seeking';
    } else if (referrer.includes('gemini.google.com') || search.includes('utm_source=gemini')) {
      source = 'Google Gemini';
      intent = 'Information Seeking';
    } else if (referrer.includes('perplexity.ai')) {
      source = 'Perplexity';
      intent = 'Research';
    } else if (referrer.includes('claude.ai')) {
      source = 'Claude';
      intent = 'Information Seeking';
    } else if (referrer.includes('facebook.com') || referrer.includes('t.co') || referrer.includes('instagram.com') || referrer.includes('linkedin.com')) {
      source = 'Social';
      intent = 'Discovery';
    } else if (referrer.includes('google.com') || referrer.includes('bing.com') || referrer.includes('duckduckgo.com')) {
      source = 'SEO';
      intent = 'Search';
    } else if (referrer) {
      source = 'Referral';
      intent = 'Navigation';
    }

    // Refine intent based on landing page patterns
    if (path.includes('pricing') || path.includes('checkout') || path.includes('buy')) {
      intent = 'Transactional';
    } else if (path.includes('blog') || path.includes('article') || path.includes('guide')) {
      intent = 'Educational';
    } else if (path.includes('contact') || path.includes('support')) {
      intent = 'Support';
    }

    return { source, intent };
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
    // Check for cookie consent if implemented
    if (localStorage.getItem('cf_consent') === 'declined') return;

    const { source, intent } = detectSourceAndIntent();

    const data = {
      type,
      uid: getUid(),
      sessionId: getSessionId(),
      domain: window.location.hostname,
      pageUrl: window.location.href,
      referrer: document.referrer,
      source,
      inferredIntent: intent,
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
      const metadata = {
        element: target.tagName,
        text: target.innerText.trim().substring(0, 100),
        id: target.id,
        href: target.href || ''
      };
      
      if (target.tagName === 'A') {
        metadata.anchorText = target.innerText.trim();
      }

      track('click', metadata);
    }
  }, true);

  // Track Form Submissions
  document.addEventListener('submit', function(e) {
    const form = e.target;
    track('form_submit', {
      formId: form.id || 'unnamed_form',
      formAction: form.action,
      fieldCount: form.elements.length
    });
  }, true);

  // Track Scroll Depth
  const milestones = [25, 50, 75, 100];
  const reached = new Set();
  window.addEventListener('scroll', function() {
    const scrollPercent = Math.round((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight * 100);
    milestones.forEach(m => {
      if (scrollPercent >= m && !reached.has(m)) {
        reached.add(m);
        track('scroll', { depth: m });
      }
    });
  }, { passive: true });
})();
