interface WelcomeScreenProps {
  subtitle: string;
}

export function WelcomeScreen({ subtitle }: WelcomeScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-12 text-center sm:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight text-black [text-wrap:balance] dark:text-white sm:text-6xl">
        ILMN ASSISTANT
      </h1>

      <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-[#A1A1AA] sm:text-base">
        {subtitle}
      </p>
    </div>
  );
}
