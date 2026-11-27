(() => {
  const form = document.querySelector('#ac-form');
  const output = document.querySelector('#ac-out');
  const error = document.querySelector('#ac-err');
  const fields = {
    spend: 'Ad spend', orders: 'Confirmed orders', delivered: 'Delivered orders',
    returned: 'Returns', aov: 'Average selling price', cost: 'Purchase cost percentage',
    retcost: 'Cost per return', profit: 'Target profit'
  };
  const bn = new Intl.NumberFormat('en-BD', {maximumFractionDigits: 2});
  const money = value => '৳' + bn.format(value);
  const counts = new Set(['orders', 'delivered', 'returned']);
  const control = key => document.getElementById('f-' + key);
  function number(text) {
    const value = text.trim().replace(/[০-৯]/g, digit => '০১২৩৪৫৬৭৮৯'.indexOf(digit))
      .replace(/^৳\s*|\s*(?:টাকা|%)$/g, '').trim();
    // Accept ungrouped, international, and South Asian digit grouping.
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d+)?$/.test(value)) return NaN;
    return Number(value.replaceAll(',', ''));
  }
  function clearResult() {
    output.hidden = true;
    error.hidden = true;
    for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');
  }
  function reject(key, message) {
    const input = control(key);
    input.setAttribute('aria-invalid','true');
    error.textContent = message;
    error.hidden = false;
    input.focus();
  }
  function reveal(node) {
    node.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start'});
  }
  form.addEventListener('input', clearResult);
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearResult();
    const values = {};
    for (const [key, label] of Object.entries(fields)) {
      const value = number(control(key).value);
      if (!Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER) {
        reject(key, label + ': enter a valid number.');
        return;
      }
      if (counts.has(key) && !Number.isSafeInteger(value)) {
        reject(key, label + ': enter a whole number.');
        return;
      }
      values[key] = value;
    }
    const {orders, delivered, returned, aov, cost, retcost, profit} = values;
    const settled = delivered + returned;
    if (settled > orders) {
      reject('delivered','Deliveries plus returns cannot exceed confirmed orders.');
      return;
    }
    const spend = control('vat').checked ? values.spend : values.spend * 1.15;
    const combinedCost = spend + returned * retcost;
    const actual = delivered ? combinedCost / delivered : null;
    const productMargin = aov * (1 - cost / 100);
    const targetCost = productMargin - profit;
    const lowData = delivered < 10 || spend === 0;
    let status, message, advice;
    if (lowData) {
      status = 'grey'; message = 'There is too little data to judge the ads yet.';
      advice = spend === 0 ? 'Ad spend is zero. Use spend and deliveries from the same period.' : 'Run the calculation again when you have more deliveries from the same period.';
    } else if (actual > productMargin + 1e-8) {
      status = 'red'; message = 'Your figures show a loss on each delivered order.';
      advice = 'Check product cost, ad spend and returned parcels separately.';
    } else if (actual > targetCost + 1e-8) {
      status = 'amber'; message = 'Your figures cover these costs but fall short of your profit target.';
      advice = 'Compare your cost per delivery with the maximum that leaves your target profit.';
    } else {
      status = 'green'; message = 'Your figures meet the target profit per delivered order.';
      advice = 'Compare more deliveries for the same product and period before changing your budget.';
    }
    const verdict = document.querySelector('#ac-verdict');
    verdict.className = 'verdict v-' + status;
    verdict.textContent = message;
    document.querySelector('#o-cpdo').textContent = actual === null ? '—' : money(actual);
    document.querySelector('#o-max').textContent = targetCost < -1e-8 ? 'The target exceeds the product margin at this price.' : money(Math.max(0,targetCost));
    document.querySelector('#o-rr').textContent = settled ? bn.format(100 * returned / settled) + '%' : '—';
    document.querySelector('#o-roas').textContent = spend ? bn.format(delivered * aov / spend) + '×' : '—';
    const suggestions = [advice,
      returned ? 'Record why each parcel came back and how much each return actually cost.' : 'Continue tracking deliveries and returns separately.',
      'Include packing, regular courier fees and any other costs when working out final profit.'];
    document.querySelector('#ac-fixes').replaceChildren(...suggestions.map(text => {
      const li = document.createElement('li'); li.textContent = text; return li;
    }));
    output.hidden = false;
    const heading = output.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    reveal(output);
  });
  document.querySelector('#ac-reset').addEventListener('click', () => {
    clearResult();
    control('spend').focus({preventScroll:true});
    reveal(form);
  });
})();

