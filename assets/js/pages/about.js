/* =========================================================
   MELIBOO — Store info page
   ========================================================= */

function renderAbout() {
  const todayIdx = new Date().getDay();
  const order = [1, 2, 3, 4, 5, 6, 0];
  const hoursRows = order.map(d => {
    const h = STORE.hours.find(x => x.day === d);
    const val = h && h.open ? `${h.open} – ${h.close}` : "Tutup";
    return `<tr class="${d === todayIdx ? "today" : ""}"><td>${LABELS.day[d]}</td><td>${val}</td></tr>`;
  }).join("");

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapsQuery)}`;
  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(STORE.mapsQuery)}&output=embed`;

  document.getElementById("about-root").innerHTML = `
    <section class="info-card span-2" aria-labelledby="loc-title">
      <h2 id="loc-title"><i class="bx bx-map" aria-hidden="true"></i>Lokasi</h2>
      <p style="margin:0">${escapeHTML(STORE.address)}</p>
      <iframe class="map-frame" src="${embedUrl}" title="Lokasi – Meliboo" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      <a class="btn btn-outline" href="${mapsUrl}" target="_blank" rel="noopener"><i class="bx bx-directions" aria-hidden="true"></i>Petunjuk arah</a>
    </section>

    <section class="info-card" aria-labelledby="hours-title">
      <h2 id="hours-title"><i class="bx bx-time-five" aria-hidden="true"></i>Jam buka</h2>
      ${openStatusHTML()}
      <table class="hours-table"><tbody>${hoursRows}</tbody></table>
    </section>

    <section class="info-card span-3" aria-labelledby="faq-title">
      <h2 id="faq-title"><i class="bx bx-help-circle" aria-hidden="true"></i>Pertanyaan umum</h2>
      ${FAQ.map(f => `<details class="faq"><summary>${f.q}</summary><p>${f.a}</p></details>`).join("")}
    </section>`;
}

renderAbout();
