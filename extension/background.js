/**
 * Kavach AI Remastered - Chrome Extension Background Service Worker
 * Manifest V3 Context Menu & Side Panel Orchestrator
 */

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "check-kavach",
    title: "Check with Kavach AI",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "check-kavach" && tab?.id) {
    const selectedText = info.selectionText || "";

    // 1. Store selected text for the side panel to consume
    await chrome.storage.local.set({
      kavach_pending_scan: {
        text: selectedText,
        sourceUrl: tab.url || "",
        timestamp: Date.now(),
      },
    });

    // 2. Open the Chrome side panel in the current window
    if (chrome.sidePanel?.open) {
      await chrome.sidePanel.open({ tabId: tab.id });
    }
  }
});
