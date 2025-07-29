const username = "vexn137"; // your GitHub username

const highlightsData = [
  "https://theruinedcrypt.netlify.app/",
  // Add more highlight URLs here
];

// Tab switching logic
document.querySelectorAll(".tab-button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const tab = btn.dataset.tab;
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    document.getElementById(tab).classList.add("active");
  });
});

// PROFILE

async function loadGitHubProfile() {
  const api = `https://api.github.com/users/${username}`;
  const res = await fetch(api);
  const data = await res.json();

  const bioEl = document.getElementById("bio");
  const bioText = data.bio || "No bio available.";

  document.getElementById("avatar").src = data.avatar_url;
  document.getElementById("name").textContent = data.name || data.login;
  bioEl.textContent = "";

  // Social links
  const socialHTML = `
    <a href="${data.html_url}" target="_blank">GitHub</a>
    ${data.blog ? ` | <a href="${data.blog}" target="_blank">Website</a>` : ""}
    ${data.twitter_username ? ` | <a href="https://twitter.com/${data.twitter_username}" target="_blank">Twitter</a>` : ""}
  `;
  document.getElementById("socials").innerHTML = socialHTML;

  // Typing animation for bio
  let i = 0;
  function typeWriter() {
    if (i < bioText.length) {
      bioEl.textContent += bioText.charAt(i);
      i++;
      setTimeout(typeWriter, 50);
    }
  }
  typeWriter();
}

// HIGHLIGHTS

async function fetchMetadata(url) {
  try {
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    const res = await fetch(proxyUrl);
    const data = await res.json();

    const parser = new DOMParser();
    const doc = parser.parseFromString(data.contents, "text/html");

    const title = doc.querySelector("title")?.textContent || "No title";
    const description = doc.querySelector('meta[name="description"]')?.content ||
                        doc.querySelector('meta[property="og:description"]')?.content ||
                        "No description available.";
    const image = doc.querySelector('meta[property="og:image"]')?.content || "";

    return { url, title, description, image };
  } catch (error) {
    console.error("Failed to fetch metadata for", url, error);
    return null;
  }
}

async function loadHighlights() {
  const container = document.getElementById("highlights");
  container.innerHTML = ""; // clear

  for (const url of highlightsData) {
    const meta = await fetchMetadata(url);
    if (!meta) continue;

    const imageUrl = meta.image || "https://via.placeholder.com/400x200?text=No+Image";

    const card = document.createElement("div");
    card.className = "highlight-card";
    card.innerHTML = `
      <div class="highlight-image" style="background-image: url('${imageUrl}');"></div>
      <div class="highlight-content">
        <h3>${meta.title}</h3>
        <p>${meta.description}</p>
        <a href="${meta.url}" target="_blank" class="highlight-button">🔗 Explore</a>
      </div>
    `;
    container.appendChild(card);
  }
}

// REPOSITORIES

async function loadGitHubRepos() {
  const reposApi = `https://api.github.com/users/${username}/repos?sort=updated`;
  const res = await fetch(reposApi);
  const repos = await res.json();
  const container = document.getElementById("repos");

  container.innerHTML = "";

  repos.forEach(repo => {
    const card = document.createElement("div");
    card.className = "repo";
    card.innerHTML = `
      <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>
      <p>${repo.description || "No description"}</p>
      <small>⭐ ${repo.stargazers_count} | Updated: ${new Date(repo.updated_at).toLocaleDateString()}</small>
    `;
    container.appendChild(card);
  });

  // Animate repo cards on scroll
  const revealElements = document.querySelectorAll(".repo");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealElements.forEach(el => observer.observe(el));
}


// Load all
loadGitHubProfile();
loadHighlights();
loadGitHubRepos();
