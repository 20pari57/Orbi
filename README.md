# Orbi

GATE CS & IT practice with 32 original drills and an on-demand community PYQ archive.

# Orbi OverView 

<img width="1467" height="824" alt="Screenshot 2026-12-30 at 12 02 39 PM" src="https://github.com/user-attachments/assets/835d927a-286f-45f0-9b06-f4501f8157ba" />



## System Design: Year-wise Question Cards

```mermaid
flowchart TD
    A[Any Subject] --> B["Shows all years' questions<br/>MCQ + NAT etc."]

    subgraph C["All years' questions shown in this card type"]
        Y26[2026]
        Y25[2025]
        Y24[2024]
        Y23[2023]
    end

    B --> C
    C -- "click one card" --> D["Shows only that year's questions<br/>(e.g. only 2024 or only 2023)"]
```

## System Design

```mermaid
flowchart TD
    Home([Orbi Homepage])
    Home --> Stars["⭐ Stars"]
    Home --> Progress[Progress]
    Home --> Practice[Practice]
    Home --> Bookmarks[Bookmarks]
    Stars --> Progress

    Practice --> Modules["15 Subject Modules"]
    Practice --> SearchSubj[Search Subject]
    Modules --> Dashboard[Subject Dashboard]

    Dashboard --> AllQ[All Questions]
    Dashboard --> ByYear[Browse by Year]
    Dashboard --> Chapter[Chapter Filter]
    Dashboard --> QType[Question Type Filter]
    Dashboard --> Paper["CS / IT Paper Filter"]

    AllQ --> PracticeAll[Practice All]
    ByYear --> SelYear[Selected Year Questions]
    Chapter --> SelYear
    QType --> SelYear
    Paper --> SelYear

    PracticeAll --> Solve[Solve Question]
    SelYear --> Solve

    Solve --> BookmarkQ[Bookmark Question]
    Solve --> Submit[Submit Answer]
    BookmarkQ --> Bookmarks
    Bookmarks --> Solve

    Submit --> Correct{Correct?}
    Correct -- Yes --> GreenHL["Green Highlight + Star"]
    Correct -- No --> RedHL["Red Highlight + Correct Answer"]
    GreenHL --> Detail[Detailed Solution]
    RedHL --> Detail

    Detail --> SaveProg[Save Progress]
    Detail --> NextQ[Next Question]
    Detail --> TryAgain[Try Again]
    SaveProg --> Progress
    NextQ --> Solve
    TryAgain --> Solve

    classDef home fill:#1e1b2e,stroke:#7c6fd6,color:#fff
    classDef good fill:#13251a,stroke:#2ea043,color:#fff
    classDef bad fill:#2d1618,stroke:#da3633,color:#fff
    classDef decision fill:#3a3320,stroke:#d4a72c,color:#fff
    class Home home
    class GreenHL good
    class RedHL bad
    class Correct decision
```


## Data & Storage Architecture

```mermaid
flowchart TD
    Browser[Student Browser] --> AnonID[Anonymous Browser ID]
    AnonID --> Session[Practice Session]

    Session --> Local[Local Storage]
    Session --> SessionStore[Session Storage]
    Session --> Cache[Cache Storage]

    Local --> Bookmarks[Bookmarks]
    Local --> Results[Latest Results]
    Local --> Timestamp[Progress Timestamp]
    Local --> API[Progress API]

    SessionStore --> Sheet[Submitted Sheet Answers]
    Cache --> QBank[Cached Question Bank]

    API --> Mongo[(MongoDB)]
    Mongo --> DB[orbi Database]
    DB --> Coll[progress Collection]

    classDef api fill:#1e1b2e,stroke:#7c6fd6,color:#fff
    classDef db fill:#13251a,stroke:#2ea043,color:#fff
    class API api
    class Mongo db
```

## Answer Submission Flow

```mermaid
sequenceDiagram
    actor Student
    participant React
    participant Grading
    participant BrowserStorage
    participant API
    participant MongoDB

    Student->>React: Select answer
    Student->>React: Submit answer
    React->>Grading: Evaluate answer
    Grading-->>React: Correct or incorrect
    React-->>Student: Feedback and solution
    React->>BrowserStorage: Save latest result

    opt MongoDB sync enabled
        React->>API: PUT /api/state/:id
        API->>MongoDB: Update progress
        MongoDB-->>API: Save confirmation
        API-->>React: Response
    end
```
