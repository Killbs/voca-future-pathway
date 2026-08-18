
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CareerSelectProps {
    careers: string[];
    value: string;
    onChange: (career: string) => void;
    label: string;
}

/**
 * Seletor de carreira explícito usado nas abas "Mercado" e "Formação" —
 * antes essas seções mostravam dado só da 1ª carreira recomendada da
 * persona, sem deixar isso claro para quem lia o relatório.
 */
const CareerSelect = ({ careers, value, onChange, label }: CareerSelectProps) => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <label htmlFor="career-select" className="text-sm font-medium text-foreground shrink-0">
                {label}
            </label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger id="career-select" className="min-h-[44px] sm:w-72">
                    <SelectValue placeholder="Escolha uma carreira" />
                </SelectTrigger>
                <SelectContent>
                    {careers.map(career => (
                        <SelectItem key={career} value={career}>{career}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
};

export default CareerSelect;
