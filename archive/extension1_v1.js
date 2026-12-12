// Ad Blocker Enhancer v1 for Sloth Web
// Requires: extensions/lib/extension-base.js (loaded before this script)
SlothExtBase.logLoaded('Ad Blocker Enhancer', '1');
SlothExtBase.onReady(function () {
  SlothExtBase.hideElements(['.ad', '.advertisement']);
});
