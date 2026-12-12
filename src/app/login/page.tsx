"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, Eye, EyeOff, Loader2, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { loginSchema } from "@/lib/validations";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LoginCarousel } from "@/components/auth/LoginCarousel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  const onSubmit = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      const loggedIn = await login(values.email, values.password, values.rememberMe);
      toast.success(`Welcome back, ${loggedIn.name}`);
      router.replace("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string) => {
    form.setValue("email", email, { shouldValidate: true });
    form.setValue("password", "Password@123", { shouldValidate: true });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background text-foreground">
      {/* Left 50%: Minimal, Premium Login Form */}
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-semibold tracking-tight">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight">HRMS</span>
          </div>
          <ThemeToggle />
        </header>

        <main className="my-auto py-10 w-full max-w-[380px] mx-auto space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Sign in to your HRMS workspace to manage your team, attendance, and leaves.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-foreground">Work Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="name@peopleflow.io"
                        autoComplete="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-foreground">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                          className="pr-10"
                          {...field}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-2.5 space-y-0 pt-0.5">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="text-xs font-normal text-muted-foreground cursor-pointer">
                      Keep me signed in for 30 days
                    </FormLabel>
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-9 font-medium" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>
          </Form>

          <div className="space-y-3 pt-1">
            <div className="relative flex items-center">
              <Separator className="flex-1" />
              <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Quick Demo Access
              </span>
              <Separator className="flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 text-xs font-medium gap-1.5"
                onClick={() => fillDemo("admin@peopleflow.io")}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
                Admin Demo
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 text-xs font-medium gap-1.5"
                onClick={() => fillDemo("priya.nair@peopleflow.io")}
              >
                <UserCheck className="h-3.5 w-3.5 text-muted-foreground" />
                Employee Demo
              </Button>
            </div>
          </div>
        </main>

        <footer className="flex items-center justify-between text-xs text-muted-foreground">
          <span>HRMS &copy; 2026</span>
          <span>Secured by JWT &amp; HTTP-only cookies</span>
        </footer>
      </div>

      {/* Right 50%: SaaS Visual Carousel */}
      <LoginCarousel />
    </div>
  );
}
