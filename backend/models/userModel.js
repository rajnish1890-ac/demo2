const User = require('./User');

const createUser = async (name, email, password) => {
  const user = await User.create({
    name,
    email,
    password,
  });
  return user.toJSON();
};

const getUserByEmail = async (email) => {
  const user = await User.findOne({ where: { email } });
  return user ? user.toJSON() : null;
};

module.exports = { createUser, getUserByEmail };

