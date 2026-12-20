export function isAdministrator(
  user: { id: string; emailVerified?: boolean } | null | undefined,
  administratorId: string | undefined,
) {
  return Boolean(
    administratorId &&
    user?.id === administratorId &&
    user.emailVerified === true,
  );
}
