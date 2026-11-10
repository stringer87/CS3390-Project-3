# PixelChef — Questions to Answer Before Building

**Project:** PixelChef  
**Status:** Planning  
**Last Updated:** TBD

---

## 1. Gameplay

### 1.1 How many recipes will we launch with?

Examples: 3, 5, or start with 1 and add more.

**Answer:**

> 5

### 1.2 Which specific recipes are we including?

Examples: Easy recipes like scrambled eggs, or harder recipes too.

**Answer:**

> TBD

### 1.3 Is there a timer per recipe?

If so, how long per recipe?

**Answer:**

> Depending no recipe

### 1.4 Can the player fail a recipe?

Or do they just receive a lower score?

**Answer:**

> Yes

### 1.5 What happens when food burns?

Does the player restart that step or the entire recipe?

**Answer:**

> GG, try again

### 1.6 Is there a set order the player must follow?

Or can they freestyle the steps?

**Answer:**

> Yes

### 1.7 Can the player pause the game mid-recipe?

**Answer:**

> no

---

## 2. Progression / Structure

### 2.1 Are recipes unlocked from the start?

Or does the player unlock them by earning stars?

**Answer:**

> Some are

### 2.2 Is there a campaign mode?

Examples:

- Play recipes in a specific order.
- Choose recipes from a free-play menu.
- Include both modes.

**Answer:**

> No

### 2.3 Do recipes get harder as the player progresses?

Possible difficulty increases:

- More steps
- Shorter timers
- More ingredients
- More complicated cooking techniques

**Answer:**

> Yes

### 2.4 Is there a final boss recipe or end goal?

**Answer:**

> Leader score

---

## 3. Points / Scoring

### 3.1 Are we using a star system?

Example: 1–3 stars per recipe.

**Answer:**

> Points or Stars

### 3.2 Do we want a leaderboard?

Possible options:

- Global leaderboard
- Local leaderboard
- Personal best scores
- No leaderboard

**Answer:**

> Yes

### 3.3 Should the "No Peeking" bonus exist?

Would it encourage memorization or discourage learning?

**Answer:**

> Yes

### 3.4 Do score multipliers stack?

Example: Speed Bonus + Perfect Chef = 3x multiplier.

**Answer:**

> Yes

---

## 4. Kitchen / Map

### 4.1 Is there one kitchen layout for all recipes?

Or does the kitchen change depending on the recipe?

**Answer:**

> Yes

### 4.2 How big is the kitchen?

Possible options:

- Single-screen kitchen
- Scrolling kitchen
- Multiple rooms or areas

**Answer:**

> Single Screen

### 4.3 Which kitchen stations do we need?

Possible stations:

- Stove
- Oven
- Cutting board
- Sink
- Fridge
- Pantry
- Countertop
- Other

**Answer:**

> - Stove
> - Oven
> - Cutting board
> - Fridge
> - Pantry
> - Countertop

### 4.4 Can players interact with objects outside the current recipe?

Example: Open the fridge just to look inside.

**Answer:**

> Yes

---

## 5. Player Character

### 5.1 Do we want character customization?

Possible options:

- Hat color
- Apron
- Skin tone
- Clothing
- No customization for initial release

**Answer:**

> No

### 5.2 How many animation frames per action?

Actions may include:

- Walking
- Chopping
- Stirring
- Idle
- Cooking

Should animations be simple or detailed?

**Answer:**

> All but simple

### 5.3 Does the character move in 4 or 8 directions?

**Answer:**

> 4 directions

---

## 6. IRL Recipe Feature

### 6.1 How do we display the real recipe?

Possible options:

- Popup overlay
- Side panel
- Separate screen

**Answer:**

> Popup, required to walk to the recipe book to view

### 6.2 Do we show the full recipe upfront?

Or reveal steps as the player completes them?

**Answer:**

> Yes

### 6.3 Do we include nutritional information?

Or just ingredients and cooking instructions?

**Answer:**

> No

### 6.4 Should there be a cookbook section?

Players could browse all unlocked recipes outside of gameplay.

**Answer:**

> Yes

---

## 7. Tech / Architecture

### 7.1 What framework are we using for the client?

Possible options:

- HTML5 Canvas + JavaScript
- Phaser
- PixiJS
- Another framework

**Answer:**

> Phaser

### 7.2 What are we using for the server?

Possible options:

- Node.js + Express
- Python + Flask
- Another backend framework

**Answer:**

> Node.js + Express

### 7.3 What database are we using?

Possible options:

- SQLite
- PostgreSQL
- MongoDB
- Another database

**Answer:**

> PostgreSQL

### 7.4 How are we handling game state?

Possible approaches:

- Client-side state
- Server-side state
- Client-side state with server validation

**Answer:**

> Server-Side state

### 7.5 Which 3+ HTTP API endpoints are we building?

Possible endpoints:

- `GET /api/recipes`
- `GET /api/recipes/:id`
- `POST /api/scores`
- `GET /api/leaderboard`
- `GET /api/players/:id`

**Answer:**

> TBD

---

## 8. Pixel Art / Visuals

### 8.1 What tile size are we using?

Possible options:

- 16x16
- 32x32
- 64x64

**Answer:**

> TBD

### 8.2 What color palette are we using?

Choose a consistent palette for all artwork.

**Answer:**

> TBD

### 8.3 Who on the team is creating the art?

Possible approaches:

- One dedicated artist
- Everyone contributes
- Free or licensed assets
- Combination of custom and existing assets

**Answer:**

> TBD

### 8.4 Are we using sprite sheets or individual images?

**Answer:**

> sprite sheets

### 8.5 Do we need animations for every cooking action?

Can some actions be simplified?

Example: A progress bar instead of a stirring animation.

**Answer:**

> Yes

---

## 9. Audio (Stretch Goal)

### 9.1 Do we want sound effects?

Possible sounds:

- Sizzling
- Chopping
- Timer ding
- Failure buzzer
- UI interactions

**Answer:**

> Yes

### 9.2 Do we want background music?

**Answer:**

> Yes

### 9.3 Who is responsible for audio?

Will the team create it or find licensed assets?

**Answer:**

> TBD

---

## 10. Team / Workflow

### 10.1 Who is responsible for what?

Potential responsibilities:

- Frontend development
- Backend development
- Pixel art
- Game logic
- Testing
- Project management

**Answer:**

> TBD

### 10.2 How are we splitting Git branches?

Possible strategies:

- Feature branches
- One branch per developer
- Other workflow

**Answer:**

> Other workflow

### 10.3 How often are we meeting to sync up?

**Answer:**

> TBD

### 10.4 What is our Minimum Viable Game (MVP)?

What is the bare minimum we need working by presentation day?

**Answer:**

> TBD

### 10.5 What are we cutting first if we run out of time?

Identify which features are optional and can be postponed.

**Answer:**

> TBD

---

## 11. Final Planning Decisions

### MVP Features

List the features required for the initial playable version.

- [ ] TBD
- [ ] TBD
- [ ] TBD
- [ ] TBD

### Stretch Goals

Features to implement only if time permits.

- [ ] TBD
- [ ] TBD
- [ ] TBD

### Decisions Still Pending

Record unresolved questions that require further discussion.

- [ ] TBD
- [ ] TBD
- [ ] TBD

### Next Steps

Tasks to complete before development begins.

- [ ] Finalize gameplay mechanics
- [ ] Choose the technology stack
- [ ] Define MVP scope
- [ ] Assign team responsibilities
- [ ] Create Git repository and branch structure
- [ ] Plan initial development milestones

---

**Planning Status:** Not Started  
**Ready for Development:** No
