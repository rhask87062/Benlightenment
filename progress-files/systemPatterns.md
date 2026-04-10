# Benlightenment: System Patterns

## System Architecture

### Frontend Architecture
```
React (TypeScript)
├── Components/
│   ├── Core/           # Base components
│   ├── Games/          # Game implementations
│   ├── Learning/       # Educational components
│   └── Dashboard/      # Parent dashboard
├── State/
│   ├── XState/         # State machines
│   └── Stores/         # Local state management
└── Utils/              # Shared utilities
```

### Backend Architecture (Convex)
```
Convex
├── Schema/             # Database schema
├── Functions/
│   ├── Auth/          # Authentication
│   ├── Learning/      # Learning management
│   ├── Analytics/     # Data processing
│   └── Games/         # Game state
└── Cron/              # Scheduled tasks
```

## Core Patterns

### State Management
1. **Session State Machine**
   ```typescript
   const lessonMachine = createMachine({
     id: 'lesson',
     initial: 'learning',
     states: {
       learning: { on: { TIME_UP: 'break' } },
       break:    { on: { TIME_UP: 'learning' } },
       paused:   { on: { RESUME: 'learning' } }
     }
   });
   ```

2. **Data Persistence**
   - Real-time sync via Convex
   - Local state backup
   - Offline support pattern

### Communication Patterns
1. **Real-time Updates**
   - WebSocket-based live data
   - Optimistic updates
   - Conflict resolution

2. **Parent-Child Communication**
   - Event-based messaging
   - State synchronization
   - Access control

## Design Patterns

### UI Patterns
1. **Component Hierarchy**
   - Atomic design principles
   - Composition over inheritance
   - Shared styling system

2. **Interaction Patterns**
   - Large touch targets
   - Consistent navigation
   - Clear feedback system

### Game Patterns
1. **Game Loop**
   ```typescript
   class GameLoop {
     start() {
       requestAnimationFrame(this.update);
     }
     update() {
       this.processInput();
       this.updateState();
       this.render();
     }
   }
   ```

2. **Educational Integration**
   - Learning objectives
   - Progress tracking
   - Difficulty scaling

## Data Patterns

### Schema Patterns
```typescript
// Example Convex schema
const users = defineTable({
  name: v.string(),
  role: v.string(),
  preferences: v.object({
    theme: v.string(),
    difficulty: v.number()
  })
});

const progress = defineTable({
  userId: v.id('users'),
  skill: v.string(),
  level: v.number(),
  history: v.array(v.object({
    timestamp: v.number(),
    score: v.number()
  }))
});
```

### Analytics Patterns
1. **Learning Analytics**
   - Performance tracking
   - Pattern recognition
   - Adaptive algorithms

2. **Usage Analytics**
   - Session tracking
   - Engagement metrics
   - Error monitoring

## Security Patterns

### Authentication
- Parent/child role separation
- Session management
- Permission validation

### Data Protection
- COPPA compliance
- Data minimization
- Secure storage

## Performance Patterns

### Optimization
- Asset preloading
- Code splitting
- Lazy loading

### Caching
- Response caching
- Asset caching
- State persistence

## Error Handling

### Recovery Patterns
1. **Graceful Degradation**
   - Offline fallback
   - Error boundaries
   - State recovery

2. **User Feedback**
   - Clear error messages
   - Recovery options
   - Progress preservation 