(() => {
  const paths = {
    sprout: '<path d="M7 20h10"/><path d="M12 20v-8"/><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z"/><path d="M12 15c0-4.5 2.5-7 7-7 0 4.5-2.5 7-7 7Z"/>',
    "flask-conical": '<path d="M10 2v7.31"/><path d="M14 9.3V2"/><path d="M8.5 2h7"/><path d="M14 9.3a6 6 0 0 1 4.5 5.8V20a2 2 0 0 1-2 2H7.5a2 2 0 0 1-2-2v-4.9a6 6 0 0 1 4.5-5.8"/><path d="M6 16h12"/>',
    "building-2": '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    atom: '<circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2-2 1.8-7.5-.8-12.5S13 0 10.4 1.1"/><path d="M3.8 3.8c-2 2-1.8 7.5.8 12.5s6.4 7.7 9 6.6"/><path d="M1.1 10.4c1.1-2.6 6-4.3 11-3.8s8.9 2.7 10 5.3"/><path d="M3.8 20.2c2 2 7.5 1.8 12.5-.8s7.7-6.4 6.6-9"/>',
    dna: '<path d="M2 15c6.667 0 13.333-6 20-6"/><path d="M9 22c1.5-4 4.5-8 9-12"/><path d="M2 9c6.667 0 13.333 6 20 6"/><path d="M9 2c1.5 4 4.5 8 9 12"/><path d="M3 3h.01"/><path d="M21 21h.01"/>',
    scale: '<path d="m16 16 3-8 3 8c-1.7 2.7-4.3 2.7-6 0Z"/><path d="m2 16 3-8 3 8c-1.7 2.7-4.3 2.7-6 0Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h18"/><path d="M12 3 5 7"/><path d="m12 3 7 4"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="m8.2 13.5-1.3 8.2 5.1-3 5.1 3-1.3-8.2"/>',
    "book-open": '<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4a3 3 0 0 0-3 2 3 3 0 0 0-3-2H5a2 2 0 0 1-2-2Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    "file-text": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h8"/>',
    trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 7H4v2a4 4 0 0 0 4 4"/><path d="M17 7h3v2a4 4 0 0 1-4 4"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
    "party-popper": '<path d="m5.8 11.3 6.9 6.9-9.2 2.3 2.3-9.2Z"/><path d="m14 4 1-2"/><path d="m20 8 2-1"/><path d="m18 3 1-2"/><path d="m22 13 2-.2"/><path d="m3 4 1.5 1.5"/><path d="m16 10 5-5"/><path d="m2 22 2-2"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.1 14a6 6 0 1 0-6.2 0c.6.4 1.1 1 1.1 2h4c0-1 .5-1.6 1.1-2Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>',
    "triangle-alert": '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    "graduation-cap": '<path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3.5 3 8.5 3 12 0v-5"/><path d="M22 10v6"/>',
    "chart-column": '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    "id-card": '<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6 10h4"/><path d="M6 14h4"/><rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="9" cy="8" r="2"/>',
    sparkles: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z"/><path d="m5 2 .7 2.3L8 5l-2.3.7L5 8l-.7-2.3L2 5l2.3-.7L5 2Z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    "map-pin": '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    house: '<path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M9 21v-7h6v7"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2"/><path d="M12 15 9 12a14 14 0 0 1 3-7c2-2.5 6-3 9-3 0 3-.5 7-3 9a14 14 0 0 1-6 4Z"/><path d="M9 12H4l-2 3 7 2"/><path d="M12 15v5l3 2 2-7"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5"/><path d="M14 11v5"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M20 16.5v3A1.5 1.5 0 0 1 18.5 21h-13A1.5 1.5 0 0 1 4 19.5v-3"/>',
    video: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    files: '<path d="M8 2h8l5 5v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M16 2v6h5"/><path d="M3 7v13a2 2 0 0 0 2 2"/>',
    download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M20 16.5v3A1.5 1.5 0 0 1 18.5 21h-13A1.5 1.5 0 0 1 4 19.5v-3"/>',
    "message-circle": '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
    folder: '<path d="M3 5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    divide: '<circle cx="12" cy="5" r="1"/><path d="M5 12h14"/><circle cx="12" cy="19" r="1"/>',
    laptop: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M2 21h20"/><path d="m6 17-1 4"/><path d="m18 17 1 4"/>',
    "file-pen": '<path d="M12 20H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v3"/><path d="M14 2v6h6"/><path d="m18 15 3 3-7 4-3 1 1-3Z"/>',
    "clipboard-list": '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M9 10h6"/><path d="M9 14h6"/><path d="M9 18h3"/>',
    megaphone: '<path d="m3 11 18-5v12L3 13v-2Z"/><path d="M11.6 15.4 14 22H9l-2.3-8"/><path d="M5 13v5"/>',
    "calendar-days": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/>',
    settings: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1a2 2 0 1 1-2.8 2.8l-.1-.1a2 2 0 0 0-3.4 1.4v.3a2 2 0 1 1-4 0v-.2A2 2 0 0 0 5.8 17l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a2 2 0 0 0-1.4-3.4h-.3a2 2 0 1 1 0-4h.2A2 2 0 0 0 3 4.2l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a2 2 0 0 0 3.4-1.4v-.3a2 2 0 1 1 4 0v.2A2 2 0 0 0 16.6 1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a2 2 0 0 0 1.4 3.4h.3a2 2 0 1 1 0 4h-.2a2 2 0 0 0-1.5 3.8Z"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    pencil: '<path d="m16 4 4 4"/><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    ruler: '<path d="M21.3 8.7 15.3 2.7a1 1 0 0 0-1.4 0l-12 12a1 1 0 0 0 0 1.4l6 6a1 1 0 0 0 1.4 0l12-12a1 1 0 0 0 0-1.4Z"/><path d="m7.5 10.5 2 2"/><path d="m10.5 7.5 2 2"/><path d="m13.5 4.5 2 2"/><path d="m4.5 13.5 2 2"/>',
    "circle-help": '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/><path d="M12 2v3"/><path d="m19 6 2 2"/>',
    "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    "shield-check": '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    "cloud-upload": '<path d="M20 16.2A4.5 4.5 0 0 0 18 7.5h-1.3A7 7 0 1 0 4 16.2"/><path d="M12 12v9"/><path d="m8 16 4-4 4 4"/>',
    languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/>',
    school: '<path d="m22 10-10-5L2 10l10 5 10-5Z"/><path d="M6 12v5c4 3 8 3 12 0v-5"/><path d="M22 10v6"/>',
    presentation: '<path d="M3 3h18v13H3z"/><path d="M12 16v5"/><path d="m8 21 4-5 4 5"/><path d="M7 8h10"/><path d="M7 12h6"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    "venus-and-mars": '<circle cx="9" cy="15" r="5"/><path d="M19 5v6"/><path d="M16 8h6"/><path d="M12.5 11.5 17 7"/><path d="M9 20v4"/><path d="M6 22h6"/>',
  };
  const tokenPattern = /\[\[icon:([a-z0-9-]+)\]\]/gi;
  const svgNamespace = "http://www.w3.org/2000/svg";

  function createIcon(name) {
    const markup = paths[name];
    if (!markup) {
      console.error(`Unknown inline icon "${name}".`);
      return null;
    }

    const icon = document.createElementNS(svgNamespace, "svg");
    icon.setAttribute("class", `ui-icon ui-icon--${name}`);
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("width", "1em");
    icon.setAttribute("height", "1em");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = markup;
    return icon;
  }

  function replaceTokens(textNode) {
    const text = textNode.nodeValue;
    if (!text || !text.includes("[[icon:")) return;
    tokenPattern.lastIndex = 0;
    const matches = [...text.matchAll(tokenPattern)];
    if (!matches.length) return;

    const fragment = document.createDocumentFragment();
    let cursor = 0;
    matches.forEach((match) => {
      const icon = createIcon(match[1]);
      if (!icon) return;
      if (match.index > cursor) fragment.append(document.createTextNode(text.slice(cursor, match.index)));
      fragment.append(icon);
      cursor = match.index + match[0].length;
    });
    if (cursor < text.length) fragment.append(document.createTextNode(text.slice(cursor)));
    if (cursor) textNode.replaceWith(fragment);
  }

  function scan(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      if (!root.parentElement?.closest("script, style, textarea, noscript")) replaceTokens(root);
      return;
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement?.closest("script, style, textarea, noscript")
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      },
    });
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(replaceTokens);
  }

  scan(document.body);
  new MutationObserver((records) => {
    records.forEach((record) => {
      if (record.type === "characterData") scan(record.target);
      record.addedNodes.forEach(scan);
    });
  }).observe(document.documentElement, {
    childList: true,
    characterData: true,
    subtree: true,
  });
})();
