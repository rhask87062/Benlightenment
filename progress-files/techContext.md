# Benlightenment: Technical Context

## Technology Stack

### Frontend
- **Framework**: React 18+
- **Language**: TypeScript 5.0+
- **State Management**: 
  - XState for state machines
  - Convex for real-time data
- **UI Framework**: Custom component library
- **Build Tool**: Vite
- **Testing**: Jest + React Testing Library

### Backend
- **Platform**: Convex
- **Database**: Convex's built-in database
- **Real-time**: WebSocket-based sync
- **Functions**: TypeScript
- **Scheduled Tasks**: Convex Cron

### Development
- **Version Control**: Git
- **Package Manager**: npm
- **Code Quality**: ESLint + Prettier
- **CI/CD**: GitHub Actions

## Technical Constraints

### Performance Requirements
- **Initial Load**: < 2 seconds
- **Time to Interactive**: < 3 seconds
- **Frame Rate**: 60 FPS for animations
- **Offline Support**: Required
- **Response Time**: < 100ms for interactions

### Browser Support
- **Desktop**:
  - Chrome (latest 2 versions)
  - Firefox (latest 2 versions)
  - Safari (latest 2 versions)
- **Mobile**:
  - iOS Safari 14+
  - Android Chrome (latest)

### Device Support
- **Primary**: Tablets (iPad, Android)
- **Secondary**: Desktop browsers
- **Minimum Screen Size**: 768x1024
- **Touch Support**: Required

### Network
- **Minimum Speed**: 3G
- **Offline Mode**: Required
- **Data Usage**: < 50MB initial load
- **Background Sync**: Required

## Security Requirements

### Authentication
- Parent account with email/password
- Child account linked to parent
- Session management
- Role-based access control

### Data Protection
- COPPA compliance required
- End-to-end encryption for sensitive data
- Secure storage of credentials
- Regular security audits

### Privacy
- Minimal data collection
- Parent consent required
- Data deletion capability
- Privacy-first analytics

## Development Constraints

### Code Quality
- TypeScript strict mode
- 90%+ test coverage
- Automated testing required
- Code review process

### Performance Budget
- Bundle size < 200KB (initial)
- First paint < 1.5s
- Time to interactive < 3s
- Memory usage < 100MB

### Accessibility
- WCAG 2.1 AA compliance
- Screen reader support
- Keyboard navigation
- Color contrast requirements

## Infrastructure

### Hosting
- Convex for backend
- CDN for static assets
- Asset optimization required
- Global distribution

### Monitoring
- Error tracking
- Performance monitoring
- Usage analytics
- Health checks

### Backup
- Daily data backups
- Version control
- Disaster recovery plan
- Data retention policy

## Integration Requirements

### Third-party Services
- Authentication service
- Analytics platform
- Error tracking
- Content delivery network

### APIs
- RESTful design principles
- Rate limiting
- Error handling
- Documentation required

## Development Process

### Version Control
- Feature branching
- Pull request reviews
- Semantic versioning
- Changelog maintenance

### Testing
- Unit tests
- Integration tests
- E2E tests
- Performance tests

### Documentation
- API documentation
- Component documentation
- Setup guides
- Maintenance guides

## Maintenance

### Updates
- Weekly dependency updates
- Monthly security patches
- Quarterly feature updates
- Annual major versions

### Support
- Bug fixes: 24-48 hours
- Critical issues: 4 hours
- Feature requests: Quarterly
- Documentation: Monthly 