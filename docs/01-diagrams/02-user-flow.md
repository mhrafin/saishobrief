# User Flow

```mermaid
flowchart
    user[User] --> q[Answers a set of questions]
    q --> answer[Gets a Estimated Time and Cost]
    answer --> cta{Interacts with CTA}
    cta --Yes--> form[Fills out some personal information and the system sends the mail to the owner]
    cta --No --> exit[Walks out with an estimated cost and time]
```
