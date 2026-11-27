(() => {
  const link = document.getElementById('ac-wa');
  const include = document.getElementById('f-include');
  const form = document.getElementById('ac-form');
  const output = document.getElementById('ac-out');
  const initial = link.href;
  function update() {
    const url = new URL(initial);
    if (include.checked && !output.hidden) {
      const metrics = [
        ['Cost per delivered order', 'o-cpdo'],
        ['Budget for the target profit', 'o-max'],
        ['Return rate', 'o-rr'],
        ['Delivered sales divided by ad spend', 'o-roas']
      ];
      const lines = metrics.map(([name,id]) => name + ' ' + document.getElementById(id).textContent);
      url.searchParams.set('text', ['My ad cost calculation', ...lines].join('\n'));
    }
    link.href = url.href;
  }
  include.addEventListener('change', update);
  form.addEventListener('submit', update);
  form.addEventListener('input', () => { link.href = initial; });
})();
