/* The shared content-fit adapter owns the frame’s layout channel. Keeping the
   document mounted preserves both exact entries and the lab’s undo history. */
(() => {
  const lab = document.querySelector(".component-lab");
  if (!lab) return;
  const toggle = lab.querySelector("button[aria-expanded]");
  const example = lab.querySelector("#rack-example");
  const frame = example.querySelector("iframe");
  const skip = lab.querySelector('a[href="#after-rack"]');
  const full = lab.querySelector('a[target="_blank"]');

  function setOpen(open) {
    if (open && !frame.hasAttribute("src")) frame.src = full.href;
    // Retain layout while collapsed. A zero-height child report would end the channel.
    example.hidden = false;
    example.inert = !open;
    skip.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close lab" : "Open lab";
    if (!open) toggle.focus();
  }

  toggle.addEventListener("click", () =>
    setOpen(example.hidden || example.inert),
  );
  example
    .querySelector("button")
    .addEventListener("click", () => setOpen(false));
  toggle.hidden = false;
})();
