import { beforeEach, vi } from 'vitest';

const storageListeners = new Set();
const messageListeners = new Set();

// Provide Chrome extension API stubs
globalThis.chrome = {
  storage: {
    sync: {
      get: vi.fn().mockImplementation(() => Promise.resolve({})),
      set: vi.fn().mockResolvedValue(undefined),
    },
    onChanged: {
      addListener: vi.fn((fn) => storageListeners.add(fn)),
      removeListener: vi.fn((fn) => storageListeners.delete(fn)),
    },
  },
  runtime: {
    sendMessage: vi.fn(),
    onMessage: {
      addListener: vi.fn((fn) => messageListeners.add(fn)),
      removeListener: vi.fn((fn) => messageListeners.delete(fn)),
    },
  },
  _storageListeners: storageListeners,
  _messageListeners: messageListeners,
};

beforeEach(() => {
  document.documentElement.className = '';
  document.body.innerHTML = '';
  window.history.replaceState({}, '', '/');
  chrome.runtime.sendMessage.mockClear();
});
