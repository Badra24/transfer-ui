# 🛡️ Transfer UI - Tazama FDS Demo

A modern React-based web interface for demonstrating the **Tazama Fraud Detection System (FDS)** integration with a banking transfer service. This UI simulates real-time fund transfers between accounts while showcasing FDS rule evaluation and fraud detection capabilities.

![React](https://img.shields.io/badge/React-18.3-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-5.4-purple?logo=vite)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 Overview

Transfer UI provides an interactive demonstration platform for:

- **Fund Transfer Simulation**: Simulate intrabank transfers between debtor and creditor accounts
- **Real-time FDS Integration**: Connect to Tazama FDS backend for fraud detection evaluation
- **Rule Visualization**: Display FDS rule results (PASS/ALERT/BLOCK) in real-time
- **Phone Simulator**: Mobile banking-style interface for transaction flow

## ✨ Features

### 🏦 Account Management
- View debtor and creditor accounts fetched from backend
- Select accounts for transfer operations
- Display account status (validated/pending)

### 📱 Phone Simulator
- Realistic mobile banking UI simulation
- Step-by-step transfer flow (amount → confirmation → PIN → result)
- Visual feedback for transfer status

### 🔍 FDS Rule Panel
- Display active FDS rules (001-090, 901, 902)
- Real-time rule status updates (PASS/BLOCK)
- Expandable rule details with test scenarios
- Typology visualization

### 🔄 Transfer Flow Animation
- Animated flow dots showing transaction progress
- Event Director and TAD Processor status indicators
- Visual representation of FDS evaluation pipeline

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend service running (transfer-service-mirror)

### Installation

```bash
# Clone the repository
git clone https://github.com/Badra24/transfer-ui.git
cd transfer-ui

# Install dependencies
npm install

# Start development server
npm run dev
```

### Configuration

The UI connects to the backend via `/transfer/v1` API endpoint. Configure your proxy in `vite.config.js` if needed:

```javascript
export default defineConfig({
  server: {
    proxy: {
      '/transfer': 'http://localhost:8080'
    }
  }
})
```

## 🏗️ Project Structure

```
transfer-ui/
├── src/
│   ├── components/
│   │   ├── Header.jsx           # App header with clear button
│   │   ├── DebtorsPanel.jsx     # Debtor account list
│   │   ├── CreditorsPanel.jsx   # Creditor account list
│   │   ├── PhoneSimulator.jsx   # Mobile banking simulator
│   │   ├── FdsRulesPanel.jsx    # FDS rules display
│   │   ├── FooterPanels.jsx     # Rules & typologies grid
│   │   └── StatusGrid.jsx       # Status indicator grid
│   ├── services/
│   │   └── api.js               # Backend API integration
│   ├── App.jsx                  # Main application component
│   ├── App.css                  # Application styles
│   └── main.jsx                 # Entry point
├── public/
├── index.html
├── package.json
└── vite.config.js
```

## 📡 API Integration

The UI integrates with the following backend endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/transfer/v1/health` | GET | Health check |
| `/transfer/v1/accounts` | GET | Fetch debtor/creditor accounts |
| `/transfer/v1/{service}/preparation` | POST | Prepare transfer (FDS check) |
| `/transfer/v1/{service}/execution` | POST | Execute transfer |
| `/transfer/v1/fds/dashboard` | GET | FDS dashboard with rules |
| `/transfer/v1/fds/rules` | GET | Active FDS rules |

## 🎯 FDS Rules Supported

| Rule | Description |
|------|-------------|
| 001-090 | Standard fraud detection rules |
| 901 | High-frequency transaction monitoring |
| 902 | Velocity check (rapid consecutive transfers) |
| 006 | Amount threshold monitoring |
| 018 | Suspicious pattern detection |

## 🔧 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## 🎨 Tech Stack

- **React 18** - UI Framework
- **Vite 5** - Build tool & dev server
- **CSS3** - Styling (no framework, custom design)
- **Fetch API** - HTTP client

## 📖 Related Projects

- [Tazama FDS](https://github.com/tazama-lf) - Open-source fraud detection system
- transfer-service-mirror - Backend service for transfer operations

## 📄 License

MIT License - feel free to use this project for learning and development.

---

Made with ❤️ for Tazama FDS demonstration
