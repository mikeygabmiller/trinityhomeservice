/* First-party lead discovery hints for cleaning pages.
   No raw URLs, personal identifiers, cookies, ad click IDs or network calls. */
(function (root) {
  'use strict';
  var routes = ['/', '/book/', '/roof-cleaning/', '/gutter-cleaning/', '/gutter-guards/', '/roof-and-gutter-cleaning/', '/areas/bothell/', '/areas/mill-creek/', '/areas/lynnwood/', '/areas/woodinville/', '/areas/mukilteo/', '/areas/north-seattle/'];
  var channels = ['chatgpt_paid_hint','chatgpt_unpaid_hint','other_ai_referral_hint','google_paid_hint','google_referral_hint','bing_referral_hint','other_campaign_hint','unknown'];
  var key = 'trinity_cleaning_origin_v1';
  function route(path) {
    if (path === '/index.html') return '/';
    var p = String(path || '').replace(/index\.html$/, '');
    if (p !== '/' && !p.endsWith('/')) p += '/';
    return routes.indexOf(p) >= 0 ? p : null;
  }
  function valid(old) {
    return old && channels.indexOf(old.channel) >= 0 && routes.indexOf(old.landing) >= 0;
  }
  function classify(search, referrer) {
    var p = new URLSearchParams(search || '');
    var source = (p.get('utm_source') || '').toLowerCase();
    var medium = (p.get('utm_medium') || '').toLowerCase();
    var campaign = p.get('utm_campaign') || '';
    var host = '';
    try { host = new URL(referrer).hostname.toLowerCase(); } catch (_) {}
    if (source === 'chatgpt' && medium === 'cpc' && campaign === 'Q1-2027-CHATGPT-01') return {channel:'chatgpt_paid_hint', explicit:true};
    if (source === 'google' && ['cpc','ppc','paidsearch'].includes(medium)) return {channel:'google_paid_hint', explicit:true};
    if (source === 'chatgpt.com' || source === 'chatgpt' && medium !== 'cpc') return {channel:'chatgpt_unpaid_hint', explicit:true};
    if (['door_hanger','yard_sign','flyer','nextdoor','facebook','instagram'].includes(source)) return {channel:'other_campaign_hint', explicit:true};
    if (['chatgpt.com','www.chatgpt.com','chat.openai.com'].includes(host)) return {channel:'chatgpt_unpaid_hint', explicit:false};
    if (['perplexity.ai','www.perplexity.ai','copilot.microsoft.com','gemini.google.com','claude.ai','www.claude.ai'].includes(host)) return {channel:'other_ai_referral_hint', explicit:false};
    if (['google.com','www.google.com'].includes(host)) return {channel:'google_referral_hint', explicit:false};
    if (['bing.com','www.bing.com'].includes(host)) return {channel:'bing_referral_hint', explicit:false};
    return {channel:'unknown', explicit:false};
  }
  function resolve(search, referrer, path, old) {
    var landing = route(path);
    if (!landing) return null;
    var hint = classify(search, referrer);
    if (valid(old) && !hint.explicit && (old.channel !== 'unknown' || hint.channel === 'unknown')) return {channel:old.channel,landing:old.landing};
    return {channel:hint.channel,landing:landing};
  }
  function run() {
    if (!route(root.location.pathname)) return;
    var old = null;
    try { old = JSON.parse(root.sessionStorage.getItem(key)); } catch (_) {}
    var origin = resolve(root.location.search, root.document.referrer, root.location.pathname, old);
    if (!origin) return;
    try { root.sessionStorage.setItem(key, JSON.stringify(origin)); } catch (_) {}
    var form = root.document.getElementById('quoteForm');
    if (!form) return;
    var fields = {discovery_channel:origin.channel,landing_route:origin.landing};
    Object.keys(fields).forEach(function(name) {
      var input = form.elements.namedItem(name);
      if (!input) {
        input = root.document.createElement('input');
        input.type = 'hidden'; input.name = name; form.appendChild(input);
      }
      input.value = fields[name];
    });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {classify:classify, resolve:resolve, route:route};
  else if (root && root.document) run();
})(typeof window !== 'undefined' ? window : null);
