"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    Upload,
    MessageSquare,
    FileText,
    Brain,
    TrendingUp,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";

const navigationItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/dashboard/upload", label: "Upload", icon: Upload },
    { href: "/dashboard/chat", label: "Chat", icon: MessageSquare },
    { href: "/dashboard/summaries", label: "Summaries", icon: FileText },
    { href: "/dashboard/quizzes", label: "Quizzes", icon: Brain },
    { href: "/dashboard/progress", label: "Progress", icon: TrendingUp },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader>
                    <Link
                        href="/"
                        className="flex items-center gap-2 px-2 py-1.5"
                    >
                        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
                            SM
                        </div>
                        <span className="font-semibold text-lg">StudyMate</span>
                    </Link>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {navigationItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.href;
                                    return (
                                        <SidebarMenuItem key={item.href}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                                tooltip={item.label}
                                            >
                                                <Link href={item.href}>
                                                    <Icon />
                                                    <span>{item.label}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <div className="w-full flex flex-row justify-between px-4 mt-2">
                    <SidebarTrigger />
                    <ThemeToggle />
                </div>
                <main className="flex-1">
                    <div className="p-4 md:p-6">{children}</div>
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
