const shopCopy = {
  en: {
    home:"Home",history:"Fortnite History",language:"Choose language",eyebrow:"Live from the current Fortnite Item Shop",title:"Current Item Shop",
    intro:"Shop listings are fetched from the live Fortnite-API.com community service. This page checks for updates automatically every 15 minutes.",
    refresh:"Refresh shop",loading:"Contacting the shop data service…",updated:"Shop data updated",updatedAt:"Last updated",
    refreshing:"Refreshing the Item Shop…",failed:"Could not load the current Item Shop.",stale:"Showing the last shop data loaded at",
    empty:"The shop service returned no listings. Please try again later.",items:"items",
    price:"V-Bucks",offer:"offer",offers:"offers",featured:"Featured",daily:"Daily",specialfeatured:"Special Featured",
    specialdaily:"Special Daily",votes:"Vote",voting:"Voting",collab:"Collaboration",bundles:"Bundles",shop:"Shop",
    footer:"Unofficial fan page. Item data by",disclaimer:"Fortnite is a trademark of Epic Games, Inc. This site is not affiliated with or endorsed by Epic Games.",
    timeout:"The shop request timed out. Check your connection and try again.",titleDoc:"Current Fortnite Item Shop | Fortnite Hub"
  },
  fa: {
    home:"صفحهٔ اصلی",history:"تاریخچهٔ فورتنایت",language:"انتخاب زبان",eyebrow:"دادهٔ زندهٔ آیتم‌شاپ فورتنایت",title:"آیتم‌شاپ فعلی",
    intro:"فهرست فروشگاه از سرویس زندهٔ جامعهٔ Fortnite-API.com دریافت می‌شود. صفحه هر ۱۵ دقیقه برای به‌روزرسانی بررسی می‌کند.",
    refresh:"به‌روزرسانی فروشگاه",loading:"در حال ارتباط با سرویس فروشگاه…",updated:"اطلاعات فروشگاه به‌روز شد",updatedAt:"آخرین به‌روزرسانی",
    refreshing:"در حال دریافت آیتم‌شاپ…",failed:"دریافت آیتم‌شاپ فعلی ممکن نشد.",stale:"آخرین اطلاعات دریافت‌شده در این زمان نمایش داده می‌شود:",
    empty:"سرویس فروشگاه آیتمی برنگرداند. کمی بعد دوباره تلاش کن.",items:"آیتم",
    price:"وی‌باکس",offer:"پیشنهاد",offers:"پیشنهاد",featured:"ویژه",daily:"روزانه",specialfeatured:"ویژهٔ خاص",
    specialdaily:"روزانهٔ ویژه",votes:"رأی‌گیری",voting:"رأی‌گیری",collab:"همکاری",bundles:"بسته‌ها",shop:"فروشگاه",
    footer:"صفحهٔ هواداری غیررسمی. دادهٔ آیتم‌ها از",disclaimer:"Fortnite علامت تجاری Epic Games, Inc. است. این سایت وابسته به Epic Games نیست و مورد تأیید آن قرار ندارد.",
    timeout:"درخواست فروشگاه بیش از حد طول کشید. اتصال را بررسی و دوباره تلاش کن.",titleDoc:"آیتم‌شاپ فعلی فورتنایت | Fortnite Hub"
  },
  de: {
    home:"Startseite",history:"Fortnite-Geschichte",language:"Sprache wählen",eyebrow:"Live aus dem aktuellen Fortnite-Item-Shop",title:"Aktueller Item-Shop",
    intro:"Die Shop-Angebote werden live vom Community-Dienst Fortnite-API.com geladen. Diese Seite sucht automatisch alle 15 Minuten nach Updates.",
    refresh:"Shop aktualisieren",loading:"Verbindung zum Shop-Dienst…",updated:"Shopdaten aktualisiert",updatedAt:"Zuletzt aktualisiert",
    refreshing:"Der Item-Shop wird aktualisiert…",failed:"Der aktuelle Item-Shop konnte nicht geladen werden.",stale:"Die zuletzt um",
    empty:"Der Shop-Dienst hat keine Angebote zurückgegeben. Bitte versuche es später erneut.",items:"Items",
    price:"V-Bucks",offer:"Angebot",offers:"Angebote",featured:"Highlights",daily:"Täglich",specialfeatured:"Besondere Highlights",
    specialdaily:"Besondere Tagesangebote",votes:"Abstimmung",voting:"Abstimmung",collab:"Kooperation",bundles:"Pakete",shop:"Shop",
    footer:"Inoffizielle Fanseite. Itemdaten von",disclaimer:"Fortnite ist eine Marke von Epic Games, Inc. Diese Seite ist weder mit Epic Games verbunden noch von Epic Games unterstützt.",
    timeout:"Die Shop-Anfrage hat zu lange gedauert. Prüfe deine Verbindung und versuche es erneut.",titleDoc:"Aktueller Fortnite-Item-Shop | Fortnite Hub"
  }
};

const API_URL = "https://fortnite-api.com/v2/shop/br";
const REFRESH_INTERVAL = 15 * 60 * 1000;
const languageButtons = [...document.querySelectorAll("[data-language]")];
const refreshButton = document.getElementById("refreshButton");
const sectionsRoot = document.getElementById("shopSections");
let currentLanguage = "en";
let requestController = null;
let lastFetchedAt = 0;
let isLoading = false;

function copy() {
  return shopCopy[currentLanguage];
}

function formatTime(date) {
  const locale = currentLanguage === "fa" ? "fa-IR" : currentLanguage === "de" ? "de-DE" : "en-US";
  return new Intl.DateTimeFormat(locale, {dateStyle:"medium",timeStyle:"short"}).format(date);
}

function sectionTitle(key) {
  const normalized = key.toLowerCase().replace(/[^a-z]/g, "");
  const translated = copy()[normalized];
  return translated || key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, char => char.toUpperCase());
}

function safeImageUrl(value) {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function getEntryItems(entry) {
  const itemGroups = ["items","brItems","tracks","instruments","cars","legoKits"];
  return itemGroups.flatMap(key => Array.isArray(entry[key]) ? entry[key] : []);
}

function entryName(entry, items) {
  const names = items.map(item => item && (item.name || item.title)).filter(name => typeof name === "string" && name.trim());
  if (entry.bundle && typeof entry.bundle.name === "string") return entry.bundle.name;
  if (names.length) return names.slice(0, 3).join(" · ") + (names.length > 3 ? ` +${names.length - 3}` : "");
  if (typeof entry.devName === "string" && entry.devName.trim()) return entry.devName;
  return "Fortnite Item";
}

function entryImage(entry, items) {
  for (const item of items) {
    const images = item && item.images;
    const image = images && (images.featured || images.icon || images.smallIcon || images.largeIcon);
    const safe = safeImageUrl(image);
    if (safe) return safe;
  }
  const asset = entry.displayAssets && entry.displayAssets.find(item => item && item.url);
  return safeImageUrl(asset && asset.url);
}

function renderEntry(entry) {
  const items = getEntryItems(entry);
  const card = document.createElement("article");
  card.className = "item";
  const art = document.createElement("div");
  art.className = "item-art";
  const imageUrl = entryImage(entry, items);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = entryName(entry, items);
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => {
      image.remove();
      const fallback = document.createElement("span");
      fallback.className = "no-image";
      fallback.setAttribute("aria-hidden", "true");
      fallback.textContent = "✦";
      art.append(fallback);
    }, {once:true});
    art.append(image);
  } else {
    const fallback = document.createElement("span");
    fallback.className = "no-image";
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = "✦";
    art.append(fallback);
  }
  const body = document.createElement("div");
  body.className = "item-body";
  const heading = document.createElement("h3");
  heading.textContent = entryName(entry, items);
  body.append(heading);
  if (typeof entry.finalPrice === "number" && Number.isFinite(entry.finalPrice)) {
    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `${entry.finalPrice.toLocaleString(currentLanguage === "fa" ? "fa-IR" : currentLanguage === "de" ? "de-DE" : "en-US")} ${copy().price}`;
    body.append(price);
  }
  const count = document.createElement("p");
  count.textContent = `${items.length} ${copy().items}`;
  body.append(count);
  card.append(art,body);
  return card;
}

function renderShop(data) {
  const sections = Object.entries(data).filter(([, value]) => value && Array.isArray(value.entries) && value.entries.length);
  if (!sections.length && Array.isArray(data.entries) && data.entries.length) sections.push(["shop",data]);
  const count = sections.reduce((total,[,section]) => total + section.entries.length,0);
  if (!count) throw new Error(copy().empty);
  const fragment = document.createDocumentFragment();
  sections.forEach(([key,section]) => {
    const block = document.createElement("section");
    block.className = "shop-section";
    const heading = document.createElement("div");
    heading.className = "section-heading";
    const title = document.createElement("h2");
    title.textContent = sectionTitle(key);
    const total = document.createElement("span");
    total.textContent = `${section.entries.length} ${section.entries.length === 1 ? copy().offer : copy().offers}`;
    heading.append(title,total);
    const grid = document.createElement("div");
    grid.className = "grid";
    section.entries.forEach(entry => grid.append(renderEntry(entry)));
    block.append(heading,grid);
    fragment.append(block);
  });
  sectionsRoot.replaceChildren(fragment);
  document.getElementById("emptyShop").classList.add("hidden");
}

function setLanguage(language, refresh = true) {
  currentLanguage = shopCopy[language] ? language : "en";
  const text = copy();
  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = currentLanguage === "fa" ? "rtl" : "ltr";
  document.title = text.titleDoc;
  document.getElementById("languageGroup").setAttribute("aria-label",text.language);
  document.getElementById("homeLink").textContent = text.home;
  document.getElementById("historyLink").textContent = text.history;
  document.getElementById("eyebrow").textContent = text.eyebrow;
  document.getElementById("pageTitle").textContent = text.title;
  document.getElementById("pageIntro").textContent = text.intro;
  document.getElementById("footerText").textContent = text.footer;
  document.getElementById("disclaimer").textContent = text.disclaimer;
  refreshButton.textContent = text.refresh;
  document.getElementById("emptyShop").textContent = text.empty;
  document.getElementById("lastUpdated").textContent = lastFetchedAt
    ? `${text.updatedAt}: ${formatTime(new Date(lastFetchedAt))}`
    : text.loading;
  languageButtons.forEach(button => button.setAttribute("aria-pressed",String(button.dataset.language===currentLanguage)));
  document.getElementById("status").textContent = text.loading;
  if (refresh) loadShop();
  try {
    localStorage.setItem("fh_language",currentLanguage);
  } catch (error) {
    console.warn("Could not save language preference.",error);
  }
}

async function loadShop() {
  if (isLoading) {
    if (requestController) requestController.abort();
  }
  isLoading = true;
  const controller = new AbortController();
  requestController = controller;
  const timeout = setTimeout(() => controller.abort(),15000);
  const status = document.getElementById("status");
  const errorBox = document.getElementById("errorBox");
  refreshButton.disabled = true;
  status.textContent = copy().refreshing;
  errorBox.classList.add("hidden");
  try {
    const apiLanguage = currentLanguage === "de" ? "de" : "en";
    const response = await fetch(`${API_URL}?language=${apiLanguage}&_=${Date.now()}`,{cache:"no-store",signal:controller.signal});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (!payload || !payload.data || (payload.status && payload.status !== 200)) throw new Error("Invalid shop response");
    renderShop(payload.data);
    lastFetchedAt = Date.now();
    document.getElementById("lastUpdated").textContent = `${copy().updatedAt}: ${formatTime(new Date(lastFetchedAt))}`;
    status.textContent = `${copy().updated} · ${formatTime(new Date(lastFetchedAt))}`;
  } catch (error) {
    if (error.name === "AbortError" && requestController !== controller) return;
    if (error.name === "AbortError") errorBox.textContent = copy().timeout;
    else errorBox.textContent = `${copy().failed} ${error.message}`;
    errorBox.classList.remove("hidden");
    if (lastFetchedAt && sectionsRoot.childElementCount) {
      status.textContent = `${copy().stale} ${formatTime(new Date(lastFetchedAt))}.`;
    } else {
      status.textContent = copy().failed;
      document.getElementById("lastUpdated").textContent = copy().failed;
    }
  } finally {
    clearTimeout(timeout);
    if (requestController === controller) {
      requestController = null;
      isLoading = false;
      refreshButton.disabled = false;
    }
  }
}

let preferredLanguage = "en";
try {
  preferredLanguage = localStorage.getItem("fh_language") || "en";
} catch (error) {
  console.warn("Could not read language preference.",error);
}
setLanguage(preferredLanguage,false);
languageButtons.forEach(button => button.addEventListener("click",() => setLanguage(button.dataset.language)));
refreshButton.addEventListener("click",loadShop);
loadShop();
setInterval(() => loadShop(),REFRESH_INTERVAL);
window.addEventListener("focus",() => {
  if (Date.now() - lastFetchedAt >= REFRESH_INTERVAL) loadShop();
});
