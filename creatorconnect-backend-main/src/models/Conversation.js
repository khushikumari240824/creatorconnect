import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
  },
  { timestamps: true }
);

// ensure that a pair of members is unique (optional)
conversationSchema.index({ members: 1 }, { unique: true });

export default mongoose.model("Conversation", conversationSchema);
