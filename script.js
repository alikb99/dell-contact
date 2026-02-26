(function () {
  "use strict";

  // ---------------------------
  // Helpers
  // ---------------------------
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  // Hard guard against accidental horizontal overflow (CMS/Widgets)
  document.documentElement.style.overflowX = "hidden";
  document.body.style.overflowX = "hidden";

  // ---------------------------
  // Copy-to-clipboard (addresses)
  // ---------------------------
  const copyButtons = $all(".js-copy");

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      // Fallback for older browsers
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    }
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = (btn.getAttribute("data-copy") || "").trim();
      if (!text) return;

      const old = btn.textContent;
      btn.disabled = true;

      const ok = await copyText(text);
      btn.textContent = ok ? "کپی شد" : "خطا در کپی";

      setTimeout(() => {
        btn.textContent = old;
        btn.disabled = false;
      }, 1400);
    });
  });

  // ---------------------------
  // Contact form submit (send-mail.php)
  // Expects text/plain response: success | error | invalid
  // ---------------------------
  const form = $("#contactForm");
  const alertBox = $("#formAlert");
  const submitBtn = $("#submitBtn");

  function showAlert(type, text) {
    if (!alertBox) return;

    alertBox.hidden = false;
    alertBox.className =
      "form-alert " + (type === "success" ? "form-alert--success" : "form-alert--error");
    alertBox.textContent = text;
  }

  function hideAlert() {
    if (!alertBox) return;
    alertBox.hidden = true;
    alertBox.textContent = "";
    alertBox.className = "form-alert";
  }

  function setLoading(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    submitBtn.style.opacity = isLoading ? "0.85" : "1";
    submitBtn.textContent = isLoading ? "در حال ارسال..." : "ارسال درخواست";
  }

  function isValidIranPhone(phone) {
    const p = String(phone || "").trim().replace(/\s+/g, "");
    // 09xxxxxxxxx یا +989xxxxxxxxx یا 00989xxxxxxxxx
    return /^(\+98|0098|0)?9\d{9}$/.test(p) || /^0\d{10}$/.test(p);
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      hideAlert();

      const fd = new FormData(form);

      // Honeypot ضد اسپم (اگر فیلد را گذاشتی)
      const honeypot = (fd.get("website") || "").toString().trim();
      if (honeypot) {
        showAlert("error", "خطا در ارسال. لطفا دوباره تلاش کنید.");
        return;
      }

      // IMPORTANT: these names must match your PHP fields
      const name = (fd.get("name") || "").toString().trim();
      const phone = (fd.get("phone") || "").toString().trim();
      const device = (fd.get("device") || "").toString().trim();
      const issue = (fd.get("issue") || "").toString().trim();

      if (!name || !phone || !device || !issue) {
        showAlert("error", "لطفا همه فیلدهای ضروری را کامل کنید.");
        return;
      }

      if (!isValidIranPhone(phone)) {
        showAlert("error", "شماره موبایل معتبر نیست. لطفا با فرمت درست وارد کنید.");
        return;
      }

      setLoading(true);

      try {
        const actionUrl = (form.getAttribute("action") || "./send-mail.php").trim();

        const res = await fetch(actionUrl, {
          method: "POST",
          body: fd,
        });

        const text = (await res.text()).trim().toLowerCase(); // success | error | invalid

        if (!res.ok) {
          showAlert("error", "ارسال انجام نشد. لطفا دوباره تلاش کنید.");
          setLoading(false);
          return;
        }

        if (text === "success") {
          showAlert("success", "اطلاعات شما با موفقیت ثبت شد. کارشناسان ما به زودی با شما تماس می گیرند.");
          form.reset();
        } else if (text === "invalid") {
          showAlert("error", "اطلاعات ناقص یا نامعتبر است. لطفا همه فیلدها را صحیح وارد کنید.");
        } else {
          showAlert("error", "خطا در ارسال. لطفا دوباره تلاش کنید.");
        }

        setLoading(false);

        if (alertBox) {
          alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch (err) {
        showAlert("error", "مشکل در ارتباط با سرور. لطفا دوباره تلاش کنید.");
        setLoading(false);
      }
    });
  }
})();