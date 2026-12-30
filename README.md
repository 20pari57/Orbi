# Orbi

GATE CS & IT practice with 32 original drills and an on-demand community PYQ archive.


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
