
import { useAuth } from "@/hooks/useAuth";
import { newsData } from "@/data/newsData";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Newspaper, Lightbulb, Link as LinkIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const NewsFeed = () => {
    const { user } = useAuth();

    const filteredNews = user?.enneagramResult
        ? newsData.filter(article => article.relevantFor.includes(user.enneagramResult!.id))
        : newsData.slice(0, 3); // Mostra 3 notícias gerais se não houver resultado

    if (!user) {
        return null;
    }

    // Pega as 3 primeiras notícias filtradas, ou menos se não houver 3.
    const displayedNews = filteredNews.slice(0, 3);

    return (
        <Card className="animate-fade-in" style={{ animationDelay: "200ms", animationFillMode: "backwards" }}>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Newspaper className="h-6 w-6 text-primary" />
                    <CardTitle>Tendências do Seu Mercado</CardTitle>
                </div>
                <CardDescription>
                    {user.enneagramResult
                        ? `Notícias selecionadas para o seu perfil de ${user.enneagramResult.name}.`
                        : "Notícias e tendências do mercado para inspirar sua carreira."}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {displayedNews.length > 0 ? (
                    displayedNews.map((article) => (
                        <div key={article.id} className="flex items-start gap-4 group">
                            <div className="bg-muted p-3 rounded-lg flex-shrink-0">
                                <Lightbulb className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-base">{article.title}</h4>
                                <p className="text-sm text-muted-foreground mt-1">{article.summary}</p>
                                <div className="flex items-center justify-between mt-2">
                                     <Badge variant="outline">{article.source}</Badge>
                                     <a href="#" onClick={(e) => e.preventDefault()} className="text-sm text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 cursor-pointer">
                                        Ler mais <LinkIcon className="h-3 w-3" />
                                     </a>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-4">
                        <p className="text-muted-foreground">
                            Nenhuma notícia específica para seu perfil no momento.
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                            Complete o teste para ver notícias personalizadas!
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default NewsFeed;
