import { $, t, setLang, firstLang } from './i18n.js';
import * as audio from './audio.js';
import { boot, setSound, debug } from './game.js';
import './labs.js';

const root = document.documentElement;
const theme = v => {
  root.dataset.theme = v; document.dispatchEvent(new Event('themechange'));
  $('#theme').textContent = v === 'night' ? t('Dia', 'Day') : t('Noite', 'Night');
  try { localStorage.theme = v; } catch {}
};
$('#theme').onclick = () => theme(root.dataset.theme === 'night' ? 'day' : 'night');
$('#sound').onclick = () => setSound(!audio.on);
$('#lang').onclick = () => { const l = root.lang === 'en' ? 'pt' : 'en'; lang(l); try { localStorage.idioma = l; } catch {} };
function lang(l) {
  setLang(l); $('#lang').textContent = l === 'en' ? 'Português' : 'English'; $('#lang').lang = l === 'en' ? 'pt-BR' : 'en';
  setSound(audio.on); theme(root.dataset.theme);
}
let saved; try { saved = localStorage.theme; } catch {}
root.dataset.theme = saved === 'night' ? 'night' : 'day';
boot();
lang(firstLang());
if (location.hostname === 'localhost') window.game = debug;
