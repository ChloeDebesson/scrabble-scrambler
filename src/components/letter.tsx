export function Letter({ char }: { char: string }) {
  return (
    <div className="letter">
      {char.toUpperCase()}
    </div>
  );
}