import Group from "../models/Group.js";
import GroupMember from "../models/GroupMember.js";

export const createGroup = async (req, res) => {
  const { name } = req.body;

  const group = await Group.create({
    name,
    createdBy: req.user.userId
  });

  await GroupMember.create({
    groupId: group._id,
    userId: req.user.userId,
    role: "admin"
  });

  res.status(201).json(group);
};
