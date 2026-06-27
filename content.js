const IMAGE_SELECTOR = "img[src], img[srcset], picture img";
const MIN_IMAGE_SIZE = 80;
const BUTTON_ID = "ig-image-opener-button";

let lastImage = null;
let lastPoint = { x: Math.round(window.innerWidth / 2), y: Math.round(window.innerHeight / 2) };
let toastTimer = null;

const button = document.createElement("button");
button.id = BUTTON_ID;
button.type = "button";
button.title = "Instagram-Bild in neuem Tab öffnen";
button.setAttribute("aria-label", "Instagram-Bild in neuem Tab öffnen");
button.textContent = "↗";
button.hidden = true;
document.documentElement.append(button);

button.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  openBestImage(lastImage);
});

document.addEventListener("mousemove", (event) => {
  lastPoint = { x: event.clientX, y: event.clientY };
  const image = findImageAtPoint(event.clientX, event.clientY);
  if (image) {
    lastImage = image;
    positionButton(image);
  } else if (!button.matches(":hover")) {
    button.hidden = true;
  }
}, { passive: true, capture: true });

document.addEventListener("scroll", () => {
  if (lastImage && isUsableImage(lastImage)) {
    positionButton(lastImage);
  } else {
    button.hidden = true;
  }
}, { passive: true, capture: true });

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type !== "OPEN_LAST_INSTAGRAM_IMAGE") {
    return;
  }

  const image = findImageAtPoint(lastPoint.x, lastPoint.y) || lastImage || findLargestVisibleImage();
  openBestImage(image);
});

function openBestImage(image) {
  const url = getBestImageUrl(image);
  if (!url) {
    showToast("Kein Instagram-Bild gefunden");
    return;
  }

  chrome.runtime.sendMessage({ type: "OPEN_IMAGE_URL", url }, (response) => {
    if (chrome.runtime.lastError || !response?.ok) {
      showToast("Bild konnte nicht geöffnet werden");
    }
  });
}

function findImageAtPoint(x, y) {
  const direct = imageFromElement(document.elementFromPoint(x, y));
  if (direct && isUsableImage(direct)) {
    return direct;
  }

  return visibleImages()
    .filter((image) => pointInRect(x, y, image.getBoundingClientRect()))
    .sort((a, b) => imageArea(b) - imageArea(a))[0] || null;
}

function imageFromElement(element) {
  if (!element || element === button) {
    return null;
  }

  if (element.matches?.(IMAGE_SELECTOR)) {
    return element;
  }

  return null;
}

function findLargestVisibleImage() {
  return visibleImages().sort((a, b) => imageArea(b) - imageArea(a))[0] || null;
}

function visibleImages() {
  return Array.from(document.querySelectorAll(IMAGE_SELECTOR)).filter(isUsableImage);
}

function isUsableImage(image) {
  if (!(image instanceof HTMLImageElement)) {
    return false;
  }

  const rect = image.getBoundingClientRect();
  if (rect.width < MIN_IMAGE_SIZE || rect.height < MIN_IMAGE_SIZE) {
    return false;
  }

  if (rect.bottom < 0 || rect.right < 0 || rect.top > window.innerHeight || rect.left > window.innerWidth) {
    return false;
  }

  const style = window.getComputedStyle(image);
  return style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) !== 0;
}

function getBestImageUrl(image) {
  if (!image) {
    return null;
  }

  const candidates = [];
  collectUrl(candidates, image.currentSrc, 1);
  collectUrl(candidates, image.src, 1);
  collectSrcset(candidates, image.srcset);

  const picture = image.closest("picture");
  if (picture) {
    for (const source of picture.querySelectorAll("source[srcset]")) {
      collectSrcset(candidates, source.srcset);
    }
  }

  return candidates
    .filter((candidate) => isHttpUrl(candidate.url))
    .sort((a, b) => b.score - a.score)[0]?.url || null;
}

function collectUrl(candidates, url, score) {
  if (url) {
    candidates.push({ url, score });
  }
}

function collectSrcset(candidates, srcset) {
  if (!srcset) {
    return;
  }

  for (const part of srcset.split(",")) {
    const [url, descriptor] = part.trim().split(/\s+/, 2);
    if (!url) {
      continue;
    }

    const score = descriptor?.endsWith("w")
      ? Number.parseFloat(descriptor)
      : descriptor?.endsWith("x")
        ? Number.parseFloat(descriptor) * 1000
        : 1;
    candidates.push({ url, score: Number.isFinite(score) ? score : 1 });
  }
}

function isHttpUrl(url) {
  try {
    const parsed = new URL(url, location.href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function imageArea(image) {
  const rect = image.getBoundingClientRect();
  return rect.width * rect.height;
}

function pointInRect(x, y, rect) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function positionButton(image) {
  const rect = image.getBoundingClientRect();
  const x = Math.min(Math.max(rect.right - 42, 8), window.innerWidth - 42);
  const y = Math.min(Math.max(rect.top + 8, 8), window.innerHeight - 42);

  button.style.left = `${Math.round(x)}px`;
  button.style.top = `${Math.round(y)}px`;
  button.hidden = false;
}

function showToast(message) {
  let toast = document.getElementById("ig-image-opener-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "ig-image-opener-toast";
    document.documentElement.append(toast);
  }

  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 1800);
}
