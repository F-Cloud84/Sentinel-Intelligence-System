# Sentinel — AI Digital Identity Intelligence

A modern web dashboard for monitoring digital identity and privacy threats using AI analysis.

## Features

- **Overview Dashboard**: Real-time metrics on exposure, threats, reputation, and platform coverage
- **Threat Detection**: Comprehensive threat tracking with severity levels and detailed information
- **Reputation Management**: Historical reputation score trends and platform-specific analysis
- **Digital Footprint**: Platform presence tracking, image intelligence, and data broker monitoring
- **AI Analysis**: Advanced AI-powered risk assessment for custom digital security scenarios
- **Identity Graph**: Visual representation of digital identity interconnections and risk relationships

## Project Structure

```
sentinel-dashboard/
├── index.html              # Main HTML entry point
├── styles/
│   └── main.css           # All styling (organized by section)
├── js/
│   ├── data.js            # Static data definitions
│   ├── ui-helpers.js      # Shared UI utilities
│   ├── tabs.js            # Tab navigation logic
│   ├── ticker.js          # Live alert ticker
│   ├── graph.js           # Identity graph rendering
│   ├── overview.js        # Overview tab functionality
│   ├── threats.js         # Threats tab functionality
│   ├── reputation.js      # Reputation tab & chart
│   ├── footprint.js       # Footprint tab functionality
│   └── ai-analysis.js     # AI analysis functionality
└── README.md              # This file
```

## Architecture

### Separation of Concerns

The codebase is organized into focused modules:

- **HTML**: Clean semantic structure with data attributes for styling
- **CSS**: Well-organized with comments marking each section
- **JavaScript**: Modular files with single responsibilities

### Code Organization

- **data.js**: All static data and configurations
- **ui-helpers.js**: Reusable functions for common UI patterns
- **Tab-specific files**: Each tab has dedicated functionality
- **CSS sections**: Organized by component (header, cards, metrics, etc.)

## Key Components

### Metrics Cards
Displayed in grids with responsive layouts (4, 3, or 2 columns)

### Severity Badges
Color-coded indicators: Critical (red), High (orange), Medium (yellow), Low (green)

### Charts
Canvas-based reputation trend chart with dual-axis data visualization

### Interactive Elements
- Expandable threat cards
- Tabbed navigation
- Live alert ticker
- SVG identity graph with animations

## Styling Notes

- **Color Scheme**: Dark mode (#07090f background) with blue accents
- **Typography**: IBM Plex Sans/Mono for consistent tech aesthetic
- **Animations**: Smooth transitions, pulsing effects for critical items
- **Responsive**: Mobile-friendly breakpoints at 768px

## Browser Support

Modern browsers with ES6+ support:
- Chrome/Edge 88+
- Firefox 87+
- Safari 14+

## Development

No build process required—open `index.html` directly in a browser or serve with any HTTP server.

### Local Testing

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (http-server)
npx http-server
```

Then visit `http://localhost:8000`

## Future Enhancements

- Backend integration for real data
- User authentication
- Data persistence
- Export/reporting features
- Dark/light theme toggle
- Accessibility improvements (WCAG 2.1 AA)