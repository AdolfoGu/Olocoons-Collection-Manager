"use strict";
function mount(root) {
  const shadow = document,
    data = JSON.parse(Olocoons.catalog());
  if (!data.generations) throw Error("catalog");
  // Keep historical records and their saved IDs, but suppress duplicate
  // presentation cards and the legacy combined Sipi/Nopo record.
  const simpleCatalog = (z) => ["olorocos-2002", "o2-2004", "h2o-2005", "o3-2006", "tierra-2007"].includes(z.id);
  const G = data.generations.map((z) => {
    const allItems = z.entries.map((x) => ({ ...x, ref: x.status === "referencia" }));
    return {
      ...z,
      allItems,
      items: allItems.filter((x) =>
        !(z.id === "o2-2004" && x.kind === "figura") &&
        x.id !== "o3-2006/personaje/sipi-y-nopo"),
    };
  });
  const media = window.catalogMedia || {};
  function asset(key) {
    const path = media[key]?.path;
    return /^catalog-media\/[a-f0-9]{64}[.](png|jpg|webp)$/.test(path)
      ? path
      : "";
  }
  const logo =
    "data:image/webp;base64,UklGRiQOAABXRUJQVlA4WAoAAAAQAAAAjwAAjwAAQUxQSI8DAAARf6AgYCE4psA9Q0SE5oHE/T8DKGHbdkh23r+P/X+1ijNVPTGnaya2naNdbNu2bdu2cbiK7aRjJ2NP17uo6p7+vuplrlwR/Z8A/BfzsY+u3BhmJmwf1xB6SO7aEEZIvt8IZjI9tgFcnTGpAfyQsWwD6M3YtQEMZtyVP59klF3uZjJ7bO6urjIpdz9UWTZ3vVV2zd1glbvy5pMqZZezmaw+LmdX1zApZz/UsFzOemvYK2eDNdyVL5/U0O7y4x1mstZxuTnn7/fWu7qmycbEVWmqkPy7puVsiYjL+pCj3suUl60icRkDo3vKVvRFa1FSTRx9eyHVcsLJYyxIPHxGa+AAHF0HjkfLCW8l5FkWwv3I05pTT9fj8FcqzByn58PFJFdJ/VCPGqcaKA2RTxVTPSprGtgnIXfK6MtZePww1w1S/SpT4UUJYXx+uTUAgAGViSIiTkei+OVIUoMqY6SluSg6kKgUuNSQxvsIZx8RB07HiwjSwxpH+fA4HlpUAgSZIxrL+pbnyJ1Fq6rKRIn6yZWsVDQKflbCp2KXu6fgWy4YOapoI5ybKJwFSOn6XQITD1SouiokitcRGHyWyuUCJBQLvqLFqYAIDJ5N9b1gdL7eXVY+0Jtn5Wm9p6wcrXeVlaZErX0HIxhUI3cz8qMB7m7jbAvc0ISvWGgfZwG9FriJibtNzGsYLBjwwzbGGlhIm2P0mio2yk7vI9rcC+prV4xM0PuJNs+C+tqJjfZxej/S5kbQH7Jxl9Nbmybbx0P/aBsbwuDZJs6ExaMtPFUwsZmB8jjYrKi1LwGjPXoFlyEiSnurcROkfRgFTge/qLWPSck+G8SB01l7RItrpMJz57UVA6fi7lErFwDf8hyvaNMRQb8WlwF86VfyvR2kfl7CQGYmWvMAiYdIrlY3L2GpeHzgPtbiRITHkny/qFDa8oJ3I/FDWnt56SN5ZNHVS/Y/8eHKU0WHvStK70Mu+IvcUaGH5LxWBxwzosMxEu7/B9cNUO/wWpLvp3C2Xrx/soLCnIQstwWA31un3UHC+IWiq5vfcpjkugGAmTpXAZAwChS2GCS5YaopqeXd1x599e1vk1omAYCIoH6lfpJHCQAMVTut2QGAL+3/8D9ZuyPTQ+eJSw7O+DFr3rqotWnOTa++dsk60PfRwKFbx0HGZgnJ9tMKyKWXA+M4ClwK5/793e0rIq8iUSAO2V6QXy/i8D87AQBWUDggbgoAAHAtAJ0BKpAAkAA+qUqeSyYkIqGqWAt4wBUJQBq9ncFqlUY9yCrcnpm29nmA/Wv1nvRf5yXUbbyr/ffOAzEDbv8onyeXsTX4xd+/xkT5nBHt/9f4n/sT5qvjR+FPQA/m/9q9Dz/i8vX6D/rv/X7g/8z/sH/Z7G/oWfrsf1WmulWmujcFNcmO2AYiBTXJH8nKNddyygnmhRTMl0EYdt6seUqKxzHLECU3oq18KXFBk4+1mnSeeXJMspp4ehlsbfKYb3btrNLmkHYXho2UcumXiICuJJt5pEZDPubKvMbRUKZi16/DG20HRcukfdCERCEDmgqMU8lQ4regd43yyv8JLfZ0BVvfXRh5UsTOYwpPZongjJEVY12xCUY8+IODWSd4/twlla9ZDTRWJ4bEpKDh8uxazI54pfUPEcRLZIrnjKwuCyGj7DN7FUxXWTZIgvlscFxJ3ipgT35G79gaEJHFDdm1xVBBmOf7dZ2nW8RYpKd/CVs+gAD++teAAB+lVM7m2jvYOlTc60jZgNijPtEwQ799TpGLsJtjWDTQeom+6jkHav6u6um8Zu/hkGGoVryOYH+ZQ+qlU7P36NMjFmpKZQYeVrTquWG+GLLz/u3hTmHkqX6rNk0OT2qM1QMUJM5jLoTE3dt7H1udhiIvuzArTp3UeY/cyf31iewzaT3W5K6de9tqq1tAOvwvehAQ26yu6fHQyX/4c62+j9TyEBHe7+HszaCX2ovChUbiCwqxGBleW/6pvHx/gdLmyzOUUqLyk7JhKJMUOZEBI/zwmR9S/Dop+we3qSxp28m92WpKVb9fvVyq+vpvy0J33LyY4wtZXVcSYvkDMJRj6F7WnDCGL7yW8yZ+tX67NeEnvq5zJ2/+LUQOQwmjEyi8EHx8PRZhxT3ZnJutxUl4foVOtURjX9lucqtWkN7eXmZmQBcZhrZQbkRgBzl3Nk/+gbVZuT85tocklrU/RsGyvfoD0R7JDUgp+HI0VVfDH6iGivg5Pd0b94i8g9God7jUP1JFByJ0d+JenAweTbTxRlQpacO4AsMbsQO+YxYLnaSYHrFFlEPPvOBM5sFs25QYxi2tlD7dhiGEq4UMf4Grm3GEqncMUBLEu3wkEZ7mrygLMJMXVguz3trB5DB3RFf7QTQsR3wueKP2ugKX7wYFXgYGVxeWl4DfbLy9RSG/9xzQZuF1m9RuXjL38cc7Lfw4Afw21lmz9Yj1uv7ZM4TLy+aAPRj3tw6bh3E0FyCARsXCqNyLCpH4AtRAM8yIJf0+hv1nqa3i1TLWiwUfV2oVyIDwY8a7FsGfoQRU9Jdv2MdHCyv+afY+wMNgVDk5KW/PUhnt2GkckHxTDTP6cRqikiEjPRkJstAuhOOQ+B2sqVViakywpGdo9RhaeDBz9gg8H9GKX2XPT4WrMHig/1h0yBGo1ay0eKAC98c5x9V/d3Nj4OA2zdESy35sqisMjWfgGoILoQzq6d/X7AkhjWeAVki+dsMxamV+D4X0hVJzW7GvIZCiv227kp6Bppoe+mw3thqgC4M2T/rdoT47nwaNcjn0jWzpzje2Ju/pUNgZg5AL3OCLGRyAdGWsflGdWzLr0KujT4usnycacA7sId9xqllRYpmnZz98G57jO1vokecj+83Lv/3+/dkSJUdyRccswgSaJjUrtjGYEhJDSqIkWE8jmMaLQPGgxlIZRIFz/r7D1sG4C3N/DvJ2SaFhmDYV2zUTS1kmgoL2pCAZEeKNtri/jTWSf/of3W+r/VV3/U2fDct7s+WAAOgMVENXBN/CZ6hGRnVE3QTDAl3xwfeNavoyiCAF/M3GdncwEdSj0wcDBiiAx3wwQ9zWMU3wPspkLkd3x8SCwu7Gp4B3JRMQXREOmdS5eV51hu2WwfnJqvAFZ7P8a/tdLTrDc74qTqojsfjI6fZXNy+hfLWIpa+/JLRaNtqaToBoEEbk8zsDyRY6zN1TlQ9ydIs8u+PJtLfnKZ4Ite2sUx12wXzoA4d1hCZw0VNolyvuITdPVLH20qFe0juuflanC9Pt7E0pCdHjPcJQMrDRb5KmGP+836y4c6lT38JyBcfI8XUog0Xr7o3CXr3zztbr/nJaSpExx7fCElBoNppWYoZLB9IueuutxYsvhPZ7tvAvwzAirfWedElcXeSQEFfBTqdryoSHkKARH2n1OfIz/gk2tkDMfNSjpjmEAQRQLUCWeyuWWkpXuRqZgYs2KPMdb/Y9xcatrb4o4QpBfmFyTy7wgYaF27eoQMx4rXo9FZBUpDS4zKGz03Hp9NAk6ch6RHjYYm60TSCI02AKb0trtIzWrMa2hGJxribCapl+6AkF7xPB0IE+WjN1Ho1080OjWz7CP9qxWUYFVBNRn567oC5DpvHd1LjdygV2xn3wP+nY6PL/KpCgtY2k8XaZa+xg5S9wthc7Nf81aI1CGR4A2FN0j9qY5StJNeSZ5o5Pc4PulsHcicMhsOonWYj8CmLQeLY+6PAVLGfokZS/sml4xpcZQ31KyYR7cDxb/u7bzP/QYyQ4OFlDkiWAq75KFnFfEJxm6JDn203rsAqCeXUBoqj+ILSzxxwqj2KDAgIVnZn9Y+Do3olHA7fxI0Adujqg14cOXvAZpB6ud+s1xrpP7cPvr19Tl52VswFMiX6uA85ci7FoOb18EpE64cWyHRwAIjl+S4rHrPQtV8dghsXRYllQAJVZlzqpWe+brPERGXEtTvp+gJpe5SK49jJpZ7g9di2frsvEKHxck+qU8gZUPwg5wwKCmjEOfGEZhjbtnznRjGN0BlTywwjz0AkJg778pthcMOT0GBkvNLuVspU7Loxi2hRaFvSpkIvatMB+YQfSu+eyQD+o21a6aaefQ7DrnYRARM3H1XENEKfv7LDJyQkMo2kfo74xB9O92A/b0ottAk77TAbqxyPZAF0wDoUq1iHh4UXPatQX6xg7u1lxRa2rAw8WhXT0ZxfDE+HVzpA/6qMmBokzYKdsCDhOxlD3HBHGaM5OwfDfnP+AegXCOC/1pc85jWaCwwpIyca0QqhB2ON1ExCTBp7WWN8BOtsqG6lUWd7tDVOt4rJEc1gCDzwSBm5najl31/i64ma/Iy73iIdwH0yq6wXySbVebz4P47z0b60OQyPf+V7nviILQyrCDFkB5tGQme+tock35SrY9Tqmb4unpL2U1JcGL6C5hapBZz0mOoc0fGndD06/VjAT4xqS8FarbKWx/A4JP6F/FofREy/dDu4u1nBOx/pO093ZIjWyDD0nrqDuWEtm7RMnjPjuj/8742nIIFHBTWNpnNmTUszDz7nblo+fVqUDzD+sXtfnGdOusYRQqz4DjuQAd7nuxZE5l/wYy8M9KBy/91y0j7qM3+KRCsETChsgdYSphiLfar8A/ez80uNcMJPE3xnkTUBBpZEFQYFUc5s7RzwqCqu2tTJNcfj9C7Me+Jn4zjP8l6tIDBQu6pNbzT3j7XXe/PsvB6u5WZ19AD5rLhBRovWc3+AXKz78AAD8Kz2o0T4swH9CIxtNztPk8j3sPyf9mrILQYy+/ya5O7n/oiWwn6dpAAAAAAAAAA==";
  const paths = [
    "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    "M4 4h16v17l-8-5-8 5z",
    "M4 20V10h3v10z M11 20V4h3v16z M18 20v-7h3v7z",
    "M3 21a9 7 0 0 1 18 0 M12 3a4 4 0 1 0 .01 0",
    "M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11",
    "M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
    "M20 12H4m7-7-7 7 7 7",
    "M9 5l7 7-7 7",
    "M4 12l5 5L20 6",
    "M17 17l5 5M10 3a7 7 0 1 0 .01 0",
    "M4 6h16M4 18h16M8 4v4m8 8v4",
    "M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6",
    "M3 10A9 9 0 0 1 20 8m0-5v6h-6M21 14A9 9 0 0 1 4 16m0 5v-6h6",
    "M12 2a10 10 0 1 0 .01 0M12 11v6m0-10v.2",
    "M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.2",
    "M5 4v16m-3-3 3 3 3-3M12 6h9m-9 6h6m-6 6h3",
  ];
  const icon = (n, w = 22) =>
    '<svg aria-hidden="true" width="' +
    w +
    '" height="' +
    w +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[n] +
    '"/></svg>';
  const palettes = [
    "ffce84 fff0bb f88e55 bd5240 174f42",
    "b4edcd fffaac 66c2a0 208277 06483f",
    "a7e4fb fffbcf 59b5da 2677b7 164478",
    "c8bdf7 ffe6b8 998cdf 6655aa 343778",
    "e3ed9d fff5ac a7c56a 528952 194c3e",
    "ffc0aa fff4c3 e98277 9a4865 4a304f",
    "7cd4ab e0ffb8 49af83 087261 053d3c",
    "99efe6 fff69f 56bbcb 287c99 1c4058",
    "ffce94 fff2c2 dc915e 944c38 482d33",
  ];
  function cover(i) {
    const [sky, sun, far, mid, near] = palettes[i]
        .split(" ")
        .map((x) => "#" + x),
      x = 202 + ((i * 37) % 75);
    return (
      '<svg aria-hidden="true" viewBox="0 0 320 200"><path fill="' +
      sky +
      '" d="M0 0h320v200H0z"/><circle cx="' +
      x +
      '" cy="74" r="44" fill="' +
      sun +
      '"/><g fill="none" stroke="' +
      near +
      '" stroke-width="3" stroke-linecap="round"><path d="M132 61q9-3 14 5q4-10 12-9m8-19q6-2 11 4q3-7 9-7"/></g><g transform="' +
      (i % 2 ? "translate(320 0) scale(-1 1)" : "") +
      '"><path fill="' +
      far +
      '" d="M0 88Q55 54 119 104T246 93T340 95V200H0Z"/><path fill="' +
      mid +
      '" d="M0 110Q90 82 157 132T320 93V200H0Z"/><path fill="' +
      sun +
      '" d="M183 134Q60 150 153 165T115 200H230Q235 168 165 160T183 134"/><g fill="' +
      near +
      '"><path d="M0 135Q72 148 121 200H0M320 119Q268 171 206 200H320"/>' +
      [0, 1, 2, 3, 4, 5]
        .map(
          (j) =>
            '<path transform="translate(' +
            (j < 3 ? 12 + j * 23 : 306 - (j - 3) * 25) +
            " 184) rotate(" +
            (j < 3 ? 1 : -1) * ((j % 3) * 22 - 7) +
            ") scale(" +
            (1.15 - (j % 3) * 0.25 + (i % 3) * 0.06) +
            ')" d="M0 0Q-34-53 2-94Q35-48 0 0"/>',
        )
        .join("") +
      "</g></g></svg>"
    );
  }
  function stamp(t, i) {
    let c = palettes[i].split(" "),
      a = t
        .split(" ")
        .map((s) => s[0])
        .slice(0, 2)
        .join("");
    if (a.length === 1) a = t.slice(0, 2);
    return (
      '<svg aria-hidden="true" viewBox="0 0 100 100"><path fill="#' +
      c[0] +
      '" d="M50 8C75 8 92 28 92 53S73 92 48 92 8 75 8 51 25 8 50 8"/><circle cx="50" cy="50" r="35" stroke="#' +
      c[4] +
      '" stroke-dasharray="1 4" stroke-width="2" fill="none"/><path fill="#' +
      c[4] +
      '" d="M50 32Q38 34 35 23Q48 23 50 32Q52 21 65 22Q63 33 50 32"/><text x="50" y="64" fill="#' +
      c[4] +
      '" font-size="30" font-weight="800" text-anchor="middle">' +
      a +
      "</text></svg>"
    );
  }
  const A = G.flatMap((g) => g.allItems),
    V = G.flatMap((g) => g.items),
    titles = [
      "Generaciones",
      "Mi colección",
      "Estadísticas",
      "Mi perfil",
      "Ajustes",
      "Datos y respaldo",
      "Sincronización",
      "Información",
      "Ayuda",
      "Catálogo",
      "Bienvenida",
      "Preparando",
      "Catálogo local",
      "Cámara",
      "Generar checklist",
    ],
    kinds = {
      figura: "Figuras",
      accesorio: "Accesorios",
      llavero: "Llaveros",
      megacoco: "Megacocos",
      personaje: "Personajes",
      candidato: "Candidatos",
    },
    themes = ["Sistema", "Claro", "Oscuro"],
    states = [
      "Modo local",
      "Vinculada",
      "Sesión caducada",
      "Cuenta desconectada",
      "Sin conexión",
      "Error de sincronización",
      "Conflicto de versiones",
    ],
    repo = "https://github.com/AdolfoGu/Olocoons-Collection-Manager";
  let s = Object.assign(
      { ids: [], theme: Olocoons.dark() ? 2 : 0 },
      data.state,
    ),
    last = JSON.stringify(s),
    volatile = false;

  let page = 0,
    g = G[0],
    q = "",
    filter = 0,
    group = "",
    kind = "",
    rev = false,
    msg = "",
    pending,
    clock,
    homeY = 0,
    sub = 0, checklistScope = 0, checklistStyle = 0, checklistBusy = false, checklistY = 0;
  const one = (x) => root.querySelector(x),
    on = (x) => s.ids.includes(x.id),
    count = (l) => l.filter(on).length,
    progress = (items) => {
      const total = items.length, owned = count(items);
      return { total, owned, missing: total - owned, percent: total ? Math.round(100 * owned / total) : 0 };
    },
    bar = (n, m) =>
      '<div class="bar"><i style="width:' +
      (100 * n) / (m || 1) +
      '%"></i></div>',
    btn = (a, t, c = "soft", attrs = "") =>
      '<button class="' +
      c +
      '" data-act="' +
      a +
      '" ' +
      attrs +
      ">" +
      t +
      "</button>",
    panel = (t) => '<div class="panel">' + t + "</div>",
    row = (a, b) =>
      '<div class="row"><b>' + a + "</b><small>" + b + "</small></div>",
    select = (id, label, opts, value) =>
      '<select id="' +
      id +
      '" aria-label="' +
      label +
      '">' +
      opts
        .map(
          ([a, b]) =>
            '<option value="' +
            a +
            '" ' +
            (String(a) == String(value) ? "selected" : "") +
            ">" +
            b +
            "</option>",
        )
        .join("") +
      "</select>",
    chips = (act, options, value) =>
      '<div class="chips">' +
      options
        .map((t, i) =>
          btn(act + i, t, "", 'aria-pressed="' + (value == i) + '"'),
        )
        .join("") +
      "</div>",
    toggle = (k, t) =>
      '<label class="row">' +
      t +
      '<input type="checkbox" role="switch" id="' +
      k +
      '" ' +
      (s[k] ? "checked" : "") +
      "></label>",
    same = (a, b) => a.length == b.length && a.every((x) => b.includes(x)),
    now = () => new Date().toLocaleString("es-MX"),
    esc = (t) =>
      String(t)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;"),
    dark = () =>
      s.theme === 2 ||
      (!s.theme && matchMedia("(prefers-color-scheme:dark)").matches);
  function persist() {
    const next = JSON.stringify(s);
    if (next !== last && !Olocoons.save(next)) {
      s = JSON.parse(last);
      volatile = true;
      render();
      note("No se guardó el cambio. Intenta de nuevo.");
      return false;
    }
    last = next;
    volatile = false;
    Olocoons.setDark(dark());
    return true;
  }
  function progressRing(p) {
    const fraction = p.total ? 100 * p.owned / p.total : 0;
    return '<svg class="stats-ring" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="ring-track" cx="50" cy="50" r="41" pathLength="100"/>' +
      (p.owned ? '<circle class="ring-fill" cx="50" cy="50" r="41" pathLength="100" stroke-dasharray="' +
        fraction + ' 100" transform="rotate(-90 50 50)"/>' : '') +
      '<text x="50" y="51" text-anchor="middle" dominant-baseline="central">' + p.percent + '%</text></svg>';
  }
  function total() {
    const p = progress(V);
    return '<section class="hero stats-hero" aria-label="Progreso general">' +
      '<small>Mi progreso de colección</small><div class="stats-hero-body"><div class="stats-hero-copy">' +
      '<div class="stats-total"><strong>' + p.owned + '</strong><span> / ' + p.total + '</span></div>' +
      '<small>Piezas adquiridas</small><span class="sr-only"> · ' + p.percent + '%</span></div>' +
      progressRing(p) + '</div>' + bar(p.owned, p.total) + '</section>';
  }
  function home() {
    return (
      '<div class="row generations-heading"><h1>Generaciones</h1>' +
      btn("sort", icon(15) + (rev ? "Recientes" : "Por año"), "accent") +
      '</div><div class="grid">' +
      (rev ? [...G].reverse() : G)
        .map((z) => {
          const { owned: n, total: m } = progress(z.items);
          return btn(
            "g" + G.indexOf(z),
            '<div class="cover">' +
              (asset("cover/" + z.id)
                ? '<img alt="" src="' + asset("cover/" + z.id) + '">'
                : cover(G.indexOf(z))) +
              '<span class="year">' +
              z.year +
              '</span></div><div class="body"><b>' +
              z.name +
              "</b><small>" +
              (m > 0 && n === m ? "✓ " : "") +
              n +
              " de " +
              m +
              " piezas</small>" +
              bar(n, m) +
              "</div>",
            "card",
          );
        })
        .join("") +
      "</div>"
    );
  }
  const norm = (t) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  // Presentations are derived from visible IDs, never from image counts.
  function sections(z) {
    const groups = [
      { label: "Figuras", items: z.items.filter(x => ["personaje","figura","candidato"].includes(x.kind) || (z.id === "o2-2004" && x.kind === "accesorio")) },
      { label: "Llaveros", items: z.items.filter(x => x.kind === "llavero") },
      { label: "Megacocos", items: z.items.filter(x => x.kind === "megacoco") },
      { label: "Accesorios", items: z.items.filter(x => x.kind === "accesorio" && z.id !== "o2-2004") }
    ];
    const rest = z.items.filter(x => !groups.some(t => t.items.includes(x)));
    if (rest.length) groups.push({label:"Otras piezas",items:rest});
    return groups.filter(t=>t.items.length);
  }
  function currentSection() {
    return sections(g)[sub] || {label:"Piezas",items:[]};
  }
  function shownItems() {
    return currentSection().items.filter(x=>!filter || on(x)===(filter===1));
  }
  function pieceGrid(list,z) {
    return '<div class="grid pieces ' + (s.large ? "large" : "") + '">' +
      list.map(x=>
              btn(
                "x" + A.indexOf(x),
                '<div class="stamp">' +
                  photoFor(x, z) +
                  "</div><span>" +
                  esc(x.name) +
                  '</span><span class="tick">' +
                  (on(x) ? icon(8, 16) : "") +
                  "</span>",
                "tile",
                'aria-pressed="' +
                  on(x) +
                  '" aria-label="' +
                  esc(x.name) +
                  " · " +
                  esc(x.kind) +
                  " · " +
                  z.year +
                  " · " +
                  (on(x) ? "Adquirida" : "Faltante") +
                  '"',
              ),
      ).join("") + '</div>';
  }
  function results() {
    let out = "";
    if (page === 9) {
      const list = shownItems();
      if (list.length) out = pieceGrid(list,g);
    } else {
      for (const z of G.filter(z=>!group || z.id===group)) {
        for (const section of sections(z)) {
          const list=section.items.filter(x=>on(x)&&norm(x.name).includes(norm(q.trim())));
          if (list.length) out += '<h2>' + esc(z.name) + ' · ' + z.year +
            (sections(z).length>1?' / '+esc(section.label):'') + '</h2>' + pieceGrid(list,z);
        }
      }
    }
    return out || '<div class="empty">' + icon(1,42) + '<h2>' +
      (page===1&&!count(V)?"Tu colección empieza aquí":"Sin coincidencias") +
      '</h2>' + btn(page===1&&!count(V)?"p0":"clear",page===1&&!count(V)?"Explorar generaciones":"Mostrar todas") + '</div>';
  }
  function catalog() {
    if (page===9) {
      const p=progress(g.items);
      return '<div class="catalog-controls">' +
        chips("f",["Todas","Adquiridas","Faltantes"],filter) +
        '<section class="catalog-progress"><div class="catalog-progress-copy"><div class="row"><small>Progreso de la colección</small><b>' + p.owned + '/' + p.total + '</b></div>' +
        bar(p.owned,p.total) + '</div>' +
        btn("checklist",icon(11,18)+"Checklist","checklist-button") +
        '</section><small class="catalog-count">Mostrando ' + shownItems().length + ' piezas</small></div><div id="results">' + results() + '</div>';
    }
    return '<p>Total de marcas · ' + count(V) + '</p><label class="search">' + icon(9) +
      '<input id="query" type="search" aria-label="Buscar nombre" placeholder="Buscar por nombre" value="' + esc(q) + '"></label>' +
      select("group","Generación",[["","Todas las generaciones"],...G.map(z=>[z.id,esc(z.name)+" · "+z.year])],group) +
      '<div id="results">' + results() + '</div>';
  }
  function sectionNav() {
    const list=sections(g);
    if(list.length<2)return "";
    const current=currentSection(), p=progress(current.items);
    return '<div class="section-nav" role="group" aria-label="Presentaciones">' +
      btn("subprev",icon(6),"section-arrow",'aria-label="Presentación anterior" '+(sub===0?"disabled":"")) +
      '<div class="section-label"><b>'+esc(current.label)+'</b><small>'+p.owned+'/'+p.total+' · '+(sub+1)+' de '+list.length+'</small></div>' +
      btn("subnext",icon(7),"section-arrow",'aria-label="Presentación siguiente" '+(sub===list.length-1?"disabled":""))+'</div>';
  }
  function checklistItems() {
    return checklistScope===2?g.items.filter(x=>!on(x)):checklistScope===1?currentSection().items:g.items;
  }
  function checklistPage() {
    const p=progress(g.items), current=currentSection(), cp=progress(current.items);
    const choices=[["Colección completa",g.items.length+" piezas",0],...(sections(g).length>1?[[current.label,cp.owned+"/"+cp.total+" · presentación actual",1]]:[]),["Solo faltantes",p.missing+" piezas",2]];
    return '<div class="checklist-page"><small>¿QUÉ QUIERES GENERAR?</small><div class="checklist-options">' +
      choices.map(([title,subtitle,i])=>btn("cs"+i,icon(i===2?1:0,22)+'<span><b>'+esc(title)+'</b><small>'+esc(subtitle)+'</small></span><span class="choice-dot"></span>',"check-option",'aria-pressed="'+(checklistScope===i)+'" '+(checklistBusy?"disabled":""))).join("") +
      '</div><small>ESTILO DE LA IMAGEN</small><div class="grid checklist-styles">' +
      ["Check en las que tengo","Faltantes en gris"].map((label,i)=>btn("ct"+i,'<div class="style-sample '+(i?"gray":"checks")+'">'+Array.from({length:6},(_,n)=>'<span class="'+(n%3===1?"missing":"owned")+'">'+(i===0&&n%3!==1?"✓":"")+'</span>').join("")+'</div><b>'+label+'</b>',"check-style",'aria-pressed="'+(checklistStyle===i)+'" '+(checklistBusy?"disabled":""))).join("") +
      '</div><p>El PNG se guarda automáticamente en Descargas/Olocoons y después puedes compartirlo con las aplicaciones de tu dispositivo. Las piezas sin imagen conservan su nombre.</p><p>Si contiene recursos en revisión, la imagen es de uso privado.</p>' +
      '</div>';
  }
  function checklistFooter() {
    return '<div class="checklist-footer">'+btn("exportcheck",checklistBusy?"Generando…":"Guardar y compartir PNG","primary",checklistBusy||!checklistItems().length?"disabled":"")+'</div>';
  }
  function checklistBack() {
    page=9;render(true);one("main").scrollTop=checklistY;
  }
  async function exportChecklist() {
    if(checklistBusy || !checklistItems().length)return;
    const items=checklistItems().map(x=>({...x,owned:on(x),path:asset(x.id)}));
    const style=checklistStyle, title=g.name+" · "+g.year, scope=checklistScope===1?currentSection().label:checklistScope===2?"Solo faltantes":"Colección completa";
    const generation=g.id, p=progress(g.items);
    checklistBusy=true;render();
    try {
      const width=1080, cell=244, gap=14, pad=31, top=172, cols=4, rows=Math.ceil(items.length/cols);
      const canvas=document.createElement("canvas");canvas.width=width;canvas.height=top+rows*(cell+gap)+70;
      if(canvas.height>16000||canvas.width*canvas.height>16000000)throw Error("size");
      const ctx=canvas.getContext("2d");if(!ctx)throw Error("canvas");
      ctx.fillStyle="#f2f7f5";ctx.fillRect(0,0,width,canvas.height);
      ctx.fillStyle="#005542";ctx.fillRect(0,0,width,top-18);
      ctx.fillStyle="#ffffff";ctx.font="bold 38px sans-serif";ctx.fillText(title,pad,62,width-pad*2);
      ctx.font="25px sans-serif";ctx.fillText(scope+" · "+p.owned+"/"+p.total+" adquiridas",pad,104,width-pad*2);
      ctx.fillStyle="#397b6b";ctx.fillRect(pad,124,width-pad*2,9);ctx.fillStyle="#64e1b8";ctx.fillRect(pad,124,(width-pad*2)*p.owned/(p.total||1),9);
      for(let i=0;i<items.length;i++){
        const x=items[i], left=pad+(i%cols)*(cell+gap), y=top+Math.floor(i/cols)*(cell+gap);
        ctx.fillStyle="#ffffff";ctx.fillRect(left,y,cell,cell);
        ctx.strokeStyle=x.owned?"#006b57":"#d6e4df";ctx.lineWidth=3;ctx.strokeRect(left+1,y+1,cell-2,cell-2);
        let loaded=false;
        if(x.path){
          try{
            const b64=Olocoons.reference(x.path);
            if(b64){
              const img=new Image(), mime=x.path.endsWith(".jpg")?"jpeg":x.path.split(".").pop();
              await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src="data:image/"+mime+";base64,"+b64;});
              const scale=Math.min(210/img.width,190/img.height);
              if(style===1&&!x.owned)ctx.filter="grayscale(1)";
              ctx.drawImage(img,left+(cell-img.width*scale)/2,y+9+(190-img.height*scale)/2,img.width*scale,img.height*scale);
              ctx.filter="none";loaded=true;
            }
          }catch(e){ctx.filter="none";}
        }
        if(!loaded){ctx.fillStyle="#d9e4df";ctx.fillRect(left+18,y+12,cell-36,185);ctx.fillStyle="#50665e";ctx.font="bold 58px sans-serif";ctx.textAlign="center";ctx.fillText(x.name.slice(0,2).toUpperCase(),left+cell/2,y+120);ctx.textAlign="left";}
        if(x.owned){ctx.fillStyle="#006b57";ctx.beginPath();ctx.arc(left+cell-23,y+23,17,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ffffff";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(left+cell-31,y+23);ctx.lineTo(left+cell-25,y+29);ctx.lineTo(left+cell-15,y+17);ctx.stroke();}
        ctx.fillStyle="#112e28";ctx.font="bold 21px sans-serif";ctx.textAlign="center";ctx.fillText(x.name,left+cell/2,y+228,cell-14);ctx.textAlign="left";
      }
      ctx.fillStyle="#50665e";ctx.font="20px sans-serif";ctx.fillText("AROMA · Olocoons Collection Manager"+(items.some(x=>media[x.id]?.rights==="pendiente")?" · Revisión privada, no distribuir":""),pad,canvas.height-24,width-pad*2);
      const encoded=canvas.toDataURL("image/png").split(",")[1];
      if(!encoded||encoded.length>24000000)throw Error("size");
      Olocoons.exportChecklist(encoded,"checklist-"+generation+".png");
    }catch(e){checklistBusy=false;if(page===14)render();note("No se pudo generar el checklist.");}
  }
  function stats() {
    const overall = progress(V);
    const completed = G.filter((z) => {
      const p = progress(z.items);
      return p.total > 0 && p.owned === p.total;
    }).length;
    const metrics = [
      { icon: 8, value: overall.owned, label: "Adquiridas", tone: "owned" },
      { icon: 1, value: overall.missing, label: "Faltantes", tone: "missing" },
      { icon: 2, value: completed + "/" + G.length, label: "Al día", tone: "complete" },
    ];
    return '<div class="stats-dashboard">' + total() +
      '<div class="stats-metrics" aria-label="Resumen de colección">' +
      metrics.map((m) => '<div class="stats-metric ' + m.tone + '">' +
        icon(m.icon, 22) + '<strong>' + m.value + '</strong><small>' + m.label + '</small></div>').join("") +
      '</div><h2 class="stats-heading">Progreso por generación</h2>' +
      '<div class="grid stats-grid">' +
      G.map((z) => {
        const p = progress(z.items);
        const done = p.total > 0 && p.owned === p.total;
        return '<article class="stats-generation' + (done ? ' is-complete' : '') + '">' +
          '<div class="row stats-year"><small>' + z.year + '</small>' +
          (done ? '<span class="stats-complete" aria-label="Al día">' + icon(8, 17) + '</span>' : '') +
          '</div><h3>' + esc(z.name) + '</h3>' +
          '<div class="row stats-numbers"><strong>' + p.owned + '/' + p.total + '</strong><b>' + p.percent + '%</b></div>' +
          bar(p.owned, p.total) +
          '</article>';
      }).join("") + '</div>' +
      '<p class="stats-footnote">Progreso sobre el catálogo disponible. Las generaciones pueden ampliarse con nuevas piezas.</p></div>';
  }
  const menu = (i, t, n) => btn("p" + i, icon(n) + t + icon(7), "line"),
    faq = (a, b) =>
      "<details><summary>" + a + "</summary><p>" + b + "</p></details>",
    link = (href, t) =>
      '<a target="_self" rel="noopener noreferrer" href="' +
      esc(href) +
      '">' +
      t +
      " ↗</a>",
    brand =
      '<div class="brand"><img width="40" height="40" alt="" src="' +
      logo +
      '">Olocoons</div>';
  function profile() {
    return (
      panel(
        '<div class="line"><span class="avatar">MC</span><div><b>Mi colección local</b><small>En este dispositivo</small></div></div>' +
          row(progress(V).owned + " en colección", progress(V).total + " piezas") +
          bar(progress(V).owned, progress(V).total),
      ) +
      panel(
        menu(4, "Ajustes", 10) +
          menu(5, "Datos y respaldo", 11) +
          menu(6, "Sincronización", 12) +
          menu(12, "Catálogo local", 0) +
          menu(7, "Información", 13) +
          menu(8, "Ayuda y soporte", 14),
      ) +
      (s.ids.includes("o3-2006/personaje/sipi-y-nopo")
        ? panel("<small>La marca anterior de Sipi y Nopo se conserva en tu partida. En O3, marca por separado las figuras que realmente tienes.</small>")
        : "") +
      "<p>AROMA · v0.3.0 RC8</p>"
    );
  }
  function sync() {
    return panel(
      "<b>Modo local</b><p>Google Drive aún no está disponible. Puedes guardar una partida en tu dispositivo.</p>" +
        btn("p5", "Datos y respaldo"),
    );
  }

  function backup() {
    return (
      panel(
        "<b>olocoons.sav</b><p>Último respaldo · " +
          esc(s.backupTime || "Sin respaldo") +
          "</p>" +
          btn("save", "Exportar partida", "primary") +
          btn("import", "Importar partida"),
      ) +
      (s.previous ? btn("undo", "Revisar copia anterior") : "") +
      btn("reset", "Restablecer colección", "danger")
    );
  }
  const camIcon =
    '<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6.5h4l2-3h6l2 3h4q1 0 1 2v10q0 2-2 2H4q-2 0-2-2v-10q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/></svg>';
  function navItems(tab) {
    return [0, 1, 13, 2, 3]
      .map((i) =>
        btn(
          "p" + i,
          "<span>" +
            (i === 13 ? camIcon : icon(i)) +
            "</span>" +
            (i === 13 ? "Cámara" : i === 1 ? "Colección" : titles[i]),
          i === 13 ? "lens" : "",
          (tab === i ? 'aria-current="page" ' : "") +
            'aria-label="' +
            (i === 13 ? "Cámara" : titles[i]) +
            '"',
        ),
      )
      .join("");
  }
  const refs = new Map();
  let targetPic = null;
  let scan = "",
    photo = "",
    info = "",
    matches = [],
    job = 0,
    returnPage = 0,
    returnY = 0;
  function clearScan() {
    job++;
    targetPic = null;
    scan = photo = info = "";
    matches = [];
  }
  function cameraBack() {
    if (scan || photo) {
      clearScan();
      render(true);
    } else {
      clearScan();
      page = returnPage;
      render(true);
      one("main").scrollTop = returnY;
    }
  }
  function photoFor(x, z) {
    return asset(x.id)
      ? '<img alt="" loading="lazy" src="' + asset(x.id) + '">'
      : stamp(esc(x.name), G.indexOf(z));
  }
  function camera() {
    const inputs = "";

    if (scan === "busy")
      return '<div class="empty" role="status">Procesando imágenes en el dispositivo…</div>';
    if (scan === "real") {
      return (
        inputs +
        '<div class="shot">' +
        ('<img alt="Tu foto" src="' + photo + '">') +
        "</div><h2>" +
        (matches.length
          ? "Posibles coincidencias"
          : "Sin coincidencias claras") +
        "</h2><p>" +
        ("Comparación experimental con " +
          refs.size +
          " fotos por color y forma.") +
        " " +
        (matches.length
          ? "Toca una tarjeta para marcar o desmarcar."
          : "Prueba otra vista con un fondo liso.") +
        "</p>" +
        matches
          .map((x) => {
            let z = G.find((v) => v.items.includes(x));
            if (!z) return "";
            return btn(
              "x" + A.indexOf(x),
              photoFor(x, z) +
                "<div><b>" +
                esc(x.name) +
                "</b><small>" +
                z.name +
                " · " +
                z.year +
                "</small><small>" +
                kinds[x.kind] +
                (x.ref ? " · Por confirmar" : "") +
                "</small><em>" +
                (on(x) ? "Adquirida" : "Faltante") +
                '</em></div><span class="tick">' +
                (on(x) ? icon(8, 16) : "") +
                "</span>",
              "match",
              'aria-pressed="' + on(x) + '"',
            );
          })
          .join("") +
        btn("rescan", "Escanear otra pieza", "primary") +
        btn("p0", "Buscar por generación")
      );
    }
    return (
      inputs +
      '<div class="tag">Identificar figura</div><p>Fotografía una sola pieza de frente, con buena luz y un fondo liso.</p><div class="finder">' +
      (photo ? '<img alt="Foto seleccionada" src="' + photo + '">' : "") +
      '<svg viewBox="0 0 240 210" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M8 45V23Q8 8 23 8H46 M194 8H217Q232 8 232 23V45M8 165V187Q8 202 23 202H46M194 202H217Q232 202 232 187V165"/>' +
      (photo
        ? ""
        : '<g transform="translate(83 67) scale(3)" color="#c5e86c">' +
          camIcon +
          "</g>") +
      "</svg></div>" +
      (info ? '<p role="status">' + esc(info) + "</p>" : "") +
      '<div class="scanActions">' +
      btn("take", camIcon + "Tomar foto", "primary") +
      btn("choose", "Elegir foto") +
      "</div>" +
      "<p>Comparación experimental · " +
      V.filter((x) => asset(x.id)).length +
      " imágenes disponibles. Las fotos se procesan en el dispositivo.</p>"
    );
  }
  async function readPic(file) {
    if (
      !file ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 15000000
    )
      throw Error();
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = canvas.height = 320;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 320, 320);
    const k = 320 / Math.max(bitmap.width, bitmap.height),
      w = bitmap.width * k,
      h = bitmap.height * k;
    ctx.drawImage(bitmap, (320 - w) / 2, (320 - h) / 2, w, h);
    bitmap.close();
    const image = canvas.toDataURL("image/jpeg", 0.88);
    const p = ctx.getImageData(0, 0, 320, 320).data;
    let vec = [];
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 16; i++) {
        let rgb = [0, 0, 0];
        for (let y = j * 20; y < j * 20 + 20; y++)
          for (let x = i * 20; x < i * 20 + 20; x++) {
            let off = (320 * y + x) * 4;
            for (let c = 0; c < 3; c++) rgb[c] += p[off + c] / 102000;
          }
        vec.push(...rgb);
      }
    let mean = vec.reduce((a, b) => a + b, 0) / vec.length;
    let sd = Math.sqrt(
      vec.reduce((a, b) => a + (b - mean) ** 2, 0) / vec.length,
    );
    if (sd < 0.025) throw Error();
    return { image, vec };
  }
  async function handleFiles(id, files) {
    const version = ++job;
    scan = "busy";
    render(true);
    try {
      for (const x of V) {
        if (job !== version) return;
        const path = asset(x.id);
        if (!path || refs.has(x.id)) continue;
        try {
          const ref = await readPic(
            decodePic(
              Olocoons.reference(path),
              path.endsWith(".webp")
                ? "webp"
                : path.endsWith(".png")
                  ? "png"
                  : "jpeg",
            ),
          );
          refs.set(x.id, ref);
        } catch {}
      }

      let shot = await readPic(files[0]);
      if (job !== version) return;
      targetPic = shot;
      photo = shot.image;
      info = "";

      scan = "";
      if (photo && refs.size) {
        let target = targetPic;
        if (job !== version) return;
        matches = V.filter((x) => refs.has(x.id))
          .map((x) => ({
            x,
            d: Math.sqrt(
              refs
                .get(x.id)
                .vec.reduce((v, c, i) => v + (c - target.vec[i]) ** 2, 0) /
                target.vec.length,
            ),
          }))
          .filter((r) => r.d < 0.29)
          .sort((a, b) => a.d - b.d)
          .slice(0, 5)
          .map((r) => r.x);
        scan = "real";
      } else if (photo)
        info = "Faltan imágenes de referencia para comparar esta foto.";
    } catch {
      if (job !== version) return;
      scan = "";
      info = "Usa una imagen JPG, PNG o WebP con contraste, de hasta 15 MB.";
    }
    render(true);
  }
  function decodePic(raw, kind) {
    const bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
    return new Blob([bytes], { type: "image/" + kind });
  }
  window.aromaResult = (type, value) => {
    if (["checklist_saved","checklist_share_error","checklist_error"].includes(type)) {
      checklistBusy=false;
      if(page===14)render();
      note(type==="checklist_saved"?"Guardado en Descargas/Olocoons":value);
      return;
    }
    if (type === "error") return note(value);
    if (type === "photo" && page === 13)
      return handleFiles("choose", [decodePic(value, "jpeg")]);
    if (type === "saved") {
      s.backupTime = now();
      persist();
      render();
      return note("Partida exportada");
    }
    if (type === "import") {
      try {
        const r = JSON.parse(value);
        if (r.format !== "olocoons" || r.version !== 1)
          return note("Partida incompatible");
        if (
          !Array.isArray(r.ids) ||
          new Set(r.ids).size !== r.ids.length ||
          !r.ids.every((id) => A.some((x) => x.id === id))
        )
          return note("Partida inválida o catálogo incompatible");
        compare({
          ids: r.ids,
          time: typeof r.time === "string" ? r.time.slice(0, 45) : "",
        });
      } catch {
        return note("Archivo inválido");
      }
    }
  };
  function content() {
    if (page === 13) return camera();
    if (page === 14) return checklistPage();
    switch (page) {
      case 0:
        return home();
      case 1:
      case 9:
        return catalog();
      case 2:
        return stats();
      case 3:
        return profile();
      case 4:
        return (
          "<h2>Apariencia</h2>" +
          chips("t", themes, s.theme) +
          panel(
            toggle("large", "Tarjetas grandes") +
              toggle("haptic", "Respuesta háptica") +
              toggle("reduce", "Reducir movimiento"),
          ) +
          "<p>La vibración depende del dispositivo.</p>"
        );
      case 5:
        return backup();
      case 6:
        return sync();
      case 7:
        return (
          panel(
            brand +
              "<h2>Olocoons Collection Manager</h2><p>v0.3.0 RC8<br>Catálogo · esquema 1, sin versión independiente<br>Desarrollo · AdolfoGu</p>" +
              link(repo, "Repositorio") +
              "<p>Proyecto independiente de coleccionismo. Sin afiliación oficial con Grupo Bimbo. Las marcas pertenecen a sus titulares.</p>",
          ) +
          panel(
            faq(
              "Créditos de imágenes",
              "Icono del proyecto. Portadas conceptuales y monogramas AROMA. Las imágenes en revisión son de uso privado. No distribuir.",
            ) +
              faq(
                "Fuentes históricas",
                G.map((z) =>
                  /^https:\/\//.test(z.source)
                    ? link(z.source, z.name + " " + z.year)
                    : z.name,
                ).join(""),
              ) +
              faq(
                "Licencias de terceros",
                "Rust, SQLite y dependencias Android. Inventario de licencias pendiente de verificación para distribución.",
              ) +
              faq(
                "Historial",
                "RC1 · auditoría del catálogo. RC2 · medios locales. RC3 · vista previa privada. RC1 de 0.3 · selección, cámara y respaldo local. RC2 de 0.3 · catálogo simplificado de 2002 y 2004.",
              ),
          )
        );
      case 8:
        return (
          panel(
            faq(
              "¿Cómo registro una pieza?",
              "Entra en su generación y tócala. Vuelve a tocarla para quitar la marca.",
            ) +
              faq(
                "¿Cómo guardo una partida?",
                "En Mi perfil abre Datos y respaldo y elige Exportar partida.",
              ) +
              faq(
                "¿Cómo recupero mis datos?",
                "Importa una partida, revisa las diferencias y confirma solo si deseas reemplazar tu selección.",
              ) +
              faq(
                "¿Necesito internet?",
                "Puedes consultar y marcar sin cuenta. Drive aún no está disponible.",
              ) +
              faq(
                "¿Qué significa referencia?",
                "Hay un registro histórico, pero falta verificar la pieza física. Se cuenta por separado.",
              ),
          ) +
          "<h2>Reportar en GitHub</h2>" +
          ["Imagen incorrecta", "Pieza faltante", "Problema técnico"]
            .map((t) =>
              link(repo + "/issues/new?title=" + encodeURIComponent(t), t),
            )
            .join("") +
          "<small>Requiere conexión. No incluyas datos personales.</small>"
        );

      case 12:
        return (
          panel(
            "<b>Catálogo integrado · Esquema 1</b><p>" +
              G.length +
              " generaciones · " +
              A.length +
              " registros</p><small>Actualización con el APK. Las marcas se conservan por identificador.</small>",
          ) +
          panel(
            "<b>Imágenes · " +
              Object.keys(media).length +
              "</b><p>" +
              (Object.values(media).some((x) => x.rights === "pendiente")
                ? "Revisión privada · Derechos pendientes. No distribuir."
                : "Recursos integrados.") +
              "</p>",
          ) +
          panel(
            G.map((z) =>
              faq(
                z.name + " · " + z.year,
                z.allItems
                  .map(
                    (x) =>
                      "<b>" +
                      esc(x.name) +
                      "</b> · " +
                      esc(x.note) +
                      "<br>" +
                      esc(media[x.id]?.credit || "") +
                      " " +
                      esc(x.source),
                  )
                  .join("<br><br>"),
              ),
            ).join(""),
          )
        );
    }
  }
  function render(reset = false) {
    let y = reset ? 0 : one("main")?.scrollTop || 0,
      tab = page === 13 ? 13 : page === 9 ? 0 : page > 3 ? 3 : page,
      welcome = [10, 11].includes(page);
    root.innerHTML =
      '<div lang="es" class="app ' +
      (dark() ? "dark " : "") +
      (s.reduce ? "reduce" : "") +
      '"><main tabindex="-1">' +
      (page === 11
        ? ""
        : '<div class="top">' +
          (page === 0 || welcome
            ? brand
            : (page > 3
                ? btn("back", icon(6), "icon", 'aria-label="Volver"')
                : "") +
              '<h1 style="flex:1" tabindex="-1">' +
              (page === 9 ? esc(g.name) : titles[page]) +
              "</h1>") +
          btn(
            "theme",
            icon(dark() ? 5 : 4),
            "icon",
            'aria-label="Cambiar tema"',
          ) +
          "</div>") +
      (volatile
        ? '<p role="alert">No se pudo guardar. Se conserva el último estado.</p>'
        : "") +
      content() +
      "</main>" +
      (page === 9 ? sectionNav() : page === 14 ? checklistFooter() : "") +
      (welcome || page === 14
        ? ""
        : '<nav aria-label="Secciones">' + navItems(tab) + "</nav>") +
      '<dialog aria-labelledby="question"></dialog><div role="status" aria-live="polite"></div></div>';
    one("main").scrollTop = y;
    if (reset) (one("h1") || one("main")).focus({ preventScroll: true });
  }
  function go(n) {
    if (n === 13) {
      if (page === 13) return;
      returnPage = page;
      returnY = one("main").scrollTop;
      page = 13;
      render(true);
      return;
    }
    if (page === 13) clearScan();
    if (page === 0) homeY = one("main").scrollTop;
    let restore = page === 9 && n === 0;
    page = n;
    filter = 0;
    if (n === 9) sub = 0;
    q = group = kind = "";
    render(true);
    if (restore) one("main").scrollTop = homeY;
  }
  function note(t) {
    let el = one("[role=status]");
    if (!el) { el = document.createElement("div"); el.setAttribute("role","status"); el.setAttribute("aria-live","polite"); one(".app").appendChild(el); }
    el.className = "notice";
    el.textContent = t;
    clearTimeout(clock);
    clock = setTimeout(() => { el.className = ""; el.textContent = ""; }, 3500);
  }
  function ask(t, body, ok = "", fn = () => {}) {
    pending = fn;
    let d = one("dialog");
    d.innerHTML =
      '<h2 id="question">' +
      t +
      "</h2><p>" +
      body +
      "</p>" +
      btn("cancel", ok ? "Cancelar" : "Cerrar") +
      (ok ? btn("confirm", ok, "primary") : "");
    d.showModal();
  }
  function compare(r) {
    if (!r) return note("Primero genera un respaldo");
    if (same(r.ids, s.ids)) return note("Partida idéntica. Sin cambios.");
    let diff = (a, b) =>
      a
        .filter((x) => !b.includes(x))
        .map((id) => {
          let x = A.find((v) => v.id === id);
          if (!x) return "Registro pendiente";
          return (
            esc(x.name) +
            " · " +
            x.kind +
            " " +
            G.find((z) => z.allItems.includes(x))?.year
          );
        })
        .join(", ") || "Ninguna";
    ask(
      "Partida diferente",
      "olocoons.sav · " +
        esc(r.time) +
        "<br>Local · " +
        s.ids.length +
        " marcas<br>" +
        "Respaldo" +
        " · " +
        r.ids.length +
        " marcas<br>Se agregan · " +
        diff(r.ids, s.ids) +
        "<br>Se quitan · " +
        diff(s.ids, r.ids) +
        "<br>Guardaremos una copia anterior.",
      "Reemplazar local",
      () => {
        s.previous = { ids: [...s.ids], time: now() };
        s.ids = [...r.ids];
        if (!persist()) return;
        render();
        note("Recuperación exitosa");
      },
    );
  }

  function act(a) {
    if(page===14){
      if(a==="back")return checklistBack();
      if(a==="exportcheck")return exportChecklist();
      if(/^cs[012]$/.test(a)&&!checklistBusy){checklistScope=Number(a.slice(2));return render();}
      if(/^ct[01]$/.test(a)&&!checklistBusy){checklistStyle=Number(a.slice(2));return render();}
    }
    if(page===9){
      if(a==="checklist"){checklistY=one("main").scrollTop;checklistScope=0;checklistStyle=0;page=14;return render(true);}
      if(a==="subprev"||a==="subnext"){sub=Math.max(0,Math.min(sections(g).length-1,sub+(a==="subnext"?1:-1)));return render(true);}
    }
    if (page === 13) {
      if (a === "back") return cameraBack();
      if (a === "take" || a === "choose")
        return Olocoons.action(a === "take" ? 1 : 2, "");
      if (a === "rescan") {
        clearScan();
        return render(true);
      }
    }
    let n = Number(a.slice(1));
    if (/^p\d+$/.test(a)) return go(n);
    if (/^g\d+$/.test(a)) {
      g = G[n];
      return go(9);
    }
    if (/^x\d+$/.test(a)) {
      let x = A[n];
      s.ids = on(x) ? s.ids.filter((y) => y !== x.id) : [...s.ids, x.id];
      if (s.haptic) Olocoons.haptic();

      if (!persist()) return;
      let focused = shadow.activeElement?.dataset.act === a;
      render();
      if (focused)
        (one('[data-act="' + a + '"]') || one(".tile") || one("h1")).focus({
          preventScroll: true,
        });
      one("[role=status]").style.cssText =
        "position:absolute;clip-path:inset(100%)";
      one("[role=status]").textContent =
        x.name +
        (on(x) ? " adquirida" : " faltante") +
        " · " +
        count(V) +
        " marcas";
      return;
    }
    if (/^f\d$/.test(a)) filter = n;
    if (/^t\d$/.test(a)) s.theme = n;
    switch (a) {
      case "theme":
        s.theme = dark() ? 1 : 2;
        break;
      case "back":
        return go(page === 9 ? 0 : 3);
      case "sort":
        rev = !rev;
        break;
      case "clear":
        q = group = kind = "";
        filter = 0;
        break;
      case "cancel":
        return one("dialog").close();
      case "confirm":
        one("dialog").close();
        return pending?.();

      case "save":
        return Olocoons.action(
          3,
          JSON.stringify({
            format: "olocoons",
            version: 1,
            ids: s.ids,
            time: now(),
          }),
        );
      case "import":
        return Olocoons.action(4, "");
      case "undo":
        return compare(s.previous);

      case "reset":
        return ask(
          "¿Restablecer la colección?",
          "Se quitarán todas tus marcas locales. Se conservará una copia anterior.",
          "Quitar todas las marcas",
          () => {
            s.previous = { ids: [...s.ids], time: now() };
            s.ids = [];
            if (!persist()) return;
            render();
            note("Colección restablecida");
          },
        );
    }
    persist();
    render();
  }
  root.onclick = (e) => {
    let b = e.target.closest("button[data-act]");
    if (b) act(b.dataset.act);
  };
  root.oninput = (e) => {
    if (e.target.id === "query") {
      q = e.target.value;
      one("#results").innerHTML = results();
    }
  };
  root.onchange = (e) => {
    const { id, value, checked } = e.target;
    if (id === "group") group = value;
    else if (id === "kind") kind = value;
    else if (["haptic", "large", "reduce"].includes(id)) s[id] = checked;
    else return;
    persist();
    render();
  };
  root.onkeydown = (e) => {
    if (e.key === "Escape" && page === 14) return checklistBack();
    if (e.key === "Escape" && page === 13) return cameraBack();
    if (e.key === "Escape" && !one("dialog").open && page)
      go(page === 9 || page < 4 ? 0 : 3);
  };
  window.backToGenerations = () => {
    if (one("dialog")?.open) {
      one("dialog").close();
      return true;
    }
    if (page === 14) { checklistBack(); return true; }
    if (page === 13) {
      cameraBack();
      return true;
    }
    if (!page) return false;
    go(page === 9 || page < 4 ? 0 : 3);
    return true;
  };
  const mq = matchMedia("(prefers-color-scheme:dark)");
  mq.addEventListener("change", () => {
    if (!s.theme) {
      Olocoons.setDark(dark());
      render();
    }
  });
  Olocoons.setDark(dark());
  render();
}

try {
  mount(document.querySelector("#host"));
} catch (e) {
  document.body.style.color = "white";
  document.body.textContent =
    "No se pudo abrir el catálogo local. Reinicia la aplicación.";
}
