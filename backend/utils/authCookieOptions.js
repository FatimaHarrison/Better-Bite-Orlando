export const getAuthCookieOptions = () => {
  const sameSite =
    process.env.COOKIE_SAME_SITE === "none"
      ? "none"
      : "strict";

  return {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" ||
      sameSite === "none",
    sameSite,
    path: "/",
  };
};
