(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MalayGreetingsSheet = api;
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  const SCORE_STORAGE_KEY = 'malay_m2_greetings_sheet_score';

  const TIME_GREETINGS = [
    {
      malay: 'Selamat pagi',
      reading: 'เซอ-ลา-มัต ปา-กี',
      thai: 'สวัสดีตอนเช้า',
      period: '06.00 – 11.59 น.',
      note: 'ใช้ทักทายเมื่อพบกันในช่วงเช้าถึงก่อนเที่ยง'
    },
    {
      malay: 'Selamat tengah hari',
      reading: 'เซอ-ลา-มัต เตอ-งะฮ์ ฮา-รี',
      thai: 'สวัสดีตอนเที่ยง',
      period: '12.00 – 13.59 น.',
      note: 'ใช้ในช่วงพักกลางวันหรือเวลาเที่ยง'
    },
    {
      malay: 'Selamat petang',
      reading: 'เซอ-ลา-มัต เปอ-ตัง',
      thai: 'สวัสดีตอนบ่าย/เย็น',
      period: '14.00 – 18.59 น.',
      note: 'ใช้ตั้งแต่ช่วงบ่ายจนถึงก่อนพลบค่ำ'
    },
    {
      malay: 'Selamat malam',
      reading: 'เซอ-ลา-มัต มา-ลัม',
      thai: 'สวัสดีตอนค่ำ / ราตรีสวัสดิ์',
      period: '19.00 น. เป็นต้นไป',
      note: 'ใช้ได้ทั้งทักทายตอนกลางคืนและกล่าวก่อนนอน'
    }
  ];

  const POLITE_PHRASES = [
    { malay: 'Apa khabar?', reading: 'อา-ปา คา-บาร์', thai: 'สบายดีไหม', usage: 'ถามสารทุกข์สุกดิบเมื่อพบกัน' },
    { malay: 'Khabar baik', reading: 'คา-บาร์ บา-อิก', thai: 'สบายดี', usage: 'ตอบรับคำถาม Apa khabar?' },
    { malay: 'Siapa nama awak?', reading: 'ซี-อา-ปา นา-มา อา-วัก', thai: 'เธอ/คุณชื่ออะไร', usage: 'ถามชื่อคู่สนทนาแบบสุภาพ' },
    { malay: 'Nama saya ...', reading: 'นา-มา ซา-ยา ...', thai: 'ฉัน/ผมชื่อ ...', usage: 'แนะนำชื่อของตนเอง' },
    { malay: 'Selamat berkenalan', reading: 'เซอ-ลา-มัต เบอร์-เกอ-นา-ลัน', thai: 'ยินดีที่ได้รู้จัก', usage: 'กล่าวหลังรู้จักชื่อกันครั้งแรก' },
    { malay: 'Terima kasih', reading: 'เตอ-รี-มา กา-เซะฮ์', thai: 'ขอบคุณ', usage: 'กล่าวขอบคุณเมื่อได้รับความช่วยเหลือ' },
    { malay: 'Sama-sama', reading: 'ซา-มา ซา-มา', thai: 'ด้วยความยินดี / ไม่เป็นไร', usage: 'ตอบรับเมื่อมีคนพูดขอบคุณ' },
    { malay: 'Minta maaf', reading: 'มิน-ตา มา-อัฟ', thai: 'ขอโทษ / ขออภัย', usage: 'ใช้เมื่อทำผิดพลาดหรือรบกวนผู้อื่น' },
    { malay: 'Jumpa lagi', reading: 'จุม-ปา ลา-กี', thai: 'แล้วพบกันใหม่', usage: 'กล่าวลาเมื่อต้องแยกย้ายกัน' }
  ];

  const DIALOGUE_SCENARIOS = [
    {
      id: 'scenario-1',
      title: 'สถานการณ์ที่ 1 · พบเพื่อนใหม่ตอนเช้าที่โรงเรียน',
      context: 'เวลา 07.30 น. อาหมัดพบกับนูรุลที่หน้าห้องเรียน ม.2/1 เป็นครั้งแรก',
      turns: [
        {
          speaker: 'อาหมัด (Ahmad)',
          blankId: 'd1',
          before: '',
          after: ', Nurul! Apa khabar?',
          translation: 'สวัสดีตอนเช้านะ นูรุล! สบายดีไหม',
          correct: 'a',
          options: [
            { id: 'a', text: 'Selamat pagi', reading: 'เซอ-ลา-มัต ปา-กี', meaning: 'สวัสดีตอนเช้า' },
            { id: 'b', text: 'Selamat malam', reading: 'เซอ-ลา-มัต มา-ลัม', meaning: 'สวัสดีตอนค่ำ' },
            { id: 'c', text: 'Jumpa lagi', reading: 'จุม-ปา ลา-กี', meaning: 'แล้วพบกันใหม่' }
          ],
          explanation: 'เวลา 07.30 น. เป็นช่วงเช้า จึงต้องใช้ Selamat pagi เพื่อทักทายอย่างถูกต้อง'
        },
        {
          speaker: 'นูรุล (Nurul)',
          blankId: 'd2',
          before: 'Selamat pagi, Ahmad. ',
          after: ', terima kasih.',
          translation: 'สวัสดีตอนเช้า อาหมัด สบายดี ขอบคุณนะ',
          correct: 'b',
          options: [
            { id: 'a', text: 'Minta maaf', reading: 'มิน-ตา มา-อัฟ', meaning: 'ขอโทษ' },
            { id: 'b', text: 'Khabar baik', reading: 'คา-บาร์ บา-อิก', meaning: 'สบายดี' },
            { id: 'c', text: 'Siapa nama awak?', reading: 'ซี-อา-ปา นา-มา อา-วัก', meaning: 'เธอชื่ออะไร' }
          ],
          explanation: 'เมื่อมีผู้ถามว่า Apa khabar? (สบายดีไหม) คำตอบมาตรฐานที่สุภาพคือ Khabar baik'
        },
        {
          speaker: 'อาหมัด (Ahmad)',
          blankId: 'd3',
          before: 'Saya pelajar baharu. ',
          after: '',
          translation: 'ผมเป็นนักเรียนใหม่ ยินดีที่ได้รู้จักครับ',
          correct: 'c',
          options: [
            { id: 'a', text: 'Sama-sama', reading: 'ซา-มา ซา-มา', meaning: 'ไม่เป็นไร' },
            { id: 'b', text: 'Selamat petang', reading: 'เซอ-ลา-มัต เปอ-ตัง', meaning: 'สวัสดีตอนบ่าย' },
            { id: 'c', text: 'Selamat berkenalan!', reading: 'เซอ-ลา-มัต เบอร์-เกอ-นา-ลัน', meaning: 'ยินดีที่ได้รู้จัก' }
          ],
          explanation: 'หลังแนะนำตัวกับเพื่อนใหม่ นิยมกล่าว Selamat berkenalan! เพื่อแสดงไมตรีจิต'
        }
      ]
    },
    {
      id: 'scenario-2',
      title: 'สถานการณ์ที่ 2 · ทักทายและแนะนำตัวกับคุณครูตอนเที่ยง',
      context: 'เวลา 12.15 น. ฟาตีมะฮ์พบคุณครูมาเรียมบริเวณโถงอาคารเรียน',
      turns: [
        {
          speaker: 'ฟาตีมะฮ์ (Fatimah)',
          blankId: 'd4',
          before: '',
          after: ', cikgu.',
          translation: 'สวัสดีตอนเที่ยงค่ะ คุณครู',
          correct: 'b',
          options: [
            { id: 'a', text: 'Selamat pagi', reading: 'เซอ-ลา-มัต ปา-กี', meaning: 'สวัสดีตอนเช้า' },
            { id: 'b', text: 'Selamat tengah hari', reading: 'เซอ-ลา-มัต เตอ-งะฮ์ ฮา-รี', meaning: 'สวัสดีตอนเที่ยง' },
            { id: 'c', text: 'Selamat malam', reading: 'เซอ-ลา-มัต มา-ลัม', meaning: 'ราตรีสวัสดิ์' }
          ],
          explanation: 'เวลา 12.15 น. อยู่ในช่วงเที่ยง (12.00 – 13.59 น.) จึงใช้ Selamat tengah hari'
        },
        {
          speaker: 'คุณครูมาเรียม (Cikgu Mariam)',
          blankId: 'd5',
          before: 'Selamat tengah hari. ',
          after: '',
          translation: 'สวัสดีตอนเที่ยง เธอชื่ออะไรจ๊ะ',
          correct: 'a',
          options: [
            { id: 'a', text: 'Siapa nama awak?', reading: 'ซี-อา-ปา นา-มา อา-วัก', meaning: 'เธอชื่ออะไร' },
            { id: 'b', text: 'Terima kasih.', reading: 'เตอ-รี-มา กา-เซะฮ์', meaning: 'ขอบคุณ' },
            { id: 'c', text: 'Khabar baik.', reading: 'คา-บาร์ บา-อิก', meaning: 'สบายดี' }
          ],
          explanation: 'คำถาม Siapa nama awak? ใช้ถามชื่อคู่สนทนาเพื่อให้ตอบกลับด้วย Nama saya ...'
        },
        {
          speaker: 'ฟาตีมะฮ์ (Fatimah)',
          blankId: 'd6',
          before: '',
          after: ' Fatimah. Saya pelajar tingkatan dua.',
          translation: 'หนูชื่อฟาตีมะฮ์ หนูเป็นนักเรียนชั้น ม.2 ค่ะ',
          correct: 'c',
          options: [
            { id: 'a', text: 'Apa khabar', reading: 'อา-ปา คา-บาร์', meaning: 'สบายดีไหม' },
            { id: 'b', text: 'Jumpa lagi', reading: 'จุม-ปา ลา-กี', meaning: 'แล้วพบกันใหม่' },
            { id: 'c', text: 'Nama saya', reading: 'นา-มา ซา-ยา', meaning: 'ฉัน/หนูชื่อ' }
          ],
          explanation: 'เมื่อแนะนำชื่อของตนเองกับครูหรือผู้อื่น ใช้โครงสร้าง Nama saya + ชื่อ เพื่อความสุภาพ'
        }
      ]
    },
    {
      id: 'scenario-3',
      title: 'สถานการณ์ที่ 3 · กล่าวขอบคุณและลาก่อนกลับบ้านตอนเย็น',
      context: 'เวลา 16.00 น. อาหมัดช่วยหยิบสมุดให้นูรุลก่อนแยกย้ายกลับบ้าน',
      turns: [
        {
          speaker: 'นูรุล (Nurul)',
          blankId: 'd7',
          before: 'Terima kasih, Ahmad!',
          after: '',
          translation: 'ขอบคุณนะ อาหมัด!',
          isStatic: true
        },
        {
          speaker: 'อาหมัด (Ahmad)',
          blankId: 'd7',
          before: '',
          after: ', Nurul. Hati-hati balik rumah.',
          translation: 'ด้วยความยินดีนะ นูรุล เดินทางกลับบ้านดี ๆ ล่ะ',
          correct: 'a',
          options: [
            { id: 'a', text: 'Sama-sama', reading: 'ซา-มา ซา-มา', meaning: 'ด้วยความยินดี / ไม่เป็นไร' },
            { id: 'b', text: 'Apa khabar?', reading: 'อา-ปา คา-บาร์', meaning: 'สบายดีไหม' },
            { id: 'c', text: 'Nama saya', reading: 'นา-มา ซา-ยา', meaning: 'ผมชื่อ' }
          ],
          explanation: 'หลังมีคนกล่าว Terima kasih (ขอบคุณ) มารยาทที่ดีในภาษามลายูคือตอบกลับว่า Sama-sama'
        },
        {
          speaker: 'นูรุล (Nurul)',
          blankId: 'd8',
          before: 'Selamat petang! ',
          after: '',
          translation: 'สวัสดีตอนเย็นนะ แล้วพบกันใหม่!',
          correct: 'b',
          options: [
            { id: 'a', text: 'Khabar baik!', reading: 'คา-บาร์ บา-อิก', meaning: 'สบายดี' },
            { id: 'b', text: 'Jumpa lagi!', reading: 'จุม-ปา ลา-กี', meaning: 'แล้วพบกันใหม่' },
            { id: 'c', text: 'Selamat pagi!', reading: 'เซอ-ลา-มัต ปา-กี', meaning: 'สวัสดีตอนเช้า' }
          ],
          explanation: 'เมื่อแยกย้ายกันเพื่อกลับมาเจอกันอีกในวันถัดไป ใช้สำนวน Jumpa lagi! (แล้วพบกันใหม่)'
        }
      ]
    }
  ];

  function getInteractiveTurns(scenarios) {
    const list = [];
    (scenarios || DIALOGUE_SCENARIOS).forEach(function (sc) {
      sc.turns.forEach(function (turn) {
        if (!turn.isStatic && turn.blankId) {
          list.push(turn);
        }
      });
    });
    return list;
  }

  function gradeDialogues(answers, scenarios) {
    const map = answers || {};
    const turns = getInteractiveTurns(scenarios);
    let score = 0;
    const missing = [];
    const results = {};

    turns.forEach(function (turn, index) {
      const chosen = map[turn.blankId] || '';
      if (!chosen) {
        missing.push(index + 1);
      }
      const isCorrect = Boolean(chosen) && chosen === turn.correct;
      if (isCorrect) {
        score += 1;
      }
      const correctOption = turn.options.find(function (opt) {
        return opt.id === turn.correct;
      });
      results[turn.blankId] = {
        chosen: chosen,
        correct: turn.correct,
        correctText: correctOption ? correctOption.text : '',
        isCorrect: isCorrect,
        explanation: turn.explanation
      };
    });

    const total = turns.length;
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    return {
      score: score,
      total: total,
      percent: percent,
      passed: percent >= 75,
      missing: missing,
      results: results
    };
  }

  return {
    SCORE_STORAGE_KEY: SCORE_STORAGE_KEY,
    TIME_GREETINGS: TIME_GREETINGS,
    POLITE_PHRASES: POLITE_PHRASES,
    DIALOGUE_SCENARIOS: DIALOGUE_SCENARIOS,
    getInteractiveTurns: getInteractiveTurns,
    gradeDialogues: gradeDialogues
  };
});
