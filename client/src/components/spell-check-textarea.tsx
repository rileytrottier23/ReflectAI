import { Textarea } from './ui/textarea';

interface SpellCheckTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  name?: string;
}

// Spell check comes from the browser (red underlines and right-click
// suggestions in the user's own language). An earlier home-made checker drew
// underlines in an overlay that drifted out of line with the text and flagged
// correct words such as "than".
export default function SpellCheckTextarea({
  value,
  onChange,
  placeholder,
  className,
  name
}: SpellCheckTextareaProps) {
  return (
    <Textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`resize-none ${className}`}
      name={name}
      spellCheck
    />
  );
}
