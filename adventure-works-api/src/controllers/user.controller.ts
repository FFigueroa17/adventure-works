import type { Request, Response } from "express";

import type { UserLoginInput } from "../schemas/user.schema.ts";

import { AuthenticationError, loginUser } from "../services/user.service.ts";

export async function login(req: Request, res: Response) {
  const credentials = req.body as UserLoginInput;

  try {
    const result = await loginUser(credentials);

    res.status(200).json({
      success: true,
      message: "User authenticated successfully.",
      data: result,
    });
  }
  catch (error) {
    if (error instanceof AuthenticationError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to authenticate user.",
      data: null,
    });
  }
}
