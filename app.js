const startBtn = document.getElementById("start-btn");
const shareBtn = document.getElementById("share-btn");
const statusText = document.getElementById("status-text");
const progressBar = document.getElementById("progress-bar");

const pingValue = document.getElementById("ping-value");
const jitterValue = document.getElementById("jitter-value");
const downloadValue = document.getElementById("download-value");
const uploadValue = document.getElementById("upload-value");

const pingCard = document.getElementById("ping-card");
const downloadCard = document.getElementById("download-card");
const uploadCard = document.getElementById("upload-card");

// Endpoints for testing
const PING_URL = "https://cloudflare.com/cdn-cgi/trace";
// Cloudflare's purpose-built speed test endpoint for 25MB download
const DL_URL = "https://speed.cloudflare.com/__down?bytes=25000000";
// Cloudflare's purpose-built speed test endpoint for upload
const UL_URL = "https://speed.cloudflare.com/__up";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let speedChart;
let globalTimeOffset = 0; // To keep x-axis continuous
let isMbps = true; // Toggle state

function initChart() {
  const ctx = document.getElementById("speedChart").getContext("2d");
  Chart.defaults.color = "#c5c6c7";
  Chart.defaults.font.family = "Outfit";

  speedChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        {
          label: "Download (Mbps)",
          borderColor: "#4cc9f0",
          backgroundColor: "rgba(76, 201, 240, 0.1)",
          borderWidth: 2,
          pointRadius: 0,
          fill: true,
          tension: 0.4,
          data: [],
        },
        {
          label: "Upload (Mbps)",
          borderColor: "#f72585",
          backgroundColor: "rgba(247, 37, 133, 0.1)",
          borderWidth: 2,
          pointRadius: 0,
          fill: true,
          tension: 0.4,
          data: [],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 0 }, // Disable animation for live update
      scales: {
        x: {
          display: true,
          title: { display: true, text: "Time (s)" },
          grid: { color: "rgba(255, 255, 255, 0.1)" },
        },
        y: {
          display: true,
          title: { display: true, text: "Speed (Mbps)" },
          beginAtZero: true,
          grid: { color: "rgba(255, 255, 255, 0.1)" },
        },
      },
      plugins: {
        legend: { display: true, position: "top" },
      },
    },
  });
}
initChart();

async function runTest() {
  startBtn.disabled = true;
  shareBtn.style.display = "none";

  // Reset values
  pingValue.innerText = "--";
  if (jitterValue) jitterValue.innerText = "--";
  downloadValue.innerText = "--";
  uploadValue.innerText = "--";
  progressBar.style.width = "0%";

  // Reset chart
  speedChart.data.labels = [];
  speedChart.data.datasets[0].data = [];
  speedChart.data.datasets[1].data = [];
  speedChart.update();
  globalTimeOffset = 0;

  try {
    await measurePing();
    await measureDownload();
    await measureUpload();

    statusText.innerText = "Test Complete";
    statusText.style.color = "var(--accent)";
    progressBar.style.width = "100%";
    shareBtn.style.display = "flex";

    // Save test result to history
    const finalPing = pingValue.innerText;
    const finalDl = downloadValue.innerText;
    const finalUl = uploadValue.innerText;

    if (
      finalPing !== "--" &&
      finalDl !== "--" &&
      finalUl !== "--" &&
      finalDl !== "Err" &&
      finalUl !== "Err"
    ) {
      const history =
        JSON.parse(localStorage.getItem("speedtest_history")) || [];
      const dateStr = new Date().toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const unit = isMbps ? "Mbps" : "MB/s";

      history.unshift({
        date: dateStr,
        ping: `${finalPing} ms`,
        download: `${finalDl} ${unit}`,
        upload: `${finalUl} ${unit}`,
      });

      if (history.length > 5) history.pop(); // Keep only last 5 tests

      localStorage.setItem("speedtest_history", JSON.stringify(history));
      loadHistory();
    }
  } catch (err) {
    console.error(err);
    statusText.innerText = "Error during test: " + err.message;
    statusText.style.color = "#ff4d4d";
  } finally {
    startBtn.disabled = false;
    pingCard.classList.remove("testing");
    downloadCard.classList.remove("testing");
    uploadCard.classList.remove("testing");
  }
}

async function measurePing() {
  statusText.innerText = "Measuring Ping & Jitter...";
  progressBar.style.width = "10%";
  pingCard.classList.add("testing");

  let totalPing = 0;
  const pings = [];
  const PINGS_TO_TEST = 10;

  for (let i = 0; i < PINGS_TO_TEST; i++) {
    const start = performance.now();
    try {
      await fetch(`${PING_URL}?t=${new Date().getTime()}`, {
        mode: "no-cors",
        cache: "no-store",
      });
    } catch (e) {
      console.error("Ping fetch error:", e);
    }
    const end = performance.now();
    const duration = end - start;
    pings.push(duration);
    totalPing += duration;
    await sleep(50);
  }

  const avgPing = Math.round(totalPing / PINGS_TO_TEST);
  pingValue.innerText = avgPing;

  // Calculate Jitter
  let totalJitter = 0;
  if (pings.length > 1) {
    for (let i = 1; i < pings.length; i++) {
      totalJitter += Math.abs(pings[i] - pings[i - 1]);
    }
    const avgJitter = Math.round(totalJitter / (pings.length - 1));
    if (jitterValue) jitterValue.innerText = avgJitter;
  } else {
    if (jitterValue) jitterValue.innerText = 0;
  }

  pingCard.classList.remove("testing");
}

async function measureDownload() {
  statusText.innerText = "Measuring Download...";
  progressBar.style.width = "40%";
  downloadCard.classList.add("testing");

  const start = performance.now();

  try {
    const response = await fetch(`${DL_URL}&t=${new Date().getTime()}`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Download failed");

    const reader = response.body.getReader();
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      receivedBytes += value.length;

      // Update UI dynamically
      const timeElapsed = (performance.now() - start) / 1000;
      if (timeElapsed > 0.1) {
        const bps = (receivedBytes * 8) / timeElapsed;
        const speed = isMbps ? bps / 1000000 : bps / 8000000;
        const speedStr = speed.toFixed(2);
        downloadValue.innerText = speedStr;

        // Add to chart
        speedChart.data.labels.push(timeElapsed.toFixed(1));
        speedChart.data.datasets[0].data.push(parseFloat(speedStr));
        speedChart.data.datasets[1].data.push(null);
        speedChart.update();
      }
    }

    const end = performance.now();
    globalTimeOffset = (end - start) / 1000;
    const durationInSeconds = (end - start) / 1000;
    const bitsLoaded = receivedBytes * 8;
    const speedBps = bitsLoaded / durationInSeconds;
    const finalSpeed = isMbps ? speedBps / 1000000 : speedBps / 8000000;

    downloadValue.innerText = finalSpeed.toFixed(2);
  } catch (e) {
    console.error("Download error:", e);
    downloadValue.innerText = "Err";
  }

  downloadCard.classList.remove("testing");
}

async function measureUpload() {
  statusText.innerText = "Measuring Upload...";
  progressBar.style.width = "70%";
  uploadCard.classList.add("testing");

  // Instead of XMLHttpRequest which Cloudflare aggressively blocks,
  // we use a series of native fetch requests (chunked uploads).
  const CHUNK_SIZE = 1.5 * 1024 * 1024; // 1.5MB chunks
  const TOTAL_CHUNKS = 10; // 15MB total

  const dummyData = new Uint8Array(CHUNK_SIZE);
  for (let i = 0; i < CHUNK_SIZE; i++) {
    dummyData[i] = Math.floor(Math.random() * 256);
  }
  const blob = new Blob([dummyData]);

  let totalBitsLoaded = 0;
  const start = performance.now();

  try {
    for (let i = 0; i < TOTAL_CHUNKS; i++) {
      const formData = new FormData();
      formData.append("file", blob);

      const response = await fetch(UL_URL, {
        method: "POST",
        body: formData,
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Upload chunk failed");

      totalBitsLoaded += CHUNK_SIZE * 8;

      // Calculate speed
      const timeElapsed = (performance.now() - start) / 1000;
      const bps = totalBitsLoaded / timeElapsed;
      const speed = isMbps ? bps / 1000000 : bps / 8000000;
      const speedStr = speed.toFixed(2);
      uploadValue.innerText = speedStr;

      // Add to chart
      const chartTime = (globalTimeOffset + timeElapsed).toFixed(1);
      speedChart.data.labels.push(chartTime);
      speedChart.data.datasets[0].data.push(null);
      speedChart.data.datasets[1].data.push(parseFloat(speedStr));
      speedChart.update();
    }

    // Final calculation
    const end = performance.now();
    const durationInSeconds = (end - start) / 1000;
    const speedBps = totalBitsLoaded / durationInSeconds;
    const finalSpeed = isMbps ? speedBps / 1000000 : speedBps / 8000000;

    uploadValue.innerText = finalSpeed.toFixed(2);
  } catch (err) {
    console.warn("Upload test via Cloudflare failed", err);
    uploadValue.innerText = "Err";
  }

  uploadCard.classList.remove("testing");
}

async function fetchNetworkInfo() {
  try {
    const response = await fetch("https://get.geojs.io/v1/ip/geo.json");
    const data = await response.json();

    const ipValue = document.getElementById("ip-value");
    const ispValue = document.getElementById("isp-value");

    if (ipValue && ispValue) {
      ipValue.innerText = data.ip || "Unknown";
      ispValue.innerText =
        data.organization_name || data.organization || "Unknown ISP";
    }
  } catch (err) {
    console.error("Failed to fetch network info:", err);
    const ipValue = document.getElementById("ip-value");
    const ispValue = document.getElementById("isp-value");
    if (ipValue) ipValue.innerText = "Unavailable";
    if (ispValue) ispValue.innerText = "Unavailable";
  }
}

// Fetch network info on load
fetchNetworkInfo();

// Theme toggle logic
const themeToggleBtn = document.getElementById("theme-toggle");
let isLightMode = false;

themeToggleBtn.addEventListener("click", () => {
  isLightMode = !isLightMode;
  document.body.classList.toggle("light-theme", isLightMode);

  // Toggle Icon (Moon vs Sun)
  if (isLightMode) {
    themeToggleBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  } else {
    themeToggleBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
  }

  // Update Chart styling
  if (speedChart) {
    const textColor = isLightMode ? "#64748b" : "#c5c6c7";
    const gridColor = isLightMode
      ? "rgba(0, 0, 0, 0.1)"
      : "rgba(255, 255, 255, 0.1)";

    Chart.defaults.color = textColor;
    speedChart.options.scales.x.grid.color = gridColor;
    speedChart.options.scales.y.grid.color = gridColor;

    speedChart.data.datasets[0].borderColor = isLightMode
      ? "#0ea5e9"
      : "#4cc9f0";
    speedChart.data.datasets[0].backgroundColor = isLightMode
      ? "rgba(14, 165, 233, 0.2)"
      : "rgba(76, 201, 240, 0.1)";

    speedChart.data.datasets[1].borderColor = isLightMode
      ? "#e11d48"
      : "#f72585";
    speedChart.data.datasets[1].backgroundColor = isLightMode
      ? "rgba(225, 29, 72, 0.2)"
      : "rgba(247, 37, 133, 0.1)";

    speedChart.update();
  }
});

// Unit toggle logic
const unitToggles = document.querySelectorAll(".unit-toggle");
unitToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    isMbps = !isMbps;

    // Update labels
    const unitText = isMbps ? "Mbps" : "MB/s";
    unitToggles.forEach((t) => (t.innerText = unitText));

    // Update Chart
    if (speedChart) {
      speedChart.options.scales.y.title.text = isMbps
        ? "Speed (Mbps)"
        : "Speed (MB/s)";
      speedChart.data.datasets[0].label = isMbps
        ? "Download (Mbps)"
        : "Download (MB/s)";
      speedChart.data.datasets[1].label = isMbps
        ? "Upload (Mbps)"
        : "Upload (MB/s)";

      // Convert existing data points
      const factor = isMbps ? 8 : 1 / 8;
      speedChart.data.datasets.forEach((dataset) => {
        dataset.data = dataset.data.map((val) =>
          val !== null ? parseFloat((val * factor).toFixed(2)) : null,
        );
      });
      speedChart.update();
    }

    // Convert current displayed numbers
    const dlVal = parseFloat(downloadValue.innerText);
    if (!isNaN(dlVal)) {
      downloadValue.innerText = (isMbps ? dlVal * 8 : dlVal / 8).toFixed(2);
    }

    const ulVal = parseFloat(uploadValue.innerText);
    if (!isNaN(ulVal)) {
      uploadValue.innerText = (isMbps ? ulVal * 8 : ulVal / 8).toFixed(2);
    }
  });
});

// History Log logic
function loadHistory() {
  const history = JSON.parse(localStorage.getItem("speedtest_history")) || [];
  const tbody = document.getElementById("results-body");
  const container = document.getElementById("results-container");

  if (history.length === 0) {
    container.style.display = "none";
    return;
  }

  container.style.display = "block";
  tbody.innerHTML = "";

  history.forEach((test) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${test.date}</td>
            <td style="color: var(--ping-color); font-weight: 800;">${test.ping}</td>
            <td style="color: var(--dl-color); font-weight: 800;">${test.download}</td>
            <td style="color: var(--ul-color); font-weight: 800;">${test.upload}</td>
        `;
    tbody.appendChild(tr);
  });
}
loadHistory();

startBtn.addEventListener("click", runTest);

shareBtn.addEventListener('click', async () => {
    try {
        const container = document.querySelector('.container');
        const actionButtons = document.querySelector('.action-buttons');
        
        // Temporarily hide controls for a cleaner screenshot
        actionButtons.style.display = 'none';
        
        // Ensure background is solid for canvas
        const originalBg = container.style.background;
        container.style.background = getComputedStyle(document.body).backgroundColor;
        
        const canvas = await html2canvas(container, {
            scale: 2,
            backgroundColor: getComputedStyle(document.body).backgroundColor,
            logging: false
        });
        
        // Restore UI
        actionButtons.style.display = 'flex';
        container.style.background = originalBg;
        
        // Trigger download
        const link = document.createElement('a');
        link.download = `SpeedTester-Result-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error("Failed to generate image:", err);
        alert("Failed to generate shareable image.");
        // Make sure to restore buttons if it fails
        document.querySelector('.action-buttons').style.display = 'flex';
    }
});

// Register PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(
      (reg) => console.log('ServiceWorker registered'),
      (err) => console.log('ServiceWorker failed: ', err)
    );
  });
}
