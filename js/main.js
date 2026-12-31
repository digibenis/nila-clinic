/* کلینیک زیبایی نیلا | اسکریپت اصلی */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  var mainNav = document.getElementById("main-nav");

  /* هدر چسبان */
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* منوی موبایل */
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mainNav.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (link && window.matchMedia("(max-width: 920px)").matches) {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* بستن منوی خدمات با کلیک بیرون */
  var drops = document.querySelectorAll(".nav-drop");
  document.addEventListener("click", function (event) {
    drops.forEach(function (drop) {
      if (drop.open && !drop.contains(event.target)) {
        drop.open = false;
      }
    });
  });

  /* انیمیشن نمایش بخش‌ها */
  var revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px 0px 0px" }
      );
      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    }
  }

  /* فقط یک سؤال باز در هر گروه پرسش‌های متداول */
  document.querySelectorAll(".faq").forEach(function (group) {
    var items = group.querySelectorAll("details");
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (item.open) {
          items.forEach(function (other) {
            if (other !== item) other.open = false;
          });
        }
      });
    });
  });

  /* سال جاری در فوتر */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    var year = new Date().getFullYear();
    el.textContent = String(year).replace(/\d/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹"[Number(d)];
    });
  });

  /* فرم رزرو مشاوره */
  var form = document.querySelector("[data-booking-form]");
  if (!form) return;

  var status = form.querySelector(".form-status");
  var phonePattern = /^(\+?98|0)?9\d{9}$/;

  function cleanPhone(value) {
    return value
      .replace(/[۰-۹]/g, function (d) {
        return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d));
      })
      .replace(/[٠-٩]/g, function (d) {
        return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
      })
      .replace(/[\s\-()]/g, "");
  }

  function setError(field, message) {
    field.classList.add("has-error");
    var error = field.querySelector(".field__error");
    if (error) error.textContent = message;
    var input = field.querySelector("input, select, textarea");
    if (input) input.setAttribute("aria-invalid", "true");
  }

  function clearError(field) {
    field.classList.remove("has-error");
    var input = field.querySelector("input, select, textarea");
    if (input) input.removeAttribute("aria-invalid");
  }

  form.querySelectorAll(".field").forEach(function (field) {
    var input = field.querySelector("input, select, textarea");
    if (!input) return;
    input.addEventListener("input", function () {
      clearError(field);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = form.querySelector("#name");
    var phone = form.querySelector("#phone");
    var service = form.querySelector("#service");
    var day = form.querySelector("#day");
    var note = form.querySelector("#note");
    var valid = true;

    [
      [name, name.value.trim().length >= 3, "لطفاً نام و نام خانوادگی را کامل بنویسید."],
      [phone, phonePattern.test(cleanPhone(phone.value)), "شماره موبایل معتبر وارد کنید. نمونه: ۰۹۱۲۱۲۳۴۵۶۷"],
      [service, service.value !== "", "لطفاً خدمت مورد نظر را انتخاب کنید."]
    ].forEach(function (item) {
      var field = item[0].closest(".field");
      if (item[1]) {
        clearError(field);
      } else {
        setError(field, item[2]);
        valid = false;
      }
    });

    if (!valid) {
      var firstError = form.querySelector(".has-error input, .has-error select");
      if (firstError) firstError.focus();
      return;
    }

    var normalizedPhone = cleanPhone(phone.value);
    if (normalizedPhone.indexOf("+98") === 0) normalizedPhone = "0" + normalizedPhone.slice(3);
    if (normalizedPhone.indexOf("98") === 0 && normalizedPhone.length === 12) normalizedPhone = "0" + normalizedPhone.slice(2);
    if (normalizedPhone.indexOf("9") === 0 && normalizedPhone.length === 10) normalizedPhone = "0" + normalizedPhone;

    var lines = [
      "سلام، از وب‌سایت نیلا درخواست مشاوره دارم.",
      "نام: " + name.value.trim(),
      "شماره تماس: " + normalizedPhone,
      "خدمت مورد نظر: " + service.value,
      "روز و ساعت پیشنهادی: " + (day.value ? day.value : "هماهنگ می‌کنم"),
      note.value.trim() ? "توضیح: " + note.value.trim() : "",
      "این پیام از فرم نمونه سایت ارسال شده است."
    ].filter(Boolean);

    var waUrl = "https://wa.me/989105929795?text=" + encodeURIComponent(lines.join("\n"));

    if (status) {
      status.innerHTML =
        "درخواست شما آماده ارسال است. برای تکمیل رزرو، پیام واتساپ را بفرستید: " +
        '<a href="' + waUrl + '" target="_blank" rel="noopener">ارسال پیام در واتساپ</a>' +
        "<br>این فرم در نسخه نمونه به سرویس پیام‌رسان متصل است و اطلاعاتی ذخیره نمی‌کند.";
      status.classList.add("is-visible");
    }

    window.open(waUrl, "_blank", "noopener");
    form.reset();
  });
})();
