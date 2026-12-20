/* Player profile: /players/profile/#Nick (or ?user=Nick, ?player=Nick). */
(() => {
  const NICK = /^[A-Za-z0-9_]{1,16}$/;
  const byId = (id) => document.getElementById(id);

  const fromHash = () => {
    const raw = window.location.hash.slice(1);
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  };

  const params = new URLSearchParams(window.location.search);
  const nick = (params.get("user") || params.get("player") || fromHash()).trim();

  window.addEventListener("hashchange", () => window.location.reload());

  if (!nick) {
    window.location.replace("../");
    return;
  }

  if (!NICK.test(nick)) {
    document.title = "NoTka │ Гравця не знайдено";
    byId("error-nick").textContent = nick;
    byId("profile-content").hidden = true;
    byId("error-message").hidden = false;
    return;
  }

  const encoded = encodeURIComponent(nick);
  document.title = `NoTka │ ${nick}`;
  byId("player-nick").textContent = nick;

  const breadNick = byId("bread-nick");
  breadNick.textContent = nick;
  const head = document.createElement("img");
  head.className = "bread-head";
  head.src = `https://mc-heads.net/avatar/${encoded}/22`;
  head.alt = "";
  head.width = 22;
  head.height = 22;
  breadNick.before(head);

  byId("profile-avatar").src = `https://mc-heads.net/avatar/${encoded}/128`;
  byId("dl-btn").href = `https://mc-heads.net/download/${encoded}`;

  if (typeof initSkinViewer === "function") initSkinViewer(nick);
})();
