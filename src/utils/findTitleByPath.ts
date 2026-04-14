import { NavItem } from "@/layout/AppSidebar";

export const findTitleByPath = (pathname: string, menus: NavItem[]) => {
  for (const item of menus) {
    if (item.path === pathname) return item.name;

    if (item.subItems) {
      for (const sub of item.subItems) {
        if (sub.path === pathname) return sub.name;
      }
    }
  }
  return null;
};
