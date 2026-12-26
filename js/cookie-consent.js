/* Cookie Consent Banner - blocks future trackers until accepted */
(function() {
  if (localStorage.getItem('cookieConsent') === 'accepted') return;

  const banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.style.cssText = `
    position: fixed; bottom: 0; left: 0; right: 0; background: #1a1a1a; color: #fff;
    padding: 16px 24px; z-index: 9999; font-size: 14px; line-height: 1.5;
    box-shadow: 0 -2px 10px rgba(0,0,0,0.3); display: flex; align-items: center;
    justify-content: space-between; gap: 16px; flex-wrap: wrap;
  `;
  banner.innerHTML = `
    <div style="flex:1; min-width: 250px;">
      We use cookies and similar technologies to improve your experience and measure site performance. 
      No tracking runs until you accept. 
      <a href="/privacy.html" style="color:#ccc; text-decoration:underline;">Privacy Policy</a>
    </div>
    <div style="display:flex; gap:8px;">
      <button id="cookie-accept" style="background:#CE011F; color:#fff; border:none; padding:8px 16px; border-radius:4px; cursor:pointer; font-weight:600;">Accept</button>
      <button id="cookie-decline" style="background:transparent; color:#fff; border:1px solid #555; padding:8px 16px; border-radius:4px; cursor:pointer;">Decline</button>
    </div>
  `;
  document.body.appendChild(banner);

  document.getElementById('cookie-accept').onclick = function() {
    localStorage.setItem('cookieConsent', 'accepted');
    banner.remove();
    // Future trackers (Meta Pixel, GA4, etc.) can be loaded here after acceptance
  };
  document.getElementById('cookie-decline').onclick = function() {
    localStorage.setItem('cookieConsent', 'declined');
    banner.remove();
  };
})();
