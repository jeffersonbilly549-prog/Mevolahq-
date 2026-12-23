/* ==================== MEVOLAHQ CORE STATE ==================== */
const STATE_KEY = "mevolahq_state_v1";

const DEFAULT_STATE = {
  loggedIn: false,
  currentUser: {
    username: "volt-x",
    bio: "CEO of MevolaHQ & glockfahm. Building the future for creators.",
    avatar: "",
    badge: "platinum", // none | silver | gold | diamond | platinum
    joined: "December 2026",
    isPrivate: false,
    links: [
      "https://youtube.com",
      "https://x.com"
    ]
  },
  users: [
    {
      username: "glockfahm",
      bio: "Official owner of MevolaHQ.",
      badge: "diamond",
      joined: "November 2026",
      online: true,
      isPrivate: false,
      iFollow: true,
      followsMe: true,
      nickname: "",
      readReceipts: true,
      muted: false,
      blocked: false,
      chatBg: ""
    },
    {
      username: "flawlessx",
      bio: "Producer of Mevola. Collab DMs open!",
      badge: "gold",
      joined: "December 2026",
      online: true,
      isPrivate: false,
      iFollow: true,
      followsMe: true,
      nickname: "",
      readReceipts: true,
      muted: false,
      blocked: false,
      chatBg: ""
    },
    {
      username: "tuff.vamp",
      bio: "Video editor & visual artist.",
      badge: "silver",
      joined: "December 2026",
      online: false,
      isPrivate: false,
      iFollow: false,
      followsMe: true,
      nickname: "",
      readReceipts: true,
      muted: false,
      blocked: false,
      chatBg: ""
    },
    {
      username: "nova_creates",
      bio: "Daily creator tips & edits.",
      badge: "none",
      joined: "December 2026",
      online: true,
      isPrivate: true,
      iFollow: false,
      followsMe: false,
      nickname: "",
      readReceipts: true,
      muted: false,
      blocked: false,
      chatBg: ""
    }
  ],
  requests: [
    {
      username: "shadow.clips",
      bio: "Private creator account requesting to chat.",
      badge: "silver",
      joined: "December 2026",
      message: "Hey! Would love to collaborate on a video edit."
    }
  ],
  stories: [
    {
      username: "glockfahm",
      text: "Welcome to MEVOLAHQ! Drop your creator links below.",
      music: "Mevola - FlawlessX"
    },
    {
      username: "flawlessx",
      text: "New beat pack out now for MevolaHQ creators!",
      music: "Midnight Neon - FlawlessX"
    }
  ],
  posts: [
    {
      id: 1,
      author: "glockfahm",
      title: "Official MevolaHQ Creator Launch",
      views: "14.2K",
      music: "Mevola - FlawlessX",
      filter: "cyber",
      mediaUrl: "",
      videoUrl: "https://youtube.com",
      mentions: "@volt-x",
      collab: "volt-x",
      actionLink: "https://github.com"
    },
    {
      id: 2,
      author: "flawlessx",
      title: "How I Edit High-Retention Videos",
      views: "8.9K",
      music: "Synth Wave - Nova",
      filter: "warm",
      mediaUrl: "",
      videoUrl: "",
      mentions: "@tuff.vamp",
      collab: "",
      actionLink: ""
    }
  ],
  chats: {
    glockfahm: [
      { sender: "them", text: "Welcome to MEVOLAHQ! Ready to build?", time: "10:12 AM" },
      { sender: "me", text: "100%! The creator hub is live.", time: "10:14 AM" }
    ],
    flawlessx: [
      { sender: "them", text: "Yo! Let's collab on the next creator showcase.", time: "Yesterday" }
    ]
  }
};

let appState = loadState();
let activeChatPeer = null;
let currentFeedTab = "all";
let wizardState = { step: 1, type: "post", mediaData: "", coverData: "" };
let selectedProfileBadge = appState.currentUser.badge || "none";
let tempEditLinks = [...appState.currentUser.links];
let settingsStack = [];

function loadState() {
  try {
    const saved = localStorage.getItem(STATE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(DEFAULT_STATE);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify(appState));
}

/* ==================== INITIALIZATION ==================== */
document.addEventListener("DOMContentLoaded", () => {
  initAuthEvents();
  initNavigation();
  initCreateWizard();
  initInboxAndChat();
  initProfileAndSettings();

  if (appState.loggedIn) {
    showMainApp();
  }
});

function showMainApp() {
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("main-app").classList.remove("hidden");
  renderAll();
}

function renderAll() {
  renderHomeFeed();
  renderExploreUsers();
  renderInbox();
  renderProfile();
}

/* ==================== AUTH & DICE USERNAME GENERATOR ==================== */
function initAuthEvents() {
  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const isEmail = tab.dataset.method === "email";
      document.getElementById("email-login-form").classList.toggle("hidden", !isEmail);
      document.getElementById("phone-login-form").classList.toggle("hidden", isEmail);
    });
  });

  document.getElementById("email-login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    proceedToUsername(email.split("@")[0]);
  });

  document.getElementById("send-otp-btn").addEventListener("click", () => {
    const phone = document.getElementById("auth-phone").value.trim();
    if (!phone) return alert("Enter your phone number first.");
    document.getElementById("otp-row").classList.remove("hidden");
    document.getElementById("send-otp-btn").classList.add("hidden");
    document.getElementById("verify-otp-btn").classList.remove("hidden");
    alert("OTP sent! Enter any 6 digits (e.g. 123456) to verify.");
  });

  document.getElementById("phone-login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const otp = document.getElementById("auth-otp").value.trim();
    if (otp.length < 4) return alert("Please enter the OTP code.");
    proceedToUsername("creator");
  });

  document.getElementById("dice-username-btn").addEventListener("click", () => {
    const generated = generateUniqueUsername();
    document.getElementById("signup-username").value = generated;
    document.getElementById("username-status").textContent = `✓ @${generated} is available!`;
  });

  document.getElementById("finish-signup-btn").addEventListener("click", () => {
    const raw = document.getElementById("signup-username").value.trim().toLowerCase();
    const valid = /^[a-z0-9._]{3,20}$/.test(raw);
    if (!valid) {
      document.getElementById("username-status").textContent =
        "Use 3–20 letters, numbers, dots (.), or underscores (_) with no spaces.";
      return;
    }
    const taken = appState.users.some((u) => u.username.toLowerCase() === raw);
    if (taken) {
      document.getElementById("username-status").textContent = "That username is already taken. Try the dice!";
      return;
    }

    appState.currentUser.username = raw;
    appState.loggedIn = true;
    saveState();
    showMainApp();
  });
}

window.proceedToUsername = function (seed) {
  document.getElementById("auth-step-1").classList.add("hidden");
  document.getElementById("auth-step-2").classList.remove("hidden");
  const cleanSeed = seed.toLowerCase().replace(/[^a-z0-9._]/g, "") || "tuff.vamp";
  document.getElementById("signup-username").value = cleanSeed;
  document.getElementById("username-status").textContent = "Tap the dice icon to roll a random unused username.";
};

function generateUniqueUsername() {
  const wordsA = ["tuff", "volt", "nova", "cyber", "glock", "vamp", "echo", "apex", "zen", "hyper"];
  const wordsB = ["vamp", "hq", "edits", "clips", "wave", "flow", "x", "creator", "star", "core"];
  const sep = ["", ".", "_"];
  let candidate = "";

  do {
    const a = wordsA[Math.floor(Math.random() * wordsA.length)];
    const b = wordsB[Math.floor(Math.random() * wordsB.length)];
    const s = sep[Math.floor(Math.random() * sep.length)];
    const num = Math.random() > 0.45 ? Math.floor(10 + Math.random() * 899) : "";
    candidate = `${a}${s}${b}${num}`;
  } while (appState.users.some((u) => u.username === candidate));

  return candidate;
}

/* ==================== BOTTOM NAVIGATION ==================== */
function initNavigation() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const target = btn.dataset.target;
      document.querySelectorAll(".app-page").forEach((p) => p.classList.remove("active"));
      document.getElementById(target).classList.add("active");
    });
  });

  document.querySelectorAll(".pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      currentFeedTab = pill.dataset.feed;
      renderHomeFeed();
    });
  });
}

window.openQuickMenu = function (context) {
  if (context === "home") {
    alert("Home Feed Options:\n• Grid Layout Active\n• Creator Video Links Enabled\n• Auto-Filter: " + currentFeedTab.toUpperCase());
  } else {
    alert("Explore Options:\n• Showing Suggested Creators\n• Mutual Follow Required to Unlock Direct Chat");
  }
};

/* ==================== HOME FEED GRID ==================== */
function renderHomeFeed() {
  const grid = document.getElementById("home-posts-grid");
  grid.innerHTML = "";

  let filtered = appState.posts;
  if (currentFeedTab === "following") {
    const followingSet = new Set(appState.users.filter((u) => u.iFollow).map((u) => u.username));
    followingSet.add(appState.currentUser.username);
    filtered = appState.posts.filter((p) => followingSet.has(p.author));
  } else if (currentFeedTab === "collabs") {
    filtered = appState.posts.filter((p) => p.collab && p.collab.trim() !== "");
  }

  filtered.forEach((post) => {
    const card = document.createElement("div");
    card.className = "post-card";
    const filterLabel = post.filter && post.filter !== "none" ? `<span class="post-filter-tag">${post.filter}</span>` : "";
    const thumbVisual = post.mediaUrl
      ? `<img src="${post.mediaUrl}" alt="Post cover" />`
      : `<div style="font-size:2.4rem;">🎬</div>`;

    card.innerHTML = `
      <div class="post-thumb">
        ${thumbVisual}
        ${filterLabel}
        <span class="post-views-badge">▶ ${post.views}</span>
      </div>
      <div class="post-info">
        <div class="post-title">${escapeHtml(post.title || "Untitled Creator Post")}</div>
        <div class="post-author">@${escapeHtml(post.author)}${post.collab ? ` × @${escapeHtml(post.collab)}` : ""}</div>
        ${post.music ? `<div class="post-music">🎵 ${escapeHtml(post.music)}</div>` : ""}
        ${post.videoUrl ? `<a class="post-link-chip" href="${escapeHtml(post.videoUrl)}" target="_blank">🔗 Watch Video URL</a>` : ""}
        ${post.actionLink ? `<a class="post-link-chip" href="${escapeHtml(post.actionLink)}" target="_blank">↗ Open Link</a>` : ""}
      </div>
    `;
    grid.appendChild(card);
  });
}

/* ==================== MULTI-STEP POST & STORY WIZARD ==================== */
function initCreateWizard() {
  document.getElementById("open-create-btn").addEventListener("click", () => {
    wizardState = { step: 1, type: "post", mediaData: "", coverData: "" };
    resetWizardInputs();
    updateWizardUI();
    openModal("create-wizard-modal");
  });

  document.getElementById("cancel-wizard-btn").addEventListener("click", () => {
    closeModal("create-wizard-modal");
  });

  document.getElementById("wiz-back-btn").addEventListener("click", () => {
    if (wizardState.step > 1) {
      wizardState.step--;
      updateWizardUI();
    }
  });

  document.getElementById("wiz-next-btn").addEventListener("click", () => {
    const maxStep = wizardState.type === "story" ? 3 : 4;
    if (wizardState.step < maxStep) {
      wizardState.step++;
      updateWizardUI();
    } else {
      publishCreation();
    }
  });

  document.getElementById("wiz-media-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    document.getElementById("wiz-file-name").textContent = `Selected: ${file.name}`;
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => (wizardState.mediaData = reader.result);
      reader.readAsDataURL(file);
    }
  });

  document.getElementById("wiz-cover-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => (wizardState.coverData = reader.result);
    reader.readAsDataURL(file);
  });
}

window.selectCreateType = function (type) {
  wizardState.type = type;
  wizardState.step = 2;
  updateWizardUI();
};

function updateWizardUI() {
  const maxStep = wizardState.type === "story" ? 3 : 4;
  document.getElementById("wizard-title").textContent =
    wizardState.step === 1 ? "Create New" : wizardState.type === "story" ? "New Story" : "New Post";
  document.getElementById("wizard-step-indicator").textContent = `Step ${wizardState.step}/${maxStep}`;

  for (let i = 1; i <= 4; i++) {
    document.getElementById(`wiz-step-${i}`).classList.toggle("hidden", i !== wizardState.step);
  }

  document.getElementById("wiz-back-btn").classList.toggle("hidden", wizardState.step <= 1);
  const nextBtn = document.getElementById("wiz-next-btn");
  nextBtn.classList.toggle("hidden", wizardState.step === 1);
  nextBtn.textContent = wizardState.step === maxStep ? "Publish" : "Next";
}

function resetWizardInputs() {
  ["wiz-video-url", "wiz-music", "wiz-gif", "wiz-mentions", "wiz-action-link", "wiz-post-title", "wiz-collab"].forEach(
    (id) => (document.getElementById(id).value = "")
  );
  document.getElementById("wiz-file-name").textContent = "";
  document.getElementById("wiz-filter").value = "none";
}

function publishCreation() {
  const music = document.getElementById("wiz-music").value.trim();
  const gif = document.getElementById("wiz-gif").value.trim();
  const mentions = document.getElementById("wiz-mentions").value.trim();

  if (wizardState.type === "story") {
    appState.stories.unshift({
      username: appState.currentUser.username,
      text: `${gif ? gif + " " : ""}${mentions ? "With " + mentions : "New Story Update!"}`,
      music: music,
      mediaUrl: wizardState.mediaData
    });
    saveState();
    renderInbox();
    closeModal("create-wizard-modal");
    alert("Story published! View it in Inbox with the sparkling ring.");
    return;
  }

  const newPost = {
    id: Date.now(),
    author: appState.currentUser.username,
    title: document.getElementById("wiz-post-title").value.trim() || "Creator Upload",
    views: "1",
    music: music,
    filter: document.getElementById("wiz-filter").value,
    mediaUrl: wizardState.coverData || wizardState.mediaData,
    videoUrl: document.getElementById("wiz-video-url").value.trim(),
    mentions: mentions,
    collab: document.getElementById("wiz-collab").value.trim().replace(/^@/, ""),
    actionLink: document.getElementById("wiz-action-link").value.trim()
  };

  appState.posts.unshift(newPost);
  saveState();
  renderHomeFeed();
  renderProfile();
  closeModal("create-wizard-modal");
}

/* ==================== EXPLORE & MUTUAL FOLLOW LOGIC ==================== */
function renderExploreUsers(query = "") {
  const list = document.getElementById("explore-users-list");
  list.innerHTML = "";

  const filtered = appState.users.filter(
    (u) => !u.blocked && u.username.toLowerCase().includes(query.toLowerCase())
  );

  filtered.forEach((user) => {
    const row = document.createElement("div");
    row.className = "creator-row-card";

    let btnText = "Follow";
    let btnClass = "follow-state-btn";
    if (user.iFollow && user.followsMe) {
      btnText = "Message";
      btnClass += " message";
    } else if (user.iFollow) {
      btnText = "Following";
      btnClass += " following";
    }

    row.innerHTML = `
      <div class="creator-meta">
        <div class="avatar-circle">${user.username[0].toUpperCase()}</div>
        <div>
          <strong>@${escapeHtml(user.username)} ${renderBadgeHtml(user.badge)}</strong>
          <p style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(user.bio)}</p>
        </div>
      </div>
      <button class="${btnClass}">${btnText}</button>
    `;

    row.querySelector("button").addEventListener("click", () => {
      if (user.iFollow && user.followsMe) {
        openChatRoom(user.username);
      } else if (!user.iFollow) {
        user.iFollow = true;
        saveState();
        renderExploreUsers(document.getElementById("explore-search-input").value);
        // Simulate creator accepting & following back shortly
        setTimeout(() => {
          user.followsMe = true;
          if (!appState.chats[user.username]) {
            appState.chats[user.username] = [
              { sender: "them", text: `Hey @${appState.currentUser.username}! Thanks for following back.`, time: "Just now" }
            ];
          }
          saveState();
          renderExploreUsers(document.getElementById("explore-search-input").value);
          renderInbox();
          renderProfile();
        }, 1200);
      }
    });

    list.appendChild(row);
  });
}

document.addEventListener("input", (e) => {
  if (e.target.id === "explore-search-input") {
    renderExploreUsers(e.target.value);
  }
  if (e.target.id === "inbox-search-input") {
    renderInbox(e.target.value);
  }
});

/* ==================== INBOX, STORIES, REQUESTS & CHAT ==================== */
function initInboxAndChat() {
  document.getElementById("open-requests-btn").addEventListener("click", () => {
    renderRequestsModal();
    openModal("requests-modal");
  });

  document.getElementById("close-chat-btn").addEventListener("click", () => {
    document.getElementById("chat-room-overlay").classList.add("hidden");
    activeChatPeer = null;
  });

  document.getElementById("toggle-chat-tools").addEventListener("click", () => {
    document.getElementById("chat-tools-drawer").classList.toggle("hidden");
  });

  document.getElementById("send-chat-btn").addEventListener("click", sendTextMessage);
  document.getElementById("chat-message-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendTextMessage();
  });

  document.getElementById("chat-file-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file || !activeChatPeer) return;
    pushMessage(activeChatPeer, `📎 Shared file: ${file.name}`);
  });

  document.getElementById("chat-bg-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file || !activeChatPeer) return;
    const reader = new FileReader();
    reader.onload = () => {
      const peer = getPeer(activeChatPeer);
      peer.chatBg = reader.result;
      saveState();
      document.getElementById("chat-messages-area").style.backgroundImage = `url('${reader.result}')`;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("record-audio-btn").addEventListener("click", () => {
    if (!activeChatPeer) return;
    pushMessage(activeChatPeer, "🎙️ Voice Note (0:06) ▶ ılılıllı");
  });

  // Open Message Settings when tapping peer header in chat
  document.getElementById("chat-user-header-info").addEventListener("click", openMessageSettings);

  document.getElementById("save-nickname-btn").addEventListener("click", () => {
    const peer = getPeer(activeChatPeer);
    if (!peer) return;
    peer.nickname = document.getElementById("ms-nickname-input").value.trim();
    saveState();
    document.getElementById("chat-peer-name").textContent = peer.nickname || `@${peer.username}`;
    renderInbox();
    alert("Nickname updated!");
  });

  document.getElementById("ms-read-receipts").addEventListener("change", (e) => {
    const peer = getPeer(activeChatPeer);
    if (peer) {
      peer.readReceipts = e.target.checked;
      saveState();
      renderChatMessages();
    }
  });

  document.getElementById("ms-mute-toggle").addEventListener("change", (e) => {
    const peer = getPeer(activeChatPeer);
    if (peer) {
      peer.muted = e.target.checked;
      saveState();
      renderInbox();
    }
  });

  document.getElementById("ms-copy-url-btn").addEventListener("click", () => {
    const url = `https://mevolahq.com{activeChatPeer}`;
    navigator.clipboard?.writeText(url);
    alert(`Copied profile URL: ${url}`);
  });

  document.getElementById("ms-block-btn").addEventListener("click", () => {
    const peer = getPeer(activeChatPeer);
    if (!peer) return;
    peer.blocked = true;
    saveState();
    closeModal("message-settings-modal");
    document.getElementById("chat-room-overlay").classList.add("hidden");
    renderAll();
    alert(`@${peer.username} has been blocked.`);
  });

  document.getElementById("ms-report-btn").addEventListener("click", () => {
    const reason = prompt(`Why are you reporting @${activeChatPeer}? (Spam, Harassment, Impersonation)`);
    if (reason) {
      alert(`Report submitted to MevolaHQ Safety Team. Thank you.`);
    }
  });
}

function renderInbox(search = "") {
  // Red dot on Requests button
  const redDot = document.getElementById("requests-red-dot");
  redDot.classList.toggle("hidden", appState.requests.length === 0);

  // Sparkling Stories Row
  const storiesBar = document.getElementById("inbox-stories-bar");
  storiesBar.innerHTML = "";
  appState.stories.forEach((story) => {
    const bubble = document.createElement("div");
    bubble.className = "story-bubble";
    bubble.innerHTML = `
      <div class="story-ring-sparkle">
        <div class="story-inner">${story.username[0].toUpperCase()}</div>
      </div>
      <span>@${escapeHtml(story.username)}</span>
    `;
    bubble.addEventListener("click", () => {
      document.getElementById("story-viewer-user").textContent = `@${story.username}`;
      document.getElementById("story-viewer-content").innerHTML = `
        ${story.mediaUrl ? `<img src="${story.mediaUrl}" style="max-height:180px;border-radius:10px;" />` : ""}
        <p style="font-size:1.05rem;font-weight:600;">${escapeHtml(story.text)}</p>
        ${story.music ? `<small style="color:var(--accent-blue);">🎵 ${escapeHtml(story.music)}</small>` : ""}
      `;
      openModal("story-viewer-modal");
    });
    storiesBar.appendChild(bubble);
  });

  // Mutual Follows Chat List
  const chatList = document.getElementById("inbox-chat-list");
  chatList.innerHTML = "";

  const mutuals = appState.users.filter(
    (u) =>
      !u.blocked &&
      u.iFollow &&
      u.followsMe &&
      (u.username.toLowerCase().includes(search.toLowerCase()) ||
        (u.nickname && u.nickname.toLowerCase().includes(search.toLowerCase())))
  );

  if (mutuals.length === 0) {
    chatList.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:20px;">No mutual followers found. Follow creators in Explore to unlock chat!</p>`;
    return;
  }

  mutuals.forEach((user) => {
    const history = appState.chats[user.username] || [];
    const lastMsg = history.length ? history[history.length - 1].text : "Tap to start chatting";
    const row = document.createElement("div");
    row.className = "chat-row";
    row.innerHTML = `
      <div class="creator-meta">
        <div class="chat-avatar-wrap">
          <div class="avatar-circle">${user.username[0].toUpperCase()}</div>
          ${user.online ? `<span class="online-dot"></span>` : ""}
        </div>
        <div>
          <strong>${escapeHtml(user.nickname || "@" + user.username)} ${user.muted ? "🔕" : ""}</strong>
          <p style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(lastMsg)}</p>
        </div>
      </div>
      <span style="color:var(--accent-blue);font-size:0.8rem;">Open →</span>
    `;
    row.addEventListener("click", () => openChatRoom(user.username));
    chatList.appendChild(row);
  });
}

function renderRequestsModal() {
  const container = document.getElementById("requests-list-body");
  container.innerHTML = "";

  if (appState.requests.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted);">No pending message requests.</p>`;
    return;
  }

  appState.requests.forEach((req, idx) => {
    const item = document.createElement("div");
    item.className = "creator-row-card";
    item.innerHTML = `
      <div>
        <strong>@${escapeHtml(req.username)} ${renderBadgeHtml(req.badge)}</strong>
        <p style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">"${escapeHtml(req.message)}"</p>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn-small" data-act="allow">Allow</button>
        <button class="btn-outline" data-act="decline">Ignore</button>
      </div>
    `;

    item.querySelector('[data-act="allow"]').addEventListener("click", () => {
      const allow = confirm(`Allow @${req.username} into your Inbox?`);
      if (!allow) return;
      appState.users.push({
        username: req.username,
        bio: req.bio,
        badge: req.badge,
        joined: req.joined,
        online: true,
        isPrivate: true,
        iFollow: true,
        followsMe: true,
        nickname: "",
        readReceipts: true,
        muted: false,
        blocked: false,
        chatBg: ""
      });
      appState.chats[req.username] = [{ sender: "them", text: req.message, time: "Now" }];
      appState.requests.splice(idx, 1);
      saveState();
      renderRequestsModal();
      renderInbox();
      renderProfile();
    });

    item.querySelector('[data-act="decline"]').addEventListener("click", () => {
      appState.requests.splice(idx, 1);
      saveState();
      renderRequestsModal();
      renderInbox();
    });

    container.appendChild(item);
  });
}

function openChatRoom(username) {
  activeChatPeer = username;
  const peer = getPeer(username);
  if (!peer) return;

  document.getElementById("chat-peer-avatar").textContent = peer.username[0].toUpperCase();
  document.getElementById("chat-peer-name").textContent = peer.nickname || `@${peer.username}`;
  document.getElementById("chat-peer-online").classList.toggle("hidden", !peer.online);
  document.getElementById("chat-peer-status").textContent = `${peer.online ? "Active now" : "Offline"} • Tap for info`;

  const msgArea = document.getElementById("chat-messages-area");
  msgArea.style.backgroundImage = peer.chatBg ? `url('${peer.chatBg}')` : "none";

  document.getElementById("chat-room-overlay").classList.remove("hidden");
  renderChatMessages();
}

function renderChatMessages() {
  const peer = getPeer(activeChatPeer);
  const msgArea = document.getElementById("chat-messages-area");
  msgArea.innerHTML = "";

  const history = appState.chats[activeChatPeer] || [];
  history.forEach((m) => {
    const bubble = document.createElement("div");
    bubble.className = `msg-bubble ${m.sender}`;
    const receipt = m.sender === "me" && peer?.readReceipts ? " • Seen" : "";
    bubble.innerHTML = `
      ${escapeHtml(m.text)}
      <span class="msg-meta">${m.time}${receipt}</span>
    `;
    msgArea.appendChild(bubble);
  });
  msgArea.scrollTop = msgArea.scrollHeight;
}

function sendTextMessage() {
  const input = document.getElementById("chat-message-input");
  const text = input.value.trim();
  if (!text || !activeChatPeer) return;
  input.value = "";
  pushMessage(activeChatPeer, text);
}

function pushMessage(peerUsername, text) {
  if (!appState.chats[peerUsername]) appState.chats[peerUsername] = [];
  appState.chats[peerUsername].push({
    sender: "me",
    text,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();
  renderChatMessages();
  renderInbox();
}

window.sendQuickGif = function () {
  if (!activeChatPeer) return;
  pushMessage(activeChatPeer, "👾 [GIF: Creator Energy 🚀]");
};

window.startCall = function (type) {
  alert(`Starting Live ${type} Call with @${activeChatPeer}...`);
};

function openMessageSettings() {
  const peer = getPeer(activeChatPeer);
  if (!peer) return;
  document.getElementById("ms-username").innerHTML = `@${escapeHtml(peer.username)} ${renderBadgeHtml(peer.badge)}`;
  document.getElementById("ms-joined").textContent = `Joined ${peer.joined}`;
  document.getElementById("ms-nickname-input").value = peer.nickname || "";
  document.getElementById("ms-read-receipts").checked = peer.readReceipts;
  document.getElementById("ms-mute-toggle").checked = peer.muted;
  openModal("message-settings-modal");
}

function getPeer(username) {
  return appState.users.find((u) => u.username === username);
}

/* ==================== PROFILE, SOCIAL LINK PARSER & BADGES ==================== */
function initProfileAndSettings() {
  document.getElementById("profile-dots-btn").addEventListener("click", () => {
    document.getElementById("edit-username-input").value = appState.currentUser.username;
    document.getElementById("edit-bio-input").value = appState.currentUser.bio;
    selectedProfileBadge = appState.currentUser.badge;
    tempEditLinks = [...appState.currentUser.links];
    updateBadgeSelectorUI();
    renderEditLinksList();
    openModal("edit-profile-modal");
  });

  document.querySelectorAll(".tier-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedProfileBadge = btn.dataset.tier;
      updateBadgeSelectorUI();
    });
  });

  document.getElementById("add-social-btn").addEventListener("click", () => {
    const val = document.getElementById("add-social-url-input").value.trim();
    if (!val) return;
    tempEditLinks.push(val);
    document.getElementById("add-social-url-input").value = "";
    renderEditLinksList();
  });

  document.getElementById("edit-avatar-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      appState.currentUser.avatar = reader.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("save-profile-btn").addEventListener("click", () => {
    const newUser = document.getElementById("edit-username-input").value.trim().toLowerCase();
    if (/^[a-z0-9._-]{3,20}$/.test(newUser)) {
      appState.currentUser.username = newUser;
    }
    appState.currentUser.bio = document.getElementById("edit-bio-input").value.trim();
    appState.currentUser.badge = selectedProfileBadge;
    appState.currentUser.links = [...tempEditLinks];
    saveState();
    renderProfile();
    renderHomeFeed();
    closeModal("edit-profile-modal");
  });

  // Cogwheel Settings Modal
  document.getElementById("open-cogwheel-btn").addEventListener("click", () => {
    settingsStack = ["root"];
    renderSettingsScreen("root");
    openModal("settings-modal");
  });

  document.getElementById("settings-back-btn").addEventListener("click", () => {
    if (settingsStack.length > 1) {
      settingsStack.pop();
      renderSettingsScreen(settingsStack[settingsStack.length - 1]);
    }
  });
}

function updateBadgeSelectorUI() {
  document.querySelectorAll(".tier-btn").forEach((b) => {
    b.classList.toggle("selected", b.dataset.tier === selectedProfileBadge);
  });
}

function renderEditLinksList() {
  const list = document.getElementById("edit-links-list");
  list.innerHTML = "";
  tempEditLinks.forEach((url, idx) => {
    const parsed = parseSocialUrl(url);
    const chip = document.createElement("span");
    chip.className = "social-link-pill";
    chip.innerHTML = `${parsed.icon} ${escapeHtml(parsed.label)} <strong style="cursor:pointer;margin-left:4px;">✕</strong>`;
    chip.querySelector("strong").addEventListener("click", () => {
      tempEditLinks.splice(idx, 1);
      renderEditLinksList();
    });
    list.appendChild(chip);
  });
}

function parseSocialUrl(rawUrl) {
  const lower = rawUrl.toLowerCase();
  const cleanPath = rawUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const handle = cleanPath.split("/").filter(Boolean).pop() || cleanPath;

  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return { icon: "▶️", label: handle };
  if (lower.includes("instagram.com")) return { icon: "📸", label: handle };
  if (lower.includes("facebook.com")) return { icon: "📘", label: handle };
  if (lower.includes("whatsapp.com") || lower.includes("wa.me")) return { icon: "💬", label: handle };
  if (lower.includes("x.com") || lower.includes("twitter.com")) return { icon: "✖️", label: handle };
  if (lower.includes("twitch.tv")) return { icon: "🎮", label: handle };
  if (lower.includes("discord.gg") || lower.includes("discord.com")) return { icon: "🎧", label: handle };
  if (lower.includes("reddit.com")) return { icon: "👽", label: handle };

  // Custom non-listed URL displays as-is
  return { icon: "🔗", label: rawUrl };
}

function renderBadgeHtml(tier) {
  if (tier === "silver") return `<span class="verification-badge badge-silver">👑 Silver Crown</span>`;
  if (tier === "gold") return `<span class="verification-badge badge-gold">👑 Gold Crown</span>`;
  if (tier === "diamond") return `<span class="verification-badge badge-diamond">💎 Diamond Crown</span>`;
  if (tier === "platinum") return `<span class="verification-badge badge-platinum">♾️ Platinum</span>`;
  return "";
}

function renderProfile() {
  const u = appState.currentUser;
  document.getElementById("profile-top-username").textContent = `@${u.username}`;
  document.getElementById("profile-display-name").textContent = `@${u.username}`;
  document.getElementById("profile-badge-display").innerHTML = renderBadgeHtml(u.badge);

  // Format @mentions inside bio
  const bioFormatted = escapeHtml(u.bio).replace(/(@[a-zA-Z0-9._-]+)/g, `<span style="color:var(--accent-blue);">$1</span>`);
  document.getElementById("profile-bio-text").innerHTML = bioFormatted;

  // Profile avatar & Bottom Nav avatar swap
  const img = document.getElementById("profile-avatar-img");
  const placeholder = document.getElementById("profile-avatar-placeholder");
  const navIconWrap = document.getElementById("nav-profile-icon-wrap");

  if (u.avatar) {
    img.src = u.avatar;
    img.classList.remove("hidden");
    placeholder.classList.add("hidden");
    navIconWrap.innerHTML = `<img src="${u.avatar}" alt="Me" />`;
  } else {
    img.classList.add("hidden");
    placeholder.classList.remove("hidden");
  }

  // Render formatted social links
  const linksBox = document.getElementById("profile-links-container");
  linksBox.innerHTML = "";
  u.links.forEach((url) => {
    const parsed = parseSocialUrl(url);
    const a = document.createElement("a");
    a.className = "social-link-pill";
    a.href = url.startsWith("http") ? url : `https://${url}`;
    a.target = "_blank";
    a.innerHTML = `<span>${parsed.icon}</span><span>${escapeHtml(parsed.label)}</span>`;
    linksBox.appendChild(a);
  });

  // Stats
  const myPosts = appState.posts.filter((p) => p.author === u.username);
  document.getElementById("stat-posts").textContent = myPosts.length;
  document.getElementById("stat-followers").textContent = appState.users.filter((x) => x.followsMe).length;
  document.getElementById("stat-following").textContent = appState.users.filter((x) => x.iFollow).length;

  // My Posts Grid
  const grid = document.getElementById("profile-posts-grid");
  grid.innerHTML = "";
  myPosts.forEach((post) => {
    const card = document.createElement("div");
    card.className = "post-card";
    card.innerHTML = `
      <div class="post-thumb">
        ${post.mediaUrl ? `<img src="${post.mediaUrl}" />` : `<div style="font-size:2rem;">🎬</div>`}
        <span class="post-views-badge">▶ ${post.views}</span>
      </div>
      <div class="post-info">
        <div class="post-title">${escapeHtml(post.title)}</div>
      </div>
    `;
    grid.appendChild(card);
  });
}

/* ==================== NESTED COGWHEEL SETTINGS TREE ==================== */
function renderSettingsScreen(view) {
  const title = document.getElementById("settings-modal-title");
  const body = document.getElementById("settings-dynamic-body");
  const backBtn = document.getElementById("settings-back-btn");

  backBtn.classList.toggle("hidden", settingsStack.length <= 1);
  body.innerHTML = "";

  if (view === "root") {
    title.textContent = "Settings";
    addNavRow(body, "1. Settings & privacy", () => navigateSettings("privacy"));
    addNavRow(body, "2. Help & support", () =>
      alert("MevolaHQ Creator Support\nNeed help? Contact support@mevolahq.com or message @glockfahm.")
    );
    addNavRow(body, "3. Add account", () => {
      closeModal("settings-modal");
      document.getElementById("main-app").classList.add("hidden");
      document.getElementById("auth-screen").classList.remove("hidden");
      document.getElementById("auth-step-1").classList.remove("hidden");
      document.getElementById("auth-step-2").classList.add("hidden");
    });
    addNavRow(body, "4. Log out", () => {
      appState.loggedIn = false;
      saveState();
      location.reload();
    });
  } else if (view === "privacy") {
    title.textContent = "Settings & Privacy";
    addNavRow(body, "I. General setting", () => navigateSettings("general"));
    addNavRow(body, "II. Language", () => alert("Current Language: English (US)"));
    addNavRow(body, "III. Data saver", () => alert("Data Saver mode toggled."));
    addNavRow(body, "IV. Community standards and legal policies", () => navigateSettings("legal"));
  } else if (view === "general") {
    title.textContent = "General Settings";
    const items = [
      "Family center",
      "Content preferences",
      "Accessibility",
      "Time management",
      "Profile locking",
      "Stories",
      "Post",
      "Professional mode",
      "Profile details"
    ];
    items.forEach((label) => {
      if (label === "Profile locking") {
        const row = document.createElement("div");
        row.className = "setting-toggle-row";
        row.innerHTML = `
          <span>Profile locking (${appState.currentUser.isPrivate ? "Private" : "Public"})</span>
          <input type="checkbox" ${appState.currentUser.isPrivate ? "checked" : ""} />
        `;
        row.querySelector("input").addEventListener("change", (e) => {
          appState.currentUser.isPrivate = e.target.checked;
          saveState();
          renderSettingsScreen("general");
        });
        body.appendChild(row);
      } else {
        addNavRow(body, label, () => alert(`${label}: Configured for @${appState.currentUser.username}.`));
      }
    });
  } else if (view === "legal") {
    title.textContent = "Community Standards & Policies";
    addNavRow(body, "Terms of services", () => alert("MevolaHQ Terms of Service: Respect creators and original content."));
    addNavRow(body, "Privacy policy", () => alert("Privacy Policy: Your chats, read receipts, and profile locking stay under your control."));
    addNavRow(body, "Community standards", () => alert("Community Standards: Zero tolerance for harassment, spam, or stolen content."));
    addNavRow(body, "About", () =>
      alert("MEVOLAHQ v1.0\n\nA creator hub built to connect and support content creators.\nOwned by: glockfahm\nCEO: volt-x")
    );
  }
}

function navigateSettings(nextView) {
  settingsStack.push(nextView);
  renderSettingsScreen(nextView);
}

function addNavRow(container, label, onClick) {
  const btn = document.createElement("button");
  btn.className = "settings-nav-item";
  btn.innerHTML = `<span>${label}</span><span>›</span>`;
  btn.addEventListener("click", onClick);
  container.appendChild(btn);
}

/* ==================== HELPERS ==================== */
window.openModal = function (id) {
  document.getElementById(id).classList.remove("hidden");
};

window.closeModal = function (id) {
  document.getElementById(id).classList.add("hidden");
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
