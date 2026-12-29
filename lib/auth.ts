import { APIError } from "better-auth/api";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Fields that decide account privileges. They may be set once at sign-up
// (through the create hook below) but must never be writable afterwards by
// the account holder, e.g. through POST /api/auth/update-user.
// Operator verification (isVerified) is changed only by the server-side admin
// API, which talks to MongoDB directly and does not pass through these hooks.
const PROTECTED_USER_FIELDS = ["role", "isVerified"] as const;

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("KrishiHaatDB");

export const auth = betterAuth({
  plugins: [jwt()],
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  trustedOrigins: [process.env.BETTER_AUTH_URL as string],
  user: {
    modelName: "user",
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
      },
      district: {
        type: "string",
        required: false,
      },
      address: {
        type: "string",
        required: false,
      },
      farmName: {
        type: "string",
        required: false,
      },
      isVerified: {
        type: "boolean",
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const incomingRole = (user as { role?: string }).role;
          const role =
            incomingRole === "operator" || incomingRole === "user"
              ? incomingRole
              : "user";

          return {
            data: {
              ...user,
              role,
            },
          };
        },
      },
      update: {
        before: async (user) => {
          const incoming = user as Record<string, unknown>;
          const forbidden = PROTECTED_USER_FIELDS.filter(
            (field) => field in incoming,
          );

          if (forbidden.length > 0) {
            throw new APIError("BAD_REQUEST", {
              message: `${forbidden.join(", ")} cannot be updated`,
            });
          }
        },
      },
    },
  },
});
