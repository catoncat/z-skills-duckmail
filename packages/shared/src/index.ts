/**
 * Shared types across z-skills-duckmail workers.
 * Expand as M2+ lands.
 */

export const ALLOWED_DOMAIN = "z-skills.com" as const;

export interface ParsedEmailSummary {
  messageId: string;
  from: string;
  to: string;
  subject: string;
  textPreview: string;
  rawSize: number;
  attachmentCount: number;
}
