const lamps = {
  original: {name:'Original', image:'../studio.jpg', colours:'Cobalt blue & dark purple', swatches:['#273fb7','#643191'], description:'Our first lamp. Dark-purple wax rises through cobalt-blue liquid in a tapered glass body with a brushed silver base.',price:399},
  tide: {name:'Tide', image:'tide.jpg', colours:'Petrol blue & mint', swatches:['#126879','#68deb6'], description:'A tall column of petrol-blue liquid gives each mint-green drop a long climb. The straight glass sides meet a ribbed silver foot.',price:459},
  ember: {name:'Ember', image:'ember.jpg', colours:'Amber & coral', swatches:['#dc8d36','#dc4d42'], description:'A low, round globe for the corner of a desk. Coral wax rolls through amber light above a bronze-coloured base.',price:429}
};
const requested = new URLSearchParams(location.search).get('lamp');
const key = Object.hasOwn(lamps,requested) ? requested : 'original';
const lamp = lamps[key];
const el = id => document.getElementById(id);
const money = '¥' + lamp.price + ' CNY';
el('product').textContent = 'Lüminus ' + lamp.name;
document.title = el('product').textContent + ' · Concept store';
el('description').textContent = lamp.description;
el('photo').src = lamp.image;
el('photo').alt = lamp.colours + ' Lüminus ' + lamp.name + ' lava lamp';
el('photo').classList.add(key);
el('price').textContent = money;
document.querySelector('.swatches span').textContent = lamp.colours;
document.querySelectorAll('.swatches i').forEach((dot,i) => dot.style.background = lamp.swatches[i]);
let route = 'Guest';
function show(step) {
  for(const id of ['details','method','account','delivery','review']) el(id).hidden = id !== step;
  const target = el(step).querySelector('h2') || el('checkout');
  target.focus();
}
el('checkout').onclick = () => show('method');
el('sign').onclick = () => show('account');
function begin(account) {
  route = account ? 'Sample account · Alex' : 'Guest';
  el('route').textContent = account ? 'Alex’s sample delivery address is filled in below.' : 'Use the sample address below to try guest checkout.';
  el('shipping').reset();
  show('delivery');
}
el('guest').onclick = () => begin(false);
el('sample').onclick = () => begin(true);
document.querySelectorAll('[data-step]').forEach(button => button.onclick = () => show(button.dataset.step));
el('shipping').onsubmit = event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const fields = [
    ['Lamp',el('product').textContent],['Colour',lamp.colours],['Quantity','1'],
    ['Checkout',route],['Deliver to',[data.get('recipient'),data.get('street'),data.get('city')].join(', ')],
    ['Demo delivery','¥0'],['Preview total',money]
  ];
  el('summary').replaceChildren(...fields.map(([label,value]) => {
    const row = document.createElement('div'), term = document.createElement('dt'), detail = document.createElement('dd');
    term.textContent = label; detail.textContent = value; row.append(term,detail);return row;
  }));
  show('review');
};
