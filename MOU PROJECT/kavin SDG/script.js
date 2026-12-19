// ============================================
// Pasumai Payanam - JavaScript
// 1st Year Student Project
// ============================================

// Helper to show a short message box
function showNotice(elementId, text) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = text;
  el.style.display = "block";
}

// Helper for photo upload preview (returns data URL via callback)
function setupPhotoPreview(inputId, previewElId, onImageLoaded) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewElId);
  if (!input || !preview) return;

  input.addEventListener("change", function () {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const dataUrl = e.target.result;
      preview.innerHTML = `<img src="${dataUrl}" alt="Uploaded photo">`;
      if (onImageLoaded) onImageLoaded(dataUrl);
    };
    reader.readAsDataURL(file);
  });
}

// Safe localStorage helpers
function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Ignore storage quota errors in demo mode
  }
}

// --------------------------------------------
// 0. Login -> Sign Up -> Main Platform & Option Buttons
// --------------------------------------------
const loginScreen = document.getElementById("loginScreen");
const signupScreen = document.getElementById("signupScreen");
const mainApp = document.getElementById("mainApp");
const loginError = document.getElementById("loginError");
const loggedUserBadge = document.getElementById("loggedUserBadge");

let registeredUsers = loadData("pp_users", [
  { name: "Selvam K.", role: "Farmer", mobile: "9876543210", location: "Thanjavur, Tamil Nadu", password: "1234" }
]);

function showAuthScreen(screenName) {
  loginScreen.style.display = screenName === "login" ? "flex" : "none";
  signupScreen.style.display = screenName === "signup" ? "flex" : "none";
  mainApp.style.display = screenName === "app" ? "block" : "none";
}

function openMainApp(user) {
  loggedUserBadge.textContent = user.name + " (" + user.role + ")";
  showAuthScreen("app");
  openOptionPanel("problem");
}

function openOptionPanel(targetId) {
  document.querySelectorAll(".app-panel").forEach(function (sec) {
    sec.style.display = sec.id === targetId ? "block" : "none";
  });
  document.querySelectorAll("#optionBar .option-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.target === targetId);
  });
}

document.getElementById("goToSignupBtn").addEventListener("click", function () {
  loginError.style.display = "none";
  showAuthScreen("signup");
});

document.getElementById("goToLoginBtn").addEventListener("click", function () {
  showAuthScreen("login");
});

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const mobile = document.getElementById("loginMobile").value.trim();
  const pass = document.getElementById("loginPassword").value.trim();

  const found = registeredUsers.find(function (u) {
    return u.mobile === mobile && u.password === pass;
  });

  if (!found) {
    loginError.textContent = "Invalid mobile number or password. Try demo: 9876543210 / 1234 or Sign Up.";
    loginError.style.display = "block";
    return;
  }

  loginError.style.display = "none";
  openMainApp(found);
});

document.getElementById("signupForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const newUser = {
    name: document.getElementById("signupName").value.trim(),
    role: document.getElementById("signupRole").value,
    mobile: document.getElementById("signupMobile").value.trim(),
    location: document.getElementById("signupLocation").value.trim(),
    password: document.getElementById("signupPassword").value.trim()
  };

  registeredUsers.unshift(newUser);
  saveData("pp_users", registeredUsers);

  // Also pre-fill Farmer Profile inputs if they signed up
  document.getElementById("farmerName").value = newUser.name;
  document.getElementById("farmerMobile").value = newUser.mobile;
  document.getElementById("farmerLocation").value = newUser.location;
  updateFarmerPreview();

  this.reset();
  openMainApp(newUser);
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  document.getElementById("loginForm").reset();
  showAuthScreen("login");
});

document.getElementById("brandHomeLink").addEventListener("click", function (e) {
  e.preventDefault();
  openOptionPanel("problem");
});

document.querySelectorAll("#optionBar .option-btn, .quick-open-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    openOptionPanel(btn.dataset.target);
  });
});

// --------------------------------------------
// 3. Farmer Registration & Live Preview
// --------------------------------------------
let currentFarmerPhoto = "";
const farmerNameInput = document.getElementById("farmerName");
const farmerMobileInput = document.getElementById("farmerMobile");
const farmerLocationInput = document.getElementById("farmerLocation");

let savedFarmers = loadData("pp_farmers", [
  { name: "Selvam K.", mobile: "+91 98421 55210", location: "Orathanadu, Thanjavur, Tamil Nadu", photo: "" }
]);

function updateFarmerPreview() {
  const nameVal = farmerNameInput.value.trim() || "Farmer Name";
  const mobVal = farmerMobileInput.value.trim() || "+91 XXXXX XXXXX";
  const locVal = farmerLocationInput.value.trim() || "Village, District, State";

  document.getElementById("previewFarmerName").textContent = nameVal;
  document.getElementById("previewFarmerMobile").textContent = mobVal;
  document.getElementById("previewFarmerLocation").textContent = locVal;

  const avatar = document.getElementById("farmerPreviewAvatar");
  if (currentFarmerPhoto) {
    avatar.innerHTML = `<img src="${currentFarmerPhoto}" alt="Farmer photo">`;
  } else {
    avatar.textContent = nameVal.charAt(0).toUpperCase();
  }
}

function renderSavedFarmers() {
  const container = document.getElementById("savedFarmersList");
  container.innerHTML = "";
  savedFarmers.forEach(function (f) {
    const item = document.createElement("div");
    item.className = "listing-item";
    item.innerHTML = `
      <div class="listing-info">
        <h4>${f.name} <span class="status-pill status-good">Verified</span></h4>
        <p>${f.location} &bull; ${f.mobile}</p>
      </div>
    `;
    container.appendChild(item);
  });
}

setupPhotoPreview("farmerPhotoInput", "farmerFormThumb", function (url) {
  currentFarmerPhoto = url;
  updateFarmerPreview();
});

[farmerNameInput, farmerMobileInput, farmerLocationInput].forEach(function (el) {
  el.addEventListener("input", updateFarmerPreview);
});

document.getElementById("farmerForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const newFarmer = {
    name: farmerNameInput.value.trim(),
    mobile: farmerMobileInput.value.trim(),
    location: farmerLocationInput.value.trim(),
    photo: currentFarmerPhoto
  };
  savedFarmers.unshift(newFarmer);
  saveData("pp_farmers", savedFarmers);
  renderSavedFarmers();
  showNotice("farmerMsg", "Farmer profile created for " + newFarmer.name + "!");
});

renderSavedFarmers();

// --------------------------------------------
// 4. Tractor Operator Registration & Booking
// --------------------------------------------
let currentTractorPhoto = "";
setupPhotoPreview("tractorPhotoInput", "tractorThumb", function (url) {
  currentTractorPhoto = url;
});

let tractorOperators = loadData("pp_tractors", [
  {
    name: "Murugan Tractor Works",
    location: "Pattukkottai, Thanjavur",
    details: "Mahindra 575 DI (45 HP)",
    equipment: ["Plough", "Rotavator", "Trailer"],
    charge: 800,
    mobile: "+91 98765 11223"
  },
  {
    name: "Senthil Agro Machinery",
    location: "Pollachi, Coimbatore",
    details: "John Deere 5050D (50 HP)",
    equipment: ["Plough", "Cultivator", "Seed drill", "Sprayer"],
    charge: 950,
    mobile: "+91 97890 44556"
  }
]);

function renderTractorList() {
  const filter = document.getElementById("tractorFilter").value;
  const list = document.getElementById("tractorList");
  list.innerHTML = "";

  const filtered = tractorOperators.filter(function (op) {
    return filter === "All" || op.equipment.includes(filter);
  });

  if (filtered.length === 0) {
    list.innerHTML = `<p class="note-small">No tractor operators found for "${filter}".</p>`;
    return;
  }

  filtered.forEach(function (op) {
    const div = document.createElement("div");
    div.className = "listing-item";
    div.innerHTML = `
      <div class="listing-info">
        <h4>${op.name} — &#8377;${op.charge}/hr</h4>
        <p>${op.details} &bull; ${op.location}</p>
        <p><strong>Equipment:</strong> ${op.equipment.join(", ")} &bull; ${op.mobile}</p>
      </div>
      <button type="button" class="btn btn-green btn-sm book-tractor-btn">Book Tractor</button>
    `;
    div.querySelector(".book-tractor-btn").addEventListener("click", function () {
      showNotice(
        "tractorBookingMsg",
        "Booking request sent to " + op.name + " (₹" + op.charge + "/hr). They will call you on your registered mobile."
      );
    });
    list.appendChild(div);
  });
}

document.getElementById("tractorFilter").addEventListener("change", renderTractorList);

document.getElementById("tractorForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const checkedEquip = [];
  document.querySelectorAll("#equipmentCheckboxes input[type='checkbox']:checked").forEach(function (cb) {
    checkedEquip.push(cb.value);
  });
  if (checkedEquip.length === 0) checkedEquip.push("Plough");

  const newOp = {
    name: document.getElementById("operatorName").value.trim(),
    location: document.getElementById("operatorLocation").value.trim(),
    details: document.getElementById("tractorDetails").value.trim(),
    equipment: checkedEquip,
    charge: Number(document.getElementById("tractorCharge").value) || 800,
    mobile: document.getElementById("operatorMobile").value.trim(),
    photo: currentTractorPhoto
  };

  tractorOperators.unshift(newOp);
  saveData("pp_tractors", tractorOperators);
  renderTractorList();
  showNotice("tractorMsg", "Tractor operator " + newOp.name + " registered successfully!");
  this.reset();
});

renderTractorList();

// --------------------------------------------
// 5. Soil Profile & Report Generator
// --------------------------------------------
function updateSoilReport() {
  const soilType = document.getElementById("soilType").value;
  const ph = parseFloat(document.getElementById("soilPh").value) || 6.5;
  const nVal = document.getElementById("soilN").value;
  const pVal = document.getElementById("soilP").value;
  const kVal = document.getElementById("soilK").value;

  let phStatus = "Ideal";
  let phClass = "status-good";
  let advice = "Soil pH is ideal (6.0 - 7.5) for most crops.";

  if (ph < 6.0) {
    phStatus = "Acidic (Add Lime)";
    phClass = "status-low";
    advice = "Soil is acidic. Apply agricultural lime before sowing to balance pH.";
  } else if (ph > 7.5) {
    phStatus = "Alkaline (Add Gypsum)";
    phClass = "status-warn";
    advice = "Soil is alkaline. Apply gypsum and organic compost to improve balance.";
  }

  function mineralStatus(level, lowFix) {
    if (level === "Low") return { text: lowFix, cls: "status-low" };
    if (level === "Medium") return { text: "OK", cls: "status-warn" };
    return { text: "Good", cls: "status-good" };
  }

  const nStat = mineralStatus(nVal, "Add Urea / Compost");
  const pStat = mineralStatus(pVal, "Add DAP");
  const kStat = mineralStatus(kVal, "Add Potash (MOP)");

  const rows = [
    { param: "Soil type", val: soilType, status: "—", cls: "" },
    { param: "pH level", val: ph.toFixed(1), status: phStatus, cls: phClass },
    { param: "Nitrogen (N)", val: nVal, status: nStat.text, cls: nStat.cls },
    { param: "Phosphorus (P)", val: pVal, status: pStat.text, cls: pStat.cls },
    { param: "Potassium (K)", val: kVal, status: kStat.text, cls: kStat.cls }
  ];

  const tbody = document.getElementById("soilReportBody");
  tbody.innerHTML = "";
  rows.forEach(function (r) {
    const tr = document.createElement("tr");
    const statusHtml = r.cls ? `<span class="status-pill ${r.cls}">${r.status}</span>` : r.status;
    tr.innerHTML = `<td>${r.param}</td><td>${r.val}</td><td>${statusHtml}</td>`;
    tbody.appendChild(tr);
  });

  document.getElementById("soilAdviceText").textContent = advice;
}

document.getElementById("soilForm").addEventListener("submit", function (e) {
  e.preventDefault();
  updateSoilReport();
});

updateSoilReport();

// --------------------------------------------
// 6. Cultivation Calendar (12 Months + 5 Stages)
// --------------------------------------------
const calendarData = {
  Jan: [{ crop: "Paddy (Navarai)", season: "Jan to May", sowing: "Jan to Feb", harvest: "May", duration: "~120 days" }, { crop: "Groundnut (Summer)", season: "Jan to Apr", sowing: "Jan", harvest: "Apr", duration: "~105 days" }],
  Feb: [{ crop: "Black Gram", season: "Feb to Apr", sowing: "Feb", harvest: "Apr", duration: "~70 days" }, { crop: "Watermelon", season: "Feb to May", sowing: "Feb", harvest: "May", duration: "~85 days" }],
  Mar: [{ crop: "Okra (Summer)", season: "Mar to Jun", sowing: "Mar", harvest: "May to Jun", duration: "~65 days" }, { crop: "Sesame (Gingelly)", season: "Mar to Jun", sowing: "Mar", harvest: "Jun", duration: "~85 days" }],
  Apr: [{ crop: "Green Gram", season: "Apr to Jun", sowing: "Apr", harvest: "Jun", duration: "~65 days" }, { crop: "Fodder Sorghum", season: "Apr to Jul", sowing: "Apr", harvest: "Jul", duration: "~75 days" }],
  May: [{ crop: "Paddy (Kuruvai)", season: "May to Sep", sowing: "May to Jun", harvest: "Sep", duration: "~110 days" }, { crop: "Cotton (Irrigated)", season: "May to Oct", sowing: "May", harvest: "Oct", duration: "~155 days" }],
  Jun: [{ crop: "Paddy (Kuruvai)", season: "Jun to Sep", sowing: "Jun to Jul", harvest: "Sep to Oct", duration: "~115 days" }, { crop: "Maize (Kharif)", season: "Jun to Sep", sowing: "Jun", harvest: "Sep", duration: "~100 days" }],
  Jul: [{ crop: "Groundnut (Kharif)", season: "Jul to Oct", sowing: "Jul", harvest: "Oct", duration: "~110 days" }, { crop: "Tomato", season: "Jul to Oct", sowing: "Jul", harvest: "Sep to Oct", duration: "~95 days" }],
  Aug: [{ crop: "Paddy (Samba)", season: "Aug to Jan", sowing: "Aug to Sep", harvest: "Jan", duration: "~130 days" }, { crop: "Brinjal", season: "Aug to Dec", sowing: "Aug", harvest: "Nov to Dec", duration: "~120 days" }],
  Sep: [{ crop: "Paddy (Thaladi)", season: "Sep to Jan", sowing: "Sep to Oct", harvest: "Jan to Feb", duration: "~125 days" }, { crop: "Millets (Ragi / Bajra)", season: "Sep to Dec", sowing: "Sep", harvest: "Dec", duration: "~100 days" }],
  Oct: [{ crop: "Onion (Rabi)", season: "Oct to Jan", sowing: "Oct", harvest: "Jan", duration: "~105 days" }, { crop: "Chilli", season: "Oct to Feb", sowing: "Oct", harvest: "Jan to Feb", duration: "~135 days" }],
  Nov: [{ crop: "Maize (Rabi)", season: "Nov to Feb", sowing: "Nov", harvest: "Feb", duration: "~105 days" }, { crop: "Bengal Gram", season: "Nov to Feb", sowing: "Nov", harvest: "Feb", duration: "~95 days" }],
  Dec: [{ crop: "Sugarcane (Main)", season: "Dec to Dec", sowing: "Dec to Jan", harvest: "Next Dec", duration: "~12 months" }, { crop: "Tomato (Winter)", season: "Dec to Mar", sowing: "Dec", harvest: "Feb to Mar", duration: "~90 days" }]
};

const growthStages = [
  { title: "Land preparation", tip: "Plough 2-3 times with a tractor, remove weeds, level the field, and mix farmyard manure." },
  { title: "Sowing / transplanting", tip: "Use certified seeds, treat seeds before sowing, and keep proper spacing between plants." },
  { title: "Irrigation & weeding", tip: "Maintain steady soil moisture at root stage and complete first weeding within 20-25 days." },
  { title: "Fertilizer & pest care", tip: "Apply NPK as per soil report and check leaf undersides weekly for early pest signs." },
  { title: "Harvest", tip: "Book hand-harvest workers or machinery on time when 80-85% of grains/fruits reach maturity." }
];

const months = Object.keys(calendarData);
let selectedMonth = "Aug";
let selectedStageIdx = 0;

function renderCalendar() {
  const monthGrid = document.getElementById("monthGrid");
  monthGrid.innerHTML = "";
  months.forEach(function (m) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "month-btn" + (m === selectedMonth ? " active" : "");
    btn.textContent = m;
    btn.addEventListener("click", function () {
      selectedMonth = m;
      renderCalendar();
    });
    monthGrid.appendChild(btn);
  });

  const tbody = document.getElementById("calendarCropBody");
  tbody.innerHTML = "";
  calendarData[selectedMonth].forEach(function (row) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${row.crop}</strong></td>
      <td>${row.season}</td>
      <td>${row.sowing}</td>
      <td>${row.harvest}</td>
      <td>${row.duration}</td>
    `;
    tbody.appendChild(tr);
  });

  const stageSteps = document.getElementById("stageSteps");
  stageSteps.innerHTML = "";
  growthStages.forEach(function (st, idx) {
    const box = document.createElement("button");
    box.type = "button";
    box.className = "stage-step" + (idx === selectedStageIdx ? " active" : "");
    box.innerHTML = `<span>STEP ${idx + 1}</span><strong>${st.title}</strong>`;
    box.addEventListener("click", function () {
      selectedStageIdx = idx;
      renderCalendar();
    });
    stageSteps.appendChild(box);
  });

  const activeStage = growthStages[selectedStageIdx];
  document.getElementById("stageTipBox").innerHTML =
    `<strong>Stage ${selectedStageIdx + 1} (${activeStage.title}) — Tips for ${selectedMonth}:</strong> ${activeStage.tip}`;
}

renderCalendar();

// --------------------------------------------
// 7. Crop Selection & Disease Help (with Vegetables)
// --------------------------------------------
const cropDatabase = {
  Paddy: {
    varieties: ["Ponni", "ADT 43", "CO 51"],
    diseases: [
      { name: "Blast", solution: "Fungicide spray; balanced nitrogen" },
      { name: "Brown spot", solution: "Add potash; fungicide" },
      { name: "Leaf blight", solution: "Copper spray; avoid excess nitrogen" }
    ]
  },
  Sugarcane: {
    varieties: ["CO 86032", "CO 0238", "CO 99004"],
    diseases: [
      { name: "Red rot", solution: "Use disease-free setts; remove infected clumps" },
      { name: "Smut", solution: "Hot water sett treatment before planting" }
    ]
  },
  Groundnut: {
    varieties: ["TMV 7", "VRI 2", "CO 7"],
    diseases: [
      { name: "Tikka leaf spot", solution: "Spray carbendazim or mancozeb as advised" },
      { name: "Collar rot", solution: "Seed treatment with Trichoderma" }
    ]
  },
  Cotton: {
    varieties: ["MCU 5", "Suraj", "SVPR 4"],
    diseases: [
      { name: "Bollworm / Leaf spot", solution: "Neem oil spray; pheromone traps" },
      { name: "Root rot", solution: "Avoid waterlogging; drench with bio-fungicide" }
    ]
  },
  Maize: {
    varieties: ["COH(M) 6", "NK 6240", "DHM 117"],
    diseases: [
      { name: "Turcicum leaf blight", solution: "Mancozeb spray at early symptom stage" },
      { name: "Fall armyworm", solution: "Neem-based spray in whorl; consult agri officer" }
    ]
  },
  Tomato: {
    varieties: ["PKM 1", "Arka Rakshak", "CO 3"],
    diseases: [
      { name: "Early blight", solution: "Copper oxychloride spray; prune lower infected leaves" },
      { name: "Leaf curl virus", solution: "Control whiteflies using yellow sticky traps" }
    ]
  },
  Onion: {
    varieties: ["CO(On) 5", "Agrifound Dark Red", "Bellary Red"],
    diseases: [
      { name: "Purple blotch", solution: "Mancozeb spray; proper drainage" },
      { name: "Stemphylium blight", solution: "Avoid excess irrigation; recommended fungicide" }
    ]
  },
  Brinjal: {
    varieties: ["CO 2", "PLR 1", "Ujala"],
    diseases: [
      { name: "Little leaf", solution: "Remove affected plants; manage leafhoppers" },
      { name: "Fruit & shoot borer", solution: "Use pheromone traps; clip wilted shoots" }
    ]
  },
  Chilli: {
    varieties: ["K1", "PKM 1", "Guntur Sannam"],
    diseases: [
      { name: "Anthracnose (Fruit rot)", solution: "Seed treatment; copper fungicide spray" },
      { name: "Thrips / Leaf curl", solution: "Neem oil spray; remove weed hosts" }
    ]
  },
  Okra: {
    varieties: ["Arka Anamika", "CO 4", "Parbhani Kranti"],
    diseases: [
      { name: "Yellow vein mosaic", solution: "Grow resistant varieties; control whiteflies" },
      { name: "Powdery mildew", solution: "Wettable sulphur spray as advised by expert" }
    ]
  }
};

const cropSelect = document.getElementById("cropSelect");

function renderCropDiseases() {
  const cropName = cropSelect.value;
  const info = cropDatabase[cropName] || cropDatabase.Paddy;

  const varWrap = document.getElementById("cropVarieties");
  varWrap.innerHTML = "";
  info.varieties.forEach(function (v) {
    const span = document.createElement("span");
    span.className = "chip";
    span.textContent = v;
    varWrap.appendChild(span);
  });

  const tbody = document.getElementById("diseaseTableBody");
  tbody.innerHTML = "";
  info.diseases.forEach(function (d) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><strong>${d.name}</strong></td><td>${d.solution}</td>`;
    tbody.appendChild(tr);
  });

  // Highlight active vegetable pill if applicable
  document.querySelectorAll(".veg-pill").forEach(function (pill) {
    pill.classList.toggle("active", pill.dataset.crop === cropName);
  });
}

cropSelect.addEventListener("change", renderCropDiseases);

document.querySelectorAll(".veg-pill").forEach(function (pill) {
  pill.addEventListener("click", function () {
    cropSelect.value = pill.dataset.crop;
    renderCropDiseases();
  });
});

renderCropDiseases();

// Leaf Photo Analysis
let leafPhotoUploaded = false;
setupPhotoPreview("leafPhotoInput", "leafImageWrap", function () {
  leafPhotoUploaded = true;
});

document.getElementById("analyseLeafBtn").addEventListener("click", function () {
  const cropName = cropSelect.value;
  const symptom = document.getElementById("leafSymptom").value;
  const info = cropDatabase[cropName] || cropDatabase.Paddy;
  let detected = info.diseases[0];

  if (symptom === "spots") {
    detected = { name: cropName + " Brown / Leaf Spot", solution: "Add potash; apply recommended fungicide as advised by agri expert." };
  } else if (symptom === "yellow") {
    detected = { name: cropName + " Leaf Blight / Yellowing", solution: "Copper spray; avoid excess nitrogen and check drainage." };
  } else if (symptom === "diamond") {
    detected = { name: "Blast", solution: "Fungicide spray; balanced nitrogen." };
  }

  const resBox = document.getElementById("leafResultBox");
  resBox.style.display = "block";
  resBox.innerHTML = `
    <strong>Result (${leafPhotoUploaded ? "Leaf photo checked" : "Sample check"}):</strong>
    ${detected.name} &mdash; <strong>Fix:</strong> ${detected.solution}
  `;
});

// --------------------------------------------
// 8. Harvesting Workers & Harvest Jobs
// --------------------------------------------
let currentHarvesterPhoto = "";
setupPhotoPreview("harvesterPhotoInput", "harvesterThumb", function (url) {
  currentHarvesterPhoto = url;
});

let harvesters = loadData("pp_harvesters", [
  { name: "Karthik Team", role: "Team leader", crops: "Paddy, Sugarcane", size: 12 },
  { name: "Lakshmi Harvest Group", role: "Team leader", crops: "Paddy, Groundnut, Tomato", size: 8 }
]);

let harvestJobs = loadData("pp_harvest_jobs", [
  { crop: "Paddy (Ponni)", date: "2026-12-18", location: "Thanjavur, 4 acres", status: "Open" },
  { crop: "Sugarcane", date: "2026-12-22", location: "Erode, 3 acres", status: "Open" }
]);

function renderHarvesters() {
  const container = document.getElementById("harvesterList");
  container.innerHTML = "";
  harvesters.forEach(function (h) {
    const div = document.createElement("div");
    div.className = "listing-item";
    div.innerHTML = `
      <div class="listing-info">
        <h4>${h.name} (${h.role})</h4>
        <p><strong>Crops:</strong> ${h.crops} &bull; <strong>Team Size:</strong> ${h.size} workers</p>
      </div>
    `;
    container.appendChild(div);
  });
}

function renderHarvestJobs() {
  const container = document.getElementById("harvestJobsList");
  container.innerHTML = "";
  harvestJobs.forEach(function (job, idx) {
    const div = document.createElement("div");
    div.className = "listing-item";
    const isAccepted = job.status === "Accepted";
    div.innerHTML = `
      <div class="listing-info">
        <h4>${job.crop} <span class="status-pill ${isAccepted ? "status-good" : "status-warn"}">${job.status}</span></h4>
        <p>Date: ${job.date} &bull; ${job.location}</p>
      </div>
      <button type="button" class="btn ${isAccepted ? "btn-outline" : "btn-green"} btn-sm accept-job-btn" ${isAccepted ? "disabled" : ""}>
        ${isAccepted ? "Team Assigned" : "Accept Job"}
      </button>
    `;
    div.querySelector(".accept-job-btn").addEventListener("click", function () {
      harvestJobs[idx].status = "Accepted";
      saveData("pp_harvest_jobs", harvestJobs);
      renderHarvestJobs();
    });
    container.appendChild(div);
  });
}

document.getElementById("harvesterForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const h = {
    name: document.getElementById("harvesterName").value.trim(),
    role: document.getElementById("harvesterRole").value,
    crops: document.getElementById("harvesterCrops").value.trim(),
    size: Number(document.getElementById("harvesterSize").value) || 1,
    photo: currentHarvesterPhoto
  };
  harvesters.unshift(h);
  saveData("pp_harvesters", harvesters);
  renderHarvesters();
  showNotice("harvesterMsg", h.name + " registered as " + h.role + " (Team size: " + h.size + ").");
  this.reset();
});

document.getElementById("harvestJobForm").addEventListener("submit", function (e) {
  e.preventDefault();
  harvestJobs.unshift({
    crop: document.getElementById("jobCrop").value.trim(),
    date: document.getElementById("jobDate").value,
    location: document.getElementById("jobLocation").value.trim(),
    status: "Open"
  });
  saveData("pp_harvest_jobs", harvestJobs);
  renderHarvestJobs();
  this.reset();
});

renderHarvesters();
renderHarvestJobs();

// --------------------------------------------
// 9. Farmer & Broker Connection
// --------------------------------------------
const brokers = [
  { name: "Ramasamy Traders (Broker)", rating: 4.2, deals: 86, location: "Pollachi Mandi Yard (4.2 km away)", onTime: "95%" },
  { name: "Kaveri Agro Buyers", rating: 4.6, deals: 114, location: "Thanjavur Grain Market (6.0 km away)", onTime: "98%" },
  { name: "Madurai Direct Mart", rating: 4.4, deals: 63, location: "Madurai Central Mandi (2.8 km away)", onTime: "94%" }
];

let activeBrokerIdx = 0;

function renderBrokerProfile() {
  const b = brokers[activeBrokerIdx];
  const fullStars = Math.round(b.rating);
  const starString = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
  document.getElementById("brokerTitle").textContent = b.name;
  document.getElementById("brokerStars").textContent = starString + " " + b.rating.toFixed(1);
  document.getElementById("brokerDealsCount").textContent = b.deals;
  document.getElementById("brokerDealsHist").textContent = b.deals;
  document.getElementById("brokerLocation").textContent = b.location;
  document.getElementById("brokerOnTime").textContent = b.onTime;
}

document.getElementById("brokerSelect").addEventListener("change", function () {
  activeBrokerIdx = Number(this.value);
  renderBrokerProfile();
});

document.querySelectorAll(".rate-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const score = Number(btn.dataset.rating);
    const b = brokers[activeBrokerIdx];
    b.rating = Number(((b.rating * b.deals + score) / (b.deals + 1)).toFixed(1));
    b.deals += 1;
    renderBrokerProfile();
    showNotice("ratingMsg", "Thank you! Your " + score + "-star rating was added for " + b.name + ".");
  });
});

function syncDealTable() {
  document.getElementById("dealCropCell").textContent = document.getElementById("dealCrop").value || "Paddy";
  document.getElementById("dealQtyCell").textContent = (document.getElementById("dealQty").value || "20") + " quintal";
  document.getElementById("dealBidCell").textContent = "₹" + (document.getElementById("buyerBid").value || "2150") + " / q";
  document.getElementById("dealCounterCell").textContent = "₹" + (document.getElementById("farmerCounter").value || "2200") + " / q";
}

document.getElementById("sendCounterBtn").addEventListener("click", function () {
  syncDealTable();
  const price = document.getElementById("farmerCounter").value;
  showNotice("dealMsg", "Counter offer of ₹" + price + " / quintal sent to " + brokers[activeBrokerIdx].name + ".");
});

document.getElementById("confirmDealBtn").addEventListener("click", function () {
  syncDealTable();
  const crop = document.getElementById("dealCrop").value;
  const qty = document.getElementById("dealQty").value;
  const price = document.getElementById("farmerCounter").value;
  const total = Number(qty) * Number(price);
  showNotice("dealMsg", "Deal confirmed! " + qty + " quintal of " + crop + " sold at ₹" + price + "/q (Total ₹" + total.toLocaleString("en-IN") + ").");
});

renderBrokerProfile();

// --------------------------------------------
// 10. Buyer Marketplace (Vegetables & Grains)
// --------------------------------------------
let marketOffers = loadData("pp_market_offers", [
  { product: "Tomato", buyerBid: 28, farmerPrice: 32, quantity: "100 kg", status: "Pending Farmer Reply" },
  { product: "Paddy / Rice", buyerBid: 24, farmerPrice: 26, quantity: "5 quintals", status: "Pending Farmer Reply" }
]);

function syncSelectedMarketProducts() {
  const checked = [];
  document.querySelectorAll("#marketVegGrid input:checked, #marketGrainGrid input:checked").forEach(function (cb) {
    checked.push(cb.value);
  });
  if (checked.length > 0) {
    document.getElementById("marketProduct").value = checked.join(", ");
  }
}

document.querySelectorAll("#marketVegGrid input, #marketGrainGrid input").forEach(function (cb) {
  cb.addEventListener("change", syncSelectedMarketProducts);
});

function renderMarketOffers() {
  const list = document.getElementById("marketOffersList");
  list.innerHTML = "";
  marketOffers.forEach(function (offer, idx) {
    const div = document.createElement("div");
    div.className = "listing-item";
    const statusClass = offer.status.includes("Accepted") ? "status-good" : "status-warn";
    div.innerHTML = `
      <div class="listing-info">
        <h4>${offer.product} (${offer.quantity}) <span class="status-pill ${statusClass}">${offer.status}</span></h4>
        <p>Buyer bid: <strong>&#8377;${offer.buyerBid}/kg</strong> &bull; Farmer price: <strong>&#8377;${offer.farmerPrice}/kg</strong></p>
      </div>
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn btn-green btn-sm market-accept-btn">Accept</button>
        <button type="button" class="btn btn-outline btn-sm market-counter-btn">Counter +&#8377;2</button>
      </div>
    `;
    div.querySelector(".market-accept-btn").addEventListener("click", function () {
      marketOffers[idx].status = "Accepted at ₹" + marketOffers[idx].buyerBid + "/kg";
      saveData("pp_market_offers", marketOffers);
      renderMarketOffers();
    });
    div.querySelector(".market-counter-btn").addEventListener("click", function () {
      marketOffers[idx].farmerPrice = Number(marketOffers[idx].farmerPrice) + 2;
      marketOffers[idx].status = "Farmer Countered (₹" + marketOffers[idx].farmerPrice + "/kg)";
      saveData("pp_market_offers", marketOffers);
      renderMarketOffers();
    });
    list.appendChild(div);
  });
}

document.getElementById("marketplaceForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const offer = {
    product: document.getElementById("marketProduct").value.trim(),
    buyerBid: Number(document.getElementById("marketBuyerBid").value) || 25,
    farmerPrice: Number(document.getElementById("marketFarmerPrice").value) || 30,
    quantity: document.getElementById("marketQuantity").value.trim(),
    status: "Offer Sent"
  };
  marketOffers.unshift(offer);
  saveData("pp_market_offers", marketOffers);
  renderMarketOffers();
});

renderMarketOffers();

// --------------------------------------------
// 11. Transportation & Driver Booking
// --------------------------------------------
let currentDriverPhoto = "";
setupPhotoPreview("driverPhotoInput", "driverThumb", function (url) {
  currentDriverPhoto = url;
});

let drivers = loadData("pp_drivers", [
  {
    name: "Arun Kumar",
    transport: "Mini Truck (Tata Ace)",
    details: "TN41DL8821, +91 98422 77889",
    vehicle: "TN 41 AB 4521, Mini Truck",
    capacity: "2 tons",
    chargePerKm: 35,
    location: "Near Town Market (3.5 km away)"
  },
  {
    name: "Prakash Transport",
    transport: "Pickup Bolero",
    details: "TN38DL4410, +91 94431 66770",
    vehicle: "TN 38 CD 1902, Pickup Van",
    capacity: "1.5 tons",
    chargePerKm: 30,
    location: "Main Highway Checkpost (5.2 km away)"
  }
]);

const driverSelect = document.getElementById("driverSelect");
const tripDistanceInput = document.getElementById("tripDistance");

function renderDriversDropdown() {
  driverSelect.innerHTML = "";
  drivers.forEach(function (d, idx) {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = d.name + " — " + d.transport + " (" + d.capacity + ", ₹" + d.chargePerKm + "/km)";
    driverSelect.appendChild(opt);
  });
  updateTransportEstimate();
}

function updateTransportEstimate() {
  const idx = Number(driverSelect.value) || 0;
  const d = drivers[idx] || drivers[0];
  const dist = Number(tripDistanceInput.value) || 1;
  const fare = dist * d.chargePerKm;

  document.getElementById("liveDriverLocation").textContent = d.location;
  document.getElementById("routeDistLabel").textContent = dist;
  document.getElementById("fareEstimate").textContent = "₹" + fare.toLocaleString("en-IN") + " (₹" + d.chargePerKm + "/km × " + dist + " km)";
}

driverSelect.addEventListener("change", updateTransportEstimate);
tripDistanceInput.addEventListener("input", updateTransportEstimate);

const locationCheckpoints = [
  "Near Town Market (3.5 km away)",
  "Crossing Canal Bridge (2.1 km away)",
  "Approaching Village Road (0.9 km away)"
];
let locStep = 0;

document.getElementById("refreshLocationBtn").addEventListener("click", function () {
  locStep = (locStep + 1) % locationCheckpoints.length;
  const idx = Number(driverSelect.value) || 0;
  drivers[idx].location = locationCheckpoints[locStep];
  updateTransportEstimate();
});

document.getElementById("confirmTransportBtn").addEventListener("click", function () {
  const idx = Number(driverSelect.value) || 0;
  const d = drivers[idx];
  const pickup = document.getElementById("pickupTime").value.trim() || "6:00 AM, tomorrow";
  const dist = Number(tripDistanceInput.value) || 1;
  const fare = dist * d.chargePerKm;
  showNotice(
    "transportBookMsg",
    "Driver " + d.name + " (" + d.vehicle + ") booked for " + pickup + ". Confirmed charge: ₹" + fare.toLocaleString("en-IN") + "."
  );
});

document.getElementById("driverForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const newDriver = {
    name: document.getElementById("driverName").value.trim(),
    transport: document.getElementById("transportName").value.trim(),
    details: document.getElementById("driverDetails").value.trim(),
    vehicle: document.getElementById("vehicleDetails").value.trim(),
    capacity: document.getElementById("vehicleCapacity").value.trim(),
    chargePerKm: Number(document.getElementById("driverCharge").value) || 35,
    location: "Registered Depot (4.0 km away)",
    photo: currentDriverPhoto
  };
  drivers.unshift(newDriver);
  saveData("pp_drivers", drivers);
  renderDriversDropdown();
  showNotice("driverRegMsg", "Driver " + newDriver.name + " (" + newDriver.transport + ") registered!");
  this.reset();
});

renderDriversDropdown();
