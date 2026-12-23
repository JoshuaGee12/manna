export const errorMessage = (error) =>
  error.response?.data?.message || "Something went wrong. Please try again.";
