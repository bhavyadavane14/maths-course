/* =========================================================
   MedhāVatika × Intellia360 – MATH GENIUS LAB
   Frontend Interactions, Validation & Razorpay Checkout Flow
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // ---------------- 1. MOBILE NAVIGATION ----------------
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------------- 2. SCROLL REVEAL ANIMATIONS (WITH STAGGER) ----------------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            entry.target.style.transitionDelay = `${(idx % 4) * 80}ms`;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // ---------------- 3. TESTIMONIAL CAROUSEL ----------------
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  const dotsContainer = document.getElementById('carouselDots');

  if (track && prevBtn && nextBtn && dotsContainer) {
    const slides = Array.from(track.children);
    let currentIndex = 0;

    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (idx === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to testimonial ${idx + 1}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.children);

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
    }

    prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
  }

  // ---------------- 4. FAQ ACCORDION ----------------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    btn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other items
      faqItems.forEach((other) => {
        other.classList.remove('active');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // ---------------- 5. REGISTRATION FORM & RAZORPAY FLOW ----------------
  const form = document.getElementById('registrationForm');
  const submitBtn = document.getElementById('submitRegBtn');
  const statusBanner = document.getElementById('paymentStatusBanner');
  const successModal = document.getElementById('successModal');
  const confirmationDetails = document.getElementById('confirmationDetails');
  const closeSuccessModal = document.getElementById('closeSuccessModal');

  let isSubmitting = false;

  // Backend API base URL (same origin when served by Express, or localhost:5000)
  const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:5000' : '';

  function showBanner(message, type = 'error') {
    statusBanner.textContent = message;
    statusBanner.className = `status-banner ${type}`;
    statusBanner.classList.remove('hidden');
  }

  function hideBanner() {
    statusBanner.classList.add('hidden');
  }

  function setFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (message) {
      field.classList.add('invalid');
      errorEl.textContent = message;
    } else {
      field.classList.remove('invalid');
      errorEl.textContent = '';
    }
  }

  function validateForm() {
    let isValid = true;

    const parentName = document.getElementById('parentName').value.trim();
    const childName = document.getElementById('childName').value.trim();
    const parentEmail = document.getElementById('parentEmail').value.trim();
    const mobileNumber = document.getElementById('mobileNumber').value.trim();
    const childAge = document.getElementById('childAge').value;
    const childGrade = document.getElementById('childGrade').value.trim();
    const privacyConsent = document.getElementById('privacyConsent').checked;

    if (parentName.length < 2) {
      setFieldError('parentName', 'parentNameError', "Please enter the parent's full name.");
      isValid = false;
    } else {
      setFieldError('parentName', 'parentNameError', '');
    }

    if (childName.length < 2) {
      setFieldError('childName', 'childNameError', "Please enter the child's full name.");
      isValid = false;
    } else {
      setFieldError('childName', 'childNameError', '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(parentEmail)) {
      setFieldError('parentEmail', 'parentEmailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      setFieldError('parentEmail', 'parentEmailError', '');
    }

    const indianMobileRegex = /^[6-9]\d{9}$/;
    if (!indianMobileRegex.test(mobileNumber)) {
      setFieldError('mobileNumber', 'mobileNumberError', 'Enter a valid 10-digit Indian mobile number.');
      isValid = false;
    } else {
      setFieldError('mobileNumber', 'mobileNumberError', '');
    }

    if (!childAge) {
      setFieldError('childAge', 'childAgeError', "Please select your child's age.");
      isValid = false;
    } else {
      setFieldError('childAge', 'childAgeError', '');
    }

    if (!childGrade) {
      setFieldError('childGrade', 'childGradeError', "Please enter your child's grade/class.");
      isValid = false;
    } else {
      setFieldError('childGrade', 'childGradeError', '');
    }

    if (!privacyConsent) {
      document.getElementById('privacyConsentError').textContent = 'Please accept the Privacy Policy and Terms.';
      isValid = false;
    } else {
      document.getElementById('privacyConsentError').textContent = '';
    }

    return isValid;
  }

  function resetSubmitState() {
    isSubmitting = false;
    submitBtn.disabled = false;
    submitBtn.textContent = 'Proceed to Pay ₹1,500';
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideBanner();

      if (isSubmitting) return;
      if (!validateForm()) return;

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating Order...';

      const registrationData = {
        parentName: document.getElementById('parentName').value.trim(),
        childName: document.getElementById('childName').value.trim(),
        parentEmail: document.getElementById('parentEmail').value.trim(),
        mobileNumber: document.getElementById('mobileNumber').value.trim(),
        childAge: document.getElementById('childAge').value,
        childGrade: document.getElementById('childGrade').value.trim(),
      };

      try {
        // Step 1: Create Razorpay Order on Backend
        const orderRes = await fetch(`${API_BASE}/api/create-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(registrationData),
        });

        const orderPayload = await orderRes.json();
        if (!orderRes.ok || !orderPayload.success) {
          throw new Error(orderPayload.message || 'Unable to create payment order.');
        }

        if (typeof Razorpay === 'undefined') {
          throw new Error('Razorpay SDK failed to load. Please check your internet connection.');
        }

        // Step 2: Open Razorpay Checkout
        const options = {
          key: orderPayload.keyId,
          amount: orderPayload.amount,
          currency: orderPayload.currency,
          name: 'MedhāVatika × Intellia360',
          description: 'MATH GENIUS LAB – 5-Day Smart Mathematics Course',
          order_id: orderPayload.orderId,
          prefill: {
            name: registrationData.parentName,
            email: registrationData.parentEmail,
            contact: registrationData.mobileNumber,
          },
          theme: {
            color: '#0D9488',
          },
          handler: async function (response) {
            // Step 3: Verify Payment Signature on Backend
            try {
              showBanner('Verifying payment, please wait...', 'info');
              const verifyRes = await fetch(`${API_BASE}/api/verify-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  registrationId: orderPayload.registrationId,
                }),
              });

              const verifyPayload = await verifyRes.json();
              if (!verifyRes.ok || !verifyPayload.success) {
                throw new Error(verifyPayload.message || 'Payment verification failed.');
              }

              hideBanner();
              confirmationDetails.innerHTML = `
                <p><strong>Child's Name:</strong> ${registrationData.childName}</p>
                <p><strong>Course:</strong> MATH GENIUS LAB (5-Day Smart Mathematics Course)</p>
                <p><strong>Dates:</strong> 4–8 January 2027</p>
                <p><strong>Amount Paid:</strong> ₹1,500 INR</p>
                <p><strong>Payment Status:</strong> Confirmed</p>
                <p><strong>Payment ID:</strong> ${verifyPayload.paymentId}</p>
              `;
              successModal.classList.remove('hidden');
              form.reset();
            } catch (err) {
              showBanner(err.message || 'Payment verification failed. Please contact support.', 'error');
            } finally {
              resetSubmitState();
            }
          },
          modal: {
            ondismiss: function () {
              showBanner('Payment was cancelled. You can try again whenever you are ready.', 'error');
              resetSubmitState();
            },
          },
        };

        const rzp = new Razorpay(options);
        rzp.on('payment.failed', function (response) {
          const reason = response.error && response.error.description
            ? response.error.description
            : 'Payment failed. Please try again.';
          showBanner(`Payment Failed: ${reason}`, 'error');
          resetSubmitState();
        });

        rzp.open();
      } catch (err) {
        const isFetchErr = err && err.message && err.message.toLowerCase().includes('failed to fetch');
        const friendlyMsg = isFetchErr
          ? 'Payment server is not running. Start the backend (cd math-genius-lab/backend && npm start) and open http://localhost:5000.'
          : err.message || 'Network error. Please try again.';
        showBanner(friendlyMsg, 'error');
        resetSubmitState();
      }
    });
  }

  if (closeSuccessModal && successModal) {
    closeSuccessModal.addEventListener('click', () => {
      successModal.classList.add('hidden');
    });
  }
});
