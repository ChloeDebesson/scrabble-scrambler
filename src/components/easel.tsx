import { Letter } from "./letter";

export function Easel({ letters }: { letters: string[] }) {
  return (
    <div className="easel">
      {letters.map((letter, index) => (
        <Letter char={letter} key={index} />
      ))}
    </div>
  );
}