# Trello Board API

A task management backend inspired by Kanban-style boards. Supports
creating and organizing boards, lists, and cards, and moving cards
between lists to reflect task progress — secured with JWT auth.

## Stack
Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs

## Setup

```bash
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run dev             # or: npm start
```

Requires a running MongoDB instance (local or Atlas) at the URI in `.env`.

## Data model

```
User
Board   { title, owner: User, collaborators: [User] }
List    { title, board: Board, position }
Card    { text, list: List, board: Board, position }
```

Boards, lists, and cards are separate collections linked by reference
(not embedded) — this keeps each collection independently queryable and
avoids MongoDB's 16MB document size limit if a board grows very large.

## Auth flow

1. `POST /api/auth/signup` or `/login` returns a signed JWT.
2. Every board/list/card route requires `Authorization: Bearer <token>`.
3. `requireAuth` middleware verifies the token and attaches `req.user`.
4. `requireBoardAccess` middleware then checks `req.user` is the board's
   owner or a listed collaborator before allowing access to that board's
   lists/cards — this is what restricts access so only board owners and
   collaborators can view or modify content.

## Endpoints

| Method | Path | Description |
|---|---|---|
| POST | /api/auth/signup | Create a user account |
| POST | /api/auth/login | Log in, get a JWT |
| GET | /api/auth/me | Get the logged-in user |
| POST | /api/boards | Create a board |
| GET | /api/boards | List boards you own or collaborate on |
| GET | /api/boards/:boardId | Get one board with its lists + cards nested |
| PATCH | /api/boards/:boardId | Rename a board (owner only) |
| DELETE | /api/boards/:boardId | Delete a board (owner only) |
| POST | /api/boards/:boardId/collaborators | Add a collaborator (owner only) |
| POST | /api/boards/:boardId/lists | Create a list |
| PATCH | /api/boards/:boardId/lists/:listId | Rename/reorder a list |
| DELETE | /api/boards/:boardId/lists/:listId | Delete a list (and its cards) |
| POST | /api/boards/:boardId/cards | Create a card |
| PATCH | /api/boards/:boardId/cards/:cardId | Edit a card's text |
| DELETE | /api/boards/:boardId/cards/:cardId | Delete a card |
| PATCH | /api/boards/:boardId/cards/:cardId/move | Move a card to a different list |

## Example: moving a card between lists

```bash
curl -X PATCH http://localhost:5000/api/boards/<boardId>/cards/<cardId>/move \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"toListId": "<newListId>", "position": 0}'
```

This is a dedicated endpoint rather than a generic update, because
changing a card's list is a structurally different action (it changes
which list owns the card) than editing its text.
