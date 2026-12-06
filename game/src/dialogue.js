// Every line anyone says in Warung Senja, and the small queue that shows them.
// Dialogue is data, not drawing: the renderer only reads the current line.
export const LINES = {
  welcome: {
    speaker: 'Ibu Sari',
    text: 'Selamat datang di Warung Senja — kopinya masih panas!',
  },
  needKeyFirst: {
    speaker: 'Ibu Sari',
    text: 'Tempat gulanya terkunci. Coba kunci kuningan di kantongmu.',
  },
  sugarUnlocked: {
    speaker: 'Ibu Sari',
    text: 'Nah, gulanya terbuka! Sekarang tuang kopinya dari ketel.',
  },
  needSugarFirst: {
    speaker: 'Ibu Sari',
    text: 'Kopi tanpa gula kurang manis. Buka dulu tempat gulanya.',
  },
  poured: {
    speaker: 'Ibu Sari',
    text: 'Wangi sekali! Sajikan ke Pak Darma, pelanggan terakhir kita.',
  },
  radioOn: {
    speaker: 'Ibu Sari',
    text: 'Lagu keroncong sore hari… pas sekali dengan senja.',
  },
  radioOff: {
    speaker: 'Ibu Sari',
    text: 'Radionya dimatikan. Hening juga enak, ya.',
  },
  catAwake: {
    speaker: 'Ibu Sari',
    text: 'Si Oren bangun! Dia memang suka dielus sebelum tidur lagi.',
  },
  catAsleep: {
    speaker: 'Ibu Sari',
    text: 'Ssst… Oren tidur lagi. Kucing memang raja warung ini.',
  },
  serveReady: {
    speaker: 'Pak Darma',
    text: 'Wah, akhirnya! Kopi soreku sudah datang.',
  },
  thanks: {
    speaker: 'Pak Darma',
    text: 'Mantap! Terima kasih, Bu Sari. Sampai besok sore!',
  },
  cupEmpty: {
    speaker: 'Ibu Sari',
    text: 'Cangkirnya masih kosong — tuang dulu dari ketel.',
  },
  alreadyServed: {
    speaker: 'Ibu Sari',
    text: 'Pak Darma sudah dilayani. Warung boleh tutup dengan tenang.',
  },
};

// A one-line queue: say() replaces the line on screen, clear() hides it.
export function createDialogue() {
  let current = LINES.welcome;
  return {
    get current() {
      return current;
    },
    say(key) {
      if (LINES[key]) current = LINES[key];
    },
    clear() {
      current = null;
    },
  };
}
