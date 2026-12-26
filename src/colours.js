// What each arrow colour means, and the words that choose it.

export const KINDS = {
  success: { name: 'Success', colour: '#0b7a53', dash: undefined },
  failed: { name: 'Failed', colour: '#c62f1d', dash: '6 5' },
  waiting: { name: 'Waiting', colour: '#955600', dash: '2 5' },
  route: { name: 'Different route', colour: '#1c5fc4', dash: '10 5' },
  neutral: { name: 'No colour', colour: '#8a8f98', dash: undefined },
}

const words = (list) => new RegExp(`\\b(?:${list.join('|')})\\b`, 'i')

const FAILED = words([
  'fail(?:s|ed|ure|ures)?', 'errors?', 'invalid', 'declined', 'denied', 'rejected', 'refused',
  'wrong', 'incorrect', 'unsuccessful', 'timed out', 'time ?out', 'expired', 'blocked',
])
const WAITING = words([
  'wait(?:s|ing)?', 'pending', 'processing', 'in review', 'under review', 'in progress', 'loading',
])
const SUCCESS = words([
  'success(?:ful|fully)?', 'succeed(?:s|ed)?', 'valid', 'approved', 'verified', 'confirmed',
  'accepted', 'correct', 'signed in', 'logged in', 'complete(?:d)?', 'passed', 'paid', 'ok',
])
const ROUTE = words(['guest', 'skip(?:s|ped)?', 'optional', 'instead', 'alternative', 'otherwise'])
const NOT = String.raw`\b(?:not|no|never|without|isn['’]?t|wasn['’]?t)\s+(?:\w+\s+)?`
const NOT_SUCCESS = new RegExp(NOT + SUCCESS.source, 'i')
const NOT_FAILED = new RegExp(NOT + FAILED.source, 'i')

export function kindFromLabel(label = '') {
  if (NOT_FAILED.test(label)) return 'success'
  if (FAILED.test(label) || NOT_SUCCESS.test(label)) return 'failed'
  if (WAITING.test(label)) return 'waiting'
  if (SUCCESS.test(label)) return 'success'
  if (ROUTE.test(label)) return 'route'
  return 'neutral'
}

/** A colour picked by hand wins over the automatic one. */
export const kindOf = (edge) =>
  KINDS[edge.data?.kind] ? edge.data.kind : kindFromLabel(edge.data?.label)
