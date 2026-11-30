import { z } from "zod";
import { signUpSchema } from "../validators/authSchema.js";
import AppError from "../utils/AppError.js";
import ApiResponse from "../utils/ApiResponse.js";
import User from "../models/userModel.js";

const userSignUp = async (req, res) => {
  const result = signUpSchema.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Sign Up Validation Error", 400, error);
  }
  const { name, email, password } = result.data;
  const userWithEmailExists = await User.findOne({ email });
  console.log(userWithEmailExists)
  if (userWithEmailExists) {
    throw new AppError("User with This Email Already Exists", 400);
  }
  const user = await User.create({name, email, password})

  res.status(201).json(new ApiResponse(user, "User Created Successfully", 201));
};

export { userSignUp };
