const CONTEXT_MENU_ID = "open-instagram-image";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: "Instagram-Bild in neuem Tab öffnen",
    contexts: ["page", "image"],
    documentUrlPatterns: [
      "https://www.instagram.com/*",
      "https://instagram.com/*"
    ]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID || !tab?.id) {
    return;
  }

  if (isOpenableUrl(info.srcUrl)) {
    openImage(info.srcUrl, tab.id);
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: "OPEN_LAST_INSTAGRAM_IMAGE" });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "OPEN_IMAGE_URL") {
    return false;
  }

  const openerTabId = sender.tab?.id;
  if (!openerTabId || !isOpenableUrl(message.url)) {
    sendResponse({ ok: false });
    return false;
  }

  openImage(message.url, openerTabId);
  sendResponse({ ok: true });
  return false;
});

function openImage(url, openerTabId) {
  chrome.tabs.create({
    active: true,
    openerTabId,
    url
  });
}

function isOpenableUrl(url) {
  if (!url || typeof url !== "string") {
    return false;
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
