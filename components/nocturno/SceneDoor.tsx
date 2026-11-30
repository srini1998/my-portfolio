/**
 * A hinge "door" between two scenes (same language as the hero unfold).
 * The two leaves are painted in the outgoing scene's colour; as the door
 * scrolls through the viewport they swing open from the centre and reveal
 * the next scene's name in outline type. Purely decorative (aria-hidden),
 * and hidden entirely unless SceneHinge has enabled it, so without JS or
 * under reduced motion it adds no scroll length.
 */
export function SceneDoor({
  from,
  lead,
  word,
  fact,
}: {
  /** Colour of the scene above, which the closed leaves continue. */
  from: "ink" | "paper" | "white" | "cobalt";
  lead: string;
  word: string;
  /** One real, data-derived fact shown under the title. */
  fact: string;
}) {
  return (
    <div className="nx-door" data-from={from} aria-hidden="true">
      <div className="nx-door-title">
        <span>{lead}</span>
        <span>{word}</span>
        <small className="nx-door-fact">{fact}</small>
      </div>
      <div className="nx-door-leaf nx-door-left" />
      <div className="nx-door-leaf nx-door-right" />
    </div>
  );
}
