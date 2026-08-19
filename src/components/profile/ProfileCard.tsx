
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import React from "react";

interface ProfileCardProps {
    icon?: React.ElementType;
    title: string;
    children: React.ReactNode;
    className?: string;
}

const ProfileCard = ({ icon: Icon, title, children, className }: ProfileCardProps) => {
    return (
        <Card className={cn("overflow-hidden", className)}>
            <CardHeader className="flex flex-row items-center gap-3 bg-muted/30 border-b">
                {Icon && <Icon className="h-5 w-5 text-primary shrink-0" />}
                <CardTitle className="text-lg font-semibold leading-snug break-words min-w-0">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                {children}
            </CardContent>
        </Card>
    );
};

export default ProfileCard;
