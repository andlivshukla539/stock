import React from 'react'
import type { FieldError, FieldValues, Path, RegisterOptions, UseFormRegister } from "react-hook-form";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {cn} from "@/lib/utils";

type InputFieldProps<T extends FieldValues> = {
    name: Path<T>;
    label: string;
    placeholder: string;
    type?: string;
    register: UseFormRegister<T>;
    error?: FieldError;
    validation?: RegisterOptions<T, Path<T>>;
    disabled?: boolean;
    autoComplete?: string;
};

const InputField = <T extends FieldValues>({
    name,
    label,
    placeholder,
    type = "text",
    register,
    error,
    validation,
    disabled,
    autoComplete,
}: InputFieldProps<T>) => {
    const errorId = `${String(name)}-error`;

    return (
        <div className="space-y-2">
            <Label htmlFor={String(name)} className="form-label">
                {label}
            </Label>
            <Input
                type={type}
                id={String(name)}
                placeholder={placeholder}
                disabled={disabled}
                autoComplete={autoComplete}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className={cn('form-input', { 'opacity-50 cursor-not-allowed': disabled })}
                {...register(name, validation)}
            />
            {error && (
                <p id={errorId} role="alert" className="text-sm text-red-500">
                    {error.message}
                </p>
            )}
        </div>
    )
}
export default InputField
