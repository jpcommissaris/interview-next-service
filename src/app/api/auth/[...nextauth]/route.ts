// Next Auth Provides get, post handlers for us.

export const runtime = "nodejs";

import { handlers } from "@/auth";

export const { GET, POST } = handlers;
