const storageKey = (date) => `habit.recordings.${date}`;

const readRaw = (date) => {
  try {
    const raw = window.localStorage.getItem(storageKey(date));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

export const loadRecordings = (date) =>
  readRaw(date).map((item) => ({
    id: item.id,
    name: item.name || "Recording",
    createdAt: item.createdAt || "",
    mimeType: item.mimeType || "audio/webm",
    dataUrl: item.dataUrl || ""
  }));

export const saveRecordings = (date, recordings) => {
  const payload = (recordings || []).map((item) => ({
    id: item.id,
    name: item.name,
    createdAt: item.createdAt,
    mimeType: item.mimeType,
    dataUrl: item.dataUrl
  }));
  window.localStorage.setItem(storageKey(date), JSON.stringify(payload));
};

export const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Could not read audio"));
    reader.readAsDataURL(blob);
  });

export const pickSupportedMimeType = () => {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) {
    return "";
  }
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
};
