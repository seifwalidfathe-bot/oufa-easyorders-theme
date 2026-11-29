/**
 * OUFA Breakfast Theme — Core JavaScript
 * Platform: Easy Orders Custom Theme
 * Dependencies: None (Pure Vanilla JS)
 */

(function () {
  'use strict';

  // --- 1. Toast Notification Utility ---
  function showToast(message) {
    let toast = document.querySelector('.oufa-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'oufa-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2500);
  }

  // --- 2. Mobile Drawer Navigation ---
  function initMobileDrawer() {
    const menuBtn = document.getElementById('eo-menu-btn');
    const drawer = document.getElementById('oufa-mobile-drawer');
    const backdrop = document.getElementById('eo-drawer-backdrop');
    const closeBtn = document.getElementById('eo-drawer-close');

    if (!drawer) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    if (menuBtn) {
      menuBtn.addEventListener('click', function (e) {
        e.preventDefault();
        openDrawer();
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    // Close drawer when clicking anchor links
    const drawerLinks = drawer.querySelectorAll('a[href^="#"]');
    drawerLinks.forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  // --- 3. Copy to Clipboard Handlers ---
  function initCopyButtons() {
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-copy-target]');
      if (!btn) return;

      const targetSelector = btn.getAttribute('data-copy-target');
      const targetEl = document.querySelector(targetSelector);
      if (!targetEl) return;

      const textToCopy = targetEl.textContent.trim();
      if (!textToCopy) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(function () {
          showToast('تم نسخ الرقم بنجاح: ' + textToCopy);
        }).catch(function () {
          fallbackCopy(textToCopy);
        });
      } else {
        fallbackCopy(textToCopy);
      }
    });

    function fallbackCopy(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast('تم نسخ الرقم بنجاح: ' + text);
      } catch (err) {
        showToast('تعذر النسخ التلقائي، يُرجى النسخ يدوياً');
      }
      document.body.removeChild(textarea);
    }
  }

  // --- 4. Product Gallery Thumbnail Switching ---
  function initGallery() {
    const galleryMain = document.getElementById('oufa-gallery-main');
    if (!galleryMain) return;

    const thumbBtns = document.querySelectorAll('.oufa-thumb-btn');
    if (thumbBtns.length === 0) return;

    thumbBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const src = btn.getAttribute('data-src');
        if (!src) return;

        thumbBtns.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        if (src.includes('.mp4')) {
          galleryMain.innerHTML = '<video id="gallery-main-video" src="' + src + '" controls playsinline autoplay muted preload="metadata" class="oufa-gallery-video"></video>';
        } else {
          galleryMain.innerHTML = '<img id="gallery-main-image" src="' + src + '" alt="صورة البوكس" class="oufa-gallery-main-img" loading="eager" width="600" height="600" />';
        }
      });
    });
  }

  // --- 5. Hero Slider Dot Switching ---
  function initSlider() {
    const track = document.getElementById('oufa-hero-slider');
    const dots = document.querySelectorAll('.oufa-slider-dot');
    if (!track || dots.length <= 1) return;

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        const idx = parseInt(dot.getAttribute('data-target-slide'), 10);
        if (isNaN(idx)) return;

        dots.forEach(function (d) {
          d.classList.remove('active');
          d.setAttribute('aria-selected', 'false');
        });
        dot.classList.add('active');
        dot.setAttribute('aria-selected', 'true');

        track.style.transform = 'translateX(' + (idx * 100) + '%)';
      });
    });
  }

  // --- 6. Thank-You Page Dynamic Deposit Computation ---
  function initThanksDeposit() {
    const calcContainer = document.getElementById('oufa-deposit-calc');
    if (!calcContainer) return;

    const pct = parseFloat(calcContainer.getAttribute('data-deposit-pct')) || 30;

    // Look for order total in page DOM, invoice items, or URL
    let total = null;
    const totalEl = document.querySelector('.oufa-dl-grand-total strong, [data-order-total]');
    if (totalEl) {
      const parsed = parseFloat(totalEl.textContent.replace(/[^0-9.]/g, ''));
      if (!isNaN(parsed) && parsed > 0) total = parsed;
    }

    if (total === null) {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlTotal = params.get('total') || params.get('order_total');
        if (urlTotal) total = parseFloat(urlTotal);
      } catch (e) {}
    }

    if (total !== null && total > 0) {
      const deposit = Math.ceil(total * (pct / 100));
      const remaining = Math.round(total - deposit);

      const dynamicWrap = document.getElementById('oufa-dynamic-deposit-wrap');
      const depositAmtEl = document.getElementById('oufa-dynamic-deposit-amt');
      const remAmtEl = document.getElementById('oufa-dynamic-remaining-amt');

      if (dynamicWrap && depositAmtEl && remAmtEl) {
        depositAmtEl.textContent = deposit + ' ج.م';
        remAmtEl.textContent = remaining + ' ج.م';
        dynamicWrap.style.display = 'grid';
      }

      // Update WhatsApp pre-filled message
      const waBtn = document.getElementById('oufa-thanks-wa-btn');
      if (waBtn) {
        const originalHref = waBtn.getAttribute('href');
        if (originalHref && originalHref.includes('wa.me/')) {
          const baseWa = originalHref.split('?')[0];
          const customMsg = 'سلام عليكم OUFA، عملت أوردر بقيمة ' + total + ' ج.م وبحول ديبوزيت ' + deposit + ' ج.م على فودافون كاش لتأكيد الحجز.';
          waBtn.setAttribute('href', baseWa + '?text=' + encodeURIComponent(customMsg));
        }
      }
    }
  }

  // --- DOM Ready Bootstrapper ---
  function onReady() {
    initMobileDrawer();
    initCopyButtons();
    initGallery();
    initSlider();
    initThanksDeposit();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
