import { flushSync } from 'react-dom';

// Web navigation uses the browser's View Transitions API: it snapshots the old screen, applies the
// React update synchronously, then animates between the two with the CSS below. Like Figma:
//   push / pop  -> "Push": the whole phone screen slides, the old one parallaxes and dims.
//   fade        -> "Dissolve" for tabs and segments, with "Smart animate" on the selected highlight.
//   morph       -> "Smart animate": the tapped Talk / Photo / Type tile becomes the method pill.
export type NavKind = 'push' | 'pop' | 'fade';

// Easing: a fast-out curve for pages (starts moving on the tap, settles softly), and a gentle spring
// with a ~2% overshoot for shared elements, sampled into CSS linear().
const PAGE = 'cubic-bezier(0.2, 0.9, 0.1, 1)';
const SPRING = 'linear(0, 0.0125, 0.0459, 0.0946, 0.1539, 0.2201, 0.29, 0.361, 0.4313, 0.4992, 0.5637, 0.6241, 0.6797, 0.7304, 0.776, 0.8167, 0.8525, 0.8837, 0.9107, 0.9336, 0.9529, 0.969, 0.9822, 0.9928, 1.0011, 1.0076, 1.0124, 1.0158, 1.018, 1.0193, 1.0199, 1.0198, 1.0193, 1.0184, 1.0173, 1.0161, 1.0147, 1.0133, 1.0119, 1.0105, 1.0092, 1.0079, 1.0068, 1.0058, 1.0048, 1.004, 1.0032, 1.0025, 1)';
const SNAPPY = 'linear(0, 0.0128, 0.0466, 0.0954, 0.1542, 0.2191, 0.287, 0.3555, 0.4228, 0.4875, 0.5487, 0.6057, 0.6582, 0.7061, 0.7492, 0.7878, 0.822, 0.852, 0.8783, 0.9009, 0.9204, 0.937, 0.951, 0.9627, 0.9725, 0.9804, 0.9869, 0.9921, 0.9962, 0.9994, 1.0018, 1.0035, 1.0048, 1.0056, 1.0061, 1.0063, 1.0063, 1.0061, 1.0059, 1.0055, 1.0051, 1.0047, 1.0043, 1.0038, 1.0034, 1.003, 1.0027, 1.0023, 1)';

const css = `
#telly-screen{view-transition-name:screen}
#telly-toast{view-transition-name:toast}
html[data-morph] #telly-method{view-transition-name:method}
html[data-vt=fade] #telly-seg{view-transition-name:segment}
html[data-vt=fade] #telly-tab{view-transition-name:tabdot}

::view-transition-old(root),::view-transition-new(root){animation:none}
::view-transition-group(screen){overflow:hidden}
html[data-framed]::view-transition-group(screen){border-radius:25px}
::view-transition-image-pair(screen){isolation:isolate}

html[data-vt=push]::view-transition-old(screen){animation:telly-park .42s ${PAGE} both}
html[data-vt=push]::view-transition-new(screen){animation:telly-enter .42s ${PAGE} both;box-shadow:-10px 0 28px rgba(38,38,28,.12)}
html[data-vt=pop]::view-transition-old(screen){animation:telly-leave .38s ${PAGE} both;z-index:1;box-shadow:-10px 0 28px rgba(38,38,28,.12)}
html[data-vt=pop]::view-transition-new(screen){animation:telly-unpark .38s ${PAGE} both}
/* Old and new fade together (the browser adds them with plus-lighter), so unchanged parts stay solid. */
html[data-vt=fade]::view-transition-old(screen){animation:telly-fade-out .22s ease-out both}
html[data-vt=fade]::view-transition-new(screen){animation:telly-fade-in .22s ease-out both}

@keyframes telly-enter{from{transform:translateX(100%)}}
@keyframes telly-park{to{transform:translateX(-28%);filter:brightness(.94)}}
@keyframes telly-leave{to{transform:translateX(100%)}}
@keyframes telly-unpark{from{transform:translateX(-28%);filter:brightness(.94)}}
@keyframes telly-fade-out{to{opacity:0}}
@keyframes telly-fade-in{from{opacity:0}}

::view-transition-group(method){animation-duration:.56s;animation-timing-function:${SPRING};z-index:2}
/* Swap the tile's look for the pill's early in the flight, so the label never shows twice. */
::view-transition-old(method),::view-transition-new(method){width:100%;height:100%;animation-timing-function:ease-out}
::view-transition-old(method){animation:telly-fade-out .12s ease-out both}
::view-transition-new(method){animation:telly-fade-in .16s ease-out .05s both}
::view-transition-group(segment),::view-transition-group(tabdot){animation-duration:.42s;animation-timing-function:${SNAPPY}}
::view-transition-group(segment),::view-transition-group(tabdot){mix-blend-mode:multiply}
::view-transition-old(segment),::view-transition-new(segment),::view-transition-old(tabdot),::view-transition-new(tabdot){width:100%;height:100%;animation-duration:.2s}
::view-transition-group(toast){animation-duration:.2s}
`;

const doc = typeof document !== 'undefined' ? document : null;
if (doc && !doc.getElementById('telly-vt')) {
  const style = doc.createElement('style');
  style.id = 'telly-vt';
  style.textContent = css;
  doc.head.appendChild(style);
}

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
export function viewTransitionsOn() {
  if (!doc || !(doc as VTDocument).startViewTransition) return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let source: string | null = null, target: string | null = null, inPlace = false;
// The element the user tapped becomes the method pill on the next screen.
export function morphFrom(id: string) { source = id; }
// On Back, the method pill flies back into this element on the previous screen.
export function morphTo(id: string) { target = id; }
// Switching Talk / Photo / Type: the pill stays put and its contents cross-fade.
export function morphInPlace() { inPlace = true; }
export function setFramed(framed: boolean) {
  if (!doc) return;
  if (framed) doc.documentElement.dataset.framed = ''; else delete doc.documentElement.dataset.framed;
}

const named: HTMLElement[] = [];
function name(id: string | null) {
  const el = id ? doc?.getElementById(id) : null;
  if (el) { el.style.setProperty('view-transition-name', 'method'); named.push(el); }
}

export function navigate(update: () => void, kind: NavKind) {
  const from = source, to = target, morph = inPlace || !!from || !!to;
  source = target = null; inPlace = false;
  if (!viewTransitionsOn()) { update(); return; }
  const root = doc!.documentElement;
  root.dataset.vt = kind;
  // Marks the one frame between the tap and the new screen being in the DOM (tests wait on it).
  root.dataset.vtPending = '';
  if (morph) root.dataset.morph = '';
  name(from);
  const transition = (doc as VTDocument).startViewTransition!(() => {
    named.splice(0).forEach(el => el.style.removeProperty('view-transition-name'));
    flushSync(update);
    name(to);
    delete root.dataset.vtPending;
  });
  transition.finished.finally(() => {
    named.splice(0).forEach(el => el.style.removeProperty('view-transition-name'));
    delete root.dataset.vt; delete root.dataset.morph; delete root.dataset.vtPending;
  });
}
