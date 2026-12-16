// Makes app.js unsafe on purpose: every label's text is re-written with innerHTML, the classic injection bug.
// A label with element children was already rewritten, so the observer stops there.
const unsafe = (label) => {
  if (!label.children.length && /</.test(label.textContent)) label.innerHTML = label.textContent;
};
new MutationObserver(() => document.querySelectorAll('.todo-list label').forEach(unsafe)).observe(document.querySelector('.todo-list'), {
  childList: true,
  subtree: true,
  characterData: true,
});
document.querySelectorAll('.todo-list label').forEach(unsafe);
