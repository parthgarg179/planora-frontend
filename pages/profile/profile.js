/* Personal details — photo, name and email.
   Messages update in place, so a failed save never wipes what the user typed. */
import { api } from '../../data/api.js';
import { startPage } from '../../shared/components/page.js';
import { refreshAvatar } from '../../shared/components/shell.js';
import { esc } from '../../shared/utils/dom.js';

const MAX_PHOTO_MB = 2;
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
let main, user;

startPage('profile', async m => { main = m; user = await api.getMe(); render(); bind(); });

function render() {
  main.innerHTML = `<div class="wrap narrow">
    <div class="page-h"><div><h1>Personal details</h1><p>Your account information.</p></div></div>
    <section class="card" aria-labelledby="details-h"><form class="form" id="details" novalidate>
      <h2 class="sr-only" id="details-h">Profile</h2>
      <div class="photo">
        <div><p class="form-title">Profile photo</p><p class="muted small">${user.photo_url ? 'Shown in the navigation and the profile menu.' : 'No photo yet. Your initial is shown instead.'}</p></div>
        <div class="btn-row">
          <label class="btn sm file-btn">Upload photo<input type="file" id="photo" class="sr-only" accept="image/*"></label>
          ${user.photo_url ? '<button type="button" class="btn sm ghost danger" id="rm-photo">Remove</button>' : ''}
        </div>
      </div>
      <p class="msg" id="msg-photo" aria-live="polite"></p>
      <div class="row">
        <label class="fld">Name<input id="name" value="${esc(user.name)}" autocomplete="name" required></label>
        <label class="fld">Email<input id="email" type="email" inputmode="email" value="${esc(user.email)}" autocomplete="email" required></label>
      </div>
      <p class="msg" id="msg-details" aria-live="polite"></p>
      <div><button class="btn primary" type="submit">Save changes</button></div>
    </form></section></div>`;
}

/** Show a message under a form; mark and focus the field it's about, if any. */
function say(key, ok, text, fieldId) {
  const box = main.querySelector(`#msg-${key}`);
  box.className = `msg ${ok ? 'ok-msg' : 'err'}`;
  box.textContent = text;
  box.closest('form').querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  const field = fieldId && main.querySelector(`#${fieldId}`);
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
}

async function saveUser(patch, key, okText, { rerender = false } = {}) {
  try {
    user = await api.updateMe(patch);
    refreshAvatar(user);
    if (rerender) render();
    say(key, true, okText);
  } catch (err) { say(key, false, err.message); }
}

function bind() {
  main.addEventListener('submit', async e => {
    e.preventDefault();
    if (e.target.id === 'details') {
      const name = main.querySelector('#name').value.trim();
      const email = main.querySelector('#email').value.trim();
      if (!name) return say('details', false, 'Name can’t be empty.', 'name');
      if (!validEmail(email)) return say('details', false, 'Enter a valid email address.', 'email');
      return saveUser({ name, email }, 'details', 'Saved.');
    }
  });
  main.addEventListener('click', e => {
    if (e.target.closest('#rm-photo')) saveUser({ photo_url: null }, 'photo', 'Photo removed.', { rerender: true });
  });
  main.addEventListener('change', e => {
    if (e.target.id !== 'photo') return;
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return say('photo', false, 'Choose an image file.');
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) return say('photo', false, `Photo must be under ${MAX_PHOTO_MB} MB.`);
    // The image is sent as a data URL. A production backend would take a multipart upload instead.
    const reader = new FileReader();
    reader.onload = () => saveUser({ photo_url: reader.result }, 'photo', 'Photo updated.', { rerender: true });
    reader.readAsDataURL(file);
  });
}
