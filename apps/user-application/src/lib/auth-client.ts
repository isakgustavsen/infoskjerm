import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
    plugins: [adminClient()],
    fetchOptions: {
        onError(context) {
            console.error("Auth error:", context.error);
        },
    },
});

export const { useSession, signIn, signOut } = authClient;