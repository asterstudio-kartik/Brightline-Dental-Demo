
    (function () {
      'use strict';

      /* ---------------------------------------------------------------------
         1. MOBILE NAVIGATION DRAWER
         --------------------------------------------------------------------- */
      var navToggle = document.getElementById('navToggle');
      var mobileMenu = document.getElementById('mobileMenu');

      if (navToggle && mobileMenu) {
        navToggle.addEventListener('click', function () {
          var isOpen = mobileMenu.classList.toggle('is-open');
          navToggle.setAttribute('aria-expanded', String(isOpen));
        });

        mobileMenu.querySelectorAll('a').forEach(function (link) {
          link.addEventListener('click', function () {
            mobileMenu.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
          });
        });
      }

      /* ---------------------------------------------------------------------
         2. SIGNATURE ELEMENT: BEFORE / AFTER COMPARISON SLIDER
         --------------------------------------------------------------------- */
      var baStage = document.getElementById('baStage');
      var baRange = document.getElementById('baRange');
      var presetBtns = document.querySelectorAll('.preset-btn');

      function setSplit(percent) {
        var clamped = Math.max(5, Math.min(95, Number(percent)));
        if (baStage) {
          baStage.style.setProperty('--split', clamped + '%');
        }
        if (baRange) {
          baRange.value = String(clamped);
        }
        presetBtns.forEach(function (btn) {
          var isMatch = Math.abs(Number(btn.dataset.split) - clamped) <= 2;
          btn.setAttribute('aria-pressed', String(isMatch));
        });
      }

      if (baRange) {
        baRange.addEventListener('input', function (e) {
          setSplit(e.target.value);
        });
      }

      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          setSplit(btn.dataset.split);
        });
      });

      /* ---------------------------------------------------------------------
         3. SERVICE / PACKAGE QUICK-SELECT -> SCROLL TO BOOKING FORM
         --------------------------------------------------------------------- */
      var serviceSelect = document.getElementById('serviceSelect');
      var bookingSection = document.getElementById('booking');
      var bookingForm = document.getElementById('bookingForm');
      var bookingConfirmation = document.getElementById('bookingConfirmation');

      document.querySelectorAll('[data-select-service]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var targetService = btn.getAttribute('data-select-service');
          if (serviceSelect && targetService) {
            serviceSelect.value = targetService;
          }
          // If confirmation is currently visible, bring the form back into view
          if (bookingForm && bookingConfirmation) {
            bookingConfirmation.classList.remove('is-visible');
            bookingForm.style.display = 'block';
          }
          if (bookingSection) {
            bookingSection.scrollIntoView({ behavior: 'smooth' });
          }
          var nameField = document.getElementById('patientName');
          if (nameField) {
            setTimeout(function () { nameField.focus({ preventScroll: true }); }, 450);
          }
        });
      });

      /* ---------------------------------------------------------------------
         4. BOOKING FORM: DATE DEFAULT, TIME SLOT PILLS & VALIDATION
         --------------------------------------------------------------------- */
      var visitDateInput = document.getElementById('visitDate');
      var selectedSlotInput = document.getElementById('selectedSlot');
      var slotBtns = document.querySelectorAll('.slot-btn');
      var formError = document.getElementById('formError');
      var resetBookingBtn = document.getElementById('resetBookingBtn');

      // Set minimum selectable date to today and default to tomorrow
      if (visitDateInput) {
        var today = new Date();
        var tomorrow = new Date(today.getTime() + 86400000);
        var toIsoDate = function (d) {
          var month = String(d.getMonth() + 1).padStart(2, '0');
          var day = String(d.getDate()).padStart(2, '0');
          return d.getFullYear() + '-' + month + '-' + day;
        };
        visitDateInput.min = toIsoDate(today);
        visitDateInput.value = toIsoDate(tomorrow);
      }

      slotBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          slotBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          if (selectedSlotInput) {
            selectedSlotInput.value = btn.getAttribute('data-slot') || '';
          }
        });
      });

      if (bookingForm) {
        bookingForm.addEventListener('submit', function (e) {
          e.preventDefault();

          var name = (document.getElementById('patientName').value || '').trim();
          var phone = (document.getElementById('patientPhone').value || '').trim();
          var service = serviceSelect ? serviceSelect.value : '';
          var dateVal = visitDateInput ? visitDateInput.value : '';
          var slotVal = selectedSlotInput ? selectedSlotInput.value : '';

          if (!name || !phone || !service || !dateVal || !slotVal) {
            if (formError) {
              formError.textContent = 'Please complete your name, phone number, service, date, and preferred time slot.';
              formError.classList.add('is-visible');
            }
            return;
          }

          if (formError) {
            formError.classList.remove('is-visible');
            formError.textContent = '';
          }

          /*
           * REAL BOOKING INTEGRATION HOOK:
           * Send `{ name, phone, service, dateVal, slotVal }` via fetch() to
           * your Cal.com API, Calendly webhook, or clinic PMS endpoint here.
           */
          var refCode = 'BLD-' + Math.floor(100000 + Math.random() * 900000);
          var formattedDate = dateVal;
          try {
            var parts = dateVal.split('-');
            var parsed = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
            formattedDate = parsed.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
          } catch (err) {
            formattedDate = dateVal;
          }

          document.getElementById('confirmName').textContent = name;
          document.getElementById('confirmPhone').textContent = phone;
          document.getElementById('confirmRef').textContent = refCode;
          document.getElementById('confirmService').textContent = service;
          document.getElementById('confirmDateTime').textContent = formattedDate + ' at ' + slotVal;

          bookingForm.style.display = 'none';
          if (bookingConfirmation) {
            bookingConfirmation.classList.add('is-visible');
          }
        });
      }

      if (resetBookingBtn && bookingForm && bookingConfirmation) {
        resetBookingBtn.addEventListener('click', function () {
          bookingForm.reset();
          if (visitDateInput) {
            var nextDay = new Date(Date.now() + 86400000);
            visitDateInput.value = nextDay.toISOString().split('T')[0];
          }
          slotBtns.forEach(function (b, idx) {
            b.setAttribute('aria-pressed', String(idx === 1));
          });
          if (selectedSlotInput) {
            selectedSlotInput.value = '10:00 AM';
          }
          bookingConfirmation.classList.remove('is-visible');
          bookingForm.style.display = 'block';
        });
      }

      /* ---------------------------------------------------------------------
         5. ACCESSIBLE FAQ ACCORDION
         --------------------------------------------------------------------- */
      var faqItems = document.querySelectorAll('.faq-item');
      faqItems.forEach(function (item) {
        var trigger = item.querySelector('.faq-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', function () {
          var isCurrentlyOpen = item.getAttribute('data-open') === 'true';

          // Collapse other open items for a clean, scannable accordion
          faqItems.forEach(function (other) {
            other.setAttribute('data-open', 'false');
            var otherBtn = other.querySelector('.faq-trigger');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          });

          if (!isCurrentlyOpen) {
            item.setAttribute('data-open', 'true');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      });
    })();
  