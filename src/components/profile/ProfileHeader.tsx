
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { User } from "@/contexts/AuthContext";

interface ProfileHeaderProps {
    user: User | null;
}

const ProfileHeader = ({ user }: ProfileHeaderProps) => {
    if (!user) return null;

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    return (
        <div className="flex flex-col items-center gap-4 p-6 rounded-lg bg-card border">
            <Avatar className="h-24 w-24 border-4 border-primary/20">
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback className="text-2xl font-bold bg-muted">
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="text-center">
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <p className="text-muted-foreground">{user.email}</p>
            </div>
            <Badge variant={user.plan === 'Premium' ? 'default' : 'secondary'}>{user.plan}</Badge>
        </div>
    );
}

export default ProfileHeader;
