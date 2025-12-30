# Quadrant - Mobile MMO

**Explore. Battle. Upgrade.** A WebGL-powered MMO where players become squares exploring vast worlds, battling triangles, and collecting gear. Designed for casual competitive play and family sharing.

## 🎯 Game Concept

**Core Loop**: Explore as a square, kill triangles, earn Gold/XP, upgrade abilities
**Gameplay**: Solo exploration + optional 1v1 duels + friends-based co-op for dungeons/bosses
**Economy**: Gold/XP drives all progression - earned through combat, spent on upgrades
**Experience**: 5-25 minute sessions, drop anytime, endless PVE exploration

## 🎮 Key Features

- **Auto-Combat System**: Strategic hero placement with AI-driven battles
- **Gold/XP Economy**: Resource management core to all progression
- **WebGL Graphics**: Simple geometric shapes (squares, triangles) at 60 FPS
- **Touch Controls**: Mobile-optimized one-handed gameplay
- **Real-time Multiplayer**: WebSocket-based positioning and co-op
- **Friends System**: Simple social connections for family sharing

## 🎨 Inspired By

**League of Legends**: Cooldown management, positioning-based combat, Gold/XP economy
**World of Warcraft**: Open world exploration, dynamic events, character progression
**Nonstop Knight**: Auto-combat, touch controls, resource management

## 🛠️ Tech Stack

- **Frontend**: WebGL, Vanilla JS, Responsive CSS
- **Backend**: Node.js, Express, Socket.io, PostgreSQL
- **Hosting**: Railway for deployment and scaling
- **Multiplayer**: WebSockets for real-time gameplay
- **Platform**: Mobile web (iOS Safari + Android browsers)
- **Development**: Cursor, Git, Chrome DevTools

## 📚 Documentation

Comprehensive technical documentation designed for AI-assisted development:

- **[Technical Overview](docs/README.md)** - Architecture and development patterns
- **[Coding Standards](docs/development/coding-standards.md)** - Code style and conventions
- **[Game Loop](docs/architecture/game-loop.md)** - Core update/render cycle
- **[Combat System](docs/systems/combat/README.md)** - Battle mechanics and damage calculation
- **[Economy System](docs/systems/economy/README.md)** - Resource management and progression
- **[API Contracts](docs/api/client-server.md)** - Client/server communication specs
- **[Testing Strategy](docs/development/testing.md)** - Quality assurance and validation

The documentation follows AI-friendly patterns with consistent naming, clear interfaces, and comprehensive examples.

## 🏗️ Architecture

**Client-Server Model**: WebGL frontend communicates with Node.js backend via WebSockets
**State Management**: Client-side game state with server synchronization
**Rendering**: WebGL for 3D graphics, optimized for mobile performance
**Networking**: Socket.io handles real-time multiplayer coordination

## 📊 Current Status

**Phase**: Planning → Implementation
**Progress**: 0% (Project initialized, documentation complete)
**Next Milestone**: Basic WebGL scene setup

## 🚀 Development Roadmap

### Phase 1: Core Foundation (Auto-Combat + Economy)
- [ ] WebGL scene initialization and basic rendering
- [ ] Player square entity with movement controls
- [ ] Triangle enemy spawning and basic AI
- [ ] Auto-combat system with hero placement
- [ ] Gold/XP collection and basic upgrade system
- [ ] Touch control optimization
- [ ] **Success Metric**: Functional single-player combat loop at 60 FPS

### Phase 2: Multiplayer World (Positioning + Exploration)
- [ ] Node.js server with Socket.io setup
- [ ] Real-time player synchronization
- [ ] Large world terrain generation
- [ ] Dynamic events and world bosses
- [ ] 1v1 duel system
- [ ] Friends list functionality
- [ ] **Success Metric**: 4-player co-op boss fight working smoothly

### Phase 3: Social Features (Co-op + Progression)
- [ ] Co-op dungeon system
- [ ] Advanced character progression
- [ ] Achievement system
- [ ] Performance optimization
- [ ] Cross-browser testing
- [ ] **Success Metric**: Full game playable with friends, 60 FPS on target devices

## 💡 Design Principles

- **Economic Balance**: Free-to-play with meaningful spending decisions
- **Tactical Accessibility**: Complex systems feel simple to master
- **Mobile Performance**: 60 FPS with battery efficiency
- **Session Flexibility**: Drop-in gameplay for 5-25 minute sessions

## 🎯 Success Criteria

- **Performance**: 60 FPS on iPhone 12+ and Android flagship devices
- **Compatibility**: Works on iOS Safari and Android Chrome
- **Engagement**: 5-25 minute average session length
- **Social**: Friends can easily join co-op content
- **Monetization**: Free-to-play with optional upgrades

## 🔌 Future API

**Planned REST API** for advanced players to develop scripts and automate gameplay elements. This will enable custom tools, bots, and third-party integrations while maintaining game balance through rate limiting and authentication.

## 👤 Development Notes

**Solo Developer Project**: This is a personal project with no plans for external contributors. All development, design, and maintenance handled by the creator.

---

## 🎮 Demo & Screenshots

*Coming soon - WebGL prototype screenshots and gameplay videos will be added here*

## ❓ FAQ

**Q: When will this be playable?**  
A: Targeting Q2 2026 for alpha release, full launch Q4 2026.

**Q: What platforms will it support?**  
A: iOS Safari, Android Chrome, and desktop browsers.

**Q: Will there be a mobile app?**  
A: Starting as progressive web app (PWA), native apps considered post-launch.

## 📞 Contact

**Solo Developer**: [Your Name]  
For questions, feedback, or collaboration inquiries: [email/website]

## 📈 Success Metrics

**Technical Targets:**
- 60 FPS on iPhone 12+ and Android S21+
- <100ms input latency
- <50MB initial load
- <5MB per session after caching

**Engagement Goals:**
- 15-25 minute average session
- 70% session completion rate
- 80% return rate within 7 days

**Free to play. Play anywhere. Share with family.**
