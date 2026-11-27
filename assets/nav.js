/* ==========================================================================
   System Programming in Linux — Navigation, Theme & Progress Persistence
   Zero external dependencies. Works on both index.html and module sub-pages.
   ========================================================================== */

(function () {
  'use strict';

  var THEME_KEY = 'spl_theme';
  var COMPLETED_KEY = 'spl_completed_modules';

  var SUN_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="4"></circle>' +
    '<path d="M12 2v2"></path><path d="M12 20v2"></path>' +
    '<path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>' +
    '<path d="M2 12h2"></path><path d="M20 12h2"></path>' +
    '<path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>' +
    '</svg>';

  var MOON_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>' +
    '</svg>';

  /* ------------------------------------------------------------------------
     Storage Helpers
     ------------------------------------------------------------------------ */

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // Ignore storage quota or private browsing errors
    }
  }

  function getCompletedList() {
    var raw = readStorage(COMPLETED_KEY);
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      var unique = [];
      for (var i = 0; i < parsed.length; i++) {
        var id = String(parsed[i]).trim();
        if (id && unique.indexOf(id) === -1) {
          unique.push(id);
        }
      }
      return unique;
    } catch (_err) {
      return [];
    }
  }

  function saveCompletedList(list) {
    writeStorage(COMPLETED_KEY, JSON.stringify(list));
  }

  function isModuleCompleted(moduleId) {
    if (!moduleId) return false;
    return getCompletedList().indexOf(moduleId) !== -1;
  }

  function setModuleCompleted(moduleId, completed) {
    if (!moduleId) return [];
    var list = getCompletedList();
    var idx = list.indexOf(moduleId);
    if (completed && idx === -1) {
      list.push(moduleId);
    } else if (!completed && idx !== -1) {
      list.splice(idx, 1);
    }
    saveCompletedList(list);
    syncAllUI();
    return list;
  }

  function toggleModuleCompleted(moduleId) {
    if (!moduleId) return false;
    var next = !isModuleCompleted(moduleId);
    setModuleCompleted(moduleId, next);
    return next;
  }

  function resetAllProgress() {
    saveCompletedList([]);
    syncAllUI();
  }

  /* ------------------------------------------------------------------------
     Theme Management
     ------------------------------------------------------------------------ */

  function resolveInitialTheme() {
    var saved = readStorage(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme, persist) {
    var resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    if (persist) {
      writeStorage(THEME_KEY, resolved);
    }
    updateThemeButtons(resolved);
  }

  function getThemeButtons() {
    return document.querySelectorAll('#theme-toggle, .theme-toggle, [data-theme-toggle]');
  }

  function updateThemeButtons(theme) {
    var buttons = getThemeButtons();
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isDark = theme === 'dark';
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.innerHTML = (isDark ? SUN_ICON : MOON_ICON) + '<span>' + (isDark ? 'Light' : 'Dark') + '</span>';
    }
  }

  function bindThemeToggles() {
    var buttons = getThemeButtons();
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Module Completion & UI Sync
     ------------------------------------------------------------------------ */

  function getCurrentModuleId() {
    var explicit =
      document.body.getAttribute('data-module-id') ||
      document.documentElement.getAttribute('data-module-id');
    if (explicit) return explicit.trim();

    var mainEl = document.querySelector('main[data-module-id], [data-current-module]');
    if (mainEl) {
      var id = mainEl.getAttribute('data-module-id') || mainEl.getAttribute('data-current-module');
      if (id) return id.trim();
    }
    return null;
  }

  function syncModuleLinksAndPills(completedSet) {
    var items = document.querySelectorAll('.module-pill-nav a[data-module-id], .module-pill[data-module-id], .module-link[data-module-id]');
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var id = el.getAttribute('data-module-id');
      var done = Boolean(id && completedSet[id]);
      el.classList.toggle('completed', done);
      if (done) {
        el.setAttribute('data-completed', 'true');
      } else {
        el.removeAttribute('data-completed');
      }
    }

    var toggleBtns = document.querySelectorAll('[data-toggle-module]');
    for (var j = 0; j < toggleBtns.length; j++) {
      var btn = toggleBtns[j];
      var modId = btn.getAttribute('data-toggle-module');
      var isDone = Boolean(modId && completedSet[modId]);
      btn.classList.toggle('completed', isDone);
      btn.setAttribute('aria-pressed', isDone ? 'true' : 'false');
      btn.textContent = '✓';
      btn.title = isDone ? 'Mark as incomplete' : 'Mark as completed';
    }
  }

  function syncCompleteToggleButton(completedSet) {
    var currentId = getCurrentModuleId();
    var btns = document.querySelectorAll('.complete-toggle-btn, [data-complete-btn]');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var targetId = btn.getAttribute('data-module-id') || currentId;
      var done = Boolean(targetId && completedSet[targetId]);
      btn.classList.toggle('completed', done);
      btn.setAttribute('aria-pressed', done ? 'true' : 'false');
      btn.textContent = done ? '✓ Completed' : 'Mark Module Complete';
    }
  }

  function syncHomeCounters(completedSet) {
    var countEl = document.getElementById('completion-count');
    var percentEl = document.getElementById('completion-percent');
    var fillEl = document.getElementById('completion-bar-fill');

    var partCards = document.querySelectorAll('.part-card');
    var totalModules = 0;
    var totalCompleted = 0;

    for (var i = 0; i < partCards.length; i++) {
      var card = partCards[i];
      var links = card.querySelectorAll('.module-link[data-module-id]');
      var partTotal = links.length;
      var partDone = 0;

      for (var j = 0; j < links.length; j++) {
        var modId = links[j].getAttribute('data-module-id');
        if (modId && completedSet[modId]) {
          partDone++;
        }
      }

      totalModules += partTotal;
      totalCompleted += partDone;

      var partProgressEl = card.querySelector('.part-progress');
      if (partProgressEl) {
        partProgressEl.textContent = partDone + ' / ' + partTotal;
      }
      card.classList.toggle('part-completed', partTotal > 0 && partDone === partTotal);
    }

    if (countEl) {
      countEl.textContent = totalCompleted + ' / ' + totalModules + ' modules completed';
    }

    var pct = totalModules > 0 ? Math.round((totalCompleted / totalModules) * 100) : 0;
    if (percentEl) {
      percentEl.textContent = pct + '%';
    }
    if (fillEl) {
      fillEl.style.width = pct + '%';
    }
  }

  function syncAllUI() {
    var list = getCompletedList();
    var completedSet = {};
    for (var i = 0; i < list.length; i++) {
      completedSet[list[i]] = true;
    }

    syncModuleLinksAndPills(completedSet);
    syncCompleteToggleButton(completedSet);
    syncHomeCounters(completedSet);
  }

  function bindCompletionControls() {
    // Module page "Mark Module Complete" button
    var completeBtns = document.querySelectorAll('.complete-toggle-btn, [data-complete-btn]');
    for (var i = 0; i < completeBtns.length; i++) {
      completeBtns[i].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        var targetId = btn.getAttribute('data-module-id') || getCurrentModuleId();
        if (targetId) {
          toggleModuleCompleted(targetId);
        }
      });
    }

    // Home page quick-check buttons beside module links
    var quickBtns = document.querySelectorAll('[data-toggle-module]');
    for (var j = 0; j < quickBtns.length; j++) {
      quickBtns[j].addEventListener('click', function (e) {
        var modId = e.currentTarget.getAttribute('data-toggle-module');
        if (modId) {
          toggleModuleCompleted(modId);
        }
      });
    }

    // Home page two-click progress reset button (avoids window.confirm in iframes)
    var resetBtn = document.getElementById('reset-progress-btn');
    if (resetBtn) {
      var confirmTimer = null;
      resetBtn.addEventListener('click', function () {
        if (resetBtn.classList.contains('confirming')) {
          clearTimeout(confirmTimer);
          resetBtn.classList.remove('confirming');
          resetBtn.textContent = 'Reset progress';
          resetAllProgress();
        } else {
          resetBtn.classList.add('confirming');
          resetBtn.textContent = 'Confirm reset?';
          confirmTimer = window.setTimeout(function () {
            resetBtn.classList.remove('confirming');
            resetBtn.textContent = 'Reset progress';
          }, 4000);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Code Block Copy Buttons (for textbook C & shell blocks)
     ------------------------------------------------------------------------ */

  function enhanceCodeBlocks() {
    if (!navigator.clipboard) return;
    var pres = document.querySelectorAll('.reader-container pre, .module-content pre, main pre');
    for (var i = 0; i < pres.length; i++) {
      var pre = pres[i];
      if (pre.parentElement && pre.parentElement.classList.contains('code-block-wrap')) {
        continue;
      }
      var wrap = document.createElement('div');
      wrap.className = 'code-block-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.setAttribute('aria-label', 'Copy code snippet');
      wrap.appendChild(copyBtn);

      (function (targetPre, btn) {
        var timer = null;
        btn.addEventListener('click', function () {
          var codeEl = targetPre.querySelector('code');
          var text = codeEl ? codeEl.innerText : targetPre.innerText;
          navigator.clipboard.writeText(text).then(function () {
            clearTimeout(timer);
            btn.textContent = 'Copied';
            btn.classList.add('copied');
            timer = window.setTimeout(function () {
              btn.textContent = 'Copy';
              btn.classList.remove('copied');
            }, 1800);
          });
        });
      })(pre, copyBtn);
    }
  }

  /* ------------------------------------------------------------------------
     Keyboard Shortcuts (Alt+ArrowLeft / Alt+ArrowRight for Prev / Next)
     ------------------------------------------------------------------------ */

  function bindKeyboardNav() {
    document.addEventListener('keydown', function (e) {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'ArrowLeft') {
        var prev = document.querySelector('[data-prev-link], .footer-nav-link.prev:not(.disabled)');
        if (prev && prev.getAttribute('href')) {
          window.location.href = prev.getAttribute('href');
        }
      } else if (e.key === 'ArrowRight') {
        var next = document.querySelector('[data-next-link], .footer-nav-link.next:not(.disabled)');
        if (next && next.getAttribute('href')) {
          window.location.href = next.getAttribute('href');
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */

  function init() {
    applyTheme(resolveInitialTheme(), false);
    bindThemeToggles();
    bindCompletionControls();
    enhanceCodeBlocks();
    bindKeyboardNav();
    syncAllUI();

    // Sync across multiple open tabs
    window.addEventListener('storage', function (e) {
      if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        applyTheme(e.newValue, false);
      } else if (e.key === COMPLETED_KEY) {
        syncAllUI();
      }
    });
  }

  // Expose minimal API for optional inline scripts
  window.SPLNav = {
    getTheme: function () {
      return document.documentElement.getAttribute('data-theme') || 'light';
    },
    setTheme: function (theme) {
      applyTheme(theme, true);
    },
    getCompleted: getCompletedList,
    isCompleted: isModuleCompleted,
    setCompleted: setModuleCompleted,
    toggleModule: toggleModuleCompleted,
    resetProgress: resetAllProgress
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
