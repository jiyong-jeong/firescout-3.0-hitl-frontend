const regex = {
  accountPassword: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

export default regex;