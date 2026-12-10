/* =========================================================
   MELIBOO — Opening hours helpers (home + store info pages)
   ========================================================= */

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Returns { open: boolean, today: hoursEntry } based on the visitor's clock. */
function openStatus(now = new Date()) {
  const today = STORE.hours.find(h => h.day === now.getDay());
  if (!today || !today.open) return { open: false, today };
  const mins = now.getHours() * 60 + now.getMinutes();
  return { open: mins >= toMinutes(today.open) && mins < toMinutes(today.close), today };
}

function openStatusHTML() {
  const { open, today } = openStatus();
  const hours = today && today.open ? ` · ${today.open}–${today.close}` : "";
  return `<span class="open-status ${open ? "open" : "closed"}"><i class="bx ${open ? "bx-time-five" : "bx-moon"}" aria-hidden="true"></i> ${(open ? "Buka sekarang" : "Tutup sekarang")}${hours}</span>`;
}
