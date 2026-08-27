/**
 * Comportements d'interface : header vitré, apparitions au défilement,
 * parallaxe des objets 3D, menu déroulant du header.
 * Tout ce qui bouge s'arrête sous `prefers-reduced-motion`.
 */

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Le header devient vitré après 40 px de défilement. */
export function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const onScroll = () => header.classList.toggle('solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/** Apparitions en montée, une seule fois par élément. */
export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>('.reveal');
  if (reduce() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12 },
  );
  items.forEach((el) => io.observe(el));
}

/**
 * Parallaxe légère des objets 3D : la souris les décale, le défilement
 * les fait dériver. `data-depth` porte l'amplitude et le sens.
 */
export function initParallax(): void {
  if (reduce()) return;
  const scene = document.querySelector<HTMLElement>('[data-parallax]');
  if (!scene) return;
  const shapes = scene.querySelectorAll<HTMLElement>('[data-depth]');
  if (!shapes.length) return;

  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;

  scene.addEventListener(
    'pointermove',
    (event: PointerEvent) => {
      const rect = scene.getBoundingClientRect();
      tx = (event.clientX - rect.left) / rect.width - 0.5;
      ty = (event.clientY - rect.top) / rect.height - 0.5;
    },
    { passive: true },
  );
  scene.addEventListener('pointerleave', () => {
    tx = 0;
    ty = 0;
  });

  const loop = () => {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    const drift = window.scrollY * 0.12;
    shapes.forEach((shape) => {
      const depth = parseFloat(shape.dataset.depth || '0');
      shape.style.translate = `${cx * depth}px ${cy * depth + drift * (depth > 0 ? 1 : -0.6)}px`;
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/**
 * Menu déroulant du header.
 *
 * Le survol et le focus ouvrent, la sortie referme. Le clic ne sert qu'au
 * clavier : à la souris, le survol a déjà ouvert le menu, et un clic qui
 * refermerait aussitôt ce qui vient de s'ouvrir n'aide personne.
 */
export function initMenus(): void {
  document.querySelectorAll<HTMLElement>('[data-menu]').forEach((menu) => {
    const trigger = menu.querySelector<HTMLButtonElement>('button');
    if (!trigger) return;

    const setOpen = (open: boolean) => {
      menu.toggleAttribute('data-open', open);
      trigger.setAttribute('aria-expanded', String(open));
    };

    menu.addEventListener('pointerenter', () => setOpen(true));
    menu.addEventListener('pointerleave', () => setOpen(false));
    menu.addEventListener('focusin', () => setOpen(true));
    menu.addEventListener('focusout', (event: FocusEvent) => {
      if (!menu.contains(event.relatedTarget as Node | null)) setOpen(false);
    });

    trigger.addEventListener('click', (event: MouseEvent) => {
      // `detail === 0` : activation au clavier (Entrée ou Espace).
      if (event.detail === 0) setOpen(!menu.hasAttribute('data-open'));
    });

    menu.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu.hasAttribute('data-open')) {
        setOpen(false);
        trigger.focus();
      }
    });
  });
}
