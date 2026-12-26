import crypto from "node:crypto";
import { UserService } from "./auth.service.js";
import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { env } from "../../config/env.js";

const userService = new UserService();
const OAUTH_STATE_COOKIE = "oauth_state";

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const result = await userService.Signup(req.body);

  res.status(201).json({
    success: true,
    result,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await userService.login(req.body);

  res.status(200).json({
    success: true,
    message: "Login Successfull",
    result,
  });
});

export const logOut = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie("accessToken");

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await userService.forgotPassword(req.body);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  },
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await userService.resetPassword(req.body);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  },
);

export const googleAuth = asyncHandler(async (_req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString("hex");
  res.cookie(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000,
  });

  const url = userService.getGoogleAuthUrl(state);
  res.redirect(url);
});

export const googleCallback = asyncHandler(
  async (req: Request, res: Response) => {
    const expectedState = req.cookies?.[OAUTH_STATE_COOKIE] as
      | string
      | undefined;
    res.clearCookie(OAUTH_STATE_COOKIE);

    if (req.query.error) {
      res.redirect(`${env.CLIENT_URL}/login?error=oauth_cancelled`);
      return;
    }

    const receivedState =
      typeof req.query.state === "string" ? req.query.state : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";

    if (!expectedState || !receivedState || expectedState !== receivedState) {
      res.redirect(`${env.CLIENT_URL}/login?error=invalid_state`);
      return;
    }

    if (!code) {
      res.redirect(`${env.CLIENT_URL}/login?error=oauth_failed`);
      return;
    }

    try {
      const exchangeCode = await userService.handleGoogleCallback(code);
      res.redirect(
        `${env.CLIENT_URL}/auth/google/callback?code=${encodeURIComponent(exchangeCode)}`,
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "oauth_failed";
      if (
        message === "unverified_account" ||
        message === "account_inactive"
      ) {
        res.redirect(`${env.CLIENT_URL}/login?error=${message}`);
        return;
      }
      res.redirect(`${env.CLIENT_URL}/login?error=oauth_failed`);
    }
  },
);

export const googleExchange = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await userService.exchangeGoogleCode(req.body);

    res.status(200).json({
      success: true,
      message: "Login Successfull",
      result,
    });
  },
);
