import type { Control, FieldError, FieldValues, Path } from "react-hook-form";
import {Label} from "@/components/ui/label";
import {Controller} from "react-hook-form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

type Option = {
    value: string;
    label: string;
};

type SelectFieldProps<T extends FieldValues> = {
    name: Path<T>;
    label: string;
    placeholder: string;
    options: readonly Option[];
    control: Control<T>;
    error?: FieldError;
    required?: boolean;
};

const SelectField = <T extends FieldValues>({
    name,
    label,
    placeholder,
    options,
    control,
    error,
    required = false,
}: SelectFieldProps<T>) => {
    const errorId = `${String(name)}-error`;

    return (
        <div className="space-y-2">
            <Label htmlFor={String(name)} className="form-label">{label}</Label>

            <Controller
                name={name}
                control={control}
                rules={{
                    required: required ? `Please select ${label.toLowerCase()}` : false,
                }}
                render={({ field }) => (
                    <Select value={field.value ?? undefined} onValueChange={field.onChange}>
                        <SelectTrigger
                            id={String(name)}
                            className="select-trigger"
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? errorId : undefined}
                        >
                            <SelectValue placeholder={placeholder} />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-600 text-white">
                            {options.map((option) => (
                                <SelectItem value={option.value} key={option.value} className="focus:bg-gray-600 focus:text-white">
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            />

            {error && (
                <p id={errorId} role="alert" className="text-sm text-red-500">
                    {error.message}
                </p>
            )}
        </div>
    )
}
export default SelectField
