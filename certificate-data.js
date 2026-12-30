(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MalayCertificate = api;
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  const THAI_MONTHS = [
    'มกราคม',
    'กุมภาพันธ์',
    'มีนาคม',
    'เมษายน',
    'พฤษภาคม',
    'มิถุนายน',
    'กรกฎาคม',
    'สิงหาคม',
    'กันยายน',
    'ตุลาคม',
    'พฤศจิกายน',
    'ธันวาคม'
  ];

  const LESSON_KEYS = [
    { key: 'malay_m2_lesson1', label: 'บทที่ 1 · การทักทายและแนะนำตัว' },
    { key: 'malay_m2_lesson2', label: 'บทที่ 2 · ครอบครัวและชีวิตประจำวัน' },
    { key: 'malay_m2_lesson3', label: 'บทที่ 3 · ตัวเลข เวลา และการซื้อขาย' }
  ];

  const SCORE_KEYS = {
    pre: 'malay_m2_pretest_score',
    post: 'malay_m2_posttest_score',
    legacyQuiz: 'malay_m2_quiz_score',
    greetings: 'malay_m2_greetings_sheet_score',
    gameBest: 'malay_m2_game_best'
  };

  function parseScoreRecord(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      const score = Number(parsed.score);
      const total = Number(parsed.total);
      if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0) {
        return null;
      }
      return {
        score: Math.max(0, Math.min(total, Math.round(score))),
        total: Math.round(total)
      };
    } catch (e) {
      return null;
    }
  }

  function formatThaiBuddhistDate(inputDate) {
    const d = inputDate instanceof Date ? inputDate : new Date(inputDate || Date.now());
    if (isNaN(d.getTime())) return '';
    const day = d.getDate();
    const month = THAI_MONTHS[d.getMonth()] || '';
    const yearBE = d.getFullYear() + 543;
    return day + ' ' + month + ' พ.ศ. ' + yearBE;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeCertificateCode(profile, yearBE) {
    const seed = [
      (profile && profile.fullName) || 'student',
      (profile && profile.classroom) || 'm2',
      (profile && profile.studentNumber) || '0',
      (profile && profile.studentId) || ''
    ].join('|');
    const code = (hashString(seed) % 9000 + 1000).toString(10);
    const yr = Number.isFinite(yearBE) ? yearBE : new Date().getFullYear() + 543;
    return 'BM2-' + yr + '-' + code;
  }

  function makeSafeFilename(profile) {
    const num = profile && profile.studentNumber ? String(profile.studentNumber).trim() : '0';
    const clsRaw = profile && profile.classroom ? String(profile.classroom) : 'm2';
    const clsSlug = clsRaw.replace(/[^\dA-Za-z]+/g, '-').replace(/^-+|-+$/g, '') || 'm2';
    return 'certificate-malay-m2-' + clsSlug + '-no' + num + '.png';
  }

  function readProgressFromStorage(storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const lessons = LESSON_KEYS.map(function (item) {
      let done = false;
      try {
        done = Boolean(store && store.getItem(item.key) === 'done');
      } catch (e) {
        done = false;
      }
      return { key: item.key, label: item.label, done: done };
    });

    let preScore = null;
    let postScore = null;
    let greetingsScore = null;
    let gameBest = null;

    if (store) {
      try {
        preScore = parseScoreRecord(store.getItem(SCORE_KEYS.pre));
        postScore =
          parseScoreRecord(store.getItem(SCORE_KEYS.post)) ||
          parseScoreRecord(store.getItem(SCORE_KEYS.legacyQuiz));
        greetingsScore = parseScoreRecord(store.getItem(SCORE_KEYS.greetings));
        const gRaw = Number(store.getItem(SCORE_KEYS.gameBest));
        if (Number.isFinite(gRaw) && gRaw > 0) {
          gameBest = Math.round(gRaw);
        }
      } catch (e) {
        // ข้ามกรณีไม่สามารถอ่าน localStorage
      }
    }

    const completedCount = lessons.filter(function (l) {
      return l.done;
    }).length;

    return {
      lessons: lessons,
      completedLessons: completedCount,
      totalLessons: lessons.length,
      preScore: preScore,
      postScore: postScore,
      greetingsScore: greetingsScore,
      gameBest: gameBest
    };
  }

  function buildCertificateModel(profile, progress, nowDate) {
    const p = profile || { fullName: '', classroom: '', studentNumber: '', studentId: '', school: '' };
    const prog = progress || {
      lessons: [],
      completedLessons: 0,
      totalLessons: 3,
      preScore: null,
      postScore: null,
      greetingsScore: null,
      gameBest: null
    };
    const dateObj = nowDate instanceof Date ? nowDate : new Date(nowDate || Date.now());
    const yearBE = dateObj.getFullYear() + 543;
    const isCompletedAll = prog.completedLessons >= prog.totalLessons && Boolean(prog.postScore);
    const hasCompletedLessons = prog.completedLessons >= prog.totalLessons;

    const studentMetaParts = [];
    if (p.classroom) studentMetaParts.push('ชั้นมัธยมศึกษาปีที่ ' + p.classroom.replace(/^ม\.?/, ''));
    if (p.studentNumber) studentMetaParts.push('เลขที่ ' + p.studentNumber);
    if (p.studentId) studentMetaParts.push('รหัสนักเรียน ' + p.studentId);
    if (p.school) studentMetaParts.push(p.school);

    let titleThai = 'เกียรติบัตรออนไลน์';
    let subtitleMalay = 'Sijil Penghargaan Pembelajaran Bahasa Melayu';
    let achievementLine = '';
    if (isCompletedAll) {
      achievementLine = 'ได้สำเร็จการศึกษาและผ่านแบบทดสอบหลังเรียนครบทุกหน่วยการเรียนรู้';
    } else if (hasCompletedLessons) {
      achievementLine = 'ได้สำเร็จการศึกษาเนื้อหาบทเรียนครบทั้ง 3 บทเรียนหลัก';
    } else {
      achievementLine =
        'ได้เข้าร่วมกิจกรรมการเรียนรู้ (ความคืบหน้าปัจจุบัน ' +
        prog.completedLessons +
        ' / ' +
        prog.totalLessons +
        ' บทเรียน)';
    }

    let scoreLine = '';
    if (prog.postScore) {
      scoreLine =
        'ผลคะแนนแบบทดสอบหลังเรียน ' + prog.postScore.score + ' / ' + prog.postScore.total + ' คะแนน';
      if (prog.preScore) {
        scoreLine +=
          ' (ก่อนเรียน ' + prog.preScore.score + ' / ' + prog.preScore.total + ' คะแนน)';
      }
    } else if (prog.greetingsScore) {
      scoreLine =
        'ผลคะแนนใบงานการทักทาย ' +
        prog.greetingsScore.score +
        ' / ' +
        prog.greetingsScore.total +
        ' คะแนน';
    } else if (prog.preScore) {
      scoreLine =
        'ผลคะแนนแบบทดสอบก่อนเรียน ' + prog.preScore.score + ' / ' + prog.preScore.total + ' คะแนน';
    }

    return {
      titleThai: titleThai,
      subtitleMalay: subtitleMalay,
      recipientName: p.fullName || 'ผู้เรียนภาษามลายู ม.2',
      studentMeta: studentMetaParts.join('  ·  '),
      leadText: 'ขอมอบเกียรติบัตรฉบับนี้ให้ไว้เพื่อแสดงว่า',
      achievementLine: achievementLine,
      courseLine: 'รายวิชาภาษามลายูเพื่อการสื่อสารในชีวิตประจำวัน ชั้นมัธยมศึกษาปีที่ 2',
      scoreLine: scoreLine,
      dateText: 'ให้ไว้ ณ วันที่ ' + formatThaiBuddhistDate(dateObj),
      certificateCode: makeCertificateCode(p, yearBE),
      issuerName: 'นางสาว คริสมาส ทองประทุม',
      issuerRole: 'ผู้จัดทำสื่อการเรียนรู้ · คณะศึกษาศาสตร์ มหาวิทยาลัยฟาฏอนี',
      statusBadge: isCompletedAll
        ? 'สำเร็จหลักสูตรครบถ้วน'
        : hasCompletedLessons
          ? 'เรียนจบครบ 3 บทแล้ว'
          : 'อยู่ระหว่างการเรียนรู้',
      isCompletedAll: isCompletedAll,
      hasCompletedLessons: hasCompletedLessons,
      filename: makeSafeFilename(p)
    };
  }

  return {
    THAI_MONTHS: THAI_MONTHS,
    LESSON_KEYS: LESSON_KEYS,
    SCORE_KEYS: SCORE_KEYS,
    parseScoreRecord: parseScoreRecord,
    formatThaiBuddhistDate: formatThaiBuddhistDate,
    makeCertificateCode: makeCertificateCode,
    makeSafeFilename: makeSafeFilename,
    readProgressFromStorage: readProgressFromStorage,
    buildCertificateModel: buildCertificateModel
  };
});
