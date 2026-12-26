import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-600.css';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-600.css';
import '@fontsource/noto-sans-tamil/tamil-400.css';
import '@fontsource/noto-sans-tamil/tamil-600.css';
import './style.css';
import { field } from './core/fields.js';
import { readForm, search } from './core/match.js';

const T = {
  en: { voice: 'en-IN', intro: 'Understand any form, one line at a time.', photo: 'Take or choose a photo', sample: 'Try a sample form', type: 'Or paste the words of the form', read: 'Explain', privacy: 'The photo stays on this device. Photograph the empty form, before you write your details.', search: 'Look up a word', found: 'In your form', none: 'I found no known words. Try a straight, bright photo, or search below.', unknown: 'I do not know these. Ask at the counter:', listen: 'Listen', stop: 'Stop', reading: 'Reading the photo', fail: 'The photo could not be read. Try again, or paste the words.', novoice: 'This device has no voice for this language. You can add one in its text-to-speech settings.', all: 'All words', nothing: 'Nothing found.', foot: 'General help only. The office that gave you the form has the final word. Not connected to any bank or government.' },
  hi: { voice: 'hi-IN', intro: 'कोई भी फॉर्म समझें, एक-एक लाइन करके।', photo: 'फोटो लें या चुनें', sample: 'नमूना फॉर्म देखें', type: 'या फॉर्म के शब्द यहां डालें', read: 'समझाएं', privacy: 'फोटो इसी फोन में रहती है। अपनी जानकारी भरने से पहले खाली फॉर्म की फोटो लें।', search: 'कोई शब्द खोजें', found: 'आपके फॉर्म में', none: 'कोई जाना-पहचाना शब्द नहीं मिला। सीधी और साफ फोटो लें, या नीचे खोजें।', unknown: 'ये मुझे नहीं पता। काउंटर पर पूछें:', listen: 'सुनें', stop: 'रोकें', reading: 'फोटो पढ़ रहा है', fail: 'फोटो पढ़ी नहीं जा सकी। फिर कोशिश करें, या शब्द डालें।', novoice: 'इस फोन में इस भाषा की आवाज़ नहीं है। इसे फोन की टेक्स्ट-टू-स्पीच सेटिंग में जोड़ सकते हैं।', all: 'सभी शब्द', nothing: 'कुछ नहीं मिला।', foot: 'यह सिर्फ सामान्य मदद है। अंतिम जानकारी फॉर्म देने वाले दफ्तर से लें। यह किसी बैंक या सरकार से जुड़ा नहीं है।' },
  ta: { voice: 'ta-IN', intro: 'எந்தப் படிவத்தையும் வரி வரியாகப் புரிந்துகொள்ளுங்கள்.', photo: 'புகைப்படம் எடுக்க அல்லது தேர்ந்தெடுக்க', sample: 'மாதிரிப் படிவம்', type: 'அல்லது படிவத்தின் சொற்களை இங்கே ஒட்டுங்கள்', read: 'விளக்கு', privacy: 'புகைப்படம் இந்தச் சாதனத்திலேயே இருக்கும். உங்கள் விவரங்களை எழுதும் முன் காலிப் படிவத்தைப் படம் எடுங்கள்.', search: 'ஒரு சொல்லைத் தேடுங்கள்', found: 'உங்கள் படிவத்தில்', none: 'தெரிந்த சொற்கள் எதுவும் இல்லை. நேராகவும் வெளிச்சமாகவும் படம் எடுங்கள், அல்லது கீழே தேடுங்கள்.', unknown: 'இவை எனக்குத் தெரியாது. அலுவலகத்தில் கேளுங்கள்:', listen: 'கேளுங்கள்', stop: 'நிறுத்து', reading: 'புகைப்படத்தைப் படிக்கிறது', fail: 'புகைப்படத்தைப் படிக்க முடியவில்லை. மீண்டும் முயலுங்கள், அல்லது சொற்களை ஒட்டுங்கள்.', novoice: 'இந்தச் சாதனத்தில் இந்த மொழிக்கான குரல் இல்லை. text-to-speech அமைப்பில் சேர்க்கலாம்.', all: 'அனைத்துச் சொற்கள்', nothing: 'எதுவும் கிடைக்கவில்லை.', foot: 'இது பொதுவான உதவி மட்டுமே. படிவம் தந்த அலுவலகம் சொல்வதே இறுதியானது. எந்த வங்கி அல்லது அரசுடனும் தொடர்பு இல்லை.' },
};
const SAMPLE = 'SAVINGS ACCOUNT OPENING FORM\nFull Name: ______\nFather\'s / Spouse\'s Name: ______\nDate of Birth: ______\nPAN or Form 60: ______\nAadhaar Number: ______\nPermanent Address: ______\nPIN Code: ______\nMobile Number: ______\nOccupation: ______\nNominee Name and Relationship: ______\nIntroducer Code: ______\nDeclaration: I hereby declare that the above is true.\nSignature: ______';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let lang = 'en', form = null, speaking = null;
try { const l = localStorage.getItem('formsaathi-lang'); if (T[l]) lang = l; } catch { /* storage blocked */ }

const card = (f, level) => { const x = f[lang], key = `${level}-${f.id}`; return `<article class="card field ${f.warn ? 'warn' : ''}"><div class="row between"><div class="grow"><h3>${esc(x[0])}</h3>${lang === 'en' ? '' : `<span class="english" lang="en">${esc(f.en[0])}</span>`}</div>
  <button class="speak" data-speak="${f.id}" data-key="${key}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/></svg><span>${T[lang][speaking === key ? 'stop' : 'listen']}</span></button></div><p>${esc(x[1])}</p><p class="write">${esc(x[2])}</p></article>`; };

function draw() {
  const t = T[lang]; document.documentElement.lang = lang;
  for (const [id, k] of [['intro', 'intro'], ['photolabel', 'photo'], ['sample', 'sample'], ['typelabel', 'type'], ['read', 'read'], ['privacy', 'privacy'], ['searchlabel', 'search'], ['foot', 'foot']]) $(id).textContent = t[k];
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('result').innerHTML = !form ? '' : form.found.length || form.unknown.length ? `<h2>${t.found}</h2>${form.found.map((x) => card(field(x.id), 'form')).join('')}${form.unknown.length ? `<div class="card"><p>${t.unknown}</p><p><b>${esc(form.unknown.join(', '))}</b></p></div>` : ''}` : `<p>${t.none}</p>`;
  drawAll();
}
function drawAll() { const q = $('search').value, list = search(q); $('all').innerHTML = q.trim() ? list.map((f) => card(f, 'all')).join('') || `<p>${T[lang].nothing}</p>` : `<details><summary>${T[lang].all} (${list.length})</summary>${list.map((f) => card(f, 'all')).join('')}</details>`; }

function speak(id, key) {
  const synth = window.speechSynthesis, t = T[lang];
  const label = () => document.querySelectorAll('[data-key]').forEach((b) => { b.querySelector('span').textContent = T[lang][speaking === b.dataset.key ? 'stop' : 'listen']; });
  if (speaking === key) { synth.cancel(); speaking = null; return label(); }
  const voices = synth?.getVoices() ?? [], voice = voices.find((v) => v.lang.replace('_', '-') === t.voice) ?? voices.find((v) => v.lang.startsWith(lang));
  // Some phones report no voices although they can speak, so only stop when a list exists without this language.
  if (!synth || (voices.length && !voice)) { $('status').textContent = t.novoice; $('status').scrollIntoView({ block: 'center' }); return; }
  synth.cancel(); speaking = key; label();
  field(id)[lang].forEach((text, i, all) => {
    const u = new SpeechSynthesisUtterance(text); u.lang = t.voice; if (voice) u.voice = voice; u.rate = 0.9;
    if (i === all.length - 1) u.onend = () => { if (speaking === key) { speaking = null; label(); } };
    u.onerror = (e) => { if (speaking !== key || ['canceled', 'interrupted'].includes(e.error)) return; speaking = null; $('status').textContent = t.novoice; label(); };
    synth.speak(u);
  });
}
function explain(text) { form = readForm(text); $('status').textContent = ''; draw(); $('result').scrollIntoView({ block: 'start' }); }

$('langs').onclick = (e) => { const l = e.target.dataset.lang; if (!l) return; lang = l; window.speechSynthesis?.cancel(); speaking = null; $('status').textContent = ''; try { localStorage.setItem('formsaathi-lang', l); } catch { /* storage blocked */ } draw(); };
$('sample').onclick = () => explain(SAMPLE);
$('read').onclick = () => { if ($('text').value.trim()) explain($('text').value); };
$('search').oninput = drawAll;
$('photo').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const say = (p) => { $('status').textContent = `${T[lang].reading}, ${p}%`; }; say(0); $('photo').disabled = true;
  try { const { readPhoto } = await import('./ocr.js'); const text = await readPhoto(f, say); $('text').value = text.trim(); explain(text); } catch (err) { console.error(err); $('status').textContent = T[lang].fail; }
  $('photo').disabled = false;
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-speak]'); if (b) speak(b.dataset.speak, b.dataset.key); });
window.speechSynthesis?.getVoices(); // some browsers load the list only after the first request
draw();
