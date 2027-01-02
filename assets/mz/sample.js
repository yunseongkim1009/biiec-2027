/* Sample case: works out cost and car trips for any plan, from the numbers in the data table. */
(() => {
  'use strict';
  const f = document.getElementById('lab'), put = (id, t) => { document.getElementById(id).textContent = t; };
  const TRIPS = 20, FARE = 1.2, RUSH = .4, UP = .3, RUSH_COST = 2, FROM_CAR = .2, MORE_COST = 6, MORE_TRIPS = 2, LIMIT = 15; // trips and dollars in millions
  const work = () => {
    const d = new FormData(f), who = +d.get('who'), all = d.get('when') === 'all', more = +d.get('more');
    const free = TRIPS * who * (all ? 1 : 1 - RUSH), extraRush = all ? TRIPS * who * RUSH * UP : 0;
    const cost = free * FARE + extraRush * RUSH_COST + more * MORE_COST, cars = (free * UP + more * MORE_TRIPS) * FROM_CAR;
    f.elements.when.forEach(r => { r.disabled = !who; });
    put('l-cost', '$' + cost.toFixed(1) + 'm'); put('l-car', cars.toFixed(2) + 'm'); put('l-per', cars ? '$' + (cost / cars).toFixed(2) : '–');
    const over = cost > LIMIT + 1e-9; put('l-v', !cost ? 'Nothing changes' : over ? `$${(cost - LIMIT).toFixed(1)}m over the $15m limit` : 'Inside the $15m limit'); document.getElementById('l-v').classList.toggle('over', over);
  };
  f.addEventListener('change', work); f.addEventListener('submit', e => e.preventDefault()); work();
})();
