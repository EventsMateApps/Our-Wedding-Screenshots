'use strict';
const byId = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const language = byId('lang'), device = byId('device'), grid = byId('grid');
const dialog = document.querySelector('dialog');
const galleries = new Map();
let platform = query.get('platform') === 'android' ? 'android' : 'ios';
let selected = [], current = 0;
const cs = {
  Welcome:'Úvod', Family:'Rodina', Children:'Děti', Approaches:'Přístupy', Goals:'Cíle',
  Support:'Podpora', Plan:'Plán', Today:'Dnes', Activity:'Aktivita', Profiles:'Profily',
  Preview:'Náhled plánu', Week:'Týden', Timeline:'Denní plán', Household:'Domácnost',
  Preferences:'Předvolby', Partner:'Partner', Language:'Jazyk', Schedule:'Harmonogram'
};

async function load(os) {
  try {
    const response = await fetch(os + '/gallery.json', { cache:'no-cache' });
    if (!response.ok) return;
    const entries = [];
    for (const path of await response.json()) {
      const match = /^raw\/([a-z]{2,3}(?:-[a-zA-Z0-9]{2,8}){0,2})\/([A-Za-z0-9][A-Za-z0-9_.-]*)-([0-9]{2,3})_([A-Za-z0-9_]+)\.png$/.exec(path);
      if (!match) continue;
      const [,locale,model,number,name] = match;
      entries.push({ locale, model, number, name, url:os + '/' + path });
    }
    if (entries.length) galleries.set(os, entries);
  } catch (error) {
    console.warn('Gallery unavailable', os, error);
  }
}

function options(select, values, preferred, label) {
  const available = [...new Set(values)].sort();
  select.replaceChildren(...available.map(value => new Option(label(value), value)));
  select.value = preferred.find(value => available.includes(value)) || available[0];
}

function render() {
  const items = galleries.get(platform);
  for (const id of ['ios', 'android']) {
    byId(id).disabled = !galleries.has(id);
    byId(id).setAttribute('aria-pressed', String(platform === id));
  }
  options(language, items.map(item => item.locale),
    [language.value, query.get('locale'), navigator.language, navigator.language.split('-')[0], 'en-US'],
    code => ({cs:'Čeština', 'en-US':'English (US)'})[code] || code);
  const local = items.filter(item => item.locale === language.value);
  const models = local.map(item => item.model);
  options(device, models, [device.value, query.get('device'), models.find(model => model.startsWith('iPhone'))],
    code => code.replaceAll('_',' '));
  selected = local.filter(item => item.model === device.value).sort((a,b) => Number(a.number)-Number(b.number));
  const czech = language.value.startsWith('cs');
  document.documentElement.lang = czech ? 'cs' : 'en';
  byId('heading').textContent = czech ? 'Obrazovky aplikace' : 'App screenshots';
  byId('langLabel').textContent = czech ? 'Jazyk' : 'Language';
  byId('deviceLabel').textContent = czech ? 'Zařízení' : 'Device';
  byId('status').textContent = selected.length + (czech ? ' snímků' : ' screenshots');
  const controls = czech ? ['Předchozí','Další','Zavřít'] : ['Previous','Next','Close'];
  ['previous','next','close'].forEach((id, i) => byId(id).setAttribute('aria-label',controls[i]));
  grid.classList.toggle('tablets', /ipad|tablet/i.test(device.value));
  grid.replaceChildren(...selected.map((item, index) => {
    const button = document.createElement('button'), image = new Image();
    const label = document.createElement('span'), number = document.createElement('b');
    item.label = (czech && cs[item.name]) || item.name.replaceAll('_',' ');
    image.src = item.url;
    image.alt = '';
    image.loading = 'lazy';
    number.textContent = item.number;
    label.append(number, item.label);
    button.append(image, label);
    button.onclick = () => show(index);
    return button;
  }));
  history.replaceState(null, '', '?' + new URLSearchParams({platform, locale:language.value, device:device.value}));
}

function show(index) {
  current = (index + selected.length) % selected.length;
  const item = selected[current];
  byId('full').src = item.url;
  byId('full').alt = item.label;
  byId('download').href = item.url;
  byId('caption').textContent = item.number + ' · ' + item.label;
  if (!dialog.open) dialog.showModal();
}
byId('previous').onclick = () => show(current-1);
byId('next').onclick = () => show(current+1);
byId('close').onclick = () => dialog.close();
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(current-1);
  if (event.key === 'ArrowRight') show(current+1);
};
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
language.onchange = device.onchange = render;
for (const os of ['ios','android']) byId(os).onclick = () => { if (galleries.has(os)) { platform = os; render(); } };
Promise.all(['ios','android'].map(load)).then(() => {
  if (!galleries.size) { byId('status').textContent = 'Could not load gallery.'; return; }
  if (!galleries.has(platform)) platform = galleries.keys().next().value;
  render();
});
