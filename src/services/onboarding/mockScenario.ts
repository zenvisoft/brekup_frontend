/**
 * DEV-ONLY: controls what the mocked onboarding services return, so every branch
 * of the flow can be previewed without a backend. Set from the Dev Scenario panel.
 * The backend developer can delete this file once services hit real endpoints.
 */
import type { InviteCodeError, IdentityCheckResult, LivenessResult } from '../../features/onboarding/types';

export type MockDecision = 'approved' | 'waitlisted' | 'rejected' | 'id-required' | 'human-review';

export interface MockScenario {
  invite: 'valid' | InviteCodeError;
  identity: IdentityCheckResult;
  liveness: LivenessResult;
  /** Whether Google returns a birthday. Apple never does (mirrors the real providers). */
  providerDob: 'shared' | 'not-shared';
  decision: MockDecision;
  /** Simulated network latency in ms. */
  latency: number;
}

const STORAGE_KEY = 'brk.mockScenario';

export const DEFAULT_SCENARIO: MockScenario = {
  invite: 'valid',
  identity: 'new',
  liveness: 'pass',
  providerDob: 'shared',
  decision: 'approved',
  latency: 900,
};

let current: MockScenario = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_SCENARIO, ...JSON.parse(saved) } : DEFAULT_SCENARIO;
  } catch {
    return DEFAULT_SCENARIO;
  }
})();

export const getMockScenario = (): MockScenario => current;

export const setMockScenario = (patch: Partial<MockScenario>): MockScenario => {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    /* ignore */
  }
  return current;
};

export const mockDelay = (ms = current.latency) => new Promise((r) => setTimeout(r, ms));
