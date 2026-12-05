'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import InputField from '@/components/forms/InputField';
import FooterLink from '@/components/forms/FooterLink';
import { signInWithEmail } from "@/lib/actions/auth.actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

const SignIn = () => {
    const router = useRouter()
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignInFormData>({
        defaultValues: {
            email: '',
            password: '',
        },
        mode: 'onBlur',
    });

    const onSubmit = async (data: SignInFormData) => {
        try {
            const result = await signInWithEmail(data);

            if (!result.success) {
                toast.error('Sign in failed', { description: result.error });
                return;
            }

            toast.success('Welcome back');
            router.push('/');
            router.refresh();
        } catch (error) {
            console.error(error);
            toast.error('Sign in failed', {
                description: error instanceof Error ? error.message : 'Failed to sign in.',
            });
        }
    }

    return (
        <>
            <h1 className="form-title">Welcome back</h1>
            <p className="form-subtitle">
                Sign in to pick up your watchlist, live prices and today’s market headlines.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <InputField
                    name="email"
                    label="Email"
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                    register={register}
                    error={errors.email}
                    validation={{
                        required: 'Email is required',
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email address' },
                    }}
                />

                <InputField
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    type="password"
                    autoComplete="current-password"
                    register={register}
                    error={errors.password}
                    validation={{ required: 'Password is required', minLength: { value: 8, message: 'Password must be at least 8 characters' } }}
                />

                <Button type="submit" disabled={isSubmitting} className="yellow-btn mt-5 w-full">
                    {isSubmitting ? 'Signing in…' : 'Sign in'}
                </Button>

                <p className="text-center text-sm">
                    <Link href="/forgot-password" className="footer-link">
                        Forgot your password?
                    </Link>
                </p>

                <FooterLink text="Don't have an account?" linkText="Create an account" href="/sign-up" />
            </form>
        </>
    );
};
export default SignIn;
