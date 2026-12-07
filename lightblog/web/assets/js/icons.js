/* lightblog · 图标（内联 SVG，24px 网格，stroke 风格） */
(function () {
  "use strict";

  const P = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-5v6h-4A1.5 1.5 0 0 1 4 19z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h11"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    arrowLeft: '<path d="M15 5 8 12l7 7"/>',
    arrowRight: '<path d="M9 5l7 7-7 7"/>',
    arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    pin: '<path d="M9 4h6l-1 6 3 3v2h-4v5l-1 1-1-1v-5H7v-2l3-3z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    tag: '<path d="M4 11V5a1 1 0 0 1 1-1h6l9 9-7 7z"/><circle cx="8.2" cy="8.2" r="1.2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
    link: '<path d="M10 14a4 4 0 0 1 0-5.7l2.3-2.3a4 4 0 1 1 5.7 5.7l-1.3 1.3"/><path d="M14 10a4 4 0 0 1 0 5.7l-2.3 2.3a4 4 0 1 1-5.7-5.7l1.3-1.3"/>',
    rss: '<path d="M5 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/><path d="M4 11a9 9 0 0 1 9 9M4 4.5A15.5 15.5 0 0 1 19.5 20"/>',
    dashboard: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    file: '<path d="M13 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V9z"/><path d="M13 3.5V9h5.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M15.5 4.5 19.5 8.5 9 19H5v-4z"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l1 12.2A1.5 1.5 0 0 0 9 20.5h6a1.5 1.5 0 0 0 1.5-1.3L17.5 7"/>',
    eye: '<path d="M2.8 12S6 6 12 6s9.2 6 9.2 6-3.2 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 14.5a1.5 1.5 0 0 0 .3 1.7l.1.1a1.8 1.8 0 1 1-2.6 2.6l-.1-.1a1.5 1.5 0 0 0-2.6 1v.3a1.8 1.8 0 1 1-3.6 0v-.2a1.5 1.5 0 0 0-2.6-1l-.1.1a1.8 1.8 0 1 1-2.6-2.6l.1-.1a1.5 1.5 0 0 0-1-2.6h-.3a1.8 1.8 0 1 1 0-3.6h.2a1.5 1.5 0 0 0 1-2.6l-.1-.1a1.8 1.8 0 1 1 2.6-2.6l.1.1a1.5 1.5 0 0 0 2.6-1v-.3a1.8 1.8 0 1 1 3.6 0v.2a1.5 1.5 0 0 0 2.6 1l.1-.1a1.8 1.8 0 1 1 2.6 2.6l-.1.1a1.5 1.5 0 0 0 1 2.6h.3a1.8 1.8 0 1 1 0 3.6h-.2a1.5 1.5 0 0 0-1.4.9z"/>',
    logout: '<path d="M15 5.5h3A1.5 1.5 0 0 1 19.5 7v10a1.5 1.5 0 0 1-1.5 1.5h-3"/><path d="M11 8l-4 4 4 4M7 12h9"/>',
    key: '<circle cx="8" cy="15" r="3.5"/><path d="m10.6 12.4 7-7 2.4 2.4-1.6 1.6 1.6 1.6-2 2-1.6-1.6-1.4 1.4"/>',
    external: '<path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 17V11M12.5 17V7M17 17v-4"/>',
    save: '<path d="M5 4.5h11l3 3V19a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 19V6a1.5 1.5 0 0 1 1-1.5z"/><path d="M8 4.5v5h7v-5M8 20v-6h8v6"/>',
    download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14"/>',
    upload: '<path d="M12 20V9M7.5 13 12 8.5 16.5 13M5 4.5h14"/>',
    bold: '<path d="M7 5h5.5a3 3 0 0 1 0 6H7zM7 11h6.5a3.5 3.5 0 0 1 0 7H7z"/>',
    italic: '<path d="M14.5 5h-5M14.5 19h-5M13.5 5 10 19"/>',
    h2: '<path d="M5 6v12M12 6v12M5 12h7"/><path d="M16 10.5c0-1 .8-1.8 1.9-1.8s1.9.8 1.9 1.8c0 1.6-3.8 2.6-3.8 4.6h4"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.6" cy="6" r="1.1"/><circle cx="4.6" cy="12" r="1.1"/><circle cx="4.6" cy="18" r="1.1"/>',
    quote: '<path d="M9 6.5c-2.5 1-4 3-4 5.5 0 1.8 1.1 3 2.6 3S10.3 13.7 10.3 12 9.2 9.5 7.6 9.5"/><path d="M18 6.5c-2.5 1-4 3-4 5.5 0 1.8 1.1 3 2.6 3S19.3 13.7 19.3 12 18.2 9.5 16.6 9.5"/>',
    code: '<path d="m9 8-4 4 4 4M15 8l4 4-4 4"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 4.4-4.4a1.6 1.6 0 0 1 2.3 0L18 19.5"/>',
    split: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M12 4.5v15"/>',
    sparkle: '<path d="M12 4l1.7 4.6L18 10l-4.3 1.4L12 16l-1.7-4.6L6 10l4.3-1.4z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.2 3 7.4 7 9 4-1.6 7-4.8 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    layers: '<path d="m12 3.5 8.5 4.5L12 12.5 3.5 8z"/><path d="m4.5 12.5 7.5 4 7.5-4M4.5 16.5 12 20.5l7.5-4"/>',
    clockFast: '<path d="M13 3.5a8.5 8.5 0 1 0 8.5 8.5"/><path d="M13 7.5V10l2.5 1.5"/><path d="M18 3h3v3"/>',
  };

  function icon(name, size = 20, cls = "") {
    const inner = P[name] || P.info;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
      stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
      ${cls ? `class="${cls}"` : ""}>${inner}</svg>`;
  }

  window.icon = icon;
  window.ICONS = P;
})();
