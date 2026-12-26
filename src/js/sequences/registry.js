import { buildDocumentaryIntro } from './documentaryIntro.js';

/**
 * Registry of available animation sequences.
 * To add a new documentary episode, lower-third pack, or end-credit card,
 * create a builder module and register it below.
 */
export const SEQUENCE_REGISTRY = {
  'documentary-intro': {
    id: 'documentary-intro',
    name: 'Documentary Title Sequence',
    duration: 15.0,
    build: buildDocumentaryIntro,
  },
};

export function getSequence(sequenceId) {
  return SEQUENCE_REGISTRY[sequenceId] || SEQUENCE_REGISTRY['documentary-intro'];
}
