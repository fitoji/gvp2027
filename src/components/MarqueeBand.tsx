interface MarqueeBandProps {
  text: string;
  duration: number;
  direction?: "forward" | "reverse";
}

export function MarqueeBand({ text, duration, direction = "forward" }: MarqueeBandProps) {
  const reverse = direction === "reverse";
  return (
    <div
      className={`${reverse ? "rotate-2" : "-rotate-2"} overflow-hidden border-y-2 border-foreground py-3 ${reverse ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground"}`}
    >
      <div
        className={`${reverse ? "animate-marquee-reverse" : "animate-marquee"} flex w-max whitespace-nowrap font-display text-xl`}
        style={{ animationDuration: `${duration}s` }}
        data-marquee={direction}
      >
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </div>
    </div>
  );
}
