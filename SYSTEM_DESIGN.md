# System Design — AI Projects Showcase (Meta / Instagram-Scale Architecture)

## 1. High-Level Design (HLD)
```mermaid
flowchart LR
  User["Client / Publisher"] --> CDN["Global CDN / Edge"]
  CDN --> Hosting["Firebase Hosting / Vercel SPA"]
  Hosting --> Auth["Firebase Auth (RBAC + Age 7+)"]
  Hosting --> Services["Service Layer (Project, Chat, Follow, Notification, Gemini)"]
  Services --> Firestore["Cloud Firestore (Indexed + onSnapshot)"]
  Services --> Storage["Firebase Storage (Screenshots + 2-min Videos)"]
  Services --> Gemini["Gemini 1.5 Flash API"]
```

## 2. Data Flow Diagram
```mermaid
flowchart TD
  A["Publisher Uploads Screenshots + <2m Video"] --> B["Client-Side Validation (MIME, Size, Duration <=120s)"]
  B --> C["Firebase Storage (UUID Renamed)"]
  C --> D["Firestore projects Collection"]
  D --> E["onSnapshot Real-Time Sync to Client Feed"]
```

## 3. Follower-Only Chat Flow
```mermaid
sequenceDiagram
  Client->>FollowService: Check isFollowing(clientId, publisherId)
  alt Not Following
    FollowService-->>Client: Lock Chat + Show Follow Button
  else Following
    Client->>ChatService: Send Message (Online or Offline Queue)
    ChatService->>Firestore: Write to chats + messages (sentAt)
    Firestore-->>Publisher: onSnapshot Real-Time Delivery (Seen Tick)
  end
```

## 4. Follow Flow
```mermaid
flowchart LR
  C["Client"] -->|Click Follow| F["followService.toggleFollow()"]
  F -->|Prevent Self-Follow| DB["Firestore follows/{followerId}_{targetId}"]
  DB -->|onSnapshot| UI["Real-Time Follower/Following Counts"]
```

## 5. Scalability, Caching & Cost Optimization
- **Code Splitting**: `React.lazy` + `Suspense` per route.
- **Debounced Search**: 220ms debounce on `ClientHome.jsx`.
- **Lazy Media**: `loading="lazy"` on thumbnails, `preload="metadata"` on demo videos.
- **Offline Queue**: Messages sent offline are queued in `localStorage` and flushed on `online`.
