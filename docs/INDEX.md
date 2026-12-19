# Documentation Index

## 📖 Main Documents

### [README.md](../README.md) - Start Here!
Complete project overview including:
- Features and tech stack
- Quick start guide
- Project structure
- Usage examples
- API integration
- Deployment guide

### [ARCHITECTURE.md](ARCHITECTURE.md) - System Design
Deep dive into the system including:
- High-level architecture diagrams
- Component hierarchy
- State management (Zustand)
- Data flow diagrams
- Service architecture
- Type system
- Performance optimization

### [EMBEDDING.md](EMBEDDING.md) - Integration Guide
How to embed configurator in external websites:
- Quick start (HTML, React, Vue, Next.js)
- Configuration options
- Event handlers
- PostMessage protocol
- Security considerations
- Complete examples

### [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Problem Solving
Comprehensive troubleshooting guide:
- Canvas rendering issues
- 3D preview problems
- Pricing calculation bugs
- Cart persistence issues
- PDF export errors
- Embedding failures
- Performance optimization


## 🏗️ Architecture

### Project Structure

```
tent-configurator/
├── src/
│   ├── components/        # React components
│   ├── pages/             # Page components
│   ├── store/             # Zustand state
│   ├── services/          # Business logic
│   ├── utils/             # Utilities
│   ├── types/             # TypeScript types
│   ├── styles/            # Global styles
│   ├── data/              # Mock data
│   ├── App.tsx            # Root component
│   ├── main.tsx           # Main entry
│   └── embed.tsx          # Embed entry
├── docs/                  # This folder
├── public/                # Static files
├── dist/                  # Build output
├── package.json           # Dependencies
├── vite.config.ts         # Build config
├── tsconfig.json          # TypeScript config
└── README.md              # Project readme
```

## 🚀 Quick Reference

### Installation & Setup
```bash
npm install
npm run dev        # Start dev server
npm run build      # Production build
npm run preview    # Test production build
```

### Key Technologies
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Zustand** - State management
- **Fabric.js** - 2D canvas
- **Three.js** - 3D graphics
- **Vite** - Build tool

### File Organization
- **Components**: Feature-based, one per folder with tsx + css
- **Services**: Singleton pattern, business logic
- **Types**: Centralized in src/types/index.ts
- **Styles**: CSS variables for theming

## 📚 Learning Path

### For New Developers
1. Read [README.md](../README.md) - Project overview
2. Read [ARCHITECTURE.md](ARCHITECTURE.md) - System design
3. Run `npm install && npm run dev`
4. Explore components in src/components/
5. Check type definitions in src/types/index.ts
6. Try making a small change and test it

### For Integration Partners
1. Read [EMBEDDING.md](EMBEDDING.md) - Full guide
2. Try basic HTML embed example
3. Test configuration options
4. Implement event handlers
5. Refer to framework-specific examples

### For Troubleshooting
1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Read error message carefully
3. Enable debug logging
4. Use browser DevTools
5. Check console for errors

## 🛠️ Common Tasks

### Add a New Component
```bash
# 1. Create component folder
mkdir -p src/components/feature/

# 2. Create component
# src/components/feature/FeatureName.tsx

# 3. Create styles
# src/components/feature/FeatureName.css

# 4. Add types if needed
# src/types/index.ts

# 5. Import in parent
# src/pages/Configurator.tsx
```

### Add a New Service
```bash
# 1. Create service file
# src/services/featureService.ts

# 2. Implement as singleton
# export const featureService = new FeatureService();

# 3. Use in components
# const result = await featureService.doSomething();
```

### Add Pricing Rule
```bash
# 1. Update pricingService.ts
# - Add calculation logic
# - Test with different inputs

# 2. Update PricingPanel.tsx
# - Display new cost item
# - Show breakdown

# 3. Update types if needed
# - Extend PricingBreakdown
```

### Fix a Bug
```bash
# 1. Create feature branch
git checkout -b fix/bug-description

# 2. Add logging to identify issue
# 3. Write minimal fix
# 4. Test thoroughly
# 5. Create PR with detailed description
```

## 📋 Checklists

### Before Committing
- [ ] Code builds without errors
- [ ] No console errors/warnings
- [ ] TypeScript strict mode passes
- [ ] All changes tested
- [ ] No hardcoded values
- [ ] Comments added for complex logic

### Before Creating PR
- [ ] Branch is up to date with main
- [ ] All tests pass
- [ ] Code follows style guide
- [ ] Documentation updated
- [ ] No breaking changes
- [ ] Descriptive commit messages

### Before Deploying
- [ ] Code reviewed and approved
- [ ] All tests passing
- [ ] Performance checked
- [ ] Security audit done
- [ ] Browser compatibility tested
- [ ] Mobile responsiveness verified

## 🔗 External Resources

### Documentation
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Vite Docs](https://vitejs.dev)

### Libraries
- [Fabric.js](http://fabricjs.com/)
- [Three.js](https://threejs.org/)
- [jsPDF](https://github.com/parallax/jsPDF)
- [html2canvas](https://html2canvas.herokuapp.com/)

### Tools
- [Visual Studio Code](https://code.visualstudio.com/)
- [Git](https://git-scm.com/)
- [Chrome DevTools](https://developer.chrome.com/docs/devtools/)
- [React DevTools](https://chrome.google.com/webstore/detail/react-developer-tools/)

## 📞 Support

### Getting Help
1. **Search Documentation** - Most answers are here
2. **Check Troubleshooting** - Common issues covered
3. **Review Examples** - Look at existing code
4. **Ask Community** - GitHub Discussions
5. **Report Issues** - GitHub Issues with details


## 🗺️ Roadmap

### Future Phases
- [ ] Advanced 3D models with material library
- [ ] Batch pricing for bulk orders
- [ ] Configuration history and favorites
- [ ] Social sharing with custom URLs
- [ ] Real Shopify integration
- [ ] Multi-language support (i18n)
- [ ] WCAG 2.1 AA accessibility compliance
- [ ] Performance monitoring (Sentry)


### Latest Release (v1.0.0)
- ✅ 2D canvas editor with Fabric.js
- ✅ Real-time 3D preview with Three.js
- ✅ Dynamic pricing system
- ✅ PDF export functionality
- ✅ Shopify cart integration
- ✅ Responsive mobile design
- ✅ iframe embedding support
- ✅ Dark theme support
- ✅ Complete documentation

## 🎯 Key Concepts

### State Management
- **Configuration Store**: Product, customization, UI state
- **Cart Store**: Shopping cart with persistence
- Both use Zustand for simple, effective state management

### Real-time Sync
- 2D canvas changes trigger 3D update
- Bidirectional communication via hooks
- Texture generation from 2D canvas
- Automatic mesh updates

### Pricing Engine
- Base price from product variant
- Itemized costs: text ($5), images ($15), colors ($20)
- Real-time calculation on configuration change
- Itemized breakdown display

### Embedding
- PostMessage API for iframe communication
- Configuration via messages
- Event-driven architecture
- Origin verification for security

## 💡 Best Practices

### Code
- Use TypeScript for type safety
- Keep components small and focused
- Use custom hooks for reusable logic
- Document complex algorithms
- Handle errors gracefully

### Performance
- Memoize expensive computations
- Use useCallback for stable references
- Lazy load heavy components
- Optimize renders with dependency arrays
- Profile before optimizing

### Security
- Validate all user input
- Verify postMessage origins
- No sensitive data in localStorage
- Use HTTPS for all requests
- Sanitize HTML content

### Testing
- Test user workflows, not implementation
- Write tests that describe behavior
- Use meaningful test names
- Mock external dependencies
- Test edge cases

---

## 📄 Document Status

| Document | Status | Last Updated | Maintainer |
|----------|--------|--------------|-----------|
| README.md | ✅ Current | Phase 9 | Dev Team |
| ARCHITECTURE.md | ✅ Current | Phase 9 | Dev Team |
| EMBEDDING.md | ✅ Current | Phase 8 | Dev Team |
| TROUBLESHOOTING.md | ✅ Current | Phase 9 | Dev Team |
| CONTRIBUTING.md | ✅ Current | Phase 9 | Dev Team |
| This Index | ✅ Current | Phase 9 | Dev Team |

---

**Last Updated**: Phase 9 (Documentation and README)  
**Next Phase**: Phase 10 (Testing Suite)

For the latest information, always check the main [README.md](../README.md).
