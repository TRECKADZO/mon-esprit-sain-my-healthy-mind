import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Heart } from "lucide-react";
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import DesktopUserPanel from "@/components/navigation/DesktopUserPanel";

/**
 * Navigation ordinateur : entrées regroupées par thème, sections repliables.
 * Les préférences sont rangées dans le panneau du compte (en bas).
 */
export default function DesktopNav({
  appTitle,
  appSubtitle,
  groups,
  currentPath,
  user,
  language,
  isDark,
  toggleDark,
  toggleLanguage,
  isStandaloneMode
}) {
  const [closedGroups, setClosedGroups] = useState(() =>
    groups.filter((group) => !group.defaultOpen).map((group) => group.key)
  );

  const toggleGroup = (key) =>
    setClosedGroups((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  return (
    <>
      <SidebarHeader className="border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="gradient-bg flex h-10 w-10 items-center justify-center rounded-2xl shadow-sm">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-foreground">{appTitle}</h2>
            <p className="text-xs text-muted-foreground">{appSubtitle}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        {groups.map((group) => {
          const open = !closedGroups.includes(group.key);
          const hasActive = group.items.some((item) => item.url === currentPath);

          return (
            <SidebarGroup key={group.key} className="py-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                aria-expanded={open}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-[11px] font-semibold uppercase tracking-wider transition-colors hover:text-foreground ${
                  hasActive ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <span>{group.label}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? "" : "-rotate-90"}`}
                  aria-hidden="true"
                />
              </button>

              {open && (
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => {
                      const active = currentPath === item.url;
                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton
                            asChild
                            className={`mb-0.5 rounded-xl transition-colors ${
                              active
                                ? "bg-gradient-to-r from-blue-50 to-teal-50 text-blue-700 shadow-sm"
                                : "hover:bg-accent"
                            }`}
                          >
                            <Link to={item.url} className="flex items-center gap-3 px-3 py-2">
                              <span className="relative">
                                <item.icon
                                  className={`h-4 w-4 ${
                                    item.highlight && !active ? "text-orange-500" : ""
                                  }`}
                                />
                                {typeof item.badge === "number" && item.badge > 0 && (
                                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                                    {item.badge > 9 ? "9+" : item.badge}
                                  </span>
                                )}
                              </span>
                              <span
                                className={`text-sm ${active ? "font-semibold" : "font-medium"} ${
                                  item.highlight && !active ? "text-orange-600" : ""
                                }`}
                              >
                                {item.title}
                              </span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <DesktopUserPanel
        user={user}
        language={language}
        isDark={isDark}
        toggleDark={toggleDark}
        toggleLanguage={toggleLanguage}
        isStandaloneMode={isStandaloneMode}
      />
    </>
  );
}