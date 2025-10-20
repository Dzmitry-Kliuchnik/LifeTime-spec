# Life Weeks Calendar

A visual representation of your life in weeks, inspired by the concept that life is short and every week counts. See your entire life laid out in a grid where each cell represents one week, helping you gain perspective on time and make the most of the weeks ahead.

![Life Weeks Calendar Screenshot](./docs/screenshot.png)

## ✨ Features

### 📅 **Life Visualization**
- **Week Grid**: Your entire life displayed as a grid of weeks
- **Current Week Highlight**: See exactly where you are in your life journey  
- **Past/Present/Future**: Visual distinction between lived weeks, current week, and future weeks
- **Responsive Design**: Works on desktop, tablet, and mobile devices

### ⚙️ **Customizable Settings**
- **Birth Date**: Set your birth date to calculate lived weeks
- **Life Expectancy**: Customize expected lifespan (default: 85 years)
- **Week Start Day**: Choose Monday or Sunday as your week start
- **Real-time Updates**: Settings changes immediately update the visualization

### 📊 **Life Statistics**
- **Current Age**: Your age in years
- **Weeks Lived**: Total weeks since birth
- **Weeks Remaining**: Estimated weeks remaining based on life expectancy
- **Life Progress**: Percentage of life lived so far

### ♿ **Accessibility**
- **WCAG 2.1 AA Compliant**: Full accessibility support
- **Keyboard Navigation**: Navigate the entire interface with keyboard
- **Screen Reader Support**: Comprehensive ARIA labels and announcements
- **Focus Management**: Clear focus indicators and logical tab order
- **High Contrast**: Meets contrast ratio requirements

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- Modern web browser with JavaScript enabled

### Installation & Setup

```bash
# Clone the repository
git clone https://github.com/Dzmitry-Kliuchnik/LifeTime-spec.git
cd LifeTime-spec

# Install dependencies
npm install

# Start development server
npm run dev
```

Open your browser to the URL shown (typically `http://localhost:5173`)

### Building for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix
```

## 🎯 How to Use

1. **First Visit**: The app loads with a default profile (birth date: Oct 19, 1995)
2. **Customize Settings**: Click the "Settings" button to set your personal details:
   - Enter your birth date
   - Adjust life expectancy if desired
   - Choose your preferred week start day
3. **Explore Your Life**: 
   - Scroll through the grid to see your life timeline
   - Find the highlighted current week
   - View statistics showing your life progress
4. **Gain Perspective**: Use the visualization to reflect on time and plan ahead

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Vanilla JavaScript (ES2022+), HTML5, CSS3
- **Build Tool**: Vite 5.4+
- **Storage**: SQLite WASM with OPFS persistence
- **Testing**: Vitest with jsdom
- **Code Quality**: ESLint + Prettier

### Project Structure
```
src/
├── app/
│   ├── main.js           # Application bootstrap & state management
│   ├── view.js           # UI rendering (grid, statistics, settings)
│   ├── storage.js        # SQLite WASM storage layer
│   └── styles.css        # CSS with design tokens
├── domain/
│   ├── life.js           # Life calculations & week classification
│   └── validation.js     # Input validation logic
tests/
├── unit/                 # Unit tests for individual modules
└── integration/          # Integration tests for app behavior
public/
└── index.html           # HTML shell
```

### Key Design Principles
- **Performance First**: ≤300ms initial render, ≤100ms input-to-render
- **Accessibility First**: WCAG 2.1 AA compliance throughout
- **Progressive Enhancement**: Works without JavaScript for basic content
- **Mobile First**: Responsive design starting from mobile screens

## ⚡ Performance

The app is optimized for speed:
- **Initial Load**: Target ≤300ms for first render
- **Interactions**: Settings updates in ≤100ms  
- **Bundle Size**: Minimal JavaScript footprint
- **Storage**: Efficient SQLite WASM with OPFS when available

Performance is continuously monitored with the Performance API.

## 🧪 Testing

Comprehensive test suite with 98+ tests:
- **Unit Tests**: Pure functions, validation logic, calculations
- **Integration Tests**: Full app behavior, storage, rendering
- **Accessibility Tests**: WCAG compliance, keyboard navigation
- **Performance Tests**: Render timing validation

```bash
# View test coverage report
npm run test:coverage
```

## 🔧 Development

### Code Quality
- **ESLint**: Modern ES2022+ rules with accessibility checks
- **Prettier**: Consistent code formatting
- **Git Hooks**: Pre-commit linting and testing

### Browser Support
- Chrome/Edge 88+
- Firefox 87+
- Safari 14+
- Mobile browsers with ES2022 support

### Environment Variables
```bash
# Development
VITE_NODE_ENV=development

# Production  
VITE_NODE_ENV=production
```

## 📋 Roadmap

- [ ] **Data Export**: Export life visualization as image or PDF
- [ ] **Life Events**: Mark significant life events on the timeline
- [ ] **Themes**: Multiple color themes and customization
- [ ] **Goals Tracking**: Set and track life goals by age/week
- [ ] **Sharing**: Share your life visualization (anonymized)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes with tests
4. Run tests: `npm test`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by the [Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html) concept
- Built with modern web technologies and accessibility in mind
- Thanks to all contributors who help improve this project

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/Dzmitry-Kliuchnik/LifeTime-spec/issues)
- **Discussions**: [GitHub Discussions](https://github.com/Dzmitry-Kliuchnik/LifeTime-spec/discussions)
- **Email**: [your-email@example.com](mailto:your-email@example.com)

---

*Life is short. Make every week count.* ⏰