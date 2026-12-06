// Le suivi de la page de liens : une ligne par visite, une par bouton touché,
// dans la table `evenements` de la base de « J'ai un pote v2 » (écriture seule
// pour le public). Lu par PMC Publisher, Résultats › Liens, via `tb_liens`.
// Aucun identifiant gardé : `visite` est tiré au hasard à chaque ouverture.
(() => {
  const BASE = "https://khlxublwgcqihuezzsam.supabase.co/rest/v1/evenements";
  const CLE = "sb_publishable_RnguGhkGNTjclChOhgLP8g_tqUxO_v9"; // clé « publishable » : publique par nature, la même que le jeu
  const EN_LIGNE = location.hostname === "la-ville-est-belle-pmc.fr" && !navigator.webdriver; // ni en local, ni sous les tests
  const APPLIS = [["instagram", /Instagram/i], ["tiktok", /TikTok|musical_ly|Bytedance/i], ["snapchat", /Snapchat/i], ["messenger", /Messenger/i], ["facebook", /FBAN|FBAV|FB_IAB|FBIOS/i]];
  const appli = (APPLIS.find(([, motif]) => motif.test(navigator.userAgent)) || [null])[0];
  let lien = (new URLSearchParams(location.search).get("src") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32) || null;
  let referent = null;
  try { referent = document.referrer ? new URL(document.referrer).hostname.slice(0, 80) || null : null; } catch (e) { /* adresse illisible */ }
  // Le téléphone de Paul : ?src=test, ici ou dans le jeu, le sort des chiffres des deux.
  try {
    if (lien === "test") localStorage.setItem("jp2Source", "test");
    else if (localStorage.getItem("jp2Source") === "test") lien = "test";
  } catch (e) { /* stockage refusé */ }

  const visite = Math.random().toString(36).slice(2, 12);
  const envoyer = (type, details) => {
    const ligne = { type, source: lien, details: { visite, depuisChargement: Math.round(performance.now() / 1000), ...details } };
    (window.__evenements = window.__evenements || []).push(ligne);
    if (!EN_LIGNE) return;
    try {
      fetch(BASE, { method: "POST", keepalive: true, headers: { apikey: CLE, Authorization: `Bearer ${CLE}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(ligne) }).catch(() => {});
    } catch (e) { /* pas de réseau */ }
  };

  // Le jeu garde la provenance d'origine : bio, story, vidéo…
  if (lien) document.querySelector('[data-bouton="jeu"]').href = `../jai-un-pote/?src=${lien}`;
  envoyer("liens_vue", { appli, referent, lien });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-bouton]");
    if (a) envoyer("liens_clic", { bouton: a.dataset.bouton });
  });
})();
