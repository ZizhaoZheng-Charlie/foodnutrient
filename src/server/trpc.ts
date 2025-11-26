import { initTRPC } from "@trpc/server";
import { z } from "zod";
import superjson from "superjson";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

export interface Context {
  convex: ConvexHttpClient;
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
export { z, api };
