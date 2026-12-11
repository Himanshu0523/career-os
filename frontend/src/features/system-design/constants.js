export const STARTER_MERMAID = `flowchart LR
    Client --> CDN
    Client --> LB[Load Balancer]
    LB --> API[Stateless API Nodes]
    API --> Cache[(Redis Cluster)]
    API --> DB[(PostgreSQL Primary)]
    DB --> Replica[(Read Replicas)]
    API --> Queue[Message Queue] --> Workers`;

export const SYSTEM_DESIGN_LIMITS = {
  diagramMin: 25,
  notesMin: 50,
};

export const DIFFICULTY_TONES = {
  beginner: "emerald",
  intermediate: "blue",
  advanced: "violet",
};