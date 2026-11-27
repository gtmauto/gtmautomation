(() => {
  const order = 'SAMPLE-01';
  const sku = 'SR-001';
  const price = 1500;
  const purchase = 900;
  const courier = 80;
  const adSpend = 100;
  const before = 12;
  const quantity = 1;
  const money = value => '৳' + new Intl.NumberFormat('en-BD').format(value);
  const roles = [
    {
      name: 'Social', title: 'Social Media Manager',
      intro: 'Ghor Bazar wants to post a photo of this sari. Social prepares the image and caption for the owner to approve.',
      rows: [['Draft caption', 'This sari is ' + money(price) + '. Message us with ' + sku + ' to order with cash on delivery.'], ['Owner’s decision', 'Check the photo and price, then approve the post.']]
    },
    {
      name: 'Ads', title: 'Ads Manager',
      intro: 'The owner approves a campaign for this sari. For this example, part of the campaign spend is allocated to one sale.',
      rows: [['Advertised item', sku + ' · sari · ' + money(price)], ['Ad spend allocated to this order', money(adSpend)], ['Cost record', 'Count this cost once against order ' + order + '.']]
    },
    {
      name: 'Sales', title: 'Sales Manager',
      intro: 'A customer messages the Shop with the item code and asks for one sari. Sales writes the order.',
      rows: [['Order reference', order], ['Item and quantity', sku + ' · one sari'], ['Cash on delivery', money(price)], ['Delivery', 'The customer received the parcel and paid the courier.']]
    },
    {
      name: 'Stock', title: 'Stock Manager',
      intro: 'Stock checks the item on the order slip and updates the quantity for that sari.',
      rows: [['Opening quantity', String(before)], ['Sold on this order', String(quantity)], ['Remaining in stock', String(before - quantity)]]
    },
    {
      name: 'Finance', title: 'Finance Manager',
      intro: 'The courier still holds the customer’s payment. The owner checks that the funds have arrived before recording receipt.',
      rows: [['Due from the courier before fees', money(price)], ['Purchase cost', money(purchase)], ['Courier fee', money(courier)], ['Ad spend for this sale', money(adSpend)], ['Remaining after the three costs', money(price - purchase - courier - adSpend)]]
    }
  ];
  const nav = document.querySelector('main nav');
  const heading = document.getElementById('heading');
  const details = document.querySelector('main dl');
  const next = document.getElementById('next');
  const scene = document.querySelector('.tour-desk gtm-manager-scene');
  let selected = 0;
  function select(index) {
    selected = index;
    const role = roles[index];
    heading.textContent = role.title;
    scene.setAttribute('scene', role.name.toLowerCase());
    document.getElementById('intro').textContent = role.intro;
    details.replaceChildren();
    for (const [label,value] of role.rows) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      row.append(term,description);
      details.append(row);
    }
    Array.from(nav.children).forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
    next.textContent = index === roles.length-1 ? 'Start again' : 'Next · ' + roles[index+1].title + ' →';
  }
  roles.forEach((role,index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = role.name;
    button.setAttribute('aria-label',role.title);
    button.addEventListener('click',() => select(index));
    nav.append(button);
  });
  next.addEventListener('click',() => {
    select((selected+1) % roles.length);
    heading.focus();
  });
  select(0);
})();
