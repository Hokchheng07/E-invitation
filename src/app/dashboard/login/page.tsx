import { LoginForm } from "./login-form";
import { Monogram } from "@/components/ornaments";
import { wedding } from "@/lib/wedding";

export const metadata = { title: "Couple sign in", robots: { index: false } };

export default function Login() {
  return (
    <main className="plum-glow grid min-h-dvh place-items-center px-6">
      <div className="card w-full max-w-sm p-8 text-center">
        <Monogram text={wedding.monogram} className="mx-auto w-16" />
        <h1 className="mt-4 font-display text-xl text-gold">ផ្ទាំងគ្រប់គ្រង</h1>
        <p className="font-serif text-sm italic text-muted">Couple dashboard</p>
        <LoginForm />
      </div>
    </main>
  );
}
