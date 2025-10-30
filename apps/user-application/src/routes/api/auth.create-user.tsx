import { createFileRoute } from "@tanstack/react-router";
import { getAuth } from "@repo/data-ops/auth/server";

export const Route = createFileRoute("/api/auth/create-user")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json() as { email?: string; password?: string; name?: string };
          const { email, password, name } = body;

          if (!email || !password || !name) {
            return new Response(
              JSON.stringify({
                error: "Missing required fields: email, password, and name are required",
              }),
              {
                status: 400,
                headers: { "Content-Type": "application/json" },
              }
            );
          }

          const auth = getAuth();
          
          // Use better-auth's signUp method to create the user
          const result = await auth.api.signUpEmail({
            body: {
              email,
              password,
              name,
            },
          });

          if (!result) {
            return new Response(
              JSON.stringify({
                error: "Failed to create user",
              }),
              {
                status: 500,
                headers: { "Content-Type": "application/json" },
              }
            );
          }

          return new Response(
            JSON.stringify({
              success: true,
              user: {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
              },
            }),
            {
              status: 201,
              headers: { "Content-Type": "application/json" },
            }
          );
        } catch (error) {
          console.error("Error creating user:", error);
          return new Response(
            JSON.stringify({
              error: error instanceof Error ? error.message : "Failed to create user",
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            }
          );
        }
      },
    },
  },
});

