module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Trello Board API",
    version: "1.0.0",
    description:
      "Task management backend inspired by Kanban-style boards — boards, lists, and cards, with JWT-secured access.",
  },
  servers: [{ url: "http://localhost:5000/api", description: "Local dev server" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
        },
      },
      Board: {
        type: "object",
        properties: {
          _id: { type: "string" },
          title: { type: "string" },
          owner: { type: "string" },
          collaborators: { type: "array", items: { type: "string" } },
        },
      },
      List: {
        type: "object",
        properties: {
          _id: { type: "string" },
          title: { type: "string" },
          board: { type: "string" },
          position: { type: "number" },
        },
      },
      Card: {
        type: "object",
        properties: {
          _id: { type: "string" },
          text: { type: "string" },
          list: { type: "string" },
          board: { type: "string" },
          position: { type: "number" },
        },
      },
      Error: {
        type: "object",
        properties: { message: { type: "string" } },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        security: [],
        tags: ["Health"],
        responses: { 200: { description: "Server is up" } },
      },
    },

    "/auth/signup": {
      post: {
        summary: "Create a user account",
        security: [],
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "Murtaza" },
                  email: { type: "string", example: "murtaza@test.com" },
                  password: { type: "string", example: "test1234" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "User created, token returned" },
          409: { description: "Email already registered", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },

    "/auth/login": {
      post: {
        summary: "Log in and receive a JWT",
        security: [],
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "murtaza@test.com" },
                  password: { type: "string", example: "test1234" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Login successful, token returned" },
          401: { description: "Invalid credentials" },
        },
      },
    },

    "/auth/me": {
      get: {
        summary: "Get the logged-in user",
        tags: ["Auth"],
        responses: { 200: { description: "Current user" }, 401: { description: "Not authenticated" } },
      },
    },

    "/boards": {
      post: {
        summary: "Create a board",
        tags: ["Boards"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: { title: { type: "string", example: "My First Board" } },
              },
            },
          },
        },
        responses: { 201: { description: "Board created" } },
      },
      get: {
        summary: "List boards you own or collaborate on",
        tags: ["Boards"],
        responses: { 200: { description: "Array of boards" } },
      },
    },

    "/boards/{boardId}": {
      parameters: [{ name: "boardId", in: "path", required: true, schema: { type: "string" } }],
      get: {
        summary: "Get one board with its lists and nested cards",
        tags: ["Boards"],
        responses: { 200: { description: "Board with lists + cards" }, 403: { description: "No access" }, 404: { description: "Not found" } },
      },
      patch: {
        summary: "Rename a board (owner only)",
        tags: ["Boards"],
        requestBody: {
          content: { "application/json": { schema: { type: "object", properties: { title: { type: "string" } } } } },
        },
        responses: { 200: { description: "Updated board" }, 403: { description: "Not the owner" } },
      },
      delete: {
        summary: "Delete a board (owner only)",
        tags: ["Boards"],
        responses: { 200: { description: "Deleted" }, 403: { description: "Not the owner" } },
      },
    },

    "/boards/{boardId}/collaborators": {
      parameters: [{ name: "boardId", in: "path", required: true, schema: { type: "string" } }],
      post: {
        summary: "Add a collaborator to a board (owner only)",
        tags: ["Boards"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["userId"], properties: { userId: { type: "string" } } },
            },
          },
        },
        responses: { 200: { description: "Collaborator added" }, 403: { description: "Not the owner" } },
      },
    },

    "/boards/{boardId}/lists": {
      parameters: [{ name: "boardId", in: "path", required: true, schema: { type: "string" } }],
      post: {
        summary: "Create a list on a board",
        tags: ["Lists"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: { title: { type: "string", example: "To do" }, position: { type: "number" } },
              },
            },
          },
        },
        responses: { 201: { description: "List created" } },
      },
    },

    "/boards/{boardId}/lists/{listId}": {
      parameters: [
        { name: "boardId", in: "path", required: true, schema: { type: "string" } },
        { name: "listId", in: "path", required: true, schema: { type: "string" } },
      ],
      patch: {
        summary: "Rename or reorder a list",
        tags: ["Lists"],
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", properties: { title: { type: "string" }, position: { type: "number" } } },
            },
          },
        },
        responses: { 200: { description: "Updated list" }, 404: { description: "Not found" } },
      },
      delete: {
        summary: "Delete a list and its cards",
        tags: ["Lists"],
        responses: { 200: { description: "Deleted" }, 404: { description: "Not found" } },
      },
    },

    "/boards/{boardId}/cards": {
      parameters: [{ name: "boardId", in: "path", required: true, schema: { type: "string" } }],
      post: {
        summary: "Create a card in a list",
        tags: ["Cards"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["text", "listId"],
                properties: {
                  text: { type: "string", example: "Write unit tests" },
                  listId: { type: "string" },
                  position: { type: "number" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Card created" } },
      },
    },

    "/boards/{boardId}/cards/{cardId}": {
      parameters: [
        { name: "boardId", in: "path", required: true, schema: { type: "string" } },
        { name: "cardId", in: "path", required: true, schema: { type: "string" } },
      ],
      patch: {
        summary: "Edit a card's text",
        tags: ["Cards"],
        requestBody: {
          content: { "application/json": { schema: { type: "object", properties: { text: { type: "string" } } } } },
        },
        responses: { 200: { description: "Updated card" }, 404: { description: "Not found" } },
      },
      delete: {
        summary: "Delete a card",
        tags: ["Cards"],
        responses: { 200: { description: "Deleted" }, 404: { description: "Not found" } },
      },
    },

    "/boards/{boardId}/cards/{cardId}/move": {
      parameters: [
        { name: "boardId", in: "path", required: true, schema: { type: "string" } },
        { name: "cardId", in: "path", required: true, schema: { type: "string" } },
      ],
      patch: {
        summary: "Move a card to a different list",
        description: "Reassigns which list owns this card — the endpoint behind dragging a card between columns.",
        tags: ["Cards"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["toListId"],
                properties: { toListId: { type: "string" }, position: { type: "number" } },
              },
            },
          },
        },
        responses: { 200: { description: "Card moved" }, 404: { description: "List or card not found" } },
      },
    },
  },
};
