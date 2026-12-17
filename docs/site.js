const $ = (s) => document.querySelector(s);
function limits() {
  const volume = Number($('input').value),
    cap = Number($('select').value);
  $('output').textContent = volume;
  $('#pass').textContent = Math.min(volume, cap) + ' admitted';
  $('#blocked').textContent = Math.max(0, volume - cap) + ' rate limited';
}
function channel(i) {
  document.querySelectorAll('button').forEach((b, j) => {
    b.setAttribute('aria-pressed', String(i === j));
    if (i === j) $('#channel').textContent = b.textContent + '  →';
  });
  document.querySelectorAll('#sat circle').forEach((c, j) => {
    c.style.opacity = i === j ? 1 : 0.25;
    c.setAttribute('r', i === j ? 12 : 6);
  });
}
document.querySelectorAll('button').forEach((b, i) => (b.onclick = () => channel(i)));
$('input').oninput = limits;
$('select').onchange = limits;
channel(0);
limits();
