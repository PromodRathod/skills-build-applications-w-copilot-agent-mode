import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string };

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      dataKey="teams"
      emptyText="No teams yet."
      renderItem={(team) => team.mascot ? `${team.name} — ${team.mascot}` : team.name}
    />
  );
}
