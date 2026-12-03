(function () {
  "use strict";
  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };
  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };
  var store = {
    get: function (k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
  };

  /* ---------- Theme toggle (dark is what the video shows) ---------- */
  var root = document.documentElement;
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    $$(".theme-toggle").forEach(function (tg) {
      tg.setAttribute("data-active", t);
      $$(".theme-btn", tg).forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.themeValue === t));
      });
    });
    var s = $("#theme-status");
    if (s) s.textContent = (t === "dark" ? "Dark" : "Light") + " theme enabled";
  }
  var saved = store.get("tsp-theme");
  applyTheme(saved || "dark");
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".theme-btn");
    if (!b) return;
    store.set("tsp-theme", b.dataset.themeValue);
    applyTheme(b.dataset.themeValue);
  });

  /* ---------- Generic accordions (gov banner, megamenu, sub-accordions) ---------- */
  function setExpanded(btn, open) {
    btn.setAttribute("aria-expanded", String(open));
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (panel) panel.hidden = !open;
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(
      ".usa-accordion__button, .tsp-nav-accordion__button",
    );
    if (!btn) {
      // click outside closes any open megamenu
      if (!e.target.closest(".usa-nav"))
        $$('.usa-nav__link[aria-expanded="true"]').forEach(function (b) {
          setExpanded(b, false);
        });
      return;
    }
    var open = btn.getAttribute("aria-expanded") !== "true";
    if (btn.classList.contains("usa-nav__link") && open) {
      $$('.usa-nav__link[aria-expanded="true"]').forEach(function (b) {
        if (b !== btn) setExpanded(b, false);
      });
    }
    setExpanded(btn, open);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    $$('[aria-expanded="true"]').forEach(function (b) {
      if (b.matches(".usa-nav__link,.usa-banner__button"))
        setExpanded(b, false);
    });
    closeSearch();
  });

  /* ---------- Mobile drawer ---------- */
  var nav = $("#tsp-nav");
  var overlay = $(".usa-overlay");
  function toggleDrawer(open) {
    nav.classList.toggle("is-visible", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  var menuBtn = $(".usa-menu-btn");
  if (menuBtn)
    menuBtn.addEventListener("click", function () {
      toggleDrawer(true);
    });
  $$(".usa-nav__close").forEach(function (b) {
    b.addEventListener("click", function () {
      toggleDrawer(false);
    });
  });
  if (overlay)
    overlay.addEventListener("click", function () {
      toggleDrawer(false);
    });

  /* ---------- Search toggle ---------- */
  var searchBox = $(".js-search-form-container");
  var searchBtn = $(".js-search-button");
  function openSearch() {
    searchBox.hidden = false;
    searchBox.dataset.searchState = "open";
    searchBtn.setAttribute("aria-expanded", "true");
    var q = $("#qs");
    if (q) q.focus();
  }
  function closeSearch() {
    if (!searchBox) return;
    searchBox.hidden = true;
    searchBox.dataset.searchState = "closed";
    if (searchBtn) searchBtn.setAttribute("aria-expanded", "false");
  }
  if (searchBtn)
    searchBtn.addEventListener("click", function () {
      searchBox.hidden ? openSearch() : closeSearch();
    });
  var sc = $("#tsp-search-close-button");
  if (sc) sc.addEventListener("click", closeSearch);

  var loginForm = $("#login-form");
  if (loginForm) {
    var userInput = $("#username");
    var pwInput = $("#password");
    var rememberInput = $("#remember");
    var pwToggleBtn = $(".pw-toggle");
    var loginErrorEl = $("#login-error");

    var remembered = store.get("tsp-username");
    if (remembered && userInput) {
      userInput.value = remembered;
      if (rememberInput) rememberInput.checked = true;
    }

    if (pwToggleBtn && pwInput) {
      pwToggleBtn.addEventListener("click", function () {
        var show = pwInput.type === "password";
        pwInput.type = show ? "text" : "password";
        this.setAttribute("aria-pressed", String(show));
        this.setAttribute(
          "aria-label",
          show ? "Hide password" : "Show password",
        );
      });
    }

    function fieldWrap(input) {
      return input && input.closest(".login-field");
    }
    function clearFieldError(input) {
      var wrap = fieldWrap(input);
      if (wrap) wrap.classList.remove("invalid");
    }
    function markFieldError(input) {
      var wrap = fieldWrap(input);
      if (wrap) wrap.classList.add("invalid");
    }

    // Clear the error state as soon as the person starts fixing a field.
    [userInput, pwInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener("input", function () {
        if (input.value.trim()) clearFieldError(input);
        if (loginErrorEl) loginErrorEl.textContent = "";
      });
    });

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var userVal = userInput ? userInput.value.trim() : "";
      var pwVal = pwInput ? pwInput.value : "";
      clearFieldError(userInput);
      clearFieldError(pwInput);

      var missing = [];
      if (!userVal) {
        markFieldError(userInput);
        missing.push("username");
      }
      if (!pwVal) {
        markFieldError(pwInput);
        missing.push("password");
      }

      if (missing.length) {
        if (loginErrorEl) {
          loginErrorEl.textContent =
            missing.length === 2
              ? "Enter your username and password to continue."
              : "Enter your " + missing[0] + " to continue.";
        }
        (missing[0] === "username" ? userInput : pwInput).focus();
        return; // Do not navigate to the OTP step until both fields are filled.
      }

      if (loginErrorEl) loginErrorEl.textContent = "";
      if (rememberInput && rememberInput.checked) {
        store.set("tsp-username", userVal);
      } else {
        try {
          localStorage.removeItem("tsp-username");
        } catch (x) {}
      }
      // Real authentication happens server-side (e.g. the Okta widget, or
      // your own PHP auth script) on tsp.gov. Here we just carry the
      // username forward and move to the one-time-passcode step.
      try {
        sessionStorage.setItem("tsp-otp-username", userVal);
      } catch (x) {}
      window.location.href = "verify-method.php";
    });
  }

  /* ---------- OTP / verification page ---------- */
  var otpForm = $("#otp-form");
  if (otpForm) {
    var digits = $$(".otp-digit", otpForm);
    var errorEl = $("#otp-error");
    var submitBtn = $(".otp-submit", otpForm);
    var resendBtn = $("#otp-resend-btn");
    var resendTimerEl = $("#otp-resend-timer");
    var maskedEl = $("#otp-destination");

    var uname = (function () {
      try {
        return sessionStorage.getItem("tsp-otp-username");
      } catch (x) {
        return null;
      }
    })();
    if (maskedEl)
      maskedEl.textContent = uname
        ? "the device linked to " + uname
        : "your registered device";

    function updateSubmitState() {
      var complete = digits.every(function (d) {
        return d.value.length === 1;
      });
      submitBtn.disabled = !complete;
    }
    function focusDigit(i) {
      if (digits[i]) digits[i].focus();
    }

    digits.forEach(function (d, i) {
      d.addEventListener("input", function () {
        d.value = d.value.replace(/[^0-9]/g, "").slice(-1);
        d.classList.toggle("filled", d.value.length === 1);
        if (d.value && i < digits.length - 1) focusDigit(i + 1);
        errorEl.textContent = "";
        updateSubmitState();
      });
      d.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !d.value && i > 0) focusDigit(i - 1);
        if (e.key === "ArrowLeft" && i > 0) focusDigit(i - 1);
        if (e.key === "ArrowRight" && i < digits.length - 1) focusDigit(i + 1);
      });
      d.addEventListener("paste", function (e) {
        var text = (e.clipboardData || window.clipboardData)
          .getData("text")
          .replace(/[^0-9]/g, "");
        if (!text) return;
        e.preventDefault();
        text
          .slice(0, digits.length)
          .split("")
          .forEach(function (ch, j) {
            if (digits[j]) {
              digits[j].value = ch;
              digits[j].classList.add("filled");
            }
          });
        updateSubmitState();
        focusDigit(Math.min(text.length, digits.length - 1));
      });
    });
    focusDigit(0);

    otpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = digits
        .map(function (d) {
          return d.value;
        })
        .join("");
      if (code.length !== digits.length) {
        errorEl.textContent =
          "Enter the " + digits.length + "-digit code to continue.";
        return;
      }
      errorEl.textContent = "";
      submitBtn.disabled = true;
      submitBtn.textContent = "Verifying…";
      if (resendBtn) resendBtn.disabled = true;

      // Real verification happens server-side on tsp.gov. Here we simulate
      // the delay, then send the person on to the account home page.
      window.setTimeout(function () {
        try {
          sessionStorage.removeItem("tsp-otp-username");
        } catch (x) {}
        window.location.href = "index";
      }, 700);
    });

    if (resendBtn) {
      var seconds = 0;
      var timer = null;
      function startCountdown() {
        seconds = 30;
        resendBtn.disabled = true;
        tick();
        timer = setInterval(tick, 1000);
      }
      function tick() {
        if (seconds <= 0) {
          clearInterval(timer);
          resendBtn.disabled = false;
          resendTimerEl.textContent = "";
          return;
        }
        resendTimerEl.textContent = " (" + seconds + "s)";
        seconds -= 1;
      }
      resendBtn.addEventListener("click", function () {
        if (resendBtn.disabled) return;
        errorEl.textContent = "";
        startCountdown();
      });
      startCountdown();
    }
  }

  /* ---------- AVA chat bubble ---------- */
  var chat = $(".chat-container");
  if (chat) {
    var frame = $("#chat-frame");
    function setChat(open) {
      chat.classList.toggle("is-open", open);
      if (open && frame && !frame.src && frame.dataset.src)
        frame.src = frame.dataset.src;
      $$(".chat-ArrowDownIconButton").forEach(function (b) {
        b.setAttribute("aria-expanded", String(open));
      });
    }
    $$(".chat-toggle").forEach(function (el) {
      el.addEventListener("click", function () {
        setChat(!chat.classList.contains("is-open"));
      });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.click();
        }
      });
    });
    var closePop = $(".chat-closeChatPopup");
    if (closePop)
      closePop.addEventListener("click", function (e) {
        e.stopPropagation();
        $("#chat-intro").hidden = true;
      });
  }
})();
