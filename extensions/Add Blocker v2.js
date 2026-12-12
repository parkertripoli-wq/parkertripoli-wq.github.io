// Ad Blocker Enhancer v2 for Sloth Web
// Requires: extensions/lib/extension-base.js (loaded before this script)
SlothExtBase.logLoaded('Ad Blocker Enhancer', '2');
SlothExtBase.onReady(function () {
  SlothExtBase.hideElements(['.ad', '.advertisement', '.banner-ad']);
  console.log('Enhanced ad blocking applied to ad elements');
});
