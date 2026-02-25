import { describe, expect, it } from 'vitest';
import {
  filmSubmissionBodySchema,
  filmSubmissionStatusParamsSchema,
} from './filmsSubmission.dto.js';

describe('filmsSubmission DTO', () => {
  it('accepts a valid submission payload', () => {
    const parsed = filmSubmissionBodySchema.parse({
      title: 'Film FR',
      title_en: 'Film EN',
      synopsis: 'Synopsis FR',
      synopsis_en: 'Synopsis EN',
      year: '2026',
      duration_seconds: '180',
      country: 'FR',
      language: 'fr',
      original_language: 'fr',
      video_file_url: '',
      music_credits: 'Music credits',
      director_first_name: 'Jane',
      director_last_name: 'Doe',
      director_email: 'jane@example.com',
      director_phone: '+33123456789',
      director_social_links: 'https://example.com/jane',
      ai_classification: 'GenAI',
      ai_stack: 'ToolA',
      ai_methodology: 'Workflow',
      rights_confirmed: 'true',
      promo_consent: 'false',
      rules_acceptation: 'true',
      ai_tools: ['ToolA', 'ToolB'],
      collaborators: JSON.stringify([
        {
          civility: 'Mme',
          fullname: 'Alice Doe',
          profession: 'Editor',
          email: 'alice@example.com',
          mobilephone: '+33911111111',
        },
      ]),
    });

    expect(parsed.year).toBe(2026);
    expect(parsed.duration_seconds).toBe(180);
    expect(parsed.rights_confirmed).toBe(true);
    expect(parsed.rules_acceptation).toBe(true);
  });

  it('rejects invalid status params', () => {
    const result = filmSubmissionStatusParamsSchema.safeParse({ task_id: '' });
    expect(result.success).toBe(false);
  });
});

