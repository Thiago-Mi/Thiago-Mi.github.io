// Conta visitas e cliques em links de saída no GoatCounter, sem cookies. CODE vazio = desligado.
const CODE = 'engcmpthiagom';
if (CODE && location.hostname === 'thiago-mi.github.io') {
  const s = document.createElement('script');
  s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  document.head.append(s);
  const out = e => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.origin === location.origin || e.button === 2) return;
    const mail = a.protocol === 'mailto:'; // o endereço de e-mail não vai para o contador
    window.goatcounter?.count?.({ event: true, path: 'link: ' + (mail ? 'e-mail' : a.hostname + a.pathname), title: mail ? 'e-mail' : a.textContent.trim() });
  };
  for (const n of ['click', 'auxclick']) addEventListener(n, out, true);
}
