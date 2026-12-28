import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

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
    },
  },
});
