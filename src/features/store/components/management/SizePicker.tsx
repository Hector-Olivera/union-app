import { ChoicePicker } from './ChoicePicker';
import type { SizePreset } from '@/types/store';

const OPTIONS = [
  { id: 'sm', label: 'Chico' },
  { id: 'md', label: 'Mediano' },
  { id: 'lg', label: 'Grande' },
] as const;

type Props = {
  label: string;
  value: SizePreset;
  onChange: (size: SizePreset) => void;
};

export const SizePicker = ({ label, value, onChange }: Props) => (
  <ChoicePicker label={label} options={OPTIONS} value={value} onChange={onChange} />
);