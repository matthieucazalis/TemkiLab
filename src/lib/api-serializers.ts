// champs exposés explicitement par l'API
type UserLike = {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  createdAt: Date;
};

export const serializeUser = (user: UserLike) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  createdAt: user.createdAt,
});
