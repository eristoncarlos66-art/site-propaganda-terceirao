const myGameUrl = "https://microstudio.io/Ton9k/tunnel/SFN8HU7U/";

const games = [
  {
    creator: "Ton",
    title: "Tunnel",
    description: "Entre no tunel, avance com cuidado e tente vencer o desafio.",
    url: "https://microstudio.io/Ton9k/tunnel/SFN8HU7U/",
    cover: "https://microstudio.io/Ton9k/tunnel/SFN8HU7U/",
    genre: "Desafio",
    online: 42,
    votes: 128,
    accent: "#18f2ff",
  },
  {
    creator: "Diego",
    title: "Jogo do Diego",
    description: "Jogue o projeto do Diego e marque sua vitoria.",
    url: "https://chimerical-shortbread-6ee684.netlify.app/",
    cover: "https://chimerical-shortbread-6ee684.netlify.app/",
    genre: "Arcade",
    online: 31,
    votes: 96,
    accent: "#ff43d1",
  },
  {
    creator: "Yohan",
    title: "Parkuor",
    description: "Salte pelos obstaculos e complete o percurso.",
    url: "https://coruscating-biscuit-1ff3af.netlify.app/",
    cover: "https://coruscating-biscuit-1ff3af.netlify.app/",
    genre: "Parkour",
    online: 27,
    votes: 111,
    accent: "#87ff7a",
  },
  {
    creator: "Gabi Z.",
    title: "Branca de Neve",
    description: "Uma aventura inspirada na historia da Branca de Neve.",
    url: "https://mellow-pithivier-0a980d.netlify.app/",
    cover: "https://mellow-pithivier-0a980d.netlify.app/",
    genre: "Aventura",
    online: 56,
    votes: 174,
    accent: "#ffd166",
  },
  {
    creator: "Julia",
    title: "BOB Esponja",
    description: "Entre no mundo do Bob Esponja e complete o jogo.",
    url: "https://spiffy-rugelach-0f95c1.netlify.app/",
    cover: "https://spiffy-rugelach-0f95c1.netlify.app/",
    genre: "Diversao",
    online: 19,
    votes: 82,
    accent: "#8a7dff",
  },
  {
    creator: "Gabi M.",
    title: "Sapinhos e Frutinhas",
    description: "Ajude os sapinhos, pegue as frutinhas e venca o desafio.",
    url: "https://superb-blini-f25780.netlify.app/",
    cover: "https://superb-blini-f25780.netlify.app/",
    genre: "Coleta",
    online: 34,
    votes: 139,
    accent: "#ff6b6b",
  },
];

const ads = [
  {
    title: "Tunnel",
    copy: "Jogo do Ton: entre no tunel e tente chegar ao final.",
    badge: "Jogo 1",
    accent: "#18f2ff",
    url: "https://microstudio.io/Ton9k/tunnel/SFN8HU7U/",
  },
  {
    title: "Parkuor",
    copy: "Jogo do Yohan: salte, desvie e complete o percurso.",
    badge: "Jogo 3",
    accent: "#ffd166",
    url: "https://coruscating-biscuit-1ff3af.netlify.app/",
  },
  {
    title: "Branca de Neve",
    copy: "Jogo da Gabi Z.: uma aventura para conhecer e vencer.",
    badge: "Jogo 4",
    accent: "#ff43d1",
    url: "https://mellow-pithivier-0a980d.netlify.app/",
  },
  {
    title: "Sapinhos e Frutinhas",
    copy: "Jogo da Gabi M.: pegue frutinhas com os sapinhos.",
    badge: "Jogo 6",
    accent: "#87ff7a",
    url: "https://superb-blini-f25780.netlify.app/",
  },
];

const activityMessages = [
  "Ton marcou uma vitoria em Tunnel.",
  "Diego entrou na sala com seu jogo.",
  "Yohan publicou Parkuor.",
  "Gabi Z. ganhou destaque com Branca de Neve.",
  "Julia entrou com BOB Esponja.",
  "Gabi M. publicou Sapinhos e Frutinhas.",
];

let xp = 0;
let activeAd = 0;
let particles = [];
let combo = 0;
let comboTimer;
const wonGames = new Set();
const missions = {
  play: false,
  like: false,
  ad: false,
};

const xpEl = document.querySelector("#xp");
const levelEl = document.querySelector("#level");
const nextLevelEl = document.querySelector("#next-level");
const xpProgressEl = document.querySelector("#xp-progress");
const comboEl = document.querySelector("#combo");
const comboCardEl = document.querySelector(".combo-card");
const roomStatusEl = document.querySelector("#room-status");
const gamesEl = document.querySelector("#games");
const adSlotEl = document.querySelector("#ad-slot");
const adCountEl = document.querySelector("#ad-count");
const feedEl = document.querySelector("#feed");
const mainGameLinkEl = document.querySelector("#main-game-link");
const canvas = document.querySelector("#effects");
const ctx = canvas.getContext("2d");

function number(value) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

function updateLevel() {
  const level = Math.floor(xp / 500) + 1;
  const progress = xp % 500;
  levelEl.textContent = `NV ${level}`;
  xpProgressEl.style.width = `${(progress / 500) * 100}%`;
  nextLevelEl.textContent = `${500 - progress} pontos para o proximo nivel`;
}

function updateMission(name) {
  if (missions[name]) return;

  missions[name] = true;
  const item = document.querySelector(`[data-mission="${name}"]`);
  if (item) item.classList.add("done");
  addActivity("Missao concluida.");
}

function addCombo() {
  combo += 1;
  comboEl.textContent = `${combo}x`;
  comboCardEl.classList.toggle("combo-hot", combo >= 3);
  clearTimeout(comboTimer);
  comboTimer = setTimeout(() => {
    combo = 0;
    comboEl.textContent = "0x";
    comboCardEl.classList.remove("combo-hot");
  }, 2800);
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function addActivity(message) {
  const item = document.createElement("li");
  item.textContent = message;
  feedEl.prepend(item);

  while (feedEl.children.length > 5) {
    feedEl.lastElementChild.remove();
  }
}

function reward(amount, x, y, color) {
  xp += amount;
  xpEl.textContent = number(xp);
  updateLevel();
  addCombo();

  const pop = document.createElement("span");
  pop.className = "xp-pop";
  pop.textContent = `+${amount} pontos`;
  pop.style.setProperty("--x", `${x}px`);
  pop.style.setProperty("--y", `${y}px`);
  document.body.appendChild(pop);
  pop.addEventListener("animationend", () => pop.remove());

  for (let i = 0; i < 28; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 5.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: 2 + Math.random() * 4,
      color,
    });
  }
}

function rewardFromElement(element, amount, color) {
  const rect = element.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  reward(amount, x, y, color);
}

function drawParticles() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((particle) => particle.life > 0);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.04;
    particle.life -= 0.025;

    ctx.globalAlpha = Math.max(particle.life, 0);
    ctx.fillStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  requestAnimationFrame(drawParticles);
}

function renderGames() {
  const shuffled = [...games].sort(() => Math.random() - 0.5);

  gamesEl.innerHTML = shuffled
    .map((game) => {
      const initials = game.creator.slice(0, 2).toUpperCase();
      const won = wonGames.has(game.title);

      return `
        <article class="game-card" style="--accent: ${game.accent}">
          <div class="game-cover" aria-hidden="true">
            <iframe src="${game.cover}" title="Capa do jogo ${game.title}" loading="lazy" tabindex="-1"></iframe>
          </div>
          <div>
            <div class="creator">
              <span class="avatar">${initials}</span>
              <span>
                <strong>${game.creator}</strong>
                <small>${game.online} jogadores online</small>
              </span>
            </div>
            <h3>${game.title}</h3>
            <p>${game.description}</p>
            <div class="tags">
              <span>${game.genre}</span>
              <span>${game.votes} vitorias</span>
            </div>
          </div>
          <div class="card-actions">
            <a class="button ghost" href="${game.url}" target="_blank" rel="noopener noreferrer" data-action="play" data-play-reward="25" data-color="${game.accent}">Jogar +25</a>
            <button class="button like ${won ? "liked" : ""}" type="button" data-win="${game.title}" data-color="${game.accent}">
              ${won ? "Vencido" : "Ganhei"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderAd() {
  const ad = ads[activeAd];
  adCountEl.textContent = `${activeAd + 1}/${ads.length}`;
  adSlotEl.innerHTML = `
    <a class="ad" href="${ad.url}" target="_blank" rel="noopener noreferrer" style="--accent: ${ad.accent}" data-action="ad">
      <span class="ad-preview" aria-hidden="true">
        <iframe src="${ad.url}" title="Capa do destaque ${ad.title}" loading="lazy" tabindex="-1"></iframe>
      </span>
      <span class="badge">${ad.badge}</span>
      <div>
        <h3>${ad.title}</h3>
        <p>${ad.copy}</p>
      </div>
      <span class="button primary">Ver destaque</span>
    </a>
  `;
}

function simulateRoom() {
  const game = games[Math.floor(Math.random() * games.length)];
  game.online = Math.max(10, game.online + Math.floor(Math.random() * 7) - 2);
  if (Math.random() > 0.5) game.votes += 1;

  const onlineCreators = games.filter((item) => item.online > 20).length + Math.floor(Math.random() * 3);
  roomStatusEl.textContent = `Sala #204 - ${onlineCreators} criadores online`;

  renderGames();
  addActivity(activityMessages[Math.floor(Math.random() * activityMessages.length)]);
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-play-reward]");
  if (!target) return;

  if (target.id === "main-game-link" && myGameUrl.includes("Cole o link")) {
    event.preventDefault();
    addActivity("Troque o link do jogo no script.js para abrir seu projeto real.");
  }

  const amount = Number(target.dataset.playReward || 25);
  const color = target.dataset.color || "#18f2ff";

  rewardFromElement(target, amount, color);
  updateMission("play");
});

document.addEventListener("click", (event) => {
  const ad = event.target.closest('[data-action="ad"]');
  if (!ad) return;

  updateMission("ad");
});

gamesEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-win]");
  if (!button) return;

  const title = button.dataset.win;
  const game = games.find((item) => item.title === title);

  if (!game || wonGames.has(title)) {
    event.stopPropagation();
    return;
  }

  wonGames.add(title);
  game.votes += 1;
  rewardFromElement(button, 100, button.dataset.color || game.accent);
  button.classList.add("liked");
  button.textContent = "Vencido";
  addActivity(`Voce ganhou ${title} e recebeu 100 pontos.`);
  updateMission("like");
  renderGames();
});

document.querySelector("#boost-button").addEventListener("click", () => {
  addActivity("Seu jogo principal ganhou destaque temporario na sala.");
});

window.addEventListener("resize", resizeCanvas);

mainGameLinkEl.href = myGameUrl.includes("Cole o link") ? "#" : myGameUrl;
resizeCanvas();
xpEl.textContent = number(xp);
updateLevel();
renderGames();
renderAd();
activityMessages.slice(0, 4).forEach(addActivity);
drawParticles();

setInterval(() => {
  activeAd = (activeAd + 1) % ads.length;
  renderAd();
}, 4300);

setInterval(simulateRoom, 5200);
