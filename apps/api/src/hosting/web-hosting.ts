import { existsSync } from "node:fs";
import { extname, resolve } from "node:path";
import express, { NextFunction, Request, Response } from "express";
import type { NestExpressApplication } from "@nestjs/platform-express";

/** Optional same-origin web hosting; the API namespace always stays in Nest. */
export function configureWebHosting(
  app: NestExpressApplication,
  configuredDirectory?: string,
): void {
  if (!configuredDirectory) return;
  const directory = resolve(configuredDirectory);
  const index = resolve(directory, "index.html");
  if (!existsSync(index))
    throw new Error("WEB_DIST_DIR must contain a built web index.html");
  const assets = express.static(directory, { index: false, dotfiles: "deny" });
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (/^\/api(?:\/|$)/i.test(req.path)) return next();
    assets(req, res, (error?: unknown) => {
      if (error) return next(error);
      if (
        !["GET", "HEAD"].includes(req.method) ||
        extname(req.path) ||
        !req.accepts("html")
      )
        return next();
      res.sendFile(index);
    });
  });
}
