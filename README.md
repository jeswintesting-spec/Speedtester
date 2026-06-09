# SpeedTester ⚡

<div align="center">
  <p><strong>A beautifully designed, local-first, zero-server network performance diagnostic tool that runs entirely in the browser.</strong></p>
  
  <p>
    <a href="https://github.com/jeswintesting-spec"><img src="https://img.shields.io/badge/Developed%20By-JSK-0b0c10?style=for-the-badge&logo=github&logoColor=66fcf1" alt="Developed By" /></a>
    <img src="https://img.shields.io/badge/License-MIT-45a29e?style=for-the-badge" alt="License" />
    <img src="https://img.shields.io/badge/Status-Production%20Ready-66fcf1?style=for-the-badge" alt="Status" />
  </p>
  <p>
    <a href="https://speedtester-6tp.pages.dev/" target="_blank">
      <img src="https://img.shields.io/badge/Live%20Demo-speedtester--6tp.pages.dev-0b0c10?style=for-the-badge&logo=cloudflare&logoColor=F38020" alt="Live Demo Hosted on Cloudflare" />
    </a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
    <img src="https://img.shields.io/badge/Chart.js-FF6384?style=flat-square&logo=chartdotjs&logoColor=white" alt="Chart.js" />
  </p>
</div>

---

## ✨ Features

- **Zero-Server Architecture**: Runs 100% client-side in the browser. No backend deployment required.
- **Advanced Network Metrics**: Accurately measures Ping, Jitter, Download speed, and Upload speed in real-time.
- **Smart Upload Engine**: Uses sequential chunked fetch requests to reliably measure upload speeds while bypassing strict Cloudflare WAF bot-protections.
- **Live Visualizations**: Integrated dynamic line charts using Chart.js that update in real-time as the test runs.
- **Beautiful UI/UX**: Features a premium "glassmorphism" aesthetic with a seamless, responsive layout that looks incredible on massive desktop monitors and compact smartphones alike.
- **Dynamic Theming**: Instantly toggle between a vibrant Cyberpunk Dark Mode and a clean, airy Light Mode.
- **Test History Log**: Automatically saves your last 5 test results locally in your browser so you can track your connection stability over time.
- **ISP Detection**: Automatically detects and displays your current IP address and Internet Service Provider.

## 🚀 How It Works

SpeedTester leverages public Edge network APIs (like Cloudflare's speed endpoints) to generate highly accurate latency and throughput data. It intelligently chunks binary payloads to bypass modern firewalls and provides a pure JavaScript implementation without the need for WebSockets or heavy server-side processing.

## 💻 Usage

Because SpeedTester has zero backend dependencies, installation is effortless:

1. Clone or download this repository.
2. Open `index.html` in any modern web browser.
3. Click **Start Test**!

Alternatively, you can host the entire directory statically on services like GitHub Pages, Cloudflare Pages, or Vercel in just seconds.

## 🛠️ Tech Stack

| Technology | Usage |
| :--- | :--- |
| **HTML5** | Core structure and semantic markup |
| **CSS3** | Glassmorphism UI, Responsive grids, Dark/Light Themes |
| **JavaScript (ES6)** | Network testing logic, async chunking, UI state management |
| **Chart.js** | Real-time dynamic line graph visualization |
| **Cloudflare CDN Endpoints** | Ultra-fast edge servers for measuring Ping, DL, and UL |
| **GeoJS API** | Automatic ISP and IP address detection |

## 👨‍💻 Developed By

Built with ❤️ by **[JSK](https://github.com/jeswintesting-spec)**.

## 📝 License

This project is open-sourced under the MIT License - see the [LICENSE](LICENSE) file for details.
