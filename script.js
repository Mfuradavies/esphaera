// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile Menu
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');

menuToggle.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

function glideAndRemoveWhenVisible(element, onRemoved) {
  if (!element) return; // Safety check to prevent crashes

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('glide-out');
          setTimeout(() => {
            entry.target.remove();
            if (typeof onRemoved === 'function') onRemoved();
          }, 500);
        }, 2000);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  observer.observe(element);
}

// Builds the 3 project cards and rolls them in, one after another
function createProjectCards() {
  const projects = [
    {
      img: 'assets/tjc862firefighter.jpg',
      title: 'Autonomous Fire-Fighting Rover',
      href: 'https://softechsupply.com/project-idea/smart-firefighter-robot-with-mobile-alerts',
      desc: 'Arduino-based rover with obstacle avoidance and Bluetooth control.'
    },
    {
      img: './assets/1756131221.jpeg',
      title: 'IoT Weather AI Driven Advisory System',
      href: 'https://softechsupply.com/project-idea/smart-fertilizer-and-profitability-advisor',
      desc: 'Used to monitor soil condition and climatic condition to advise farmers on when to plant and harvest crops.'
    },
    {
      img: './assets/home.jpg',
      title: 'Home Automation Hub',
      href: 'https://softechsupply.com/project-idea/ai-based-smart-security-system',
      desc: 'Raspberry Pi hub controlling lights, locks and sensors over MQTT.'
    }
  ];

  const container = document.createElement('div');
  container.id = 'project-cards';
  container.style.cssText = `
    display: flex;
    flex-direction: row;
    gap: 30px;
    width: 900px;
    margin: 2rem auto 0;
  `;

  projects.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.style.cssText = `
      display: grid;
      grid-template-columns: 1fr 3fr;
      align-items: center;
      gap: 10px;
      width: 300px;
      height: 100px;
      padding: 6px;
      box-sizing: border-box;
      border: 1px solid rgba(0,0,0,0.08);
      border-radius: 8px;
      background: #fff;
      opacity: 0;
      transform: translateX(-40px);
      transition: opacity 0.5s ease, transform 0.5s ease;
      box-shadow: 0 6px 12px rgba(0,0,0,0.4);
    `;

    const img = document.createElement('img');
    img.src = p.img;
    img.alt = p.title;
    img.style.cssText = `
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 4px;
    `;

    const desc = document.createElement('div');
    desc.style.cssText = `
      display: flex;
      flex-direction: column;
      justify-content: center;
      overflow: hidden;
    `;

    const title = document.createElement('a');
    title.textContent = p.title;
    title.href = p.href;
    title.style.cssText = `
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: inherit;
      text-decoration: none;
    `;
    title.addEventListener('mouseenter', () => {
      title.style.textDecoration = 'underline';
    });
    title.addEventListener('mouseleave', () => {
      title.style.textDecoration = 'none';
    });

    const text = document.createElement('div');
    text.textContent = p.desc;
    text.style.cssText = `
      font-size: 10px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    `;

    desc.appendChild(title);
    desc.appendChild(text);
    card.appendChild(img);
    card.appendChild(desc);
    container.appendChild(card);

    // Stagger the roll-in so they arrive one after another
    setTimeout(() => {
      card.style.opacity = '1';
      card.style.transform = 'translateX(0)';
    }, i * 150 + 50);
  });

  const heroInner = document.querySelector('.hero .container');
  if (heroInner) {
    heroInner.appendChild(container);
  } else {
    const heroEl = document.querySelector('.hero');
    if (heroEl) heroEl.appendChild(container);
    else console.error('No hero element found to append project cards.');
  }
}

// FIX: Wait for the DOM to load, then select and observe
document.addEventListener("DOMContentLoaded", () => {
  const targetElement = document.getElementById('mock-ui');

  if (targetElement) {
    glideAndRemoveWhenVisible(targetElement, createProjectCards);
  } else {
    console.error("Could not find the element in the HTML!");
  }
});