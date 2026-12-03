(function () {
  "use strict";

  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };

  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };

  function readSession(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeSession(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch (e) {}
  }

  function clearSession(key) {
    try {
      sessionStorage.removeItem(key);
    } catch (e) {}
  }

  var methodForm = $("#method-form");
  if (!methodForm) return;

  var methodRadios = $$(".method-radio", methodForm);
  var methodStatus = $("#method-status");
  var methodCancelBtn = $("#method-cancel");
  var methodBackBtn = $("#method-back");
  var methodEmailMask = $("#method-email-mask");

  // Display a masked email address if the stored username is an email.
  var storedUsername = readSession("tsp-otp-username");

  if (methodEmailMask && storedUsername && storedUsername.indexOf("@") > -1) {
    var atIdx = storedUsername.indexOf("@");
    var name = storedUsername.slice(0, atIdx);
    var domain = storedUsername.slice(atIdx);
    var visible = name.slice(0, 1);
    var hidden = new Array(Math.max(name.length - 1, 3) + 1).join("*");

    methodEmailMask.textContent = visible + hidden + domain;
  }

  // Store the selected delivery method.
  methodRadios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      if (!radio.checked) return;

      if (methodStatus) {
        methodStatus.textContent = "";
      }

      writeSession("tsp-otp-method", radio.value);
    });
  });

  // Validate the form before submitting.
  methodForm.addEventListener("submit", function (event) {
    var selected = methodForm.querySelector('input[name="otp_method"]:checked');

    if (!selected) {
      event.preventDefault();

      if (methodStatus) {
        methodStatus.textContent =
          "Please select an email or text delivery method.";
      }
    }
  });

  // Cancel button.
  if (methodCancelBtn) {
    methodCancelBtn.addEventListener("click", function () {
      clearSession("tsp-otp-username");
      clearSession("tsp-otp-method");
      window.location.href = "index";
    });
  }

  // Back button.
  if (methodBackBtn) {
    methodBackBtn.addEventListener("click", function () {
      window.location.href = "index";
    });
  }
})();
