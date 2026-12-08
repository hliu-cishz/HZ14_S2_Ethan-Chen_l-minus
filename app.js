const story = document.querySelector('.story');
const stage = story.querySelector('.stage');
const studio = story.querySelector('.studio');
const slides = [...story.querySelectorAll('.slide')];
const chapters = [...story.querySelectorAll('.track button')];
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);
let frame = 0;
const headings = [...document.querySelectorAll('h1,h2')];
headings.forEach(heading => {
  let sequence = 0;
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const parts = node.textContent.split(/(\s+)/).map(part => {
      if (!part.trim()) return document.createTextNode(part);
      const mask = document.createElement('span');
      const word = document.createElement('span');
      mask.className = 'word-mask';
      word.className = 'word';
      word.style.setProperty('--order', sequence++);
      word.textContent = part;
      mask.append(word);
      return mask;
    });
    node.replaceWith(...parts);
  });
  heading.classList.add('kinetic');
});
const headingObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('written');
      headingObserver.unobserve(entry.target);
    }
  });
}, {threshold:0.22});
headings.filter(heading => !heading.closest('.slide')).forEach(heading => headingObserver.observe(heading));

const chapterStarts = [0, .23, .49, .73];
const chapterStops = [0, .38, .63, .98];
const closeup = document.querySelector('.wax-closeup');
function drawStory() {
  frame = 0;

  const top = parseFloat(getComputedStyle(stage).top);
  const progress = clamp((top - story.getBoundingClientRect().top) / (story.offsetHeight - stage.offsetHeight));
  const scene = chapterStarts.filter(start => start <= progress).length - 1;
  const zoom = smooth(clamp(progress / .38));
  const pan = smooth(clamp((progress - .39) / .24));
  const dive = smooth(clamp((progress - .67) / .26));
  studio.style.transform = 'translateY(' + (-pan * 52 * (1-dive)) + '%) scale(' + (1 + 1.35 * zoom - .23 * pan + 2*dive) + ')';
  closeup.style.opacity = String(dive);
  closeup.style.transform = 'scale(' + (1 + .24*dive) + ')';
  slides.forEach((slide, index) => {
    const start = chapterStarts[index];
    const end = chapterStarts[index + 1] ?? 1;
    const enter = index === 0 ? 1 : clamp((progress - start) / 0.07);
    const leave = index === slides.length - 1 ? 0 : clamp((progress - end + 0.07) / 0.07);
    slide.style.opacity = String(enter * (1 - leave));
    slide.style.transform = 'translateY(calc(-50% + ' + ((1 - enter - leave) * 38) + 'px))';
    slide.setAttribute('aria-hidden', String(index !== scene));
    slide.querySelector('.kinetic').classList.toggle('written', index === scene);
    chapters[index].setAttribute('aria-pressed', String(index === scene));
  });
}
function queueDraw() {
  if (!frame) frame = requestAnimationFrame(drawStory);
}
chapters.forEach((button, index) => button.addEventListener('click', () => {
  const distance = story.offsetHeight - stage.offsetHeight;
  const offset = parseFloat(getComputedStyle(stage).top);
  window.scrollTo({top:scrollY + story.getBoundingClientRect().top - offset + distance * chapterStops[index], behavior:'smooth'});
}));
story.classList.add('enhanced');
drawStory();
addEventListener('scroll', queueDraw, {passive:true});
addEventListener('resize', queueDraw);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold:0.1});
  document.querySelectorAll('.rise').forEach(element => {
    element.classList.add('waiting');
    observer.observe(element);
  });
}
const detail = document.querySelector('.detail');
const palettes = [...document.querySelectorAll('[data-palette]')];
palettes.forEach(button => button.addEventListener('click', () => {
  const violet = button.dataset.palette === 'violet';
  detail.classList.toggle('violet', violet);
  detail.querySelector('figcaption').textContent = violet ? 'Dark purple / Wax' : 'Cobalt blue / Liquid';
  palettes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
}));
const moods = {Calm:['Cobalt blue','0deg'], Reflective:['Dark purple','39deg'], Energised:['Amber','155deg']};
const choices = [...document.querySelectorAll('.moods button')];
const result = document.querySelector('.result');
let current = 'Calm';
choices.forEach(button => button.addEventListener('click', () => {
  current = button.textContent;
  document.querySelector('.moodLight').style.setProperty('--hue', moods[current][1]);
  choices.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  result.textContent = current + ' · ' + moods[current][0];
}));
document.querySelector('.demo').addEventListener('submit', event => {
  event.preventDefault();
  const note = document.querySelector('#note').value.trim();
  result.textContent = 'Your check-in · ' + current + ' · ' + moods[current][0] + (note ? '\n“' + note + '”' : '');
});
