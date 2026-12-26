{
  const $ = (s) => document.querySelector(s);
  const cabeza = $('.cabeza'), menu = $('#menu'), abrir = $('.abrir'), flotante = $('.flotante');

  const alDesplazar = () => cabeza.classList.toggle('bajo', scrollY > 8);
  addEventListener('scroll', alDesplazar, { passive: true }); alDesplazar();

  const ponerMenu = (si) => {
    menu.classList.toggle('abierto', si);
    abrir.setAttribute('aria-expanded', si);
    abrir.textContent = si ? 'Cerrar' : 'Menú';
  };
  abrir.addEventListener('click', () => ponerMenu(!menu.classList.contains('abierto')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { ponerMenu(false); abrir.focus(); } });
  document.addEventListener('click', (e) => { if (!cabeza.contains(e.target) || e.target.closest('.menu a')) ponerMenu(false); });

  // El botón flotante se retira cuando ya hay otro de WhatsApp a la vista
  const visibles = new Set();
  const vigia = new IntersectionObserver((es) => {
    for (const e of es) e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target);
    flotante.classList.toggle('oculto', visibles.size > 0);
  }, { threshold: .2 });
  document.querySelectorAll('[data-wa]').forEach((e) => vigia.observe(e));

  // Galería: abre la foto o el video en grande
  const piezas = document.querySelectorAll('[data-ver]');
  if (piezas.length) {
    const visor = document.createElement('dialog');
    visor.innerHTML = '<div></div><form method="dialog"><span></span><button>Cerrar</button></form>';
    document.body.append(visor);
    const caja = visor.querySelector('div'), pie = visor.querySelector('span');
    piezas.forEach((b) => b.addEventListener('click', () => {
      const mini = b.querySelector('img'), grande = document.createElement(b.dataset.ver === 'video' ? 'video' : 'img');
      if (b.dataset.ver === 'video') { grande.controls = true; grande.playsInline = true; grande.autoplay = true; grande.setAttribute('aria-label', mini.alt); }
      else grande.alt = mini.alt;
      grande.src = b.dataset.src;
      caja.replaceChildren(grande);
      pie.textContent = b.querySelector('span').textContent;
      visor.showModal();
    }));
    visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
    visor.addEventListener('close', () => caja.replaceChildren());
  }

  // Contacto: arma el mensaje y lo abre en WhatsApp. El sitio no guarda nada.
  const contacto = $('#contacto');
  if (contacto) contacto.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(contacto), estado = $('#estado');
    if (d.get('web')) return; // campo trampa: solo lo completan los programas de spam
    const texto = `Hola, soy ${d.get('nombre').trim()}. ${d.get('mensaje').trim()}`;
    const a = document.createElement('a');
    a.href = 'https://wa.me/5493434057010?text=' + encodeURIComponent(texto);
    a.target = '_blank'; a.rel = 'noopener'; a.className = 'enlace'; a.textContent = 'Abrir WhatsApp';
    estado.replaceChildren('Tu mensaje está listo. Si WhatsApp no se abrió solo, tocá acá: ', a);
    a.click();
  });

  // Donar: copiar el alias
  const copiar = $('#copiar');
  if (copiar) copiar.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#alias').textContent); copiar.textContent = 'Alias copiado'; }
    catch { getSelection().selectAllChildren($('#alias')); copiar.textContent = 'Alias seleccionado: copialo'; }
    setTimeout(() => { copiar.textContent = 'Copiar alias'; }, 2500);
  });
}
