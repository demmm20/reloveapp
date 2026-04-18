import { Permission, ROUTE_PERMISSION_MAP } from "@/config/roles";

export const getPermissionFromPath = (pathname: string): Permission | null => {
  const sortedRoutes = Object.keys(ROUTE_PERMISSION_MAP).sort(
    (a, b) => b.length - a.length,
  );

  for (const route of sortedRoutes) {
    if (pathname === route || pathname.startsWith(route + "/")) {
      return ROUTE_PERMISSION_MAP[route];
    }
  }

  return null;
};
