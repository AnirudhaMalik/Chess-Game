import mongoose, { type HydratedDocument } from "mongoose";
import bcrypt from "bcrypt";

interface IUser {
  userId: string;
  username: string;
  password: string;
  lastActive?: Date;
}

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      unique: true,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    lastActive: {
      type: Date,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (this: HydratedDocument<IUser>) {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});



export const USER = mongoose.model<IUser>("User", userSchema);
