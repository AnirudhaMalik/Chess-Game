import type { Request, Response } from "express";
import { USER } from "../models/user.js";
import { comparePassword } from "../authUtils.js";
import { uniqueIdGenerator } from "../utils.js";

export const userSignup = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res.status(400).json({
        type: "INVALID_INPUT",
        message: "All fields are mandatory",
      });

    const user = await USER.findOne({ username });
    if (user) {
      return res.status(409).json({
        type: "INVALID_INPUT",
        message: "User already exists",
      });
    }

    const newUser = new USER({
      userId: uniqueIdGenerator(10),
      username,
      password,
    });

    await newUser.save();

    return res.status(201).json({
      type: "success",
      message: "User signup successfull",
      userId: newUser.userId,
      username: newUser.username,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({
      type: "SERVER_ERROR",
      message: "Internal server error",
    });
  }
};

export const userLogin = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res
        .status(403)
        .json({ type: "INPUT_ERROR", message: "All fields are mandatory" });

    const user = await USER.findOne({ username });
    if (!user) {
      return res.status(401).json({
        type: "INPUT_ERROR",
        message: "User not found",
      });
    }

    const isPassword = await comparePassword(password, user.password);
    if (!isPassword) {
      return res.status(401).json({
        type: "INVALID_PASSWORD",
        message: "Wrong password",
      });
    }

    user.lastActive = new Date();
    await user.save();

    return res.status(200).json({
      type: "success",
      message: "Login successfully",
      userId: user.userId,
      username: user.username,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      type: "SERVER_ERROR",
      message: "Internal server error",
    });
  }
};

