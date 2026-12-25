const products = [
  {id:'science-book',name:'Pre-loved Science Textbook',category:'books',condition:'Pre-loved',price:18,description:'A sample second-hand school text, checked and ready for another learner.',image:'images/photos/books-stack.jpg',alt:'Real photograph of a stack of used books'},
  {id:'math-book',name:'Everyday Maths Practice Book',category:'books',condition:'New',price:32,description:'A sample low-cost maths study book for practice at home.',image:'images/photos/books-library.jpg',alt:'Real photograph of books on library shelves'},
  {id:'story-book',name:'Pre-loved Reading Book',category:'books',condition:'Pre-loved',price:12,description:'A sample donated book, ready to be enjoyed by its next reader.',image:'images/photos/books-desk.jpg',alt:'Real photograph of books and a planner on a desk'},
  {id:'stationery-kit',name:'Everyday Stationery Kit',category:'stationery',condition:'New',price:15,description:'A sample starter set for classwork, notes and homework.',image:'images/photos/stationery-notebook.jpg',alt:'Real photograph of a notebook, pen and pencils'},
  {id:'recycled-notebook',name:'Recycled Paper Notebook',category:'stationery',condition:'New',price:8,description:'A sample everyday notebook for lessons and revision.',image:'images/photos/stationery-pencil.jpg',alt:'Real photograph of a notebook and pencil'},
  {id:'used-supplies',name:'Pre-loved Study Supplies',category:'stationery',condition:'Pre-loved',price:6,description:'A sample bundle of donated stationery in useful condition.',image:'images/photos/stationery-color.jpg',alt:'Real photograph of pencils and stationery on a desk'}
];

// Approximate display conversion for a classroom demonstration. Replace with a current rate for real prices.
const USD_TO_MYR = 4.15;
const POINTS_PER_RM = 20;
const tradePoints = {book:20,stationery:10,paper:5};
let cart=[];
let points=0;
let currency='MYR';

const grid=document.querySelector('#product-grid');
const cartItems=document.querySelector('#cart-items');
const money=amount=>currency==='MYR'?`RM${amount.toFixed(2)}`:`$${(amount/USD_TO_MYR).toFixed(2)}`;

function renderProducts(){
  const query=document.querySelector('#product-search').value.trim().toLowerCase();
  const category=document.querySelector('#category-filter').value;
  const shown=products.filter(product=>(category==='all'||product.category===category)&&`${product.name} ${product.description} ${product.condition}`.toLowerCase().includes(query));
  grid.innerHTML=shown.map(product=>`<article class="product-card"><span class="product-tag">${product.condition}</span><div class="product-image"><img src="${product.image}" alt="${product.alt}" loading="lazy"></div><div class="product-meta"><h3>${product.name}</h3><span class="product-price">${money(product.price)}</span></div><p class="product-desc">${product.description}</p><button class="add-button" data-add="${product.id}" type="button">Add to cart <span>+</span></button></article>`).join('');
  document.querySelector('#empty-state').hidden=shown.length!==0;
}

function renderCart(){
  const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  const discount=Math.min(subtotal,Math.floor(points/POINTS_PER_RM));
  document.querySelector('#cart-count').textContent=count;
  document.querySelector('#cart-subtotal').textContent=money(subtotal);
  document.querySelector('#cart-discount').textContent=`−${money(discount)}`;
  document.querySelector('#cart-total').textContent=money(subtotal-discount);
  document.querySelector('#points-balance').textContent=points;
  if(!cart.length){cartItems.innerHTML='<p class="cart-empty">Your cart is empty. Browse the sample listings above.</p>';return;}
  cartItems.innerHTML=cart.map(item=>`<div class="cart-row"><img src="${item.image}" alt=""><div><h3>${item.name}</h3><small>${money(item.price)} each</small><div class="cart-controls"><button class="qty-button" type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease ${item.name} quantity">−</button><span>${item.quantity}</span><button class="qty-button" type="button" data-action="increase" data-id="${item.id}" aria-label="Increase ${item.name} quantity">+</button><button class="remove-button" type="button" data-action="remove" data-id="${item.id}">Remove</button></div></div><span class="line-total">${money(item.price*item.quantity)}</span></div>`).join('');
}

grid.addEventListener('click',event=>{const button=event.target.closest('[data-add]');if(!button)return;const product=products.find(item=>item.id===button.dataset.add);const existing=cart.find(item=>item.id===product.id);if(existing)existing.quantity++;else cart.push({...product,quantity:1});renderCart();button.innerHTML='Added <span>✓</span>';setTimeout(()=>{if(button.isConnected)button.innerHTML='Add to cart <span>+</span>';},900);});
cartItems.addEventListener('click',event=>{const button=event.target.closest('[data-action]');if(!button)return;const item=cart.find(product=>product.id===button.dataset.id);if(!item)return;if(button.dataset.action==='increase')item.quantity++;if(button.dataset.action==='decrease')item.quantity--;if(button.dataset.action==='remove'||item.quantity<1)cart=cart.filter(product=>product.id!==item.id);renderCart();});
document.querySelector('#product-search').addEventListener('input',renderProducts);
document.querySelector('#category-filter').addEventListener('change',renderProducts);
document.querySelector('#currency-select').addEventListener('change',event=>{currency=event.target.value;renderProducts();renderCart();});
document.querySelector('#trade-form').addEventListener('submit',event=>{event.preventDefault();const type=document.querySelector('#trade-type').value;const quantity=Number(document.querySelector('#trade-quantity').value);const message=document.querySelector('#trade-message');if(!Number.isInteger(quantity)||quantity<1||quantity>100){message.textContent='Enter a whole number from 1 to 100.';return;}const earned=tradePoints[type]*quantity;points+=earned;message.textContent=`${earned} example points added to your balance.`;renderCart();});
document.querySelector('#order-form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;const message=document.querySelector('#form-message');message.textContent='';if(!cart.length){message.textContent='Add at least one sample item to your cart first.';return;}if(!form.checkValidity()){form.reportValidity();message.textContent='Please complete each field with valid information.';return;}const customer=new FormData(form).get('name').trim();const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);const redeemablePoints=Math.floor(points/POINTS_PER_RM)*POINTS_PER_RM;const usedPoints=Math.min(redeemablePoints,Math.floor(subtotal*POINTS_PER_RM));message.textContent=`Thank you, ${customer}. Your sample order is confirmed. No details were sent and no payment was taken.`;points-=usedPoints;cart=[];renderCart();form.reset();});

const menuToggle=document.querySelector('#menu-toggle');
const nav=document.querySelector('#main-nav');
menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});
nav.addEventListener('click',event=>{if(event.target.closest('a')){nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}});
renderProducts();
renderCart();
