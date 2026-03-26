import { TruthState } from "../lib/api";

type TruthStateBadgeProps = {
  truthState: TruthState;
};

export function TruthStateBadge({ truthState }: TruthStateBadgeProps) {
  return <span className={`truth-badge ${truthState}`}>{truthState}</span>;
}
