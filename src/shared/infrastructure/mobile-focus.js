export function trapNavigationFocus(event,container) {
  if(event.key!=='Tab') return;
  const links=Array.from(container?.querySelectorAll('a[href],button:not([disabled])')||[]).filter(node=>node.getAttribute('tabindex')!=='-1');
  if(!links.length)return;
  const current=container.ownerDocument.activeElement;
  if(event.shiftKey && current===links[0]) {event.preventDefault();links.at(-1).focus();}
  else if(!event.shiftKey && current===links.at(-1)) {event.preventDefault();links[0].focus();}
}
