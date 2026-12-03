import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { GuestRoute } from "@/features/auth/components/guest-route";

import { RegisterForm } from "@/features/auth/components/register-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <GuestRoute>
      <Link href={"/"} className="flex items-center gap-1 pb-2">
        <ArrowLeft size={12} /> <span className="text-sm">Back to home</span>
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Create your ScaleChat account</CardTitle>

          <CardDescription>Enter your details to get started.</CardDescription>
        </CardHeader>

        <CardContent>
          <RegisterForm />
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-primary hover:text-primary-hover"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </GuestRoute>
  );
}
