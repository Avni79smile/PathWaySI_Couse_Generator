import { createFileRoute } from "@tanstack/react-router";
import { Check, MoonStar, SunMedium, MonitorSmartphone, Palette } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  applyAccentTheme,
  applyThemePreference,
  getStoredAccentTheme,
  getStoredThemePreference,
  setAccentTheme,
  setThemePreference,
  type ThemeAccent,
  type ThemePreference,
} from "@/lib/preferences";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — Pathway-SI" }, { name: "description", content: "Adjust your website theme and accent color." }] }),
  component: SettingsPage,
});

const themeOptions: Array<{ label: string; value: ThemePreference; icon: typeof SunMedium }> = [
  { label: "Light", value: "light", icon: SunMedium },
  { label: "Dark", value: "dark", icon: MoonStar },
  { label: "System", value: "system", icon: MonitorSmartphone },
];

const accentThemeOptions: Array<{ label: string; value: ThemeAccent; swatch: string }> = [
  { label: "Default", value: "default", swatch: "bg-[#1f7ae0]" },
  { label: "Ocean", value: "ocean", swatch: "bg-[#0ea5e9]" },
  { label: "Sunset", value: "sunset", swatch: "bg-[#f97316]" },
  { label: "Forest", value: "forest", swatch: "bg-[#22c55e]" },
  { label: "Midnight", value: "midnight", swatch: "bg-[#8b5cf6]" },
];

function SettingsPage() {
  const [theme, setTheme] = useState<ThemePreference>("system");
  const [accentTheme, setAccent] = useState<ThemeAccent>("default");

  useEffect(() => {
    const initialTheme = getStoredThemePreference();
    const initialAccent = getStoredAccentTheme();
    setTheme(initialTheme);
    setAccent(initialAccent);
    applyThemePreference(initialTheme);
    applyAccentTheme(initialAccent);
  }, []);

  function updateTheme(nextTheme: ThemePreference) {
    setTheme(nextTheme);
    setThemePreference(nextTheme);
  }

  function updateAccentTheme(nextAccentTheme: ThemeAccent) {
    setAccent(nextAccentTheme);
    setAccentTheme(nextAccentTheme);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">Preferences</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Settings</h1>
      </div>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2 text-primary">
            <MoonStar className="size-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Website theme</h2>
            <p className="text-sm text-muted-foreground">Choose how the interface is displayed.</p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {themeOptions.map(({ label, value, icon: Icon }) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => updateTheme(value)}
                className={[
                  "flex items-center justify-between rounded-xl border p-3 text-left transition",
                  active ? "border-primary bg-primary/5" : "border-border bg-background hover:bg-accent/40",
                ].join(" ")}
              >
                <div className="flex items-center gap-3">
                  <Icon className="size-4 text-primary" />
                  <span className="font-medium">{label}</span>
                </div>
                {active && <Check className="size-4 text-primary" />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2 text-primary">
            <Palette className="size-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Accent color</h2>
            <p className="text-sm text-muted-foreground">Pick a different brand color for the app.</p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {accentThemeOptions.map(({ label, value, swatch }) => {
            const active = accentTheme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => updateAccentTheme(value)}
                className={[
                  "flex items-center justify-between rounded-xl border p-3 text-left transition",
                  active ? "border-primary bg-primary/5" : "border-border bg-background hover:bg-accent/40",
                ].join(" ")}
              >
                <div className="flex items-center gap-3">
                  <span className={`block size-5 rounded-full ring-2 ring-white ring-offset-2 ring-offset-background ${swatch}`} />
                  <span className="font-medium">{label}</span>
                </div>
                {active && <Check className="size-4 text-primary" />}
              </button>
            );
          })}
        </div>
      </section>

      <div className="rounded-2xl border border-dashed bg-secondary/30 p-4 text-sm text-muted-foreground">
        Your selections are saved locally in this browser and will be reused the next time you sign in.
      </div>

      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => {
            const savedTheme = getStoredThemePreference();
            const savedAccent = getStoredAccentTheme();

            setTheme(savedTheme);
            setAccent(savedAccent);
            applyThemePreference(savedTheme);
            applyAccentTheme(savedAccent);
          }}
        >
          Reset to saved
        </Button>
      </div>
    </div>
  );
}
