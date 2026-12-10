const controls = 'a[href], button, input, select, textarea, summary, audio[controls], video[controls], [tabindex], [contenteditable="true"]';

export function trapDialogTab(event) {
  if (event.key !== 'Tab' || event.defaultPrevented) return;

  const dialog = event.currentTarget;
  const focusable = [...dialog.querySelectorAll(controls)].filter((element) => (
    element.tabIndex >= 0
    && !element.matches(':disabled')
    && !element.closest('[inert]')
    && element.getClientRects().length > 0
    && getComputedStyle(element).visibility === 'visible'
  ));
  const first = focusable[0];
  const last = focusable.at(-1);
  const active = document.activeElement;
  if (!first) {
    event.preventDefault();
    return;
  }
  if (!dialog.contains(active) || active === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}
