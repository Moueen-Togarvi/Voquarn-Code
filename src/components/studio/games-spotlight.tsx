import Image from "next/image";

export function GamesSpotlight() {
  return (
    <a
      className="games-studio-link"
      href="https://games.voquarn.com"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Voquarn Games, game studio (opens in a new tab)"
    >
      <span className="games-studio-link__mark" aria-hidden="true">
        <Image src="/voquarn-games-mark.svg" alt="" width={32} height={32} />
      </span>
      <span className="games-studio-link__name">
        <strong>Voquarn Games</strong>
        <span>games.voquarn.com</span>
      </span>
      <span className="games-studio-link__tooltip" aria-hidden="true">Game studio ↗</span>
    </a>
  );
}
