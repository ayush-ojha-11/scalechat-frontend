import Link from "next/link";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import { LoginForm } from "@/features/auth/components/login-form";
import { GuestRoute } from "@/features/auth/components/guest-route";

export const metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <GuestRoute>
      <Card>
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>

          <CardDescription>Sign in to continue to ScaleChat.</CardDescription>
        </CardHeader>

        <CardContent>
          <LoginForm />
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-primary hover:text-primary-hover"
            >
              Create account
            </Link>
          </p>
        </CardFooter>
      </Card>
    </GuestRoute>
  );
}
