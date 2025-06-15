
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ProfileCard = ({ icon: Icon, title, children, className }) => {
    return (
        <Card className={cn("overflow-hidden", className)}>
            <CardHeader className="flex flex-row items-center gap-3 bg-muted/30 border-b">
                {Icon && <Icon className="h-5 w-5 text-primary" />}
                <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                {children}
            </CardContent>
        </Card>
    );
};

export default ProfileCard;
