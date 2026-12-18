import type { AgentCode } from '../i18n/routes';
import type { AgentCard, AgentsContent } from './vi/agents';

/**
 * Looks up an agent card by its code in a locale's agents content. Kept out of content/vi/agents.ts so that importing it
 * does not pull the Vietnamese agent texts into the main bundle. Outside the agent pages only code, icon and name are
 * loaded (content/split.ts).
 */
export const agentCard = (c: { agents: Pick<AgentsContent, 'groups'> }, code: AgentCode): AgentCard =>
  c.agents.groups.flatMap(g => g.agents).find(a => a.code === code)!;
