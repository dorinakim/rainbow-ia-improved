const page = document.body.dataset.page;
const canvas = document.querySelector("main");
const frame = canvas.querySelector(":scope > div");
const node = id => frame.querySelector(`[data-node-id="${id}"]`);
const named = name => [...frame.querySelectorAll(`[data-name="${name}"]`)];
const params = new URLSearchParams(location.search);

function fitCanvas() {
  canvas.style.setProperty("--canvas-scale", String(document.documentElement.clientWidth / 1440));
}
fitCanvas();
window.addEventListener("resize", fitCanvas);

const frameHeight = parseFloat(canvas.style.getPropertyValue("--canvas-height")) || 0;
const isNewPage = page.startsWith("explore") || page.startsWith("article-");
const categoryPages = {
  "#알아보자. 동북": "explore.html", "#사자. 동북": "explore_02.html", "#가보자. 동북": "explore_03.html",
  "#즐기자. 동북": "explore_04.html", "#배우자. 동북": "explore_05.html",
};

const routes = new Map(Object.entries({
  "레인보우 프로젝트 소개": "about.html",
  "동북을 알고, 즐기고, 배우다": "explore.html",
  "동북을 알고, 즐기고, 배우다": "explore.html",
  "도코모의 지역 창생 활동": "activities.html",
  "문의하기": "contact.html",
  "홈으로 돌아가기": "index.html",
  "RSS": "rss.html",
  "RSS 안내": "rss.html",
  "미소의 링크 모음": "links.html",
  "새 소식 찾기": "news.html",
  "활동 연혁": "timeline.html",
  "팀 레인보우 멤버 소개": "team.html",
  "후원 파트너의 이야기": "activities.html",
  "협업 파트너의 이야기": "activities.html",
}));

const dialog = document.createElement("dialog");
dialog.setAttribute("aria-labelledby", "result-title");
dialog.innerHTML = '<h2 id="result-title"></h2><div></div><form method="dialog"><button>닫기</button></form>';
document.body.append(dialog);

function showResults(title, results) {
  dialog.querySelector("h2").textContent = title;
  const container = dialog.querySelector("div");
  container.textContent = results.length ? "" : "해당하는 정보가 없습니다.";
  if (results.length) {
    const list = document.createElement("ul");
    for (const result of results) {
      const entry = document.createElement("li");
      const link = document.createElement("a");
      link.textContent = result.title;
      // news.html에서는 기사 검색 결과도 상세페이지로 연결하지 않습니다.
      if (result.url || page !== "news") link.href = result.url || articleUrl(result);
      entry.append(link);
      if (result.tags) {
        const detail = document.createElement("span");
        detail.textContent = result.tags.join("　");
        entry.append(detail);
      }
      list.append(entry);
    }
    container.append(list);
  }
  if (!dialog.open) dialog.showModal();
}

function articleUrl(entry) {
  const state = new URLSearchParams({ source: entry.page, item: entry.id });
  return "article.html?" + state;
}

function linkText(element, href, label) {
  if (!element || element.tagName === "A") return;
  const link = document.createElement("a");
  for (const attribute of element.attributes) link.setAttribute(attribute.name, attribute.value);
  link.href = href;
  if (label) link.setAttribute("aria-label", label);
  link.append(...element.childNodes);
  element.replaceWith(link);
}

function hit(element, href, label) {
  if (!element) return;
  const link = document.createElement("a");
  link.className = "hit-target";
  link.href = href;
  link.setAttribute("aria-label", label);
  element.append(link);
}

for (const element of frame.querySelectorAll("p")) {
  const text = element.textContent.trim();
  const href = routes.get(text);
  const top = parseFloat(element.className.match(/(?:^| )top-\[([\d.]+)px\]/)?.[1]);
  const footerFrom = isNewPage ? frameHeight - 600 : 490;
  if (element.id || (element.classList.contains("text-[30px]") && text === "문의하기")) continue;
  if (href && (element.classList.contains("col-1") || top > footerFrom || ["RSS", "활동 연혁"].includes(text))) {
    linkText(element, href);
  } else if (text.includes("rainbow-ml") && text.includes("nttdocomo.com")) {
    linkText(element, "mailto:rainbow-ml@nttdocomo.com");
  }
}

for (const logo of [...named("logo"), ...named("icon/home")]) hit(logo, "index.html", "홈");
for (const control of named("btn-contact")) hit(control, "contact.html", "문의하기");
for (const control of named("btn-pagetop")) hit(control, "#top", "맨 위로");

const categoryTags = ["#알아보자. 동북", "#사자. 동북", "#가보자. 동북", "#즐기자. 동북", "#배우자. 동북"];
const categoryUrl = category => categoryPages[category] || "explore.html";
const homeButtons = [
  ["76:146", "news.html", "새 소식 더 보기"],
  ...[175, 182, 189, 196, 203].map((id, index) => ["76:" + id, categoryUrl(categoryTags[index]), categoryTags[index] + " 더 보기"]),
  ["76:210", "timeline.html", "활동 연혁"],
  ["76:231", "activities.html", "도코모의 지역 창생 활동 더 보기"],
  ["76:303", "activities.html", "기업·지자체·단체 협업 사례 더 보기"],
  ["76:327", "contact.html", "문의 안내 보기"],
  ["76:307", "links.html", "미소의 링크 모음"],
  ["76:317", "activities.html", "후원 파트너의 이야기"],
];
for (const [id, href, label] of homeButtons) hit(node(id), href, label);
for (const id of [50, 54, 58, 62, 66, 155, 159, 163, 167, 171]) {
  const tag = node("76:" + id);
  if (tag) linkText(tag, categoryUrl(tag.textContent.trim()));
}
for (const [id, href] of Object.entries({
  "83:95": "timeline.html", "83:99": "team.html",
  "77:199": "news.html", "84:220": "news.html",
})) hit(node(id), href, node(id)?.nextElementSibling?.textContent.trim() || "더 보기");

// 새 소식 목록(news.html)의 기사는 상세페이지가 아직 없으므로 링크를 걸지 않습니다.
for (const entry of entries.filter(item => item.page === page && page !== "news")) {
  const href = articleUrl(entry);
  linkText(node(entry.id), href);
  if (entry.photo) hit(node(entry.photo), href, entry.title);
}

const selectedArticle = entries.find(entry => entry.page === params.get("source") && entry.id === params.get("item"));
if (page === "article" && selectedArticle) {
  const title = node("82:63");
  title.textContent = selectedArticle.title;
  title.classList.add("article-title");
  node("82:78").textContent = selectedArticle.date;
  document.title = title.textContent + " | 레인보우 프로젝트";
}

if (page === "article" && !selectedArticle && params.get("title")) {
  const title = node("82:63");
  title.textContent = params.get("title");
  title.classList.add("article-title");
  if (params.get("date")) node("82:78").textContent = params.get("date");
  document.title = title.textContent + " | 레인보우 프로젝트";
}

const pageResults = [...routes].filter(([, url]) => !url.includes("#")).map(([title, url]) => ({ title, url }));
pageResults.push(
  { title: "떠나온 고향을 배우는 「버추얼 고향 소풍」", url: "article_virtual.html" },
  { title: "~안심·안전한 쌀을 전하고 싶다~ 농약·비료 무사용 사사니시키 재배 프로젝트", url: "article_rice.html" },
);
for (const search of named("search")) {
  const label = search.nextElementSibling;
  if (label?.textContent.trim() === "검색") label.hidden = true;
  const form = document.createElement("form");
  form.setAttribute("role", "search");
  form.innerHTML = '<input class="search-input" type="search" aria-label="사이트 내 검색" placeholder="검색" required><button class="search-submit" aria-label="검색"></button>';
  search.append(form);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const query = form.elements[0].value.trim().toLowerCase();
    if (!query) return;
    const results = pageResults.filter(item => item.title.toLowerCase().includes(query));
    results.push(...entries.filter(entry => entry.page === "news" &&
      [entry.title, ...entry.tags].some(text => text.toLowerCase().includes(query))));
    showResults("검색 결과", results);
  });
}

if (page === "activities") {
  const options = new Map();
  const pagePrefix = page === "explore" ? "77" : "84";
  const category = params.get("category");
  const categoryNumbers = page === "explore" ? [40, 42, 44, 46, 48] : [];
  const regionNumbers = page === "explore" ? [52, 54, 56, 58, 60, 62] : [73, 75, 77, 79, 81, 83];
  const purposeStart = page === "explore" ? 64 : 85;
  const groups = {
    category: categoryNumbers,
    region: regionNumbers,
    purpose: Array.from({length: 19}, (_, index) => purposeStart + 2 * index),
  };
  function select(group, button) {
    options.get(group)?.classList.remove("filter-selected");
    options.get(group)?.setAttribute("aria-pressed", "false");
    button.classList.add("filter-selected");
    button.setAttribute("aria-pressed", "true");
    options.set(group, button);
  }
  for (const [group, numbers] of Object.entries(groups)) {
    for (const number of numbers) {
      const text = node(pagePrefix + ":" + number);
      if (!text) continue;
      const button = document.createElement("button");
      button.className = "hit-target";
      button.value = text.textContent.trim();
      button.setAttribute("aria-label", button.value);
      button.setAttribute("aria-pressed", "false");
      text.previousElementSibling.append(button);
      const filters = history.state?.filters;
      button.addEventListener("click", () => {
        select(group, button);
        history.replaceState({
          ...history.state,
          filters: { ...history.state?.filters, [group]: number },
        }, "");
      });
      if (filters?.[group] === number ||
          (group === "category" && filters?.category === undefined && button.value === category)) {
        select(group, button);
      }
    }
  }
  const search = named("btn-search")[0];
  const run = document.createElement("button");
  run.className = "hit-target";
  run.setAttribute("aria-label", "필터 검색");
  search.append(run);
  run.addEventListener("click", () => {
    const tags = [...options.values()].map(button => button.value).filter(value => value !== "전체");
    const results = entries.filter(entry => {
      const included = entry.page === page || (page === "explore" && entry.page === "news");
      return included && tags.every(tag => entry.tags.includes(tag));
    });
    const unique = [...new Map(results.map(entry => [entry.title + entry.tags.join(), entry])).values()];
    showResults("검색 결과", unique);
  });
  if (category && !history.state?.filters) search.scrollIntoView({ block: "center" });
}
if (isNewPage) {
  const px = (element, key) => {
    const pattern = new RegExp("(?:^| )" + key + "-\\[(-?[\\d.]+)px\\]");
    for (let el = element; el && el !== frame; el = el.parentElement) {
      const found = typeof el.className === "string" && el.className.match(pattern);
      if (found) return parseFloat(found[1]);
    }
    return NaN;
  };
  // 도코모의 지역 창생 활동(activities.html)은 상세 기사 2건만 연결하고, 나머지 카드는 링크 없이 둡니다.
  const onlyDetailLinks = page === "explore-activities";
  const cardUrl = card => card.title.includes("버추얼 고향 소풍") ? "article_virtual.html"
    : card.title.includes("사사니시키") ? "article_rice.html"
    : onlyDetailLinks ? null
    : "article.html?" + new URLSearchParams({ title: card.title, date: card.date });
  const isTitle = p => getComputedStyle(p).color === "rgb(68, 68, 68)";
  const allText = [...frame.querySelectorAll("p")];
  const cards = [...frame.querySelectorAll('[data-name^="card-photo"]')].map(photo => {
    const left = px(photo, "left"), top = px(photo, "top");
    const inside = allText.filter(p => {
      const l = px(p, "left"), t = px(p, "top");
      return l >= left - 2 && l <= left + 340 && t > top + 229 && t < top + 450;
    });
    const texts = inside.map(p => p.textContent.trim());
    const card = {
      photo, lines: inside,
      tags: texts.filter(text => text.startsWith("#")),
      date: texts.find(text => /^\d{4}\.\d{1,2}\.\d{1,2}$/.test(text)) || "",
    };
    card.title = inside.filter(p => {
      const text = p.textContent.trim();
      return !text.startsWith("#") && text !== card.date && isTitle(p);
    }).map(p => p.textContent.trim()).join(" ");
    return card;
  }).filter(card => card.title);
  for (const card of cards) {
    const href = cardUrl(card);
    if (!href) continue;
    hit(card.photo, href, card.title);
    for (const line of card.lines) {
      const text = line.textContent.trim();
      if (text === card.date || text.startsWith("#")) continue;
      if (isTitle(line)) linkText(line, href);
    }
  }

  if (page.startsWith("explore")) {
    const files = ["explore.html", "explore_02.html", "explore_03.html", "explore_04.html", "explore_05.html"];
    named("tab").forEach((tab, index) => {
      hit(tab, files[index], tab.nextElementSibling?.textContent.trim() || "카테고리");
      // 탭을 바꿔도 화면이 맨 위로 올라가지 않도록 현재 스크롤 위치를 기억해 두었다가 새 화면에서 복원합니다.
      tab.querySelector("a.hit-target")?.addEventListener("click", () => {
        try { sessionStorage.setItem("exploreTabScroll", String(window.scrollY)); } catch {}
      });
    });
    try {
      const saved = sessionStorage.getItem("exploreTabScroll");
      if (saved !== null) {
        sessionStorage.removeItem("exploreTabScroll");
        history.scrollRestoration = "manual";
        window.scrollTo(0, Number(saved) || 0);
      }
    } catch {}
    const searchButton = named("btn-search")[0];
    const searchTop = px(searchButton, "top");
    const chips = named("tag").filter(tag => {
      const top = px(tag, "top");
      return top < searchTop && top > searchTop - 260 && tag.nextElementSibling?.tagName === "P";
    });
    const selected = new Map();
    for (const chip of chips) {
      const label = chip.nextElementSibling.textContent.trim();
      const group = px(chip, "left") < 600 ? "place" : "purpose";
      const button = document.createElement("button");
      button.className = "hit-target";
      button.value = label;
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-pressed", "false");
      chip.append(button);
      button.addEventListener("click", () => {
        const previous = selected.get(group);
        previous?.classList.remove("filter-selected");
        previous?.setAttribute("aria-pressed", "false");
        button.classList.add("filter-selected");
        button.setAttribute("aria-pressed", "true");
        selected.set(group, button);
      });
    }
    const run = document.createElement("button");
    run.className = "hit-target";
    run.setAttribute("aria-label", "필터 검색");
    searchButton.append(run);
    run.addEventListener("click", () => {
      const tags = [...selected.values()].map(button => button.value).filter(value => value !== "전체");
      const results = cards.filter(card => tags.every(tag => card.tags.includes(tag)))
        .map(card => ({ title: card.title, url: cardUrl(card), tags: card.tags }));
      showResults("검색 결과", results);
    });
    const more = named("btn-more")[0];
    if (more) hit(more, "news.html", "더 보기");
  }

  if (page.startsWith("article-")) {
    const goHome = named("btn-main")[0];
    if (goHome) hit(goHome, "index.html", "메인 페이지로 돌아가기");
    const siblings = { "article-virtual": { next: "article_rice.html" }, "article-rice": { prev: "article_virtual.html" } }[page] || {};
    for (const [key, name] of [["prev", "prev-article"], ["next", "next-article"]]) {
      if (siblings[key]) linkText(named(name)[0], siblings[key]);
    }
  }
}

if (location.hash && location.hash.length > 1) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" });
}
