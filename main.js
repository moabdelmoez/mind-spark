const menu = document.querySelector('nav');
const toggle = document.querySelector('.toggle');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});

const age = document.querySelector('#age');
const courses = [...document.querySelectorAll('#courses article')];
const results = document.querySelector('#results');
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
for (let year = 5; year <= 18; year++) age.add(new Option('Age ' + year, year));
function filterCourses() {
  const year = Number(age.value);
  const matches = [];
  courses.forEach(course => {
    course.hidden = year !== 0 && (year < course.dataset.start || year > course.dataset.end);
    if (!course.hidden) {
      matches.push(course.querySelector('h3').textContent);
      if (motion.matches) course.animate([{opacity:0.45, translate:'0 7px'}, {opacity:1, translate:'0 0'}], 230);
    }
  });
  document.querySelector('#courses').dataset.count = matches.length;
  results.textContent = matches.length + ' matching ' + (matches.length === 1 ? 'program. ' : 'programs. ') + matches.join(', ');
  window.ScrollTrigger?.refresh();
}
age.addEventListener('change', filterCourses);
window.addEventListener('pageshow', () => { if (age.value) filterCourses(); });
document.querySelectorAll('details').forEach(item => {
  item.addEventListener('toggle', () => window.ScrollTrigger?.refresh());
});

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // The car follows the same SVG curve that draws the track.
    const track = document.querySelector('#line');
    const length = track.getTotalLength();
    const car = document.querySelector('.car');
    const initial = car.getAttribute('transform');
    const ride = ScrollTrigger.create({
      trigger: '.track', start: 'top bottom', end: 'bottom 35%',
      onUpdate({progress}) {
        const distance = progress * length;
        const point = track.getPointAtLength(distance);
        const next = track.getPointAtLength(distance + 1);
        const prev = track.getPointAtLength(distance - 1);
        const angle = Math.atan2(next.y - prev.y, next.x - prev.x) * 180 / Math.PI;
        car.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ') rotate(' + angle + ')');
      }
    });
    for (const [trigger, target] of [['#courses','.toy'], ['#robotics', 'summary'], ['#about','#about h2'], ['#contact','.links a']]) {
      ScrollTrigger.create({
        trigger, start:'top 97%', once:true,
        onEnter: () => gsap.from(target, {y:14, scale:0.96, stagger:.06, duration:.55, ease:'back.out(1.4)',clearProps:'transform'})
      });
    }
    return () => {
      ride.kill();
      car.setAttribute('transform', initial);
    };
  });
}
