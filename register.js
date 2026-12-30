(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MalayRegistration = api;
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  const STORAGE_KEY = 'malay_m2_student_profile';
  const ALLOWED_NEXT_PAGES = [
    'index.html',
    'lesson1.html',
    'greetings.html',
    'lesson2.html',
    'lesson3.html',
    'practice.html',
    'quiz.html',
    'game.html',
    'certificate.html'
  ];

  const CLASS_OPTIONS = [
    'ม.2/1',
    'ม.2/2',
    'ม.2/3',
    'ม.2/4',
    'ม.2/5',
    'ม.2/6',
    'ม.2/7',
    'ม.2/8',
    'ม.2 (ห้องเรียนทั่วไป)'
  ];

  function sanitizeNextUrl(rawNext) {
    if (typeof rawNext !== 'string') return 'lesson1.html';
    const trimmed = rawNext.trim();
    if (!trimmed) return 'lesson1.html';

    // อนุญาตเฉพาะไฟล์หน้า HTML ภายในเว็บไซต์เท่านั้น เพื่อป้องกัน open redirect
    const parts = trimmed.split('?');
    const basePage = parts[0].replace(/^\.\//, '').replace(/^\//, '');
    if (ALLOWED_NEXT_PAGES.indexOf(basePage) === -1) {
      return 'lesson1.html';
    }
    if (parts.length > 1 && /^[a-zA-Z0-9=&_-]+$/.test(parts[1])) {
      return basePage + '?' + parts[1];
    }
    return basePage;
  }

  function validateProfile(input) {
    const data = input || {};
    const fullName = typeof data.fullName === 'string' ? data.fullName.trim().replace(/\s+/g, ' ') : '';
    const classroom = typeof data.classroom === 'string' ? data.classroom.trim() : '';
    const studentNumberRaw = String(data.studentNumber === undefined || data.studentNumber === null ? '' : data.studentNumber).trim();
    const studentId = typeof data.studentId === 'string' ? data.studentId.trim() : '';
    const school = typeof data.school === 'string' ? data.school.trim().replace(/\s+/g, ' ') : '';

    const errors = {};

    if (!fullName) {
      errors.fullName = 'กรุณากรอกชื่อ–นามสกุลของนักเรียน';
    } else if (fullName.length < 2) {
      errors.fullName = 'กรุณากรอกชื่อ–นามสกุลอย่างน้อย 2 ตัวอักษร';
    } else if (fullName.length > 80) {
      errors.fullName = 'ชื่อ–นามสกุลยาวเกิน 80 ตัวอักษร';
    }

    if (!classroom || CLASS_OPTIONS.indexOf(classroom) === -1) {
      errors.classroom = 'กรุณาเลือกห้องเรียนชั้น ม.2';
    }

    const numVal = Number(studentNumberRaw);
    if (!studentNumberRaw) {
      errors.studentNumber = 'กรุณากรอกเลขที่นักเรียน';
    } else if (!/^\d+$/.test(studentNumberRaw) || numVal < 1 || numVal > 60) {
      errors.studentNumber = 'กรุณากรอกเลขที่เป็นตัวเลขตั้งแต่ 1 ถึง 60';
    }

    if (studentId && studentId.length > 20) {
      errors.studentId = 'รหัสนักเรียนยาวเกิน 20 ตัวอักษร';
    }

    if (school && school.length > 100) {
      errors.school = 'ชื่อโรงเรียนยาวเกิน 100 ตัวอักษร';
    }

    const valid = Object.keys(errors).length === 0;
    return {
      valid: valid,
      errors: errors,
      normalized: {
        fullName: fullName,
        classroom: classroom,
        studentNumber: studentNumberRaw ? String(numVal) : '',
        studentId: studentId,
        school: school
      }
    };
  }

  function isValidStoredProfile(obj) {
    if (!obj || typeof obj !== 'object') return false;
    return validateProfile(obj).valid;
  }

  function getProfile() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return isValidStoredProfile(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveProfile(input) {
    const result = validateProfile(input);
    if (!result.valid) {
      return { ok: false, errors: result.errors, profile: null };
    }
    const existing = getProfile();
    const record = {
      fullName: result.normalized.fullName,
      classroom: result.normalized.classroom,
      studentNumber: result.normalized.studentNumber,
      studentId: result.normalized.studentId,
      school: result.normalized.school,
      registeredAt: (existing && existing.registeredAt) ? existing.registeredAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch (e) {
      return { ok: false, errors: { form: 'ไม่สามารถบันทึกข้อมูลในเบราว์เซอร์ได้' }, profile: null };
    }
    return { ok: true, errors: {}, profile: record };
  }

  function clearProfile() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      // ข้ามกรณีไม่สามารถเข้าถึง localStorage
    }
  }

  function formatThaiDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    try {
      return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (e) {
      return '';
    }
  }

  function formatProfileSummary(profile) {
    if (!profile) return '';
    const parts = [
      profile.fullName,
      profile.classroom,
      'เลขที่ ' + profile.studentNumber
    ];
    if (profile.studentId) {
      parts.push('รหัส ' + profile.studentId);
    }
    return parts.join(' · ');
  }

  function buildRegisterUrl(targetPage) {
    const next = sanitizeNextUrl(targetPage || 'lesson1.html');
    return 'register.html?next=' + encodeURIComponent(next);
  }

  function requireRegistration(targetPage) {
    const profile = getProfile();
    if (!profile && typeof window !== 'undefined' && window.location) {
      window.location.replace(buildRegisterUrl(targetPage));
      return null;
    }
    return profile;
  }

  function renderLessonStudentRibbon(containerId, profile) {
    if (typeof document === 'undefined') return;
    const target = document.getElementById(containerId || 'studentRibbon');
    if (!target) return;

    if (!profile) {
      target.hidden = true;
      return;
    }

    target.hidden = false;
    target.textContent = '';

    const info = document.createElement('div');
    info.className = 'student-ribbon-info';

    const label = document.createElement('span');
    label.className = 'student-ribbon-label';
    label.textContent = 'ผู้เรียนที่ลงทะเบียน';

    const name = document.createElement('strong');
    name.className = 'student-ribbon-name';
    name.textContent = profile.fullName;

    const meta = document.createElement('span');
    meta.className = 'student-ribbon-meta tabular-nums';
    const metaParts = [profile.classroom, 'เลขที่ ' + profile.studentNumber];
    if (profile.studentId) metaParts.push('รหัส ' + profile.studentId);
    meta.textContent = metaParts.join(' · ');

    info.appendChild(label);
    info.appendChild(name);
    info.appendChild(meta);

    const editLink = document.createElement('a');
    editLink.href = 'register.html?next=' + encodeURIComponent(getCurrentPageName());
    editLink.className = 'btn-text-link student-ribbon-edit';
    editLink.textContent = 'แก้ไขข้อมูลผู้เรียน';

    target.appendChild(info);
    target.appendChild(editLink);
  }

  const LESSON_PAGES = [
    'lesson1.html',
    'lesson2.html',
    'lesson3.html',
    'greetings.html',
    'practice.html',
    'quiz.html',
    'game.html',
    'certificate.html'
  ];
  const PROTECTED_PAGES = LESSON_PAGES;
  const LOCK_SVG =
    '<svg class="nav-lock-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>';

  function isLessonHref(href) {
    if (typeof href !== 'string') return false;
    const trimmed = href.trim();
    if (!trimmed) return false;
    const base = trimmed.split('?')[0].split('#')[0].replace(/^\.\//, '').replace(/^\//, '');
    return PROTECTED_PAGES.indexOf(base) !== -1;
  }

  function applyLessonLocks(rootDoc) {
    const doc = rootDoc || (typeof document !== 'undefined' ? document : null);
    if (!doc) return;

    const isRegistered = Boolean(getProfile());
    const candidates = doc.querySelectorAll(
      'a[href], a[data-lock-lesson], a[data-locked-href]'
    );

    candidates.forEach(function (el) {
      if (el.hasAttribute('data-allow-unlocked')) {
        return;
      }
      // ยกเว้นปุ่ม CTA มุมขวาบนของแถบเมนู ซึ่งจัดการเปลี่ยนเป็น "ลงทะเบียนเรียน" แทน
      if (el.classList.contains('nav-cta') && !el.hasAttribute('data-lock-lesson')) {
        const origHref = el.getAttribute('data-orig-cta-href') || el.getAttribute('href') || 'quiz.html';
        const origText = el.getAttribute('data-orig-cta-text') || el.textContent.trim();
        if (!el.hasAttribute('data-orig-cta-href')) {
          el.setAttribute('data-orig-cta-href', origHref);
          el.setAttribute('data-orig-cta-text', origText);
        }
        if (isLessonHref(origHref)) {
          if (!isRegistered) {
            el.setAttribute('href', 'register.html?next=lesson1.html');
            el.textContent = 'ลงทะเบียนเรียน';
            el.removeAttribute('aria-disabled');
            el.removeAttribute('tabindex');
            el.classList.remove('is-lesson-locked');
          } else {
            el.setAttribute('href', origHref);
            el.textContent = origText;
            el.classList.remove('is-lesson-locked');
          }
          return;
        }
      }

      const currentHref = el.getAttribute('href');
      const storedHref = el.getAttribute('data-locked-href');
      const targetHref = storedHref || currentHref;
      if (!isLessonHref(targetHref) && !el.hasAttribute('data-lock-lesson')) {
        return;
      }

      if (!isRegistered) {
        if (currentHref && !storedHref) {
          el.setAttribute('data-locked-href', currentHref);
        }
        el.removeAttribute('href');
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('tabindex', '-1');
        el.setAttribute('title', 'กรุณาลงทะเบียนเรียนก่อนจึงจะเข้าใช้งานได้');
        el.classList.add('is-lesson-locked');

        // แสดงไอคอนแม่กุญแจด้านหน้าลิงก์และปุ่ม (เพิ่มครั้งเดียว)
        if (!el.querySelector('.nav-lock-icon')) {
          el.insertAdjacentHTML('afterbegin', LOCK_SVG);
        }
      } else {
        if (storedHref) {
          el.setAttribute('href', storedHref);
        }
        el.removeAttribute('aria-disabled');
        el.removeAttribute('tabindex');
        el.removeAttribute('title');
        el.classList.remove('is-lesson-locked');
        const icon = el.querySelector('.nav-lock-icon');
        if (icon && icon.parentNode) {
          icon.parentNode.removeChild(icon);
        }
      }
    });
  }

  if (typeof document !== 'undefined') {
    // ป้องกันการคลิกหรือกด Enter บนลิงก์บทเรียน/แบบฝึกที่ยังถูกล็อกทุกกรณี
    document.addEventListener(
      'click',
      function (event) {
        const target = event.target && event.target.closest ? event.target.closest('.is-lesson-locked') : null;
        if (target) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true
    );

    const runAutoLock = function () {
      applyLessonLocks(document);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runAutoLock);
    } else {
      runAutoLock();
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pageshow', runAutoLock);
    }
  }

  function getCurrentPageName() {
    if (typeof window === 'undefined' || !window.location) return 'lesson1.html';
    const path = window.location.pathname || '';
    const file = path.split('/').pop() || 'index.html';
    return sanitizeNextUrl(file);
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    CLASS_OPTIONS: CLASS_OPTIONS,
    ALLOWED_NEXT_PAGES: ALLOWED_NEXT_PAGES,
    LESSON_PAGES: LESSON_PAGES,
    PROTECTED_PAGES: PROTECTED_PAGES,
    LOCK_SVG: LOCK_SVG,
    sanitizeNextUrl: sanitizeNextUrl,
    isLessonHref: isLessonHref,
    isProtectedPageHref: isLessonHref,
    validateProfile: validateProfile,
    isValidStoredProfile: isValidStoredProfile,
    getProfile: getProfile,
    saveProfile: saveProfile,
    clearProfile: clearProfile,
    formatThaiDate: formatThaiDate,
    formatProfileSummary: formatProfileSummary,
    buildRegisterUrl: buildRegisterUrl,
    requireRegistration: requireRegistration,
    applyLessonLocks: applyLessonLocks,
    renderLessonStudentRibbon: renderLessonStudentRibbon
  };
});
