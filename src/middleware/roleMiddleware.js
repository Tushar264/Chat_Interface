import GroupMember from "../models/GroupMember.js";

export const checkWritePermission = async (req, res, next) => {
  const { groupId } = req.params;

  const member = await GroupMember.findOne({
    groupId,
    userId: req.user.userId
  });

  if (!member || member.role === "read") {
    return res.status(403).json({ message: "No write access" });
  }

  next();
};
