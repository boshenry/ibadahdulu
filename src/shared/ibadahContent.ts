export type IbadahContentKey =
  | "subuh"
  | "dzuhur"
  | "ashar"
  | "maghrib"
  | "isya"
  | "dhuha"
  | "tahajud"
  | "rawatib_qobliyah_subuh"
  | "rawatib_qobliyah_dzuhur"
  | "rawatib_badiyah_dzuhur"
  | "rawatib_badiyah_maghrib"
  | "rawatib_badiyah_isya"
  | "hajat"
  | "taubat";

export interface IbadahContent {
  caraSingkat: string;
  kenapaDikerjakan: string;
  catatan?: string;
}

export interface IbadahGuideContent extends IbadahContent {
  key: IbadahContentKey;
  title: string;
  jumlahRakaat: string;
}
export type IbadahGuideOverrides = Record<string, Partial<IbadahContent>>;


const rawatibKenapaDikerjakan = "Rawatib membantu merapikan sholat wajib yang sering dikerjakan terburu-buru. Jangan cuma ingin gugur kewajiban, lalu langsung lari lagi ke dunia.";
const rawatibCatatan = "Kalau rawatib aktif, kerjakan. Dua rakaat kecil itu bisa jadi cara Allah menjaga langkahmu dari hari yang makin berat.";

export const ibadahContent: Record<IbadahContentKey, IbadahContent> = {
  subuh: {
    caraSingkat: "Bangun. Jangan tawar-menawar dengan kantuk. Subuh dulu, baru urusan lain.",
    kenapaDikerjakan: "Subuh itu pertarungan pertama. Kalau awal hari saja kamu menyerah, hidup gampang dibuat berat oleh malas dan alasan.",
    catatan: "Bangun. Wudhu. Sholat. Jangan biarkan hidupmu susah karena kamu kalah sebelum hari benar-benar dimulai."
  },
  dzuhur: {
    caraSingkat: "Berhenti kerja sebentar. Dzuhur dulu. Jangan pura-pura sibuk saat Allah memanggil.",
    kenapaDikerjakan: "Dzuhur menarikmu dari bising kerja dan ambisi. Rezeki tidak akan jadi mulia kalau kamu lupa berdiri di hadapan Allah.",
    catatan: "Tinggalkan sebentar. Yang mengejek, yang meremehkan, yang bikin hidup terasa sempit, semua tidak lebih besar dari panggilan sholat."
  },
  ashar: {
    caraSingkat: "Ashar dulu. Jangan biarkan sore habis karena lalai dan alasan.",
    kenapaDikerjakan: "Ashar datang saat tenaga mulai habis. Di situ disiplinmu diuji: masih mau patuh, atau kalah pelan-pelan oleh dunia.",
    catatan: "Jangan tunggu longgar. Longgar sering cuma janji palsu. Sholat sekarang sebelum sore lewat dan hatimu makin jauh."
  },
  maghrib: {
    caraSingkat: "Maghrib waktunya pendek. Jangan main-main. Sholat sekarang.",
    kenapaDikerjakan: "Maghrib tidak menunggu orang yang lambat sadar. Disiplin di waktu sempit itu yang membedakan orang yang dijaga dari orang yang terus hanyut.",
    catatan: "Cepat ambil wudhu. Jangan kasih alasan terus. Hidup sudah cukup keras, jangan ditambah keras karena kamu meninggalkan sholat."
  },
  isya: {
    caraSingkat: "Isya dulu. Jangan tutup hari dengan alasan dan kelalaian.",
    kenapaDikerjakan: "Isya menutup hari yang panjang dengan tunduk. Kalau hidup sedang berat, jangan pulang tidur dalam keadaan jauh dari Allah.",
    catatan: "Selesaikan kewajibanmu dulu. Biar capekmu tidak cuma jadi capek, tapi pulang sebagai taat yang pelan-pelan membenarkan hidupmu."
  },
  dhuha: {
    caraSingkat: "Mulai hari dengan syukur. Rezeki tetap diusahakan, hati tetap disandarkan kepada Allah.",
    kenapaDikerjakan: "Dhuha mengingatkan bahwa rezeki bukan cuma soal pintar mengejar. Ada hidup yang dibuat lapang karena seseorang mau datang kepada Allah di pagi hari.",
    catatan: "Kerja tetap harus jujur dan keras. Tapi jangan sombong merasa hidup ini hanya berdiri di atas usahamu sendiri."
  },
  tahajud: {
    caraSingkat: "Bangun sebentar. Kalau hidup sedang berat, jangan hanya dipikirkan. Bawa juga ke Allah.",
    kenapaDikerjakan: "Tahajud itu tempat orang yang diam-diam lelah kembali meminta dikuatkan. Saat dunia sepi, kamu belajar tidak sendirian.",
    catatan: "Dua rakaat dulu cukup. Tidak perlu gagah di awal lalu hilang. Yang penting kamu bangun dan kembali."
  },
  rawatib_qobliyah_subuh: {
    caraSingkat: "Siapkan diri sebelum sholat wajib. Jangan masuk Subuh dalam keadaan masih dikejar dunia.",
    kenapaDikerjakan: rawatibKenapaDikerjakan,
    catatan: rawatibCatatan
  },
  rawatib_qobliyah_dzuhur: {
    caraSingkat: "Siapkan diri sebelum sholat wajib. Jangan masuk Dzuhur dalam keadaan masih dikejar dunia.",
    kenapaDikerjakan: rawatibKenapaDikerjakan,
    catatan: rawatibCatatan
  },
  rawatib_badiyah_dzuhur: {
    caraSingkat: "Jangan langsung kabur setelah sholat wajib. Tutup Dzuhur dengan ibadah yang lebih tenang.",
    kenapaDikerjakan: rawatibKenapaDikerjakan,
    catatan: rawatibCatatan
  },
  rawatib_badiyah_maghrib: {
    caraSingkat: "Jangan langsung kabur setelah sholat wajib. Tutup Maghrib dengan ibadah yang lebih tenang.",
    kenapaDikerjakan: rawatibKenapaDikerjakan,
    catatan: rawatibCatatan
  },
  rawatib_badiyah_isya: {
    caraSingkat: "Jangan langsung kabur setelah sholat wajib. Tutup Isya dengan ibadah yang lebih tenang.",
    kenapaDikerjakan: rawatibKenapaDikerjakan,
    catatan: rawatibCatatan
  },
  hajat: {
    caraSingkat: "Ada urusan yang berat? Usahakan dengan kerja, kuatkan dengan doa.",
    kenapaDikerjakan: "Hajat itu tempat mengaku bahwa kamu tidak sekuat kelihatannya. Usaha tetap jalan, tapi hati jangan pura-pura sanggup tanpa pertolongan Allah.",
    catatan: "Sebutkan kebutuhanmu dengan jujur. Jangan malu terlihat lemah di hadapan Allah. Di situlah manusia paling benar tempatnya."
  },
  taubat: {
    caraSingkat: "Kalau ingin hidup berubah, mulai dari kembali kepada Allah.",
    kenapaDikerjakan: "Taubat itu jalan pulang untuk orang yang sadar hidupnya tidak bisa terus begini. Jangan tunggu rusak lebih jauh baru berhenti.",
    catatan: "Menyesal saja belum cukup. Tinggalkan dosanya, perbaiki yang bisa diperbaiki, lalu mulai lagi dengan lebih takut kepada Allah."
  }
};

export const ibadahGuideContent: IbadahGuideContent[] = [
  { key: 'subuh', title: 'Subuh', jumlahRakaat: '2 rakaat wajib.', ...ibadahContent.subuh },
  { key: 'dzuhur', title: 'Dzuhur', jumlahRakaat: '4 rakaat wajib.', ...ibadahContent.dzuhur },
  { key: 'ashar', title: 'Ashar', jumlahRakaat: '4 rakaat wajib.', ...ibadahContent.ashar },
  { key: 'maghrib', title: 'Maghrib', jumlahRakaat: '3 rakaat wajib.', ...ibadahContent.maghrib },
  { key: 'isya', title: 'Isya', jumlahRakaat: '4 rakaat wajib.', ...ibadahContent.isya },
  {
    key: "dhuha",
    title: "Dhuha",
    jumlahRakaat: "Default 2 rakaat, opsi 2/4/6/8/12.",
    ...ibadahContent.dhuha
  },
  {
    key: "tahajud",
    title: "Tahajud",
    jumlahRakaat: "Default 2 rakaat, opsi 2/4/6/8/10.",
    ...ibadahContent.tahajud
  },
  {
    key: "rawatib_qobliyah_dzuhur",
    title: "Rawatib",
    jumlahRakaat: "Mode 12 rakaat atau 10 rakaat.",
    caraSingkat: "Qobliyah Subuh, Qobliyah Dzuhur, Ba'diyah Dzuhur, Ba'diyah Maghrib, dan Ba'diyah Isya. Qobliyah Dzuhur 4 rakaat ditampilkan sebagai 2 x 2.",
    kenapaDikerjakan: rawatibKenapaDikerjakan,
    catatan: rawatibCatatan
  },
  {
    key: "hajat",
    title: "Hajat",
    jumlahRakaat: "Default 2 rakaat, opsi 2 sampai 12 rakaat.",
    ...ibadahContent.hajat
  },
  {
    key: "taubat",
    title: "Taubat",
    jumlahRakaat: "Default 2 rakaat.",
    ...ibadahContent.taubat
  }
];

export function getDefaultPrayerNotes(): Record<string, string> {
  return Object.fromEntries(
    Object.entries(ibadahContent)
      .filter((entry): entry is [IbadahContentKey, IbadahContent & { catatan: string }] => Boolean(entry[1].catatan))
      .map(([key, content]) => [key, content.catatan])
  );
}

export function applyPrayerGuide(content: IbadahContent, prayerKey: string, guides: IbadahGuideOverrides = {}, notes: Record<string, string> = {}): IbadahContent {
  const override = guides[prayerKey] ?? {};
  const overrideNote = override.catatan?.trim();
  const legacyNote = notes[prayerKey]?.trim();
  return {
    ...content,
    ...override,
    catatan: overrideNote || legacyNote || content.catatan
  };
}

export function applyPrayerNotes(content: IbadahContent, prayerKey: string, notes: Record<string, string>): IbadahContent {
  return applyPrayerGuide(content, prayerKey, {}, notes);
}

