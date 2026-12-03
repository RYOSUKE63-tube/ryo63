(function () {
  "use strict";

  var STORAGE_KEY = "pipeline-mise-note-v1";
  var RETENTION_DAYS = 7;
  var phaseInfo = [
    {
      id: "open",
      title: "開店準備",
      shortTitle: "開店",
      index: "01",
      caption: "営業を始める前に",
      tasks: [
        { id: "open-01", label: "入口と通路に危険がないか確認" },
        { id: "open-02", label: "店内の清掃状態を確認" },
        { id: "open-03", label: "商品と共用備品を整える" },
        { id: "open-04", label: "照明・空調などの設備を確認" },
        { id: "open-05", label: "レジ周辺の準備を確認" },
        { id: "open-06", label: "営業開始前に店内をひと回り" }
      ]
    },
    {
      id: "during",
      title: "営業中の確認",
      shortTitle: "営業中",
      index: "02",
      caption: "営業中に状態を確認",
      tasks: [
        { id: "during-01", label: "入口・通路の安全を確認" },
        { id: "during-02", label: "売場の整理整頓" },
        { id: "during-03", label: "備品の残量を確認" },
        { id: "during-04", label: "清掃状態を確認" },
        { id: "during-05", label: "設備に異常がないか確認" }
      ]
    },
    {
      id: "close",
      title: "閉店作業",
      shortTitle: "閉店",
      index: "03",
      caption: "退店前に確認",
      tasks: [
        { id: "close-01", label: "売場と備品を整える" },
        { id: "close-02", label: "清掃とごみの片付け" },
        { id: "close-03", label: "忘れ物がないか確認" },
        { id: "close-04", label: "設備・照明を確認" },
        { id: "close-05", label: "レジ周辺の終了作業を確認" },
        { id: "close-06", label: "退店前に戸締まりを確認" }
      ]
    }
  ];

  var appData = { records: {} };
  var currentDateKey = "";
  var currentView = "home";
  var persistenceAvailable = true;
  var dataNotice = "";
  var toastTimer = null;
  var focusAfterModal = null;

  function makeDateKey(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1);
    var day = String(date.getDate());
    if (month.length < 2) month = "0" + month;
    if (day.length < 2) day = "0" + day;
    return year + "-" + month + "-" + day;
  }

  function parseDateKey(key) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
    if (!parts) return null;
    var date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
    if (date.getFullYear() !== Number(parts[1]) ||
        date.getMonth() !== Number(parts[2]) - 1 ||
        date.getDate() !== Number(parts[3])) {
      return null;
    }
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function loadData() {
    var raw;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      persistenceAvailable = false;
      dataNotice = "このブラウザーでは端末内保存を利用できません。チェック状態は画面を閉じると失われる場合があります。";
      return;
    }

    if (!raw) return;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.records && typeof parsed.records === "object") {
        appData = parsed;
      } else {
        dataNotice = "保存データの形式を読み取れませんでした。新しい記録として開始します。";
      }
    } catch (error) {
      dataNotice = "保存データを読み取れませんでした。新しい記録として開始します。";
    }
  }

  function saveData() {
    if (!persistenceAvailable) return false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
      dataNotice = "";
      return true;
    } catch (error) {
      persistenceAvailable = false;
      dataNotice = "端末に保存できませんでした。ブラウザーの保存設定を確認してください。";
      return false;
    }
  }

  function removeExpiredRecords() {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var cutoff = new Date(today.getTime());
    cutoff.setDate(cutoff.getDate() - RETENTION_DAYS);
    var records = appData.records;
    var changed = false;
    var key;

    for (key in records) {
      if (!Object.prototype.hasOwnProperty.call(records, key)) continue;
      var recordDate = parseDateKey(key);
      if (recordDate && recordDate < cutoff) {
        delete records[key];
        changed = true;
      }
    }
    if (changed) saveData();
  }

  function currentRecord() {
    if (!appData.records[currentDateKey]) {
      appData.records[currentDateKey] = {};
    }
    return appData.records[currentDateKey];
  }

  function isTaskDone(taskId) {
    var record = appData.records[currentDateKey];
    return Boolean(record && record[taskId] === true);
  }

  function countDone(phase) {
    var done = 0;
    var i;
    for (i = 0; i < phase.tasks.length; i += 1) {
      if (isTaskDone(phase.tasks[i].id)) done += 1;
    }
    return done;
  }

  function countAll() {
    var total = 0;
    var i;
    for (i = 0; i < phaseInfo.length; i += 1) total += phaseInfo[i].tasks.length;
    return total;
  }

  function countAllDone() {
    var total = 0;
    var i;
    for (i = 0; i < phaseInfo.length; i += 1) total += countDone(phaseInfo[i]);
    return total;
  }

  function formatDate(key) {
    var date = parseDateKey(key);
    if (!date) date = new Date();
    try {
      return new Intl.DateTimeFormat("ja-JP", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short"
      }).format(date);
    } catch (error) {
      return date.getFullYear() + "年" + (date.getMonth() + 1) + "月" + date.getDate() + "日";
    }
  }

  function phaseIcon(phaseId) {
    if (phaseId === "open") {
      return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10.4 12 4l8 6.4v9.1a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-9.1Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 21v-6.5h6V21M3 10.6 12 3l9 7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    if (phaseId === "during") {
      return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3.3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.5 4.5 20 3M5.5 4.5 4 3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 10V5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4 10h16v8.5A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5V10Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 14h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  }

  function progressBar(done, total) {
    var percent = total ? Math.round((done / total) * 100) : 0;
    return '<div class="progress-track" role="progressbar" aria-label="作業の進捗" aria-valuemin="0" aria-valuemax="' +
      total + '" aria-valuenow="' + done + '"><div class="progress-fill" style="width:' + percent + '%"></div></div>';
  }

  function renderNotice() {
    if (!dataNotice) return "";
    return '<div class="app-notice" role="status">' + dataNotice + "</div>";
  }

  function renderDashboard() {
    var done = countAllDone();
    var total = countAll();
    var percent = total ? Math.round((done / total) * 100) : 0;
    var circumference = 314.16;
    var offset = circumference - ((percent / 100) * circumference);
    var html = renderNotice();

    html += '<section class="home-screen" aria-labelledby="home-title">';
    html += '<div class="home-heading"><div><p class="eyebrow">TODAY AT A GLANCE</p><h1 id="home-title">今日の運営チェック</h1><p class="date-stamp">' + formatDate(currentDateKey) + "</p></div>";
    html += '<span class="demo-tag">一般店舗向けデモ</span></div>';
    html += '<section class="hero-card" aria-label="今日の全体進捗">';
    html += '<div class="hero-copy"><p class="eyebrow">ONE STEP AT A TIME</p><h2>今日も、気持ちよく<br>お店をひらこう。</h2>';
    html += '<p>できた項目にチェックをつけましょう。</p><div class="hero-total"><strong>' + done + " / " + total + '</strong>項目完了</div></div>';
    html += '<div class="progress-ring" aria-label="全体の進捗 ' + percent + '%"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-track" cx="60" cy="60" r="50"></circle><circle class="ring-value" cx="60" cy="60" r="50" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + offset + '"></circle></svg><div class="ring-center"><strong>' + percent + '%</strong><span>COMPLETED</span></div></div></section>';
    html += '<div class="section-intro"><h2>今日のチェック</h2><p>作業区分を選んで確認</p></div><div class="phase-list">';

    var i;
    for (i = 0; i < phaseInfo.length; i += 1) {
      var phase = phaseInfo[i];
      var phaseDone = countDone(phase);
      var phaseTotal = phase.tasks.length;
      var phasePercent = Math.round((phaseDone / phaseTotal) * 100);
      html += '<button class="phase-card" type="button" data-view="' + phase.id + '" aria-label="' + phase.title + "を開く。完了 " + phaseDone + "、全" + phaseTotal + '項目">';
      html += '<span class="phase-icon">' + phaseIcon(phase.id) + '</span><span class="phase-info"><span class="phase-info-top"><span class="phase-index">' + phase.index + '</span><strong>' + phase.title + '</strong></span>';
      html += '<span class="phase-caption">' + phase.caption + '</span></span><span class="phase-progress"><strong>' + phaseDone + " / " + phaseTotal + '</strong><span>' + phasePercent + '% 完了</span></span><span class="chevron" aria-hidden="true">›</span></button>';
    }

    html += '</div><p class="storage-note">チェック状態はこの端末のブラウザー内に保存されます。前日分は7日間保持します。</p></section>';
    return html;
  }

  function renderChecklist(phase) {
    var done = countDone(phase);
    var total = phase.tasks.length;
    var html = renderNotice();
    html += '<section class="check-screen" aria-labelledby="check-title">';
    html += '<div class="check-topline"><button class="back-link" type="button" data-view="home"><span aria-hidden="true">‹</span>今日の進捗</button><span class="check-index">' + phase.index + " / 03</span></div>";
    html += '<div class="check-heading"><p class="eyebrow">DAILY CHECKLIST</p><h1 id="check-title">' + phase.title + '</h1><p class="date-stamp">' + formatDate(currentDateKey) + "</p></div>";
    html += '<div class="check-summary"><div class="check-summary-head"><strong>この区分の進捗</strong><span>' + done + " / " + total + " 完了</span></div>" + progressBar(done, total) + "</div>";
    html += '<p class="checklist-label">CHECK ITEMS <span aria-hidden="true">·</span> タップして記録</p><div class="task-list">';

    var i;
    for (i = 0; i < phase.tasks.length; i += 1) {
      var task = phase.tasks[i];
      var isDone = isTaskDone(task.id);
      html += '<button class="task-row' + (isDone ? " is-done" : "") + '" type="button" data-task-id="' + task.id + '" aria-pressed="' + (isDone ? "true" : "false") + '" aria-label="' + task.label + (isDone ? "、完了" : "、未完了") + '">';
      html += '<span class="task-check" aria-hidden="true">✓</span><span class="task-label">' + task.label + '</span><span class="task-status">' + (isDone ? "完了" : "未完了") + "</span></button>";
    }

    html += "</div>";
    if (done === total) {
      html += '<div class="completion-card" role="status">この区分のチェックがすべて完了しました。</div>';
    }
    html += "</section>";
    return html;
  }

  function render() {
    var main = document.getElementById("app-main");
    var i;
    if (currentView === "home") {
      main.innerHTML = renderDashboard();
    } else {
      var selectedPhase = null;
      for (i = 0; i < phaseInfo.length; i += 1) {
        if (phaseInfo[i].id === currentView) selectedPhase = phaseInfo[i];
      }
      if (!selectedPhase) {
        currentView = "home";
        main.innerHTML = renderDashboard();
      } else {
        main.innerHTML = renderChecklist(selectedPhase);
      }
    }

    var navItems = document.querySelectorAll(".nav-item");
    for (i = 0; i < navItems.length; i += 1) {
      var active = navItems[i].getAttribute("data-view") === currentView;
      navItems[i].classList.toggle("is-active", active);
      if (active) navItems[i].setAttribute("aria-current", "page");
      else navItems[i].removeAttribute("aria-current");
    }

    var resetButton = document.getElementById("reset-today");
    if (resetButton) resetButton.disabled = countAllDone() === 0;
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function setView(view) {
    currentView = view;
    render();
    document.getElementById("app-main").focus();
    window.scrollTo(0, 0);
  }

  function openResetModal() {
    if (countAllDone() === 0) return;
    var backdrop = document.getElementById("modal-backdrop");
    focusAfterModal = document.activeElement;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("cancel-reset").focus();
  }

  function closeResetModal() {
    document.getElementById("modal-backdrop").hidden = true;
    document.body.style.overflow = "";
    if (focusAfterModal && typeof focusAfterModal.focus === "function") focusAfterModal.focus();
  }

  function confirmReset() {
    appData.records[currentDateKey] = {};
    saveData();
    closeResetModal();
    render();
    showToast("今日のチェックをリセットしました。");
  }

  function toggleTask(taskId) {
    var record = currentRecord();
    record[taskId] = record[taskId] !== true;
    saveData();
    render();
    var nextButton = document.querySelector('[data-task-id="' + taskId + '"]');
    if (nextButton) nextButton.focus();
  }

  function checkDateRollover() {
    var today = makeDateKey(new Date());
    if (today === currentDateKey) return;
    currentDateKey = today;
    currentView = "home";
    removeExpiredRecords();
    render();
    showToast("日付が変わりました。今日のチェックを新しく始めます。");
  }

  function bindEvents() {
    document.addEventListener("click", function (event) {
      var taskButton = event.target.closest ? event.target.closest("[data-task-id]") : null;
      if (taskButton) {
        toggleTask(taskButton.getAttribute("data-task-id"));
        return;
      }

      var viewButton = event.target.closest ? event.target.closest("[data-view]") : null;
      if (viewButton) {
        event.preventDefault();
        setView(viewButton.getAttribute("data-view"));
      }
    });

    document.getElementById("reset-today").addEventListener("click", openResetModal);
    document.getElementById("cancel-reset").addEventListener("click", closeResetModal);
    document.getElementById("confirm-reset").addEventListener("click", confirmReset);
    document.addEventListener("keydown", function (event) {
      var backdrop = document.getElementById("modal-backdrop");
      if (event.key === "Escape" && !backdrop.hidden) {
        closeResetModal();
        return;
      }
      if (event.key === "Tab" && !backdrop.hidden) {
        var focusable = backdrop.querySelectorAll("button");
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    document.addEventListener("visibilitychange", checkDateRollover);
    window.addEventListener("focus", checkDateRollover);
    window.addEventListener("pageshow", checkDateRollover);
    window.setInterval(checkDateRollover, 60000);
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {
        /* The checklist remains usable when offline caching is unavailable. */
      });
    });
  }

  loadData();
  currentDateKey = makeDateKey(new Date());
  removeExpiredRecords();
  bindEvents();
  render();
  registerServiceWorker();
}());
