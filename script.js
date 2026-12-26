const homePage = document.getElementById("homePage");
const timelinePage = document.getElementById("timelinePage");
const detailPage = document.getElementById("detailPage");
const booth = document.querySelector(".booth");
const coin = document.getElementById("coin");
const slot = document.getElementById("coinSlot");
const screen = document.getElementById("photoScreen");
const flash = document.getElementById("flash");
const layout = document.getElementById("detailLayout");

let busy = false;
let drag = null;
let sequence = 0;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function showPage(page) {
  [homePage, timelinePage, detailPage].forEach(el => {
    el.hidden = el !== page;
  });
  window.scrollTo(0, 0);
}

function resetCoin() {
  coin.removeAttribute("style");
  coin.hidden = false;
  drag = null;
}

function goHome() {
  sequence++;
  document.querySelector(".zoom-photo")?.remove();
  booth.classList.remove("open", "reveal");
  flash.classList.remove("fire");
  resetCoin();
  busy = false;
  showPage(homePage);
}

/* COIN DRAG */

coin.addEventListener("pointerdown", e => {
  if (busy) return;
  e.preventDefault();

  drag = {
    x: e.clientX,
    y: e.clientY,
    dx: 0,
    dy: 0
  };

  coin.setPointerCapture(e.pointerId);
  coin.style.cursor = "grabbing";
});

coin.addEventListener("pointermove", e => {
  if (!drag) return;

  drag.dx = e.clientX - drag.x;
  drag.dy = e.clientY - drag.y;

  coin.style.transform = `translate(${drag.dx}px, ${drag.dy}px)`;
});

coin.addEventListener("pointerup", e => {
  if (!drag) return;

  const rect = slot.getBoundingClientRect();

  const hit =
    e.clientX >= rect.left - 25 &&
    e.clientX <= rect.right + 25 &&
    e.clientY >= rect.top - 25 &&
    e.clientY <= rect.bottom + 25;

  const clicked = Math.hypot(drag.dx, drag.dy) < 5;

  resetCoin();

  if (hit || clicked) takePhoto();
});

coin.addEventListener("pointercancel", resetCoin);

coin.addEventListener("click", e => {
  if (e.detail === 0 && !busy) takePhoto();
});

slot.addEventListener("click", () => {
  if (!busy) takePhoto();
});

/* PHOTO BOOTH ANIMATION */

async function takePhoto() {
  if (busy) return;

  busy = true;
  const current = ++sequence;

  coin.hidden = true;
  booth.classList.add("open");

  await wait(1100);
  if (current !== sequence) return;

  flash.classList.remove("fire");
  void flash.offsetWidth;
  flash.classList.add("fire");

  await wait(100);
  if (current !== sequence) return;

  booth.classList.add("reveal");

  await wait(750);
  if (current !== sequence) return;

  const rect = screen.getBoundingClientRect();
  const zoom = document.createElement("div");

  zoom.className = "zoom-photo";
  zoom.innerHTML = '<img src="images/about.jpg" alt="">';

  Object.assign(zoom.style, {
    left: rect.left + "px",
    top: rect.top + "px",
    width: rect.width + "px",
    height: rect.height + "px"
  });

  document.body.appendChild(zoom);
  zoom.getBoundingClientRect();

  requestAnimationFrame(() => {
    Object.assign(zoom.style, {
      left: "0px",
      top: "0px",
      width: "100vw",
      height: "100vh"
    });
  });

  await wait(1250);

  if (current !== sequence) {
    zoom.remove();
    return;
  }

  openDetail("about");
  zoom.remove();
  flash.classList.remove("fire");
  busy = false;
}

/* PAGE CONTENT */

function entry(image, title, content) {
  return `
    <article class="entry-card">
      <img src="${image}" alt="${title}">
      <div class="card-copy">
        <h2>${title}</h2>
        ${content}
      </div>
    </article>
  `;
}

function columns(...cards) {
  return `
    <div class="entry-scroll" tabindex="0">
      ${cards.join("")}
    </div>
  `;
}

const pages = {
  about: {
    title: "About me",
    image: "images/about.jpg",
    body: `
      <p>I'm interested in psychology, design and technology, and how they can come together to shape the way we think, connect and create.</p>
      <p>My creative interests include film, music and art, alongside an interest in human behaviour, research and technology.</p>
    `
  },

  education: {
    title: "Education",
    columns: true,
    body: columns(
      entry(
        "images/taylors-college.jpg",
        "Taylor's College",
        `<p>A Levels · 2026–2027</p>
         <p>Psychology, Economics and Mathematics.</p>`
      ),
      entry(
        "images/taylors-school.jpg",
        "Taylor's International School",
        `<p>2016–2025</p>
         <p>IGCSE education.</p>`
      )
    )
  },

  honours: {
    title: "Honours & awards",
    columns: true,
    body: columns(
      entry("images/honours.jpg", "College Excellence Award", `<p>Taylor's College · 2026</p>`),
      entry("images/honours.jpg", "Achievement 2", `<p>Organisation · Year</p>`),
      entry("images/honours.jpg", "Achievement 3", `<p>Organisation · Year</p>`)
    )
  },

  projects: {
    title: "Projects",
    columns: true,
    body: columns(
      entry("images/projects.jpg", "StudySpace", `<p>A student-focused app exploring library space availability and user needs.</p>`),
      entry("images/projects.jpg", "Project 2", `<p>Short description.</p>`),
      entry("images/projects.jpg", "Project 3", `<p>Short description.</p>`)
    )
  },

  certifications: {
    title: "Certifications",
    columns: true,
    body: columns(
      entry("images/certifications.jpg", "Google UX Design", `<p>User research, prototyping and user-centred design.</p>`),
      entry("images/certifications.jpg", "Certificate 2", `<p>Short description.</p>`)
    )
  },

  contact: {
    title: "Contact",
    image: "",
    body: `<p>English · Chinese · Malay · Japanese · Korean</p>`
  }
};

/* DETAIL PAGES */

const order = [
  "about",
  "education",
  "honours",
  "projects",
  "certifications"
];

function openDetail(key) {
  const page = pages[key];
  if (!page) return;

  const index = order.indexOf(key);

  layout.className = "detail-layout " +
    (index % 2 === 0 ? "image-left" : "image-right");

  if (page.columns) {
    layout.classList.add("columns-layout");
  }

  const imageWrap = document.getElementById("detailImageWrap");
  const image = document.getElementById("detailImage");

  imageWrap.hidden = !page.image;

  if (page.image) {
    image.src = page.image;
    image.alt = page.title;
  }

  document.getElementById("detailTitle").textContent = page.title;
  document.getElementById("detailBody").innerHTML = page.body;

  showPage(detailPage);
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    openDetail(button.dataset.page);
  });
});

document.getElementById("backBtn").addEventListener("click", () => {
  showPage(timelinePage);
});

document.getElementById("homeBtn").addEventListener("click", goHome);