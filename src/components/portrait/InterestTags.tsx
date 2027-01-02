import { Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';

const edit = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-primary px-4 text-sm font-medium text-primary transition-colors hover:bg-primary/10 dark:border-violet-300 dark:text-violet-200 sm:min-h-9';

/** Interesses da pessoa e o botão para mudar. Sem `onEdit`, leva à Minha Persona já com a lista aberta. */
const InterestTags = ({ interests, onEdit }: { interests: string[]; onEdit?: () => void }) => {
  const label = interests.length > 0 ? 'Editar' : 'Escolher interesses';
  const content = <><Pencil className="h-3.5 w-3.5" aria-hidden="true" /> {label}</>;
  return (
    <ul aria-label="Meus interesses" className="flex flex-wrap items-center gap-2">
      {interests.map((interest) => (
        <li key={interest} className="break-words rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-foreground">{interest}</li>
      ))}
      <li>
        {onEdit
          ? <button type="button" className={edit} aria-label="Editar meus interesses" onClick={onEdit}>{content}</button>
          : <Link className={edit} aria-label="Editar meus interesses" to="/dashboard/perfil?editar=interesses">{content}</Link>}
      </li>
    </ul>
  );
};

export default InterestTags;
