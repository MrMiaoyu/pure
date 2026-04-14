export interface LogoutContext {
  resetUserInfo: () => void
  clearToken: () => void
  removeRouteListener: () => void | Promise<void>
  clearServerMenu: () => void
}

export async function executeLogoutCallback(context: LogoutContext): Promise<void> {
  context.resetUserInfo()
  context.clearToken()
  await context.removeRouteListener()
  context.clearServerMenu()
}
